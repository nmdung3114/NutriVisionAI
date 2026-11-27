using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Abstractions;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using Microsoft.AspNetCore.Routing;
using NutriVision.Api.Filters;
using NutriVision.Application.Common;
using Xunit;

namespace NutriVision.IntegrationTests;

/// <summary>
/// Ảnh quá lớn phải trả 413 FILE_TOO_LARGE với thông báo nghiệp vụ, không phải 400 "body: Giá trị không hợp lệ".
/// TestServer bỏ qua giới hạn body của Kestrel nên phần Kestrel cắt request được giả lập ở mức filter
/// (IFormFeature ném BadHttpRequestException 413 giống Kestrel); đã kiểm chứng thêm bằng curl trên Kestrel thật.
/// </summary>
public class UploadLimitFilterTests
{
    private sealed class SizeFeature : IHttpMaxRequestBodySizeFeature
    {
        public bool IsReadOnly => false;
        public long? MaxRequestBodySize { get; set; } = 30_000_000;
    }

    private sealed class KestrelLikeFormFeature : IFormFeature
    {
        public bool HasFormContentType => true;
        public IFormCollection? Form { get; set; }
        public IFormCollection ReadForm() => throw new BadHttpRequestException("Request body too large.", 413);
        public Task<IFormCollection> ReadFormAsync(CancellationToken cancellationToken) => throw new BadHttpRequestException("Request body too large.", 413);
    }

    private static (ResourceExecutingContext Ctx, SizeFeature Size) Context(long? contentLength, IFormFeature? form = null)
    {
        var http = new DefaultHttpContext();
        var size = new SizeFeature();
        http.Features.Set<IHttpMaxRequestBodySizeFeature>(size);
        http.Request.Method = "POST";
        http.Request.ContentType = "multipart/form-data; boundary=x";
        http.Request.ContentLength = contentLength;
        if (form is not null) http.Features.Set(form);
        var action = new ActionContext(http, new RouteData(), new ActionDescriptor());
        return (new ResourceExecutingContext(action, new List<IFilterMetadata>(), new List<IValueProviderFactory>()), size);
    }

    private static ResourceExecutionDelegate Next(Action called) => () =>
    {
        called();
        return Task.FromResult<ResourceExecutedContext>(null!);
    };

    [Fact]
    public async Task Content_Length_Over_Limit_Returns_413_With_Business_Message()
    {
        var f = new UploadLimitAttribute(11 * 1024 * 1024, "Ảnh vượt quá 10MB.");
        var (ctx, _) = Context(20_000_000);
        var called = false;
        var ex = await Assert.ThrowsAsync<AppException>(() => f.OnResourceExecutionAsync(ctx, Next(() => called = true)));
        Assert.Equal(413, ex.StatusCode);
        Assert.Equal(ErrorCodes.FileTooLarge, ex.Code);
        Assert.Equal("Ảnh vượt quá 10MB.", ex.Message);
        Assert.False(called);
    }

    [Fact]
    public async Task Kestrel_Cutting_Body_While_Reading_Form_Returns_413_Not_Validation_Error()
    {
        var f = new UploadLimitAttribute(6 * 1024 * 1024, "Ảnh không được vượt quá 5MB.");
        var (ctx, size) = Context(null, new KestrelLikeFormFeature()); // chunked: không có Content-Length
        var ex = await Assert.ThrowsAsync<AppException>(() => f.OnResourceExecutionAsync(ctx, Next(() => { })));
        Assert.Equal(413, ex.StatusCode);
        Assert.Equal(ErrorCodes.FileTooLarge, ex.Code);
        Assert.Equal("Ảnh không được vượt quá 5MB.", ex.Message);
        Assert.Equal(6 * 1024 * 1024, size.MaxRequestBodySize); // giới hạn được áp cho Kestrel
    }

    [Fact]
    public async Task Small_Form_Passes_Through()
    {
        var f = new UploadLimitAttribute(6 * 1024 * 1024, "x");
        var (ctx, _) = Context(0);
        ctx.HttpContext.Request.Body = new MemoryStream();
        var called = false;
        await f.OnResourceExecutionAsync(ctx, Next(() => called = true));
        Assert.True(called);
    }
}

/// <summary>Qua API (TestServer): ảnh lớn có Content-Length → 413 FILE_TOO_LARGE.</summary>
public class UploadLimitApiTests(ApiFactory f) : IntegrationTestBase(f)
{
    [Fact]
    public async Task Oversized_Scan_And_Avatar_Return_413_File_Too_Large()
    {
        var (c, _) = await NewVerifiedUser();
        var scan = await c.Scan(new byte[20_000_000], "big.jpg", contentType: "image/jpeg");
        Assert.Equal(413, scan.Status);
        Assert.Equal(ErrorCodes.FileTooLarge, scan.Code);
        Assert.Equal("Ảnh vượt quá 10MB.", scan.Json.GetProperty("message").GetString());

        var form = new MultipartFormDataContent();
        var file = new ByteArrayContent(new byte[8_000_000]);
        file.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("image/jpeg");
        form.Add(file, "file", "big.jpg");
        var avatar = await c.Send(HttpMethod.Post, "/api/profile/avatar", content: form);
        Assert.Equal(413, avatar.Status);
        Assert.Equal(ErrorCodes.FileTooLarge, avatar.Code);
        Assert.Equal("Ảnh không được vượt quá 5MB.", avatar.Json.GetProperty("message").GetString());
    }
}
