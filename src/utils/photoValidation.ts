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

    // File size validation - now more lenient with AI upscaling
    const maxSize = 100 * 1024 * 1024; // 100MB maximum
    
    if (file.size > maxSize) {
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
      
      if (megapixels < 1) {
        issues.push({
          type: 'error',
          message: `Resolution too low: ${megapixels.toFixed(1)}MP. Minimum 1MP required for AI enhancement.`,
          field: 'resolution'
        });
        qualityScore -= 30;
      } else if (megapixels < 5) {
        issues.push({
          type: 'info',
          message: `Low resolution detected: ${megapixels.toFixed(1)}MP. AI enhancement will upscale to clinical grade (20MP+).`,
          field: 'resolution'
        });
        qualityScore -= 5;
      } else if (megapixels < 20) {
        issues.push({
          type: 'info',
          message: `Good resolution: ${megapixels.toFixed(1)}MP. AI enhancement will optimize for clinical analysis.`,
          field: 'resolution'
        });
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
      isValid: qualityScore >= 50 && !issues.some(i => i.type === 'error'),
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
    
    if (qualityScore < 70) {
      recommendations.push('AI enhancement will optimize your photo for clinical analysis');
    }
    
    if (issues.some(i => i.field === 'format')) {
      recommendations.push('Use JPEG or PNG format from any camera or smartphone');
    }
    
    if (issues.some(i => i.field === 'resolution')) {
      recommendations.push('Any camera quality accepted - AI will enhance to clinical grade');
      recommendations.push('Ensure adequate lighting for best AI enhancement results');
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