import { pipeline, env } from '@huggingface/transformers';

// Configure transformers.js
env.allowLocalModels = false;
env.useBrowserCache = true;

const TARGET_MEGAPIXELS = 20;
const MAX_DIMENSION = 5000;

export interface UpscalingResult {
  upscaledBlob: Blob;
  originalMegapixels: number;
  finalMegapixels: number;
  upscaleRatio: number;
  processingTime: number;
}

export class ImageUpscaler {
  private static upscaler: any = null;

  static async initializeUpscaler() {
    if (!this.upscaler) {
      try {
        console.log('Initializing AI upscaling model...');
        this.upscaler = await pipeline('image-to-image', 'Xenova/swin2SR-classical-sr-x2-64', {
          device: 'webgpu',
        });
        console.log('AI upscaling model loaded successfully');
      } catch (error) {
        console.warn('WebGPU not available, falling back to CPU:', error);
        this.upscaler = await pipeline('image-to-image', 'Xenova/swin2SR-classical-sr-x2-64', {
          device: 'cpu',
        });
      }
    }
    return this.upscaler;
  }

  static async upscaleImage(file: File, onProgress?: (progress: number) => void): Promise<UpscalingResult> {
    const startTime = Date.now();
    
    try {
      onProgress?.(10);
      
      // Load and analyze original image
      const originalDimensions = await this.getImageDimensions(file);
      const originalMegapixels = (originalDimensions.width * originalDimensions.height) / 1000000;
      
      onProgress?.(20);
      
      // Check if upscaling is needed
      if (originalMegapixels >= TARGET_MEGAPIXELS) {
        console.log(`Image already meets quality requirements: ${originalMegapixels.toFixed(1)}MP`);
        return {
          upscaledBlob: file,
          originalMegapixels,
          finalMegapixels: originalMegapixels,
          upscaleRatio: 1,
          processingTime: Date.now() - startTime
        };
      }

      onProgress?.(30);
      
      // Calculate required upscale ratio to reach TARGET_MEGAPIXELS
      const targetPixels = TARGET_MEGAPIXELS * 1000000;
      const currentPixels = originalDimensions.width * originalDimensions.height;
      let requiredRatio = Math.sqrt(targetPixels / currentPixels);
      
      // Add a small buffer to ensure we reach at least 20MP
      requiredRatio = requiredRatio * 1.02; // 2% buffer to account for rounding
      
      // Ensure we don't exceed maximum dimensions
      const maxDimensionRatio = MAX_DIMENSION / Math.max(originalDimensions.width, originalDimensions.height);
      const upscaleRatio = Math.min(requiredRatio, maxDimensionRatio);
      
      console.log(`Upscaling from ${originalMegapixels.toFixed(1)}MP by ${upscaleRatio.toFixed(2)}x to reach ${TARGET_MEGAPIXELS}MP target`);
      
      onProgress?.(40);
      
      // Convert file to image element
      const imageElement = await this.fileToImage(file);
      
      onProgress?.(50);
      
      // Skip AI upscaling if image is too large to prevent hanging
      const isLargeImage = originalDimensions.width * originalDimensions.height > 16000000; // 16MP threshold
      let upscaledBlob: Blob;
      
      if (isLargeImage || upscaleRatio < 1.5) {
        // Use fast canvas upscaling for large images or small ratios
        console.log('Using fast canvas upscaling for performance');
        upscaledBlob = await this.canvasUpscale(imageElement, upscaleRatio);
        onProgress?.(90);
      } else if (upscaleRatio > 2) {
        // Multi-stage upscaling for large ratios
        upscaledBlob = await this.multiStageUpscale(imageElement, upscaleRatio, onProgress);
      } else {
        // Single-stage AI upscaling for moderate ratios
        upscaledBlob = await this.aiUpscale(imageElement, upscaleRatio, onProgress);
      }
      
      onProgress?.(95);
      
      // Calculate final megapixels
      const finalDimensions = await this.getImageDimensionsFromBlob(upscaledBlob);
      const finalMegapixels = (finalDimensions.width * finalDimensions.height) / 1000000;
      
      onProgress?.(100);
      
      console.log(`Upscaling complete: ${originalMegapixels.toFixed(1)}MP → ${finalMegapixels.toFixed(1)}MP`);
      
      return {
        upscaledBlob,
        originalMegapixels,
        finalMegapixels,
        upscaleRatio,
        processingTime: Date.now() - startTime
      };
      
    } catch (error) {
      console.error('AI upscaling failed, using fallback:', error);
      return this.fallbackUpscale(file, onProgress);
    }
  }

  private static async aiUpscale(imageElement: HTMLImageElement, ratio: number, onProgress?: (progress: number) => void): Promise<Blob> {
    try {
      await this.initializeUpscaler();
      onProgress?.(60);
      
      // Convert image element to canvas first
      const inputCanvas = document.createElement('canvas');
      const inputCtx = inputCanvas.getContext('2d')!;
      inputCanvas.width = imageElement.naturalWidth;
      inputCanvas.height = imageElement.naturalHeight;
      inputCtx.drawImage(imageElement, 0, 0);
      
      onProgress?.(70);
      
      // AI super-resolution using canvas
      const result = await this.upscaler(inputCanvas);
      
      onProgress?.(85);
      
      // Create output canvas with target size
      const outputCanvas = document.createElement('canvas');
      const outputCtx = outputCanvas.getContext('2d')!;
      outputCanvas.width = Math.round(imageElement.naturalWidth * ratio);
      outputCanvas.height = Math.round(imageElement.naturalHeight * ratio);
      
      // Draw AI-upscaled result to target size
      outputCtx.drawImage(result, 0, 0, outputCanvas.width, outputCanvas.height);
      
      return new Promise((resolve) => {
        outputCanvas.toBlob((blob) => {
          resolve(blob!);
        }, 'image/jpeg', 0.95);
      });
      
    } catch (error) {
      console.warn('AI upscaling failed, using canvas fallback:', error);
      return this.canvasUpscale(imageElement, ratio);
    }
  }

  private static async multiStageUpscale(imageElement: HTMLImageElement, totalRatio: number, onProgress?: (progress: number) => void): Promise<Blob> {
    let currentImage = imageElement;
    let currentRatio = 1;
    const stages = Math.ceil(Math.log2(totalRatio));
    
    for (let stage = 0; stage < stages && currentRatio < totalRatio; stage++) {
      const stageRatio = Math.min(2, totalRatio / currentRatio);
      const progressStart = 50 + (stage / stages) * 35;
      const progressEnd = 50 + ((stage + 1) / stages) * 35;
      
      onProgress?.(progressStart);
      
      const blob = await this.aiUpscale(currentImage, stageRatio, (p) => {
        onProgress?.(progressStart + (p / 100) * (progressEnd - progressStart));
      });
      
      currentImage = await this.blobToImage(blob);
      currentRatio *= stageRatio;
    }
    
    return this.imageToBlob(currentImage);
  }

  private static async fallbackUpscale(file: File, onProgress?: (progress: number) => void): Promise<UpscalingResult> {
    const startTime = Date.now();
    
    onProgress?.(50);
    
    const imageElement = await this.fileToImage(file);
    const originalDimensions = { width: imageElement.naturalWidth, height: imageElement.naturalHeight };
    const originalMegapixels = (originalDimensions.width * originalDimensions.height) / 1000000;
    
    onProgress?.(70);
    
    // Calculate upscale ratio to reach TARGET_MEGAPIXELS
    const targetPixels = TARGET_MEGAPIXELS * 1000000;
    const currentPixels = originalDimensions.width * originalDimensions.height;
    const requiredRatio = Math.sqrt(targetPixels / currentPixels);
    const upscaleRatio = Math.min(requiredRatio, MAX_DIMENSION / Math.max(originalDimensions.width, originalDimensions.height));
    
    const upscaledBlob = await this.canvasUpscale(imageElement, upscaleRatio);
    
    onProgress?.(90);
    
    const finalDimensions = await this.getImageDimensionsFromBlob(upscaledBlob);
    const finalMegapixels = (finalDimensions.width * finalDimensions.height) / 1000000;
    
    onProgress?.(100);
    
    return {
      upscaledBlob,
      originalMegapixels,
      finalMegapixels,
      upscaleRatio,
      processingTime: Date.now() - startTime
    };
  }

  private static async canvasUpscale(imageElement: HTMLImageElement, ratio: number): Promise<Blob> {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    
    canvas.width = Math.round(imageElement.naturalWidth * ratio);
    canvas.height = Math.round(imageElement.naturalHeight * ratio);
    
    // Use high-quality scaling
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    
    ctx.drawImage(imageElement, 0, 0, canvas.width, canvas.height);
    
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        resolve(blob!);
      }, 'image/jpeg', 0.95);
    });
  }

  private static fileToImage(file: File): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }

  private static blobToImage(blob: Blob): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = URL.createObjectURL(blob);
    });
  }

  private static imageToBlob(imageElement: HTMLImageElement): Promise<Blob> {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    
    canvas.width = imageElement.width;
    canvas.height = imageElement.height;
    ctx.drawImage(imageElement, 0, 0);
    
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        resolve(blob!);
      }, 'image/jpeg', 0.95);
    });
  }

  private static getImageDimensions(file: File): Promise<{width: number, height: number}> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        resolve({
          width: img.naturalWidth,
          height: img.naturalHeight
        });
      };
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }

  private static getImageDimensionsFromBlob(blob: Blob): Promise<{width: number, height: number}> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        resolve({
          width: img.naturalWidth,
          height: img.naturalHeight
        });
      };
      img.onerror = reject;
      img.src = URL.createObjectURL(blob);
    });
  }
}