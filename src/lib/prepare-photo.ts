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

/** Make one photo ready to upload: right size and a type the server takes. */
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
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new PhotoError("Your browser could not prepare the photo.");
  ctx.fillStyle = "#fff"; // transparent PNGs get a white background
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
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
