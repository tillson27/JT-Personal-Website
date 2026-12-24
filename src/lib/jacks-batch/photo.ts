// Crop to the card's 4:5 photo window. 1200 x 1500 is over 500 dpi at print size.
const W = 1200;
const H = 1500;

export async function toCardPhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    // Portraits usually have the face above centre, so trim more from the bottom.
    canvas.getContext("2d")!.drawImage(img, (W - w) / 2, (H - h) * 0.3, w, h);
    return canvas.toDataURL("image/jpeg", 0.88);
  } catch {
    throw new Error("not-a-photo");
  } finally {
    URL.revokeObjectURL(url);
  }
}
