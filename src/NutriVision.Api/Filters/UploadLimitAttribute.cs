using Microsoft.AspNetCore.Http.Features;
using Microsoft.AspNetCore.Mvc.Filters;
using NutriVision.Application.Common;

namespace NutriVision.Api.Filters;

/// <summary>
/// Giới hạn kích thước request upload và trả 413 <c>FILE_TOO_LARGE</c> với thông báo nghiệp vụ.
/// Thay cho <c>[RequestSizeLimit]</c>: khi Kestrel cắt body trong lúc model binding đọc form, MVC nuốt lỗi
/// thành ModelState "body: Giá trị không hợp lệ" (400). Filter này đặt giới hạn rồi tự đọc form trước model binding.
/// </summary>
[AttributeUsage(AttributeTargets.Method)]
public sealed class UploadLimitAttribute(long maxRequestBytes, string message) : Attribute, IAsyncResourceFilter
{
    public long MaxRequestBytes { get; } = maxRequestBytes;
    public string Message { get; } = message;

    public async Task OnResourceExecutionAsync(ResourceExecutingContext context, ResourceExecutionDelegate next)
    {
        var http = context.HttpContext;
        var sizeFeature = http.Features.Get<IHttpMaxRequestBodySizeFeature>();
        if (sizeFeature is { IsReadOnly: false }) sizeFeature.MaxRequestBodySize = MaxRequestBytes;

        if (http.Request.ContentLength > MaxRequestBytes) throw TooLarge();

        if (http.Request.HasFormContentType)
        {
            try
            {
                await http.Request.ReadFormAsync(http.RequestAborted); // form được cache cho model binding
            }
            catch (BadHttpRequestException ex) when (ex.StatusCode == StatusCodes.Status413PayloadTooLarge)
            {
                throw TooLarge();
            }
        }

        await next();
    }

    private AppException TooLarge() => new(ErrorCodes.FileTooLarge, Message, StatusCodes.Status413PayloadTooLarge);
}
