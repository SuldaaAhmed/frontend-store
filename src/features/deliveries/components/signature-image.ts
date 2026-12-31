export function signatureImage(canvas: HTMLCanvasElement): string {
  const context = canvas.getContext("2d");
  if (!context) return "";

  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  let left = canvas.width;
  let top = canvas.height;
  let right = -1;
  let bottom = -1;

  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      if (pixels.data[(y * canvas.width + x) * 4 + 3] === 0) continue;
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x);
      bottom = Math.max(bottom, y);
    }
  }
  if (right < left) return "";

  const cropped = document.createElement("canvas");
  cropped.width = right - left + 1;
  cropped.height = bottom - top + 1;
  cropped.getContext("2d")?.drawImage(
    canvas, left, top, cropped.width, cropped.height,
    0, 0, cropped.width, cropped.height,
  );
  return cropped.toDataURL("image/png");
}
