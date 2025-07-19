// Medical-grade validation utilities for clinical accuracy

export interface MedicalQualityMetrics {
  overallScore: number;
  clinicalCompliance: boolean;
  dataIntegrity: number;
  processingReliability: number;
  uncertaintyQuantification: number;
}

export interface QualityGate {
  gateType: 'critical' | 'warning' | 'info';
  message: string;
  passed: boolean;
  impact: 'high' | 'medium' | 'low';
}

export class MedicalValidator {
  private static readonly CLINICAL_STANDARDS = {
    MIN_RESOLUTION: 20, // Megapixels
    MIN_QUALITY_SCORE: 85,
    MIN_CONFIDENCE: 75,
    MAX_UNCERTAINTY: 25,
    REQUIRED_PHOTOS: 4
  };

  static validateClinicalReadiness(
    photos: File[], 
    qualityScores: number[], 
    validationResults: any[]
  ): { 
    isReady: boolean; 
    metrics: MedicalQualityMetrics; 
    qualityGates: QualityGate[];
    recommendations: string[];
  } {
    const qualityGates: QualityGate[] = [];
    const recommendations: string[] = [];
    
    // Photo completeness validation
    const photoCompletenessGate = this.validatePhotoCompleteness(photos);
    qualityGates.push(photoCompletenessGate);
    
    // Resolution compliance
    const resolutionGate = this.validateResolutionCompliance(validationResults);
    qualityGates.push(resolutionGate);
    
    // Quality score assessment
    const qualityGate = this.validateQualityScores(qualityScores);
    qualityGates.push(qualityGate);
    
    // Data integrity check
    const integrityGate = this.validateDataIntegrity(photos, validationResults);
    qualityGates.push(integrityGate);
    
    // Calculate overall medical quality metrics
    const metrics = this.calculateMedicalMetrics(photos, qualityScores, validationResults, qualityGates);
    
    // Generate clinical recommendations
    const clinicalRecommendations = this.generateClinicalRecommendations(qualityGates, metrics);
    recommendations.push(...clinicalRecommendations);
    
    // Determine clinical readiness
    const criticalFailures = qualityGates.filter(gate => gate.gateType === 'critical' && !gate.passed);
    const isReady = criticalFailures.length === 0 && metrics.clinicalCompliance;
    
    return {
      isReady,
      metrics,
      qualityGates,
      recommendations
    };
  }

  private static validatePhotoCompleteness(photos: File[]): QualityGate {
    const passed = photos.length === this.CLINICAL_STANDARDS.REQUIRED_PHOTOS;
    return {
      gateType: photos.length < 3 ? 'critical' : 'warning',
      message: `Photo completeness: ${photos.length}/${this.CLINICAL_STANDARDS.REQUIRED_PHOTOS} required views`,
      passed,
      impact: 'high'
    };
  }

  private static validateResolutionCompliance(validationResults: any[]): QualityGate {
    const avgResolution = validationResults.reduce((sum, r) => sum + (r.megapixels || 0), 0) / validationResults.length;
    const passed = avgResolution >= this.CLINICAL_STANDARDS.MIN_RESOLUTION;
    
    return {
      gateType: avgResolution < 15 ? 'critical' : 'warning',
      message: `Resolution compliance: ${avgResolution.toFixed(1)}MP average (${this.CLINICAL_STANDARDS.MIN_RESOLUTION}MP required)`,
      passed,
      impact: 'high'
    };
  }

  private static validateQualityScores(qualityScores: number[]): QualityGate {
    const avgQuality = qualityScores.reduce((sum, score) => sum + score, 0) / qualityScores.length;
    const passed = avgQuality >= this.CLINICAL_STANDARDS.MIN_QUALITY_SCORE;
    
    return {
      gateType: avgQuality < 70 ? 'critical' : avgQuality < 85 ? 'warning' : 'info',
      message: `Quality assessment: ${avgQuality.toFixed(1)}/100 (${this.CLINICAL_STANDARDS.MIN_QUALITY_SCORE}+ required for clinical grade)`,
      passed,
      impact: 'medium'
    };
  }

  private static validateDataIntegrity(photos: File[], validationResults: any[]): QualityGate {
    const hasCorruptedFiles = validationResults.some(r => r.issues?.some((i: any) => i.type === 'error'));
    const sizeConsistency = this.checkSizeConsistency(photos);
    
    const passed = !hasCorruptedFiles && sizeConsistency;
    
    return {
      gateType: !passed ? 'critical' : 'info',
      message: `Data integrity: ${passed ? 'All files validated' : 'Issues detected in file validation'}`,
      passed,
      impact: 'high'
    };
  }

  private static checkSizeConsistency(photos: File[]): boolean {
    if (photos.length === 0) return false;
    const avgSize = photos.reduce((sum, photo) => sum + photo.size, 0) / photos.length;
    return photos.every(photo => Math.abs(photo.size - avgSize) / avgSize < 10); // Within 10x variance
  }

  private static calculateMedicalMetrics(
    photos: File[], 
    qualityScores: number[], 
    validationResults: any[],
    qualityGates: QualityGate[]
  ): MedicalQualityMetrics {
    // Overall score calculation
    const avgQuality = qualityScores.length > 0 ? 
      qualityScores.reduce((sum, score) => sum + score, 0) / qualityScores.length : 0;
    
    const completenessScore = (photos.length / this.CLINICAL_STANDARDS.REQUIRED_PHOTOS) * 100;
    const resolutionScore = validationResults.length > 0 ? 
      Math.min(100, (validationResults.reduce((sum, r) => sum + (r.megapixels || 0), 0) / validationResults.length) / this.CLINICAL_STANDARDS.MIN_RESOLUTION * 100) : 0;
    
    const overallScore = (avgQuality * 0.4 + completenessScore * 0.3 + resolutionScore * 0.3);
    
    // Clinical compliance
    const criticalGatesPass = qualityGates.filter(g => g.gateType === 'critical').every(g => g.passed);
    const warningGatesPass = qualityGates.filter(g => g.gateType === 'warning').every(g => g.passed);
    const clinicalCompliance = criticalGatesPass && overallScore >= this.CLINICAL_STANDARDS.MIN_QUALITY_SCORE;
    
    // Data integrity (0-100)
    const integrityGate = qualityGates.find(g => g.message.includes('integrity'));
    const dataIntegrity = integrityGate?.passed ? 100 : 60;
    
    // Processing reliability
    const processingReliability = Math.min(100, overallScore + (criticalGatesPass ? 10 : -20));
    
    // Uncertainty quantification
    const uncertaintyBase = 100 - overallScore;
    const uncertaintyAdjustment = criticalGatesPass ? 0 : 15;
    const uncertaintyQuantification = Math.max(5, Math.min(50, uncertaintyBase + uncertaintyAdjustment));
    
    return {
      overallScore: Math.round(overallScore * 10) / 10,
      clinicalCompliance,
      dataIntegrity: Math.round(dataIntegrity * 10) / 10,
      processingReliability: Math.round(processingReliability * 10) / 10,
      uncertaintyQuantification: Math.round(uncertaintyQuantification * 10) / 10
    };
  }

  private static generateClinicalRecommendations(qualityGates: QualityGate[], metrics: MedicalQualityMetrics): string[] {
    const recommendations: string[] = [];
    
    if (!metrics.clinicalCompliance) {
      recommendations.push('⚠️ Clinical compliance not met - review all quality gates before proceeding');
    }
    
    if (metrics.uncertaintyQuantification > 20) {
      recommendations.push('📊 High uncertainty detected - consider retaking photos with better conditions');
    }
    
    if (metrics.processingReliability < 85) {
      recommendations.push('🔧 Processing reliability below optimal - verify all technical requirements');
    }
    
    const failedCritical = qualityGates.filter(g => g.gateType === 'critical' && !g.passed);
    if (failedCritical.length > 0) {
      recommendations.push(`❌ Critical requirements not met: ${failedCritical.map(g => g.message).join(', ')}`);
    }
    
    const failedWarnings = qualityGates.filter(g => g.gateType === 'warning' && !g.passed);
    if (failedWarnings.length > 0) {
      recommendations.push(`⚠️ Quality warnings: ${failedWarnings.map(g => g.message).join(', ')}`);
    }
    
    if (metrics.clinicalCompliance && metrics.overallScore > 90) {
      recommendations.push('✅ Excellent clinical quality - analysis will have maximum accuracy');
    }
    
    return recommendations;
  }

  static calculateUncertaintyBounds(probability: number, confidence: number, qualityMetrics: MedicalQualityMetrics): {
    lowerBound: number;
    upperBound: number;
    uncertaintyRange: number;
  } {
    // Calculate uncertainty based on model performance and data quality
    const baseUncertainty = (100 - confidence) / 100;
    const qualityAdjustment = (100 - qualityMetrics.overallScore) / 100;
    const totalUncertainty = Math.min(0.4, baseUncertainty + (qualityAdjustment * 0.3));
    
    const uncertaintyRange = probability * totalUncertainty;
    
    return {
      lowerBound: Math.max(0, probability - uncertaintyRange),
      upperBound: Math.min(100, probability + uncertaintyRange),
      uncertaintyRange: Math.round(uncertaintyRange * 10) / 10
    };
  }
}