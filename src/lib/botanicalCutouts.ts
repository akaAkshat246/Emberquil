// Exact paths from generate_image batch
export const REAL_BOTANICAL_SOURCES = {
  crimsonRose: '/src/assets/images/flower_crimson_rose_1798719199790.jpg',
  ivoryPeony: '/src/assets/images/flower_ivory_peony_1798719198909.jpg',
  blueDelphinium: '/src/assets/images/flower_blue_delphinium_1798719200718.jpg',
  goldRanunculus: '/src/assets/images/flower_gold_ranunculus_1798719200207.jpg',
  eucalyptusHolly: '/src/assets/images/flower_eucalyptus_holly_1798719200701.jpg',
  parchmentBg: '/src/assets/images/hogwarts_parchment_bg_1798719201823.jpg',
} as const;

export type RealBloomTint =
  | 'none'
  | 'plum'
  | 'blush'
  | 'lavender'
  | 'champagne'
  | 'frost';

interface Rgb {
  r: number;
  g: number;
  b: number;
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
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }
  return [h * 360, s, l];
}

function hslToRgb(h: number, s: number, l: number): Rgb {
  const hn = ((h % 360) + 360) % 360 / 360;
  if (s === 0) {
    const v = Math.round(l * 255);
    return { r: v, g: v, b: v };
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  };
}

function isGreenFoliage(h: number, s: number): boolean {
  return h >= 68 && h <= 178 && s > 0.14;
}

function applyBloomTint(r: number, g: number, b: number, tint: RealBloomTint): Rgb {
  if (tint === 'none') return { r, g, b };
  const [h, s, l] = rgbToHsl(r, g, b);

  // Preserve green stems and leaves for floral color shifts
  if (tint !== 'frost' && isGreenFoliage(h, s)) {
    return { r, g, b };
  }

  if (tint === 'plum') {
    if (h < 35 || h > 315) {
      return hslToRgb(292 + (h > 315 ? (h - 340) * 0.4 : h * 0.35), Math.min(0.68, s * 0.75), l * 0.88);
    }
  } else if (tint === 'blush') {
    if (h < 35 || h > 315) {
      return hslToRgb(350 + (h > 315 ? (h - 350) * 0.3 : h * 0.2), Math.min(0.56, s * 0.6), Math.min(0.84, l * 1.48 + 0.12));
    }
  } else if (tint === 'lavender') {
    if (h >= 195 && h <= 265 && s > 0.18) {
      return hslToRgb(h + 44, Math.min(0.58, s * 0.72), Math.min(0.78, l * 1.12));
    }
  } else if (tint === 'champagne') {
    return hslToRgb(36, Math.min(0.52, Math.max(0.18, s + 0.16)), Math.min(0.92, l * 0.96));
  } else if (tint === 'frost') {
    // Cool silvery frost on foliage & berries
    return hslToRgb(165, s * 0.36, Math.min(0.86, l * 1.14));
  }

  return { r, g, b };
}

const cutoutCache = new Map<string, Promise<string>>();
const imageElementCache = new Map<string, Promise<HTMLImageElement>>();

function removeStudioBackground(
  img: HTMLImageElement,
  tint: RealBloomTint,
  toleranceHard = 24,
  toleranceSoft = 42,
): string {
  const maxHeight = 620;
  const scale = Math.min(1, maxHeight / Math.max(img.naturalHeight, 1));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return img.src;

  ctx.drawImage(img, 0, 0, w, h);
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // Sample average studio corner background color
  const samples: Rgb[] = [
    { r: data[0], g: data[1], b: data[2] },
    { r: data[(w - 1) * 4], g: data[(w - 1) * 4 + 1], b: data[(w - 1) * 4 + 2] },
    { r: data[((h - 1) * w) * 4], g: data[((h - 1) * w) * 4 + 1], b: data[((h - 1) * w) * 4 + 2] },
    { r: data[((h - 1) * w + (w - 1)) * 4], g: data[((h - 1) * w + (w - 1)) * 4 + 1], b: data[((h - 1) * w + (w - 1)) * 4 + 2] },
  ];
  const bg: Rgb = {
    r: Math.round(samples.reduce((a, p) => a + p.r, 0) / samples.length),
    g: Math.round(samples.reduce((a, p) => a + p.g, 0) / samples.length),
    b: Math.round(samples.reduce((a, p) => a + p.b, 0) / samples.length),
  };

  const pixelDist = (idx: number) => {
    const dr = data[idx] - bg.r;
    const dg = data[idx + 1] - bg.g;
    const db = data[idx + 2] - bg.b;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  };

  const pixelChroma = (idx: number) => {
    const max = Math.max(data[idx], data[idx + 1], data[idx + 2]);
    const min = Math.min(data[idx], data[idx + 1], data[idx + 2]);
    return max - min;
  };

  // BFS flood fill from all border pixels so interior white/ivory petals remain 100% solid
  const total = w * h;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const enqueue = (x: number, y: number) => {
    const pos = y * w + x;
    if (visited[pos]) return;
    visited[pos] = 1;
    queue[tail++] = pos;
  };

  for (let x = 0; x < w; x++) {
    enqueue(x, 0);
    enqueue(x, h - 1);
  }
  for (let y = 1; y < h - 1; y++) {
    enqueue(0, y);
    enqueue(w - 1, y);
  }

  while (head < tail) {
    const pos = queue[head++];
    const idx = pos * 4;
    const dist = pixelDist(idx);
    const chroma = pixelChroma(idx);

    const isNeutralLight = dist < toleranceSoft && chroma < 24;
    if (!isNeutralLight) continue;

    if (dist <= toleranceHard && chroma < 16) {
      data[idx + 3] = 0;
    } else {
      const ratio = Math.max(0, Math.min(1, (dist - toleranceHard) / (toleranceSoft - toleranceHard)));
      const alpha = Math.round(ratio * ratio * 255);
      data[idx + 3] = Math.min(data[idx + 3], alpha);
    }

    const x = pos % w;
    const y = (pos - x) / w;
    if (x > 0) enqueue(x - 1, y);
    if (x + 1 < w) enqueue(x + 1, y);
    if (y > 0) enqueue(x, y - 1);
    if (y + 1 < h) enqueue(x, y + 1);
  }

  // Apply gentle color de-fringe on border pixels + optional realistic bloom tint
  for (let i = 0; i < total; i++) {
    const idx = i * 4;
    const a = data[idx + 3];
    if (a === 0) continue;

    if (tint !== 'none') {
      const shifted = applyBloomTint(data[idx], data[idx + 1], data[idx + 2], tint);
      data[idx] = shifted.r;
      data[idx + 1] = shifted.g;
      data[idx + 2] = shifted.b;
    }

    // Subtle edge darkening to eliminate bright white halos against dark wraps
    if (a < 235) {
      const factor = 0.76 + (a / 255) * 0.24;
      data[idx] = Math.round(data[idx] * factor);
      data[idx + 1] = Math.round(data[idx + 1] * factor);
      data[idx + 2] = Math.round(data[idx + 2] * factor);
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas.toDataURL('image/png');
}

export function getBotanicalCutout(
  src: string,
  tint: RealBloomTint = 'none',
  tight = false,
): Promise<string> {
  const key = `${src}::${tint}::${tight ? 't' : 'n'}`;
  const existing = cutoutCache.get(key);
  if (existing) return existing;

  const promise = new Promise<string>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        // Ivory peony uses tighter tolerance so delicate cream petals stay crisp
        const dataUrl = removeStudioBackground(
          img,
          tint,
          tight ? 16 : 24,
          tight ? 30 : 44,
        );
        resolve(dataUrl);
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });

  cutoutCache.set(key, promise);
  return promise;
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  const existing = imageElementCache.get(src);
  if (existing) return existing;

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

  imageElementCache.set(src, promise);
  return promise;
}
