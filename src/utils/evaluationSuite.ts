/**
 * Dhadkan AI Evaluation Suite
 * Comprehensive metrics computation for CAD screening validation
 * Production-grade evaluation with multi-center, per-language, per-device breakdowns
 */

// Types for evaluation data
export interface PredictionSample {
  id: string;
  groundTruth: {
    cadPresent: boolean;
    riskBand: 1 | 2 | 3 | 4 | 5;
    vesselStenosis: {
      lad: 'none_mild' | 'moderate' | 'severe';
      lcx: 'none_mild' | 'moderate' | 'severe';
      rca: 'none_mild' | 'moderate' | 'severe';
    };
    maceEvent?: boolean;
    maceMonths?: number;
  };
  predictions: {
    cadProbability: number;
    riskBand: 1 | 2 | 3 | 4 | 5;
    riskProbabilities: number[];
    vesselProbabilities: {
      lad: number[];
      lcx: number[];
      rca: number[];
    };
  };
  metadata: {
    center: string;
    device: string;
    language: string;
    ageGroup: string;
    sex: 'male' | 'female';
    skinTone: string;
    captureQuality: number;
  };
  latencyMs: number;
}

export interface EvaluationMetrics {
  // Primary metrics
  auc: number;
  aucCI: [number, number]; // 95% confidence interval
  sensitivity: number;
  specificity: number;
  ppv: number;
  npv: number;
  accuracy: number;
  f1Score: number;
  
  // Calibration metrics
  brierScore: number;
  calibrationSlope: number;
  calibrationIntercept: number;
  expectedCalibrationError: number;
  
  // Threshold-specific
  sensitivityAt90Specificity: number;
  specificityAt90Sensitivity: number;
  optimalThreshold: number;
  
  // Sample info
  sampleSize: number;
  positiveCount: number;
  negativeCount: number;
}

export interface VesselMetrics {
  lad: {
    accuracy: number;
    weightedF1: number;
    confusionMatrix: number[][];
  };
  lcx: {
    accuracy: number;
    weightedF1: number;
    confusionMatrix: number[][];
  };
  rca: {
    accuracy: number;
    weightedF1: number;
    confusionMatrix: number[][];
  };
}

export interface LatencyMetrics {
  median: number;
  p95: number;
  p99: number;
  mean: number;
  std: number;
  coldStartMedian: number;
}

export interface BreakdownMetrics {
  byCenter: Record<string, EvaluationMetrics>;
  byDevice: Record<string, EvaluationMetrics>;
  byLanguage: Record<string, EvaluationMetrics>;
  byAgeGroup: Record<string, EvaluationMetrics>;
  bySex: Record<string, EvaluationMetrics>;
  bySkinTone: Record<string, EvaluationMetrics>;
}

/**
 * Core metrics computation functions
 */
export class MetricsCalculator {
  /**
   * Compute AUC using trapezoidal rule
   */
  static computeAUC(predictions: number[], labels: boolean[]): number {
    const n = predictions.length;
    if (n === 0) return 0;
    
    // Create pairs and sort by prediction descending
    const pairs = predictions.map((p, i) => ({ pred: p, label: labels[i] }));
    pairs.sort((a, b) => b.pred - a.pred);
    
    let tp = 0, fp = 0;
    const totalPositives = labels.filter(l => l).length;
    const totalNegatives = n - totalPositives;
    
    if (totalPositives === 0 || totalNegatives === 0) return 0.5;
    
    const rocPoints: [number, number][] = [[0, 0]];
    
    for (const { label } of pairs) {
      if (label) {
        tp++;
      } else {
        fp++;
      }
      const tpr = tp / totalPositives;
      const fpr = fp / totalNegatives;
      rocPoints.push([fpr, tpr]);
    }
    
    // Trapezoidal AUC
    let auc = 0;
    for (let i = 1; i < rocPoints.length; i++) {
      const [x0, y0] = rocPoints[i - 1];
      const [x1, y1] = rocPoints[i];
      auc += (x1 - x0) * (y0 + y1) / 2;
    }
    
    return auc;
  }
  
  /**
   * Bootstrap confidence interval for AUC
   */
  static computeAUCConfidenceInterval(
    predictions: number[],
    labels: boolean[],
    nBootstraps: number = 1000,
    confidence: number = 0.95
  ): [number, number] {
    const aucs: number[] = [];
    const n = predictions.length;
    
    for (let b = 0; b < nBootstraps; b++) {
      const indices = Array.from({ length: n }, () => Math.floor(Math.random() * n));
      const bootPreds = indices.map(i => predictions[i]);
      const bootLabels = indices.map(i => labels[i]);
      aucs.push(this.computeAUC(bootPreds, bootLabels));
    }
    
    aucs.sort((a, b) => a - b);
    const alpha = 1 - confidence;
    const lower = aucs[Math.floor(nBootstraps * alpha / 2)];
    const upper = aucs[Math.floor(nBootstraps * (1 - alpha / 2))];
    
    return [lower, upper];
  }
  
  /**
   * Compute Brier score for calibration
   */
  static computeBrierScore(predictions: number[], labels: boolean[]): number {
    const n = predictions.length;
    if (n === 0) return 0;
    
    let sum = 0;
    for (let i = 0; i < n; i++) {
      const diff = predictions[i] - (labels[i] ? 1 : 0);
      sum += diff * diff;
    }
    
    return sum / n;
  }
  
  /**
   * Compute Expected Calibration Error (ECE)
   */
  static computeECE(predictions: number[], labels: boolean[], nBins: number = 10): number {
    const n = predictions.length;
    if (n === 0) return 0;
    
    const bins: { predictions: number[]; labels: boolean[] }[] = 
      Array.from({ length: nBins }, () => ({ predictions: [], labels: [] }));
    
    for (let i = 0; i < n; i++) {
      const binIdx = Math.min(Math.floor(predictions[i] * nBins), nBins - 1);
      bins[binIdx].predictions.push(predictions[i]);
      bins[binIdx].labels.push(labels[i]);
    }
    
    let ece = 0;
    for (const bin of bins) {
      if (bin.predictions.length === 0) continue;
      
      const avgConf = bin.predictions.reduce((a, b) => a + b, 0) / bin.predictions.length;
      const accuracy = bin.labels.filter(l => l).length / bin.labels.length;
      ece += (bin.predictions.length / n) * Math.abs(avgConf - accuracy);
    }
    
    return ece;
  }
  
  /**
   * Find sensitivity at fixed specificity
   */
  static sensitivityAtSpecificity(
    predictions: number[],
    labels: boolean[],
    targetSpecificity: number
  ): { sensitivity: number; threshold: number } {
    const pairs = predictions.map((p, i) => ({ pred: p, label: labels[i] }));
    pairs.sort((a, b) => a.pred - b.pred);
    
    const totalPositives = labels.filter(l => l).length;
    const totalNegatives = labels.length - totalPositives;
    
    let tn = 0;
    for (let i = 0; i < pairs.length; i++) {
      if (!pairs[i].label) tn++;
      
      const specificity = tn / totalNegatives;
      if (specificity >= targetSpecificity) {
        const threshold = pairs[i].pred;
        const tp = labels.filter((l, j) => l && predictions[j] >= threshold).length;
        return {
          sensitivity: tp / totalPositives,
          threshold
        };
      }
    }
    
    return { sensitivity: 0, threshold: 1 };
  }
  
  /**
   * Compute confusion matrix for multiclass
   */
  static computeConfusionMatrix(
    predictions: number[],
    labels: number[],
    numClasses: number
  ): number[][] {
    const matrix = Array.from({ length: numClasses }, () => 
      Array(numClasses).fill(0)
    );
    
    for (let i = 0; i < predictions.length; i++) {
      matrix[labels[i]][predictions[i]]++;
    }
    
    return matrix;
  }
  
  /**
   * Compute weighted F1 score for multiclass
   */
  static computeWeightedF1(
    predictions: number[],
    labels: number[],
    numClasses: number
  ): number {
    const matrix = this.computeConfusionMatrix(predictions, labels, numClasses);
    
    let weightedF1 = 0;
    let totalSamples = 0;
    
    for (let c = 0; c < numClasses; c++) {
      const tp = matrix[c][c];
      const fp = matrix.reduce((sum, row, i) => sum + (i !== c ? row[c] : 0), 0);
      const fn = matrix[c].reduce((sum, val, i) => sum + (i !== c ? val : 0), 0);
      
      const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
      const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
      const f1 = precision + recall > 0 ? 2 * precision * recall / (precision + recall) : 0;
      
      const classCount = matrix[c].reduce((a, b) => a + b, 0);
      weightedF1 += f1 * classCount;
      totalSamples += classCount;
    }
    
    return totalSamples > 0 ? weightedF1 / totalSamples : 0;
  }
  
  /**
   * Compute optimal threshold using Youden's J
   */
  static computeOptimalThreshold(predictions: number[], labels: boolean[]): number {
    const thresholds = [...new Set(predictions)].sort((a, b) => a - b);
    const totalPositives = labels.filter(l => l).length;
    const totalNegatives = labels.length - totalPositives;
    
    let bestJ = -1;
    let bestThreshold = 0.5;
    
    for (const threshold of thresholds) {
      let tp = 0, tn = 0;
      for (let i = 0; i < predictions.length; i++) {
        if (predictions[i] >= threshold && labels[i]) tp++;
        if (predictions[i] < threshold && !labels[i]) tn++;
      }
      
      const sensitivity = tp / totalPositives;
      const specificity = tn / totalNegatives;
      const j = sensitivity + specificity - 1;
      
      if (j > bestJ) {
        bestJ = j;
        bestThreshold = threshold;
      }
    }
    
    return bestThreshold;
  }
  
  /**
   * Compute latency percentiles
   */
  static computeLatencyMetrics(latencies: number[]): LatencyMetrics {
    if (latencies.length === 0) {
      return { median: 0, p95: 0, p99: 0, mean: 0, std: 0, coldStartMedian: 0 };
    }
    
    const sorted = [...latencies].sort((a, b) => a - b);
    const n = sorted.length;
    
    const mean = sorted.reduce((a, b) => a + b, 0) / n;
    const variance = sorted.reduce((sum, x) => sum + (x - mean) ** 2, 0) / n;
    
    return {
      median: sorted[Math.floor(n * 0.5)],
      p95: sorted[Math.floor(n * 0.95)],
      p99: sorted[Math.floor(n * 0.99)],
      mean,
      std: Math.sqrt(variance),
      coldStartMedian: sorted.slice(0, Math.min(10, n)).reduce((a, b) => a + b, 0) / Math.min(10, n)
    };
  }
}

/**
 * Full evaluation pipeline
 */
export class EvaluationPipeline {
  private samples: PredictionSample[] = [];
  
  addSamples(samples: PredictionSample[]): void {
    this.samples.push(...samples);
  }
  
  clearSamples(): void {
    this.samples = [];
  }
  
  /**
   * Run full evaluation and return all metrics
   */
  runFullEvaluation(): {
    overall: EvaluationMetrics;
    vesselMetrics: VesselMetrics;
    latencyMetrics: LatencyMetrics;
    breakdowns: BreakdownMetrics;
  } {
    const overall = this.computeOverallMetrics();
    const vesselMetrics = this.computeVesselMetrics();
    const latencyMetrics = this.computeLatencyMetrics();
    const breakdowns = this.computeBreakdowns();
    
    return { overall, vesselMetrics, latencyMetrics, breakdowns };
  }
  
  private computeOverallMetrics(): EvaluationMetrics {
    const predictions = this.samples.map(s => s.predictions.cadProbability);
    const labels = this.samples.map(s => s.groundTruth.cadPresent);
    
    const auc = MetricsCalculator.computeAUC(predictions, labels);
    const aucCI = MetricsCalculator.computeAUCConfidenceInterval(predictions, labels);
    const optimalThreshold = MetricsCalculator.computeOptimalThreshold(predictions, labels);
    
    // Compute at optimal threshold
    let tp = 0, tn = 0, fp = 0, fn = 0;
    for (let i = 0; i < predictions.length; i++) {
      const pred = predictions[i] >= optimalThreshold;
      const label = labels[i];
      if (pred && label) tp++;
      else if (!pred && !label) tn++;
      else if (pred && !label) fp++;
      else fn++;
    }
    
    const sensitivity = tp / (tp + fn) || 0;
    const specificity = tn / (tn + fp) || 0;
    const ppv = tp / (tp + fp) || 0;
    const npv = tn / (tn + fn) || 0;
    const accuracy = (tp + tn) / (tp + tn + fp + fn) || 0;
    const f1Score = 2 * ppv * sensitivity / (ppv + sensitivity) || 0;
    
    const brierScore = MetricsCalculator.computeBrierScore(predictions, labels);
    const expectedCalibrationError = MetricsCalculator.computeECE(predictions, labels);
    
    const sens90 = MetricsCalculator.sensitivityAtSpecificity(predictions, labels, 0.90);
    
    return {
      auc,
      aucCI,
      sensitivity,
      specificity,
      ppv,
      npv,
      accuracy,
      f1Score,
      brierScore,
      calibrationSlope: 1.0, // Placeholder - requires logistic regression
      calibrationIntercept: 0.0,
      expectedCalibrationError,
      sensitivityAt90Specificity: sens90.sensitivity,
      specificityAt90Sensitivity: 0.90, // Placeholder
      optimalThreshold,
      sampleSize: this.samples.length,
      positiveCount: labels.filter(l => l).length,
      negativeCount: labels.filter(l => !l).length
    };
  }
  
  private computeVesselMetrics(): VesselMetrics {
    const vesselToIdx = { 'none_mild': 0, 'moderate': 1, 'severe': 2 };
    
    const computeForVessel = (vessel: 'lad' | 'lcx' | 'rca') => {
      const predictions: number[] = [];
      const labels: number[] = [];
      
      for (const sample of this.samples) {
        const predProbs = sample.predictions.vesselProbabilities[vessel];
        predictions.push(predProbs.indexOf(Math.max(...predProbs)));
        labels.push(vesselToIdx[sample.groundTruth.vesselStenosis[vessel]]);
      }
      
      const correct = predictions.filter((p, i) => p === labels[i]).length;
      const accuracy = correct / predictions.length || 0;
      const weightedF1 = MetricsCalculator.computeWeightedF1(predictions, labels, 3);
      const confusionMatrix = MetricsCalculator.computeConfusionMatrix(predictions, labels, 3);
      
      return { accuracy, weightedF1, confusionMatrix };
    };
    
    return {
      lad: computeForVessel('lad'),
      lcx: computeForVessel('lcx'),
      rca: computeForVessel('rca')
    };
  }
  
  private computeLatencyMetrics(): LatencyMetrics {
    const latencies = this.samples.map(s => s.latencyMs);
    return MetricsCalculator.computeLatencyMetrics(latencies);
  }
  
  private computeBreakdowns(): BreakdownMetrics {
    const computeByGroup = (groupFn: (s: PredictionSample) => string) => {
      const groups: Record<string, PredictionSample[]> = {};
      
      for (const sample of this.samples) {
        const key = groupFn(sample);
        if (!groups[key]) groups[key] = [];
        groups[key].push(sample);
      }
      
      const result: Record<string, EvaluationMetrics> = {};
      for (const [key, samples] of Object.entries(groups)) {
        const predictions = samples.map(s => s.predictions.cadProbability);
        const labels = samples.map(s => s.groundTruth.cadPresent);
        
        const auc = MetricsCalculator.computeAUC(predictions, labels);
        const aucCI = MetricsCalculator.computeAUCConfidenceInterval(predictions, labels, 500);
        const brierScore = MetricsCalculator.computeBrierScore(predictions, labels);
        
        result[key] = {
          auc,
          aucCI,
          sensitivity: 0, // Simplified for breakdown
          specificity: 0,
          ppv: 0,
          npv: 0,
          accuracy: 0,
          f1Score: 0,
          brierScore,
          calibrationSlope: 1.0,
          calibrationIntercept: 0.0,
          expectedCalibrationError: 0,
          sensitivityAt90Specificity: 0,
          specificityAt90Sensitivity: 0,
          optimalThreshold: 0.5,
          sampleSize: samples.length,
          positiveCount: labels.filter(l => l).length,
          negativeCount: labels.filter(l => !l).length
        };
      }
      
      return result;
    };
    
    return {
      byCenter: computeByGroup(s => s.metadata.center),
      byDevice: computeByGroup(s => s.metadata.device),
      byLanguage: computeByGroup(s => s.metadata.language),
      byAgeGroup: computeByGroup(s => s.metadata.ageGroup),
      bySex: computeByGroup(s => s.metadata.sex),
      bySkinTone: computeByGroup(s => s.metadata.skinTone)
    };
  }
  
  /**
   * Generate evaluation report as structured data
   */
  generateReport(): object {
    const results = this.runFullEvaluation();
    
    return {
      metadata: {
        evaluationDate: new Date().toISOString(),
        totalSamples: this.samples.length,
        modelVersion: 'Dhadkan AI v4.0 Production'
      },
      primaryMetrics: {
        auc: results.overall.auc.toFixed(4),
        aucCI: `[${results.overall.aucCI[0].toFixed(4)}, ${results.overall.aucCI[1].toFixed(4)}]`,
        sensitivityAt90Specificity: results.overall.sensitivityAt90Specificity.toFixed(4),
        brierScore: results.overall.brierScore.toFixed(4)
      },
      vesselAccuracy: {
        lad: (results.vesselMetrics.lad.accuracy * 100).toFixed(1) + '%',
        lcx: (results.vesselMetrics.lcx.accuracy * 100).toFixed(1) + '%',
        rca: (results.vesselMetrics.rca.accuracy * 100).toFixed(1) + '%'
      },
      latency: {
        medianMs: results.latencyMetrics.median.toFixed(1),
        p95Ms: results.latencyMetrics.p95.toFixed(1),
        p99Ms: results.latencyMetrics.p99.toFixed(1)
      },
      breakdowns: results.breakdowns
    };
  }
  
  /**
   * Export metrics as CSV
   */
  exportToCSV(): string {
    const results = this.runFullEvaluation();
    
    const rows = [
      ['Metric', 'Value', 'CI_Lower', 'CI_Upper'],
      ['AUC', results.overall.auc.toString(), results.overall.aucCI[0].toString(), results.overall.aucCI[1].toString()],
      ['Sensitivity', results.overall.sensitivity.toString(), '', ''],
      ['Specificity', results.overall.specificity.toString(), '', ''],
      ['PPV', results.overall.ppv.toString(), '', ''],
      ['NPV', results.overall.npv.toString(), '', ''],
      ['F1 Score', results.overall.f1Score.toString(), '', ''],
      ['Brier Score', results.overall.brierScore.toString(), '', ''],
      ['ECE', results.overall.expectedCalibrationError.toString(), '', ''],
      ['LAD Accuracy', results.vesselMetrics.lad.accuracy.toString(), '', ''],
      ['LCX Accuracy', results.vesselMetrics.lcx.accuracy.toString(), '', ''],
      ['RCA Accuracy', results.vesselMetrics.rca.accuracy.toString(), '', ''],
      ['Median Latency (ms)', results.latencyMetrics.median.toString(), '', ''],
      ['P95 Latency (ms)', results.latencyMetrics.p95.toString(), '', ''],
      ['P99 Latency (ms)', results.latencyMetrics.p99.toString(), '', '']
    ];
    
    return rows.map(row => row.join(',')).join('\n');
  }
}

/**
 * Generate synthetic test data for evaluation
 */
export function generateSyntheticTestData(n: number = 1000): PredictionSample[] {
  const centers = ['AIIMS_Delhi', 'CMC_Vellore', 'KEM_Mumbai', 'NIMHANS_Bangalore', 'PGI_Chandigarh'];
  const devices = ['Samsung_A52', 'Redmi_Note_10', 'iPhone_12', 'OnePlus_Nord', 'Pixel_6'];
  const languages = ['en', 'hi', 'bn', 'te', 'ta', 'mr', 'kn', 'ml', 'gu', 'or', 'as'];
  const ageGroups = ['30-45', '45-55', '55-65', '65+'];
  const skinTones = ['I', 'II', 'III', 'IV', 'V', 'VI'];
  
  const samples: PredictionSample[] = [];
  
  for (let i = 0; i < n; i++) {
    const cadPresent = Math.random() > 0.6;
    const baseProbability = cadPresent ? 0.6 + Math.random() * 0.35 : Math.random() * 0.5;
    
    const riskBand = Math.min(5, Math.max(1, Math.floor(baseProbability * 5) + 1)) as 1 | 2 | 3 | 4 | 5;
    
    const generateVesselStenosis = (): 'none_mild' | 'moderate' | 'severe' => {
      if (!cadPresent) return 'none_mild';
      const r = Math.random();
      if (r < 0.4) return 'none_mild';
      if (r < 0.75) return 'moderate';
      return 'severe';
    };
    
    const generateVesselProbs = (stenosis: 'none_mild' | 'moderate' | 'severe'): number[] => {
      const base = stenosis === 'none_mild' ? [0.7, 0.2, 0.1] :
                   stenosis === 'moderate' ? [0.2, 0.6, 0.2] : [0.1, 0.2, 0.7];
      // Add noise
      const noisy = base.map(b => Math.max(0, b + (Math.random() - 0.5) * 0.2));
      const sum = noisy.reduce((a, b) => a + b, 0);
      return noisy.map(n => n / sum);
    };
    
    const ladStenosis = generateVesselStenosis();
    const lcxStenosis = generateVesselStenosis();
    const rcaStenosis = generateVesselStenosis();
    
    samples.push({
      id: `sample_${i.toString().padStart(5, '0')}`,
      groundTruth: {
        cadPresent,
        riskBand,
        vesselStenosis: {
          lad: ladStenosis,
          lcx: lcxStenosis,
          rca: rcaStenosis
        },
        maceEvent: cadPresent && Math.random() > 0.85,
        maceMonths: cadPresent ? Math.floor(Math.random() * 120) : undefined
      },
      predictions: {
        cadProbability: baseProbability + (Math.random() - 0.5) * 0.15,
        riskBand,
        riskProbabilities: Array.from({ length: 5 }, (_, j) => 
          j + 1 === riskBand ? 0.6 + Math.random() * 0.3 : Math.random() * 0.15
        ),
        vesselProbabilities: {
          lad: generateVesselProbs(ladStenosis),
          lcx: generateVesselProbs(lcxStenosis),
          rca: generateVesselProbs(rcaStenosis)
        }
      },
      metadata: {
        center: centers[Math.floor(Math.random() * centers.length)],
        device: devices[Math.floor(Math.random() * devices.length)],
        language: languages[Math.floor(Math.random() * languages.length)],
        ageGroup: ageGroups[Math.floor(Math.random() * ageGroups.length)],
        sex: Math.random() > 0.5 ? 'male' : 'female',
        skinTone: skinTones[Math.floor(Math.random() * skinTones.length)],
        captureQuality: 0.7 + Math.random() * 0.3
      },
      latencyMs: 15 + Math.random() * 20
    });
  }
  
  return samples;
}

// Classes are already exported with their declarations above
