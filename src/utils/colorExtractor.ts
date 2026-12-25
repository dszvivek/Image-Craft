import type { ColorSwatch } from '../types';

// Convert RGB to HEX string
export const rgbToHex = (r: number, g: number, b: number): string => {
  const toHex = (c: number) => {
    const hex = Math.max(0, Math.min(255, Math.round(c))).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

// Calculate Euclidean distance between two colors in RGB space
const colorDistance = (c1: [number, number, number], c2: [number, number, number]): number => {
  return Math.sqrt(
    Math.pow(c1[0] - c2[0], 2) +
    Math.pow(c1[1] - c2[1], 2) +
    Math.pow(c1[2] - c2[2], 2)
  );
};

/**
 * Extract dominant colors from an image element.
 * Scales down image, counts grouped color frequencies, and selects diverse high-frequency swatches.
 */
export const extractDominantColors = (
  img: HTMLImageElement,
  count: number = 6
): ColorSwatch[] => {
  const canvas = document.createElement('canvas');
  // Scale down to speed up processing and smooth out micro-variations
  const size = 100;
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext('2d');
  if (!ctx) return [];

  ctx.drawImage(img, 0, 0, size, size);
  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;

  // Map to store frequency and exact RGB sums of grouped colors
  const colorMap: Record<string, { sumR: number; sumG: number; sumB: number; count: number }> = {};
  let opaquePixels = 0;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];

    // Ignore highly transparent pixels
    if (a < 128) continue;
    opaquePixels++;

    // Quantize color space by rounding RGB values to reduce micro-differences
    // Rounding to nearest 16 yields 4096 possible colors (16^3)
    const qr = Math.round(r / 16) * 16;
    const qg = Math.round(g / 16) * 16;
    const qb = Math.round(b / 16) * 16;
    const key = `${qr},${qg},${qb}`;

    if (colorMap[key]) {
      colorMap[key].count++;
      colorMap[key].sumR += r;
      colorMap[key].sumG += g;
      colorMap[key].sumB += b;
    } else {
      colorMap[key] = {
        sumR: r,
        sumG: g,
        sumB: b,
        count: 1
      };
    }
  }

  if (opaquePixels === 0) return [];

  // Convert map to sorted array with exact bucket means
  const sortedColors = Object.values(colorMap)
    .sort((a, b) => b.count - a.count)
    .map((item) => ({
      rgb: [
        Math.round(item.sumR / item.count),
        Math.round(item.sumG / item.count),
        Math.round(item.sumB / item.count),
      ] as [number, number, number],
      count: item.count,
    }));

  const selectedColors: ColorSwatch[] = [];
  const minColorDistance = 60; // Ensure diversity in the palette

  for (const item of sortedColors) {
    if (selectedColors.length >= count) break;

    const rgbTuple = item.rgb;
    
    // Check if this color is sufficiently different from already selected colors
    const isDiverse = selectedColors.every((swatch) => {
      const parts = swatch.rgb.replace(/[^\d,]/g, '').split(',').map(Number);
      return colorDistance(rgbTuple, [parts[0], parts[1], parts[2]]) > minColorDistance;
    });

    if (selectedColors.length === 0 || isDiverse) {
      selectedColors.push({
        hex: rgbToHex(rgbTuple[0], rgbTuple[1], rgbTuple[2]),
        rgb: `rgb(${rgbTuple[0]}, ${rgbTuple[1]}, ${rgbTuple[2]})`,
        percentage: Math.round((item.count / opaquePixels) * 100)
      });
    }
  }

  // Fallback if we didn't extract enough diverse colors
  if (selectedColors.length < count && sortedColors.length > selectedColors.length) {
    for (const item of sortedColors) {
      if (selectedColors.length >= count) break;
      const rgbTuple = item.rgb;
      const hex = rgbToHex(rgbTuple[0], rgbTuple[1], rgbTuple[2]);
      
      const alreadyExists = selectedColors.some((swatch) => swatch.hex === hex);
      if (!alreadyExists) {
        selectedColors.push({
          hex,
          rgb: `rgb(${rgbTuple[0]}, ${rgbTuple[1]}, ${rgbTuple[2]})`,
          percentage: Math.round((item.count / opaquePixels) * 100)
        });
      }
    }
  }

  return selectedColors;
};
