// Runs in the browser. Phone photos are often 4 to 12 MB, and iPhones save
// HEIC files. Before uploading, each photo is decoded, scaled so its longest
// side is at most 2400 px and saved as a JPEG of about 0.5 to 1.5 MB. Redrawing
// it also drops location data before it leaves the phone. The server then
// re-encodes it to WebP as before.

const MAX_SIDE = 2400;
const MAX_BYTES = 3.8 * 1024 * 1024; // the server accepts up to 4 MB
const SERVER_TYPES = ["image/jpeg", "image/png", "image/webp"];

export class PhotoError extends Error {}

async function decode(file: File): Promise<ImageBitmap | HTMLImageElement> {
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    // Safari can show HEIC in an <img> even where createImageBitmap fails.
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.decoding = "async";
      img.src = url;
      await img.decode();
      return img;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

function toBlob(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", quality),
  );
}

/**
 * Average colour of the photo's outer edge, used to fill the space around it
 * when it is placed on a square canvas, so the padding blends in.
 */
function edgeColour(
  image: CanvasImageSource,
  width: number,
  height: number,
): string {
  const probe = document.createElement("canvas");
  probe.width = 64;
  probe.height = 64;
  const ctx = probe.getContext("2d", { willReadFrequently: true });
  if (!ctx) return "#ffffff";
  ctx.drawImage(image, 0, 0, width, height, 0, 0, 64, 64);
  const { data } = ctx.getImageData(0, 0, 64, 64);
  let r = 0,
    g = 0,
    b = 0,
    n = 0;
  for (let y = 0; y < 64; y++)
    for (let x = 0; x < 64; x++) {
      if (x > 1 && x < 62 && y > 1 && y < 62) continue; // edge pixels only
      const i = (y * 64 + x) * 4;
      const see = data[i + 3] / 255; // transparent edges count as white
      r += data[i] * see + 255 * (1 - see);
      g += data[i + 1] * see + 255 * (1 - see);
      b += data[i + 2] * see + 255 * (1 - see);
      n++;
    }
  return `rgb(${Math.round(r / n)}, ${Math.round(g / n)}, ${Math.round(b / n)})`;
}

/**
 * Make one photo ready to upload: right size, a type the server takes, and
 * placed whole in the middle of a square, so it fills the site's square photo
 * frames exactly without anything being cut off.
 */
export async function preparePhoto(file: File): Promise<File> {
  const usable = file.size <= MAX_BYTES && SERVER_TYPES.includes(file.type);
  let image: ImageBitmap | HTMLImageElement;
  try {
    image = await decode(file);
  } catch {
    if (usable) return file; // the server still re-encodes it
    throw new PhotoError(
      `“${file.name}” could not be opened. Please choose a JPG or PNG photo.`,
    );
  }
  const width = "naturalWidth" in image ? image.naturalWidth : image.width;
  const height = "naturalHeight" in image ? image.naturalHeight : image.height;
  const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
  const drawW = Math.round(width * scale);
  const drawH = Math.round(height * scale);
  const side = Math.max(drawW, drawH);
  const canvas = document.createElement("canvas");
  canvas.width = side;
  canvas.height = side;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new PhotoError("Your browser could not prepare the photo.");
  ctx.fillStyle = edgeColour(image, width, height);
  ctx.fillRect(0, 0, side, side);
  ctx.drawImage(
    image,
    Math.round((side - drawW) / 2),
    Math.round((side - drawH) / 2),
    drawW,
    drawH,
  );
  if ("close" in image) image.close();
  for (const quality of [0.86, 0.78, 0.68, 0.55]) {
    const blob = await toBlob(canvas, quality);
    if (blob && blob.size <= MAX_BYTES)
      return new File(
        [blob],
        file.name.replace(/\.[^.]+$/, "") + ".jpg",
        { type: "image/jpeg", lastModified: Date.now() },
      );
  }
  throw new PhotoError(`“${file.name}” is too large to upload.`);
}

/** Prepare several photos, one at a time to keep phone memory low. */
export async function preparePhotos(files: File[]) {
  const ready: File[] = [];
  for (const file of files) ready.push(await preparePhoto(file));
  return ready;
}
