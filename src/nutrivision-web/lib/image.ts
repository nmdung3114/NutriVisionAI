export const MEAL_IMAGE_MAX = 10 * 1024 * 1024;
export const AVATAR_MAX = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MIN_DIMENSION = 224;
export const MEAL_IMAGE_MAX_SIDE = 1600;
export const AVATAR_MAX_SIDE = 1024;

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

export function validateImageBasics(file: File, maxBytes: number): string | null {
  const okType = ALLOWED_IMAGE_TYPES.includes(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name);
  if (!okType) return "Định dạng không hợp lệ. Chỉ chấp nhận ảnh JPG, JPEG, PNG hoặc WEBP.";
  if (file.size > maxBytes) return `Ảnh quá lớn (${formatBytes(file.size)}). Dung lượng tối đa ${formatBytes(maxBytes)}.`;
  if (file.size === 0) return "Tệp ảnh rỗng.";
  return null;
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Không đọc được ảnh"));
    };
    img.src = url;
  });
}

export async function readImageSize(file: File): Promise<{ width: number; height: number }> {
  const img = await loadImage(file);
  return { width: img.naturalWidth, height: img.naturalHeight };
}

/** Tính kích thước đích: tự phóng nếu cạnh ngắn < minSide, thu nhỏ nếu cạnh dài > maxSide. */
export function computeTargetDimensions(
  width: number,
  height: number,
  minSide: number | undefined,
  maxSide: number,
): { width: number; height: number } {
  let w = width;
  let h = height;
  if (minSide && Math.min(w, h) < minSide) {
    const scale = minSide / Math.min(w, h);
    w = Math.max(minSide, Math.round(w * scale));
    h = Math.max(minSide, Math.round(h * scale));
  }
  if (Math.max(w, h) > maxSide) {
    const scale = maxSide / Math.max(w, h);
    w = Math.round(w * scale);
    h = Math.round(h * scale);
    if (minSide) {
      w = Math.max(w, minSide);
      h = Math.max(h, minSide);
    }
  }
  return { width: w, height: h };
}

function canvasToJpegBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}

function toJpegName(name: string): string {
  const stem = name.replace(/\.[^.]+$/, "").trim() || "image";
  return `${stem}.jpg`;
}

/**
 * Chuẩn hóa ảnh trước khi upload: chấp nhận mọi ảnh trình duyệt đọc được,
 * tự phóng tối thiểu lên `minSide` (nếu có), thu nhỏ về tối đa `maxSide` và nén JPEG để vừa `maxBytes`.
 */
export async function prepareImageFile(
  file: File,
  opts: { maxBytes: number; maxSide: number; minSide?: number },
): Promise<{ file: File; width: number; height: number } | { error: string }> {
  if (file.size === 0) return { error: "Tệp ảnh rỗng." };

  let img: HTMLImageElement;
  try {
    img = await loadImage(file);
  } catch {
    return { error: "Không đọc được ảnh. Hãy chọn tệp ảnh hợp lệ." };
  }

  const origW = img.naturalWidth;
  const origH = img.naturalHeight;
  if (origW <= 0 || origH <= 0) return { error: "Không đọc được kích thước ảnh." };

  const target = computeTargetDimensions(origW, origH, opts.minSide, opts.maxSide);
  const alreadySupported = ALLOWED_IMAGE_TYPES.includes(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name);
  if (alreadySupported && file.size <= opts.maxBytes && target.width === origW && target.height === origH) {
    return { file, width: origW, height: origH };
  }

  let curW = target.width;
  let curH = target.height;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return { error: "Trình duyệt không hỗ trợ xử lý ảnh." };

  for (let round = 0; round < 3; round++) {
    canvas.width = curW;
    canvas.height = curH;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, curW, curH);
    ctx.drawImage(img, 0, 0, curW, curH);

    for (const q of [0.86, 0.72, 0.56]) {
      const blob = await canvasToJpegBlob(canvas, q);
      if (blob && blob.size <= opts.maxBytes) {
        return {
          file: new File([blob], toJpegName(file.name), { type: "image/jpeg" }),
          width: curW,
          height: curH,
        };
      }
    }

    const nextW = Math.round(curW * 0.75);
    const nextH = Math.round(curH * 0.75);
    if (opts.minSide && Math.min(nextW, nextH) < opts.minSide) break;
    curW = Math.max(1, nextW);
    curH = Math.max(1, nextH);
  }

  return { error: `Không thể nén ảnh xuống dưới ${formatBytes(opts.maxBytes)}. Hãy chọn ảnh khác.` };
}

export const prepareMealImage = (file: File) =>
  prepareImageFile(file, { maxBytes: MEAL_IMAGE_MAX, maxSide: MEAL_IMAGE_MAX_SIDE, minSide: MIN_DIMENSION });

export const prepareAvatarImage = (file: File) =>
  prepareImageFile(file, { maxBytes: AVATAR_MAX, maxSide: AVATAR_MAX_SIDE });

/** Kiểm tra đầy đủ ảnh bữa ăn phía client; trả về lỗi hoặc kích thước. */
export async function validateMealImage(
  file: File,
): Promise<{ error: string } | { width: number; height: number }> {
  const basic = validateImageBasics(file, MEAL_IMAGE_MAX);
  if (basic) return { error: basic };
  try {
    const size = await readImageSize(file);
    if (size.width < MIN_DIMENSION || size.height < MIN_DIMENSION) {
      return { error: `Ảnh quá nhỏ (${size.width}×${size.height}). Kích thước tối thiểu ${MIN_DIMENSION}×${MIN_DIMENSION} px.` };
    }
    return size;
  } catch {
    return { error: "Không đọc được ảnh. Tệp có thể bị hỏng." };
  }
}
