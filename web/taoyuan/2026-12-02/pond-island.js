const islandPond = true;

if (islandPond) {
  document.documentElement.dataset.pondVariant = 'island';
  document.documentElement.dataset.islandLight = 'night';
}

// Water limits measured against the shared framing of the two 16:9 illustrations.
const islandWaterline = [
  [.40, .46, .64],
  [.46, .44, .61],
  [.54, .40, .555],
  [.62, .37, .59],
  [.72, .29, .76],
  [.79, .34, .73],
  [.85, .40, .59],
  [.90, .46, .57],
];

function createIslandWater(viewWidth, viewHeight) {
  const imageWidth = Math.max(viewWidth, viewHeight * 16 / 9);
  const imageHeight = imageWidth * 9 / 16;
  const cropX = (imageWidth - viewWidth) / 2;
  const cropY = (imageHeight - viewHeight) / 2;
  const first = islandWaterline[0];
  const last = islandWaterline.at(-1);
  const top = Math.max(first[0], (cropY + viewHeight * .26) / imageHeight);
  const bottom = Math.min(last[0], (cropY + viewHeight * .9) / imageHeight);
  const safeLeft = (cropX + viewWidth * .075) / imageWidth;
  const safeRight = (cropX + viewWidth * .925) / imageWidth;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function bounds(y) {
    const match = islandWaterline.findIndex(([nextY]) => nextY >= y);
    const row = match < 0 ? islandWaterline.length - 1 : Math.max(1, match);
    const upper = islandWaterline[row - 1];
    const lower = islandWaterline[row];
    const progress = (y - upper[0]) / (lower[0] - upper[0]);
    const safe = (min, max) => clamp(min + (max - min) * progress, safeLeft, safeRight);
    return [safe(upper[1], lower[1]), safe(upper[2], lower[2])];
  }

  function project(x, y) {
    return { x: (x * imageWidth - cropX) / viewWidth, y: (y * imageHeight - cropY) / viewHeight };
  }

  return {
    backplate: { x: -cropX, y: -cropY, width: imageWidth, height: imageHeight },
    place(across, along) {
      const y = top + (bottom - top) * along;
      const [left, right] = bounds(y);
      return project(left + (right - left) * across, y);
    },
  };
}
