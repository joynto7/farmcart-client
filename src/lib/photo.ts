const LONGEST = 1600;

/** Makes a phone photo small and JPEG before it is uploaded. */
export async function shrinkPhoto(file: File): Promise<Blob> {
  const unreadable = new Error("Use a JPG or PNG photo");
  const image = await createImageBitmap(file).catch(() => {
    throw unreadable;
  });
  const scale = Math.min(1, LONGEST / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw unreadable;
  // White behind see-through pictures, which JPEG would turn black.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  const blob = await new Promise<Blob | null>((done) =>
    canvas.toBlob(done, "image/jpeg", 0.85),
  );
  if (!blob) throw unreadable;
  return blob;
}

export async function uploadPhoto(file: File) {
  const response = await fetch("/api/uploads", {
    method: "POST",
    headers: { "Content-Type": "image/jpeg" },
    body: await shrinkPhoto(file),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok)
    throw new Error(data?.message ?? "The photo could not be uploaded");
  return data.imageUrl as string;
}
