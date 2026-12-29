import type { BusSpec } from '../data/buses';

export interface ProcessedBusAsset {
  busId: string;
  url: string;
  width: number;
  height: number;
  /** Front wheel hub coordinates as percentage [0..100] of the processed canvas */
  frontHubPctX: number;
  frontHubPctY: number;
  rearHubPctX: number;
  groundPctY: number;
}

const sourceImageCache = new Map<string, Promise<HTMLImageElement>>();
const processedBusCache = new Map<string, ProcessedBusAsset>();

function loadImage(src: string): Promise<HTMLImageElement> {
  const existing = sourceImageCache.get(src);
  if (existing) return existing;

  const p = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
  sourceImageCache.set(src, p);
  return p;
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }
  return [h, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hue = ((h % 360) + 360) % 360 / 360;
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue2rgb = (t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  return [
    Math.round(hue2rgb(hue + 1 / 3) * 255),
    Math.round(hue2rgb(hue) * 255),
    Math.round(hue2rgb(hue - 1 / 3) * 255),
  ];
}

/**
 * Flood-fills pure white/light-grey studio background starting from image edges
 * so dark tyres, tinted glass, and interior bright highlights remain solid.
 */
function removeStudioBackground(data: Uint8ClampedArray, w: number, h: number): void {
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const isBgCandidate = (idx: number) => {
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const min = Math.min(r, g, b);
    const max = Math.max(r, g, b);
    const diff = max - min;
    // Pure white or very light neutral studio background (also clears faint floor drop shadow near edges)
    return min >= 204 && diff <= 30;
  };

  const pushIfBg = (x: number, y: number) => {
    const pos = y * w + x;
    if (visited[pos]) return;
    if (!isBgCandidate(pos * 4)) return;
    visited[pos] = 1;
    queue[tail++] = pos;
  };

  // Seed all 4 outer edges
  for (let x = 0; x < w; x++) {
    pushIfBg(x, 0);
    pushIfBg(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    pushIfBg(0, y);
    pushIfBg(w - 1, y);
  }

  while (head < tail) {
    const pos = queue[head++];
    const x = pos % w;
    const y = (pos - x) / w;
    if (x > 0) pushIfBg(x - 1, y);
    if (x < w - 1) pushIfBg(x + 1, y);
    if (y > 0) pushIfBg(x, y - 1);
    if (y < h - 1) pushIfBg(x, y + 1);
  }

  // Clear visited background pixels and soften immediate 1px boundary halo
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const pos = y * w + x;
      const idx = pos * 4;
      if (visited[pos]) {
        data[idx + 3] = 0;
        continue;
      }

      // Check if adjacent to cleared background (anti-alias white fringe removal)
      let adjBg = false;
      if (x > 0 && visited[pos - 1]) adjBg = true;
      else if (x < w - 1 && visited[pos + 1]) adjBg = true;
      else if (y > 0 && visited[pos - w]) adjBg = true;
      else if (y < h - 1 && visited[pos + w]) adjBg = true;

      if (adjBg) {
        const lum = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
        const sat = Math.max(data[idx], data[idx + 1], data[idx + 2]) - Math.min(data[idx], data[idx + 1], data[idx + 2]);
        if (lum > 185 && sat < 28) {
          const fade = Math.max(0, Math.min(1, (240 - lum) / 55));
          data[idx + 3] = Math.round(data[idx + 3] * fade * 0.55);
        }
      }
    }
  }
}

/**
 * Processes a single bus into a transparent, livery-painted, shadow-grounded canvas data URL.
 */
export async function processBusAsset(bus: BusSpec): Promise<ProcessedBusAsset> {
  const cached = processedBusCache.get(bus.id);
  if (cached) return cached;

  const img = await loadImage(bus.baseImage);
  // Process at crisp catalog resolution (fast load, sharp retina quality)
  const workW = Math.min(1280, img.naturalWidth);
  const workH = Math.round((img.naturalHeight / img.naturalWidth) * workW);

  const workCanvas = document.createElement('canvas');
  workCanvas.width = workW;
  workCanvas.height = workH;
  const ctx = workCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Could not initialize canvas 2D context');
  }

  ctx.save();
  if (bus.flipHorizontal) {
    ctx.translate(workW, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(img, 0, 0, workW, workH);
  ctx.restore();

  const imgData = ctx.getImageData(0, 0, workW, workH);
  const data = imgData.data;

  // 1. Cut out pure white studio background cleanly
  removeStudioBackground(data, workW, workH);

  // 2. Clean faint studio floor shadow below the bus undercarriage & between tyres
  const floorBandStart = Math.round((bus.srcGroundY - 0.068) * workH);
  for (let y = floorBandStart; y < workH; y++) {
    for (let x = 0; x < workW; x++) {
      const idx = (y * workW + x) * 4;
      if (data[idx + 3] > 0) {
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const lum = (r + g + b) / 3;
        const sat = max - min;
        if ((y >= Math.round((bus.srcGroundY - 0.004) * workH) && lum > 110 && sat < 28) || (lum > 165 && sat < 24)) {
          data[idx + 3] = 0;
        }
      }
    }
  }

  // 3. Selective body paint recoloring for distinct livery variants
  if (!bus.paint.useOriginalPaint) {
    const minSat = bus.paint.minSat ?? 0.2;
    const { targetHue, satScale, lightScale } = bus.paint;

    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 20) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const [h, s, l] = rgbToHsl(r, g, b);

      // Keep dark tyres, glass, chrome, silver stripes, and amber marker lamps intact
      const isAmberLamp = h >= 22 && h <= 54 && s > 0.55 && l > 0.42;
      if (s < minSat || l < 0.09 || l > 0.88 || isAmberLamp) continue;

      const newSat = Math.min(0.95, Math.max(0.08, s * satScale));
      const newLight = Math.min(0.82, Math.max(0.08, l * lightScale));
      const [nr, ng, nb] = hslToRgb(targetHue, newSat, newLight);
      data[i] = nr;
      data[i + 1] = ng;
      data[i + 2] = nb;
    }
  }

  ctx.putImageData(imgData, 0, 0);

  // 4. Find tight alpha bounding box
  let minX = workW;
  let minY = workH;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < workH; y++) {
    for (let x = 0; x < workW; x++) {
      if (data[(y * workW + x) * 4 + 3] > 35) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    minX = 0;
    minY = 0;
    maxX = workW - 1;
    maxY = workH - 1;
  }

  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;

  // 5. Compose onto a normalized studio canvas with realistic elliptical shadows (HalvenMotos §11)
  const outW = 1400;
  const outH = 620;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = outW;
  outCanvas.height = outH;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) {
    throw new Error('Could not initialize output canvas 2D context');
  }

  const targetBusW = 1220;
  const scale = targetBusW / cropW;
  const drawW = cropW * scale;
  const drawH = cropH * scale;
  const drawX = (outW - drawW) / 2;
  const groundY = 556;
  const drawY = groundY - drawH;

  // Map original hub coords into output canvas coordinates
  const rawFrontHubX = bus.flipHorizontal ? 1 - bus.srcFrontHubX : bus.srcFrontHubX;
  const rawRearHubX = bus.flipHorizontal ? 1 - bus.srcRearHubX : bus.srcRearHubX;
  const frontHubX = drawX + (rawFrontHubX * workW - minX) * scale;
  const rearHubX = drawX + (rawRearHubX * workW - minX) * scale;
  const hubY = drawY + (bus.srcHubY * workH - minY) * scale;

  const drawEllipticalShadow = (
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    alpha: number
  ) => {
    outCtx.save();
    outCtx.translate(cx, cy);
    outCtx.scale(rx, ry);
    const grad = outCtx.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, `rgba(8, 6, 10, ${alpha})`);
    grad.addColorStop(0.45, `rgba(8, 6, 10, ${alpha * 0.55})`);
    grad.addColorStop(1, 'rgba(8, 6, 10, 0)');
    outCtx.fillStyle = grad;
    outCtx.beginPath();
    outCtx.arc(0, 0, 1, 0, Math.PI * 2);
    outCtx.fill();
    outCtx.restore();
  };

  // Broad ground shadow + core shadow + sharp tyre contacts
  drawEllipticalShadow(outW / 2, groundY - 2, drawW * 0.52, 34, 0.28);
  drawEllipticalShadow(outW / 2, groundY - 1, drawW * 0.41, 20, 0.26);
  drawEllipticalShadow(frontHubX, groundY - 1, 130, 14, 0.72);
  drawEllipticalShadow(rearHubX, groundY - 1, 160, 14, 0.72);

  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = 'high';
  outCtx.drawImage(workCanvas, minX, minY, cropW, cropH, drawX, drawY, drawW, drawH);

  const blob = await new Promise<Blob | null>((resolve) =>
    outCanvas.toBlob((b) => resolve(b), 'image/webp', 0.9)
  );
  const url = blob ? URL.createObjectURL(blob) : outCanvas.toDataURL('image/png');

  const asset: ProcessedBusAsset = {
    busId: bus.id,
    url,
    width: outW,
    height: outH,
    frontHubPctX: (frontHubX / outW) * 100,
    frontHubPctY: (hubY / outH) * 100,
    rearHubPctX: (rearHubX / outW) * 100,
    groundPctY: (groundY / outH) * 100,
  };
  processedBusCache.set(bus.id, asset);
  return asset;
}

/** Pre-processes all 10 buses in lightweight chunks so the first bus shows instantly. */
export async function processAllFleetAssets(
  buses: BusSpec[],
  onProgress?: (busId: string, asset: ProcessedBusAsset) => void
): Promise<Record<string, ProcessedBusAsset>> {
  const result: Record<string, ProcessedBusAsset> = {};
  // Process first 3 immediately (center + immediate peeking neighbors)
  const firstBatch = buses.slice(0, 3);
  await Promise.all(
    firstBatch.map(async (bus) => {
      try {
        const asset = await processBusAsset(bus);
        result[bus.id] = asset;
        onProgress?.(bus.id, asset);
      } catch {
        // Fallback handled in UI
      }
    })
  );

  // Process remaining 7 smoothly without blocking UI thread
  for (const bus of buses.slice(3)) {
    try {
      const asset = await processBusAsset(bus);
      result[bus.id] = asset;
      onProgress?.(bus.id, asset);
    } catch {
      // Fallback handled in UI
    }
  }
  return result;
}
