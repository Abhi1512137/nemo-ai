export interface ValidationResult {
  isValid: boolean;
  issues: ValidationIssue[];
  qualityScore: number;
  megapixels: number;
  recommendations: string[];
}

export interface ValidationIssue {
  type: 'error' | 'warning' | 'info';
  message: string;
  field?: string;
}

export class PhotoValidator {
  static async validatePhoto(file: File, slotType: string): Promise<ValidationResult> {
    const issues: ValidationIssue[] = [];
    let qualityScore = 100;
    let megapixels = 0;
    
    // File format validation
    const validFormats = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!validFormats.includes(file.type)) {
      issues.push({
        type: 'error',
        message: 'Invalid file format. Only JPEG and PNG are accepted for clinical analysis.',
        field: 'format'
      });
      qualityScore -= 30;
    }

    // File size validation (research protocol requirements)
    const minSize = 8 * 1024 * 1024; // 8MB minimum for high resolution
    const maxSize = 100 * 1024 * 1024; // 100MB maximum
    
    if (file.size < minSize) {
      issues.push({
        type: 'error',
        message: 'File size too small. High-resolution images (>20MP) required for clinical accuracy.',
        field: 'size'
      });
      qualityScore -= 40;
    } else if (file.size > maxSize) {
      issues.push({
        type: 'error',
        message: 'File size too large. Maximum 100MB allowed.',
        field: 'size'
      });
      qualityScore -= 20;
    }

    // Image resolution validation
    try {
      const dimensions = await this.getImageDimensions(file);
      megapixels = (dimensions.width * dimensions.height) / 1000000;
      
      if (megapixels < 20) {
        issues.push({
          type: 'error',
          message: `Resolution insufficient: ${megapixels.toFixed(1)}MP. Research protocol requires minimum 20MP for accurate CAD detection.`,
          field: 'resolution'
        });
        qualityScore -= 50;
      } else if (megapixels < 25) {
        issues.push({
          type: 'warning',
          message: `Resolution adequate but not optimal: ${megapixels.toFixed(1)}MP. Consider using higher resolution for best results.`,
          field: 'resolution'
        });
        qualityScore -= 10;
      }

      // Aspect ratio validation
      const aspectRatio = dimensions.width / dimensions.height;
      if (slotType !== 'top' && (aspectRatio < 0.7 || aspectRatio > 1.5)) {
        issues.push({
          type: 'warning',
          message: 'Unusual aspect ratio detected. Ensure proper facial framing according to protocol.',
          field: 'composition'
        });
        qualityScore -= 15;
      }

    } catch (error) {
      issues.push({
        type: 'error',
        message: 'Unable to process image. Please ensure file is not corrupted.',
        field: 'processing'
      });
      qualityScore -= 30;
    }

    // Slot-specific validation
    if (slotType === 'frontal') {
      issues.push({
        type: 'info',
        message: 'Ensure subject is looking directly at camera with neutral expression.',
        field: 'composition'
      });
    } else if (slotType.includes('60')) {
      issues.push({
        type: 'info',
        message: 'Verify exact 60-degree angle for optimal profile analysis.',
        field: 'composition'
      });
    } else if (slotType === 'top') {
      issues.push({
        type: 'info',
        message: 'Ensure clear view of scalp and hair pattern from directly above.',
        field: 'composition'
      });
    }

    const recommendations = this.generateRecommendations(issues, qualityScore, slotType);
    
    return {
      isValid: qualityScore >= 70 && !issues.some(i => i.type === 'error'),
      issues,
      qualityScore: Math.max(0, qualityScore),
      megapixels,
      recommendations
    };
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

  private static generateRecommendations(issues: ValidationIssue[], qualityScore: number, slotType: string): string[] {
    const recommendations: string[] = [];
    
    if (qualityScore < 80) {
      recommendations.push('Consider retaking photo with higher quality camera (>20MP recommended)');
    }
    
    if (issues.some(i => i.field === 'format')) {
      recommendations.push('Use JPEG or PNG format from a professional camera or high-end smartphone');
    }
    
    if (issues.some(i => i.field === 'resolution')) {
      recommendations.push('Enable highest quality settings on your camera/phone');
      recommendations.push('Ensure adequate lighting to avoid noise/grain');
    }
    
    if (slotType === 'frontal') {
      recommendations.push('Position subject directly facing camera at eye level');
      recommendations.push('Remove glasses, jewelry, and pull hair back from face');
    } else if (slotType.includes('60')) {
      recommendations.push('Use angle guide or protractor to ensure exact 60-degree rotation');
      recommendations.push('Maintain same distance from camera as frontal shot');
    } else if (slotType === 'top') {
      recommendations.push('Position camera directly above subject\'s head');
      recommendations.push('Ensure adequate lighting to show scalp and hair details');
    }
    
    return recommendations;
  }

  static calculateOverallQuality(validationResults: ValidationResult[]): number {
    if (validationResults.length === 0) return 0;
    
    const validResults = validationResults.filter(r => r.isValid);
    if (validResults.length === 0) return 0;
    
    const avgQuality = validResults.reduce((sum, r) => sum + r.qualityScore, 0) / validResults.length;
    
    // Bonus for complete set
    if (validResults.length === 4) {
      return Math.min(100, avgQuality + 10);
    }
    
    return avgQuality;
  }
}