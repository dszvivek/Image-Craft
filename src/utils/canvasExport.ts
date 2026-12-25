/**
 * Safe canvas-to-blob export & browser download helpers.
 * - Composites transparent pixels onto a solid backdrop when exporting to image/jpeg
 * - Resolves null safely so callers never leak loading state
 * - Defers ObjectURL revocation so downloads never abort prematurely
 */
export function canvasToBlobSafe(
  sourceCanvas: HTMLCanvasElement,
  mimeType: string,
  quality?: number,
  jpegBackground = '#ffffff'
): Promise<Blob | null> {
  return new Promise((resolve) => {
    let targetCanvas = sourceCanvas;

    if (mimeType === 'image/jpeg') {
      const temp = document.createElement('canvas');
      temp.width = sourceCanvas.width;
      temp.height = sourceCanvas.height;
      const ctx = temp.getContext('2d');
      if (ctx) {
        ctx.fillStyle = jpegBackground;
        ctx.fillRect(0, 0, temp.width, temp.height);
        ctx.drawImage(sourceCanvas, 0, 0);
        targetCanvas = temp;
      }
    }

    targetCanvas.toBlob(
      (blob) => resolve(blob),
      mimeType,
      mimeType === 'image/png' ? undefined : quality
    );
  });
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadCanvasSafe(
  sourceCanvas: HTMLCanvasElement,
  filename: string,
  mimeType: string,
  quality?: number,
  jpegBackground = '#ffffff'
): Promise<boolean> {
  const blob = await canvasToBlobSafe(sourceCanvas, mimeType, quality, jpegBackground);
  if (!blob) return false;
  triggerBlobDownload(blob, filename);
  return true;
}

export function stripFileExtension(filename: string): string {
  const lastDot = filename.lastIndexOf('.');
  return lastDot > 0 ? filename.slice(0, lastDot) : filename;
}

export function makeUniqueFilename(baseName: string, extension: string, usedNames: Set<string>): string {
  const cleanExt = extension.startsWith('.') ? extension : `.${extension}`;
  let candidate = `${baseName}${cleanExt}`;
  let counter = 2;
  while (usedNames.has(candidate.toLowerCase())) {
    candidate = `${baseName}-${counter}${cleanExt}`;
    counter++;
  }
  usedNames.add(candidate.toLowerCase());
  return candidate;
}
