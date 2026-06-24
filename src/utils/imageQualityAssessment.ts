/**
 * Dhadkan AI Image Quality Assessment System
 * 
 * Real-time assessment of facial photo quality for clinical screening.
 * Checks: brightness, blur, face alignment, lighting uniformity, resolution.
 * 
 * This is critical for:
 * 1. Ensuring biomarker detection accuracy
 * 2. Reducing false positives from poor input
 * 3. Building user trust through quality gating
 */

export interface QualityMetrics {
  overall: number; // 0-100
  brightness: { score: number; status: 'too_dark' | 'good' | 'too_bright' };
  sharpness: { score: number; status: 'blurry' | 'acceptable' | 'sharp' };
  contrast: { score: number; status: 'low' | 'good' | 'high' };
  faceSize: { score: number; status: 'too_small' | 'good' | 'too_large' };
  lighting: { score: number; status: 'uneven' | 'acceptable' | 'uniform' };
  isAcceptable: boolean;
  rejectionReasons: string[];
  suggestions: string[];
}

/**
 * Single, prioritized actionable hint to display live to the user.
 * Order of priority: face presence > lighting > sharpness > framing > centering.
 */
export type LiveHintCode =
  | 'no_face'
  | 'too_dark'
  | 'too_bright'
  | 'uneven_light'
  | 'blurry'
  | 'too_far'
  | 'too_close'
  | 'off_center_left'
  | 'off_center_right'
  | 'off_center_up'
  | 'off_center_down'
  | 'hold_still'
  | 'ready';

export interface LiveHint {
  code: LiveHintCode;
  message: string;
  severity: 'ok' | 'info' | 'warning' | 'error';
}

/**
 * Build the single most important hint to show to the user right now.
 * Hints are intentionally short and actionable.
 */
export function buildLiveHint(
  q: QualityMetrics,
  centerOffset?: { dx: number; dy: number },
  motion?: number
): LiveHint {
  if (q.faceSize.status === 'too_small' && q.faceSize.score < 30) {
    return { code: 'no_face', message: 'Position your face in the frame', severity: 'error' };
  }
  if (q.brightness.status === 'too_dark') {
    return { code: 'too_dark', message: 'Move to brighter light', severity: 'warning' };
  }
  if (q.brightness.status === 'too_bright') {
    return { code: 'too_bright', message: 'Reduce direct light', severity: 'warning' };
  }
  if (q.lighting.status === 'uneven') {
    return { code: 'uneven_light', message: 'Face the light evenly', severity: 'warning' };
  }
  if (q.sharpness.status === 'blurry') {
    return { code: 'blurry', message: 'Hold steady — image is blurry', severity: 'warning' };
  }
  if (motion !== undefined && motion > 14) {
    return { code: 'hold_still', message: 'Hold still', severity: 'info' };
  }
  if (q.faceSize.status === 'too_small') {
    return { code: 'too_far', message: 'Move closer', severity: 'info' };
  }
  if (q.faceSize.status === 'too_large') {
    return { code: 'too_close', message: 'Move slightly back', severity: 'info' };
  }
  if (centerOffset) {
    const { dx, dy } = centerOffset;
    if (Math.abs(dx) > 0.18 || Math.abs(dy) > 0.18) {
      if (Math.abs(dx) >= Math.abs(dy)) {
        return dx > 0
          ? { code: 'off_center_left', message: 'Move slightly left', severity: 'info' }
          : { code: 'off_center_right', message: 'Move slightly right', severity: 'info' };
      }
      return dy > 0
        ? { code: 'off_center_up', message: 'Move slightly up', severity: 'info' }
        : { code: 'off_center_down', message: 'Move slightly down', severity: 'info' };
    }
  }
  return { code: 'ready', message: 'Looks good — hold steady', severity: 'ok' };
}

/**
 * Estimate the centroid of skin-tone pixels to derive face centering offset.
 * Returns dx, dy in normalized coords (-0.5..0.5). 0,0 = centered.
 */
export function estimateFaceCenter(canvas: HTMLCanvasElement): { dx: number; dy: number; coverage: number } {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { dx: 0, dy: 0, coverage: 0 };
  const { width, height } = canvas;
  const data = ctx.getImageData(0, 0, width, height).data;
  let sx = 0, sy = 0, n = 0;
  for (let y = 0; y < height; y += 4) {
    for (let x = 0; x < width; x += 4) {
      const i = (y * width + x) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      if (r > 50 && g > 30 && b > 15 && r > g && r > b && r - b > 15 && Math.abs(r - g) > 10) {
        sx += x; sy += y; n++;
      }
    }
  }
  if (n < 30) return { dx: 0, dy: 0, coverage: 0 };
  const cx = sx / n, cy = sy / n;
  return {
    dx: cx / width - 0.5,
    dy: cy / height - 0.5,
    coverage: n / ((width / 4) * (height / 4)),
  };
}

/**
 * Compute a simple inter-frame motion score from two grayscale samples.
 * Both buffers must be the same length. Higher = more motion.
 */
export function computeMotion(prev: Uint8ClampedArray | null, curr: Uint8ClampedArray): number {
  if (!prev || prev.length !== curr.length) return 0;
  let sum = 0;
  const step = 4; // sub-sample
  let count = 0;
  for (let i = 0; i < curr.length; i += 4 * step) {
    const gp = prev[i] * 0.299 + prev[i + 1] * 0.587 + prev[i + 2] * 0.114;
    const gc = curr[i] * 0.299 + curr[i + 1] * 0.587 + curr[i + 2] * 0.114;
    sum += Math.abs(gp - gc);
    count++;
  }
  return count > 0 ? sum / count : 0;
}

/**
 * Lightweight white-balance + contrast normalization on the canvas in place.
 * Used as a preprocessing step on the captured frame before downstream analysis.
 */
export function normalizeCapturedFrame(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { width, height } = canvas;
  const img = ctx.getImageData(0, 0, width, height);
  const d = img.data;
  // Gray-world white balance
  let sr = 0, sg = 0, sb = 0, n = 0;
  for (let i = 0; i < d.length; i += 16) {
    sr += d[i]; sg += d[i + 1]; sb += d[i + 2]; n++;
  }
  const ar = sr / n, ag = sg / n, ab = sb / n;
  const avg = (ar + ag + ab) / 3;
  const kr = avg / Math.max(1, ar);
  const kg = avg / Math.max(1, ag);
  const kb = avg / Math.max(1, ab);
  // Find percentile clip values for contrast stretch
  const hist = new Uint32Array(256);
  for (let i = 0; i < d.length; i += 4) {
    const y = (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) | 0;
    hist[y]++;
  }
  const total = d.length / 4;
  const lowT = total * 0.01, highT = total * 0.99;
  let acc = 0, lo = 0, hi = 255;
  for (let i = 0; i < 256; i++) { acc += hist[i]; if (acc >= lowT) { lo = i; break; } }
  acc = 0;
  for (let i = 255; i >= 0; i--) { acc += hist[i]; if (acc >= total - highT) { hi = i; break; } }
  const range = Math.max(1, hi - lo);
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i] * kr, g = d[i + 1] * kg, b = d[i + 2] * kb;
    r = ((r - lo) / range) * 255;
    g = ((g - lo) / range) * 255;
    b = ((b - lo) / range) * 255;
    d[i] = Math.max(0, Math.min(255, r));
    d[i + 1] = Math.max(0, Math.min(255, g));
    d[i + 2] = Math.max(0, Math.min(255, b));
  }
  ctx.putImageData(img, 0, 0);
}

export class ImageQualityAssessor {
  /**
   * Assess image quality from a canvas or video frame.
   * Uses lightweight pixel-level analysis suitable for real-time use.
   */
  static assessFromCanvas(canvas: HTMLCanvasElement): QualityMetrics {
    const ctx = canvas.getContext('2d');
    if (!ctx) return this.getDefaultMetrics();

    const width = canvas.width;
    const height = canvas.height;
    const imageData = ctx.getImageData(0, 0, width, height);
    const pixels = imageData.data;

    const brightness = this.assessBrightness(pixels);
    const sharpness = this.assessSharpness(pixels, width, height);
    const contrast = this.assessContrast(pixels);
    const faceSize = this.assessFaceSize(pixels, width, height);
    const lighting = this.assessLightingUniformity(pixels, width, height);

    const overall = Math.round(
      brightness.score * 0.20 +
      sharpness.score * 0.30 +
      contrast.score * 0.15 +
      faceSize.score * 0.20 +
      lighting.score * 0.15
    );

    const rejectionReasons: string[] = [];
    const suggestions: string[] = [];

    if (brightness.status === 'too_dark') {
      rejectionReasons.push('Image too dark');
      suggestions.push('Move to a brighter area or turn on a light');
    }
    if (brightness.status === 'too_bright') {
      rejectionReasons.push('Image overexposed');
      suggestions.push('Avoid direct sunlight or reduce lighting');
    }
    if (sharpness.status === 'blurry') {
      rejectionReasons.push('Image is blurry');
      suggestions.push('Hold the camera steady and ensure focus');
    }
    if (faceSize.status === 'too_small') {
      suggestions.push('Move closer to the camera');
    }
    if (lighting.status === 'uneven') {
      suggestions.push('Face the light source directly for even illumination');
    }

    return {
      overall,
      brightness,
      sharpness,
      contrast,
      faceSize,
      lighting,
      isAcceptable: overall >= 45 && rejectionReasons.length === 0,
      rejectionReasons,
      suggestions
    };
  }

  /**
   * Assess from a File object (for upload mode)
   */
  static async assessFromFile(file: File): Promise<QualityMetrics> {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        // Use a smaller size for analysis efficiency
        const maxDim = 400;
        const scale = Math.min(maxDim / img.width, maxDim / img.height, 1);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(this.assessFromCanvas(canvas));
        } else {
          resolve(this.getDefaultMetrics());
        }
      };
      img.onerror = () => resolve(this.getDefaultMetrics());
      img.src = URL.createObjectURL(file);
    });
  }

  private static assessBrightness(pixels: Uint8ClampedArray): QualityMetrics['brightness'] {
    let totalBrightness = 0;
    const pixelCount = pixels.length / 4;
    
    for (let i = 0; i < pixels.length; i += 4) {
      totalBrightness += (pixels[i] * 0.299 + pixels[i + 1] * 0.587 + pixels[i + 2] * 0.114);
    }
    
    const avgBrightness = totalBrightness / pixelCount;
    
    let status: 'too_dark' | 'good' | 'too_bright';
    let score: number;
    
    if (avgBrightness < 60) {
      status = 'too_dark';
      score = Math.round((avgBrightness / 60) * 50);
    } else if (avgBrightness > 210) {
      status = 'too_bright';
      score = Math.round(((255 - avgBrightness) / 45) * 50);
    } else {
      status = 'good';
      // Peak score at ~130
      const distFromIdeal = Math.abs(avgBrightness - 130);
      score = Math.round(100 - (distFromIdeal / 80) * 30);
    }
    
    return { score: Math.max(0, Math.min(100, score)), status };
  }

  private static assessSharpness(pixels: Uint8ClampedArray, width: number, height: number): QualityMetrics['sharpness'] {
    // Laplacian-based edge detection for sharpness estimation
    let edgeSum = 0;
    let count = 0;
    
    const getGray = (x: number, y: number) => {
      const idx = (y * width + x) * 4;
      return pixels[idx] * 0.299 + pixels[idx + 1] * 0.587 + pixels[idx + 2] * 0.114;
    };
    
    // Sample center region (face area) for sharpness
    const startX = Math.floor(width * 0.2);
    const endX = Math.floor(width * 0.8);
    const startY = Math.floor(height * 0.15);
    const endY = Math.floor(height * 0.75);
    
    for (let y = startY + 1; y < endY - 1; y += 2) {
      for (let x = startX + 1; x < endX - 1; x += 2) {
        const center = getGray(x, y);
        const laplacian = Math.abs(
          getGray(x - 1, y) + getGray(x + 1, y) +
          getGray(x, y - 1) + getGray(x, y + 1) -
          4 * center
        );
        edgeSum += laplacian;
        count++;
      }
    }
    
    const avgEdge = count > 0 ? edgeSum / count : 0;
    
    let status: 'blurry' | 'acceptable' | 'sharp';
    let score: number;
    
    if (avgEdge < 3) {
      status = 'blurry';
      score = Math.round((avgEdge / 3) * 40);
    } else if (avgEdge < 8) {
      status = 'acceptable';
      score = Math.round(40 + ((avgEdge - 3) / 5) * 30);
    } else {
      status = 'sharp';
      score = Math.round(Math.min(100, 70 + ((avgEdge - 8) / 12) * 30));
    }
    
    return { score: Math.max(0, Math.min(100, score)), status };
  }

  private static assessContrast(pixels: Uint8ClampedArray): QualityMetrics['contrast'] {
    let min = 255;
    let max = 0;
    
    for (let i = 0; i < pixels.length; i += 4) {
      const gray = pixels[i] * 0.299 + pixels[i + 1] * 0.587 + pixels[i + 2] * 0.114;
      if (gray < min) min = gray;
      if (gray > max) max = gray;
    }
    
    const contrastRange = max - min;
    
    let status: 'low' | 'good' | 'high';
    let score: number;
    
    if (contrastRange < 80) {
      status = 'low';
      score = Math.round((contrastRange / 80) * 50);
    } else if (contrastRange > 230) {
      status = 'high';
      score = 75;
    } else {
      status = 'good';
      score = Math.round(50 + ((contrastRange - 80) / 150) * 50);
    }
    
    return { score: Math.max(0, Math.min(100, score)), status };
  }

  private static assessFaceSize(pixels: Uint8ClampedArray, width: number, height: number): QualityMetrics['faceSize'] {
    // Estimate face size by checking skin-tone pixel density in center region
    let skinPixels = 0;
    const centerX = width / 2;
    const centerY = height / 2;
    const checkRadius = Math.min(width, height) * 0.35;
    let totalChecked = 0;
    
    for (let y = 0; y < height; y += 3) {
      for (let x = 0; x < width; x += 3) {
        const dx = x - centerX;
        const dy = y - centerY;
        if (dx * dx + dy * dy > checkRadius * checkRadius) continue;
        
        totalChecked++;
        const idx = (y * width + x) * 4;
        const r = pixels[idx], g = pixels[idx + 1], b = pixels[idx + 2];
        
        // Simple skin tone detection (works across skin tones)
        if (r > 50 && g > 30 && b > 15 &&
            r > g && r > b &&
            Math.abs(r - g) > 10 &&
            r - b > 15) {
          skinPixels++;
        }
      }
    }
    
    const skinRatio = totalChecked > 0 ? skinPixels / totalChecked : 0;
    
    let status: 'too_small' | 'good' | 'too_large';
    let score: number;
    
    if (skinRatio < 0.15) {
      status = 'too_small';
      score = Math.round((skinRatio / 0.15) * 50);
    } else if (skinRatio > 0.7) {
      status = 'too_large';
      score = 65;
    } else {
      status = 'good';
      score = Math.round(60 + ((skinRatio - 0.15) / 0.55) * 40);
    }
    
    return { score: Math.max(0, Math.min(100, score)), status };
  }

  private static assessLightingUniformity(pixels: Uint8ClampedArray, width: number, height: number): QualityMetrics['lighting'] {
    // Divide image into quadrants, compare brightness
    const quadrants = [0, 0, 0, 0];
    const counts = [0, 0, 0, 0];
    const midX = width / 2;
    const midY = height / 2;
    
    for (let y = 0; y < height; y += 4) {
      for (let x = 0; x < width; x += 4) {
        const idx = (y * width + x) * 4;
        const gray = pixels[idx] * 0.299 + pixels[idx + 1] * 0.587 + pixels[idx + 2] * 0.114;
        const q = (y < midY ? 0 : 2) + (x < midX ? 0 : 1);
        quadrants[q] += gray;
        counts[q]++;
      }
    }
    
    const avgQuadrants = quadrants.map((sum, i) => counts[i] > 0 ? sum / counts[i] : 128);
    const overallAvg = avgQuadrants.reduce((a, b) => a + b, 0) / 4;
    const maxDeviation = Math.max(...avgQuadrants.map(q => Math.abs(q - overallAvg)));
    
    let status: 'uneven' | 'acceptable' | 'uniform';
    let score: number;
    
    if (maxDeviation > 40) {
      status = 'uneven';
      score = Math.round(Math.max(20, 60 - (maxDeviation - 40)));
    } else if (maxDeviation > 20) {
      status = 'acceptable';
      score = Math.round(60 + ((40 - maxDeviation) / 20) * 20);
    } else {
      status = 'uniform';
      score = Math.round(80 + ((20 - maxDeviation) / 20) * 20);
    }
    
    return { score: Math.max(0, Math.min(100, score)), status };
  }

  private static getDefaultMetrics(): QualityMetrics {
    return {
      overall: 60,
      brightness: { score: 60, status: 'good' },
      sharpness: { score: 60, status: 'acceptable' },
      contrast: { score: 60, status: 'good' },
      faceSize: { score: 60, status: 'good' },
      lighting: { score: 60, status: 'acceptable' },
      isAcceptable: true,
      rejectionReasons: [],
      suggestions: []
    };
  }
}
