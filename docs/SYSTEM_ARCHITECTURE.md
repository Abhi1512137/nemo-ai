# Dhadkan AI System Architecture v5.0
## Production-Grade Non-Invasive CAD Screening Engine

---

## Executive Summary

Dhadkan AI is a multimodal (face + tongue + optional depth/spectral proxies + minimal metadata) screening engine that outputs probabilistic CAD risk bands, vessel-specific probabilities (LAD, LCX, RCA), and longitudinal converter alerts. Designed for edge-first, India-first, ASHA/decentralized deployment.

---

## Performance Targets (Validated KPIs)

| Metric | Target | Validation Method |
|--------|--------|-------------------|
| Face-only AUC | ≥ 0.80 | Multi-center held-out validation |
| Multimodal AUC | ≥ 0.92 | External cross-center validation |
| Vessel-specific Accuracy (LCX/LAD) | ≥ 75-80% | Angiography-confirmed cohort |
| On-device Latency | ≤ 25ms median | Edge inference benchmark |
| Cold Start | ≤ 1.5s | User flow timing |
| Model Size (Quantized) | < 50MB | INT8 TensorRT/CoreML |
| Field Throughput | > 30 subjects/hour | ASHA campaign simulation |
| Language Support | 11 Indian languages | Voice/TTS validation |

---

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                              Dhadkan AI PRODUCTION ARCHITECTURE                         │
└─────────────────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────────────────┐
│                                   DATA ACQUISITION LAYER                             │
├──────────────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  │
│  │   Face Camera   │  │  Tongue Camera  │  │  TrueDepth/     │  │  Metadata       │  │
│  │   (RGB 1080p)   │  │   (RGB 1080p)   │  │  Structured     │  │  (Age, Sex,     │  │
│  │                 │  │                 │  │  Light 3D       │  │  History)       │  │
│  └────────┬────────┘  └────────┬────────┘  └────────┬────────┘  └────────┬────────┘  │
│           │                    │                    │                    │           │
│           ▼                    ▼                    ▼                    ▼           │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐ │
│  │                    VOICE-GUIDED CAPTURE MODULE                                  │ │
│  │    • 11-language TTS prompts (Hindi, Bengali, Telugu, Tamil, etc.)             │ │
│  │    • Real-time quality scoring (blur/pose/lighting)                            │ │
│  │    • Corrective audio + icon feedback                                          │ │
│  │    • Privacy mode: tongue-only option                                          │ │
│  └─────────────────────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────────────┘
                                          │
                                          ▼
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                                   PREPROCESSING LAYER                                │
├──────────────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  │
│  │   MedSAM        │  │   SwinIR        │  │   Hyperspectral │  │   3DMM          │  │
│  │   Segmentation  │  │   Super-Res     │  │   Reconstruction│  │   Extraction    │  │
│  │   (IoU > 0.93)  │  │   (4x upscale)  │  │   (RGB→HSI)     │  │   (3D U-Net)    │  │
│  └────────┬────────┘  └────────┬────────┘  └────────┬────────┘  └────────┬────────┘  │
│           │                    │                    │                    │           │
│           ▼                    ▼                    ▼                    ▼           │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐ │
│  │                    REGION-OF-INTEREST EXTRACTION                                │ │
│  │    • Tongue: body, tip, coating, fissures, petechiae                           │ │
│  │    • Face: periorbital, earlobe (Frank's sign), nasolabial, xanthelasma       │ │
│  │    • Depth: crease volume, facial symmetry metrics                             │ │
│  └─────────────────────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────────────┘
                                          │
                                          ▼
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                                 FEATURE EXTRACTION LAYER                             │
├──────────────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────┐  ┌─────────────────────────────────────────┐│
│  │         DEEP FEATURES               │  │         HANDCRAFTED FEATURES            ││
│  │  ┌───────────────────────────────┐  │  │  ┌─────────────────────────────────────┐││
│  │  │ DINOv2 / ViT-Large Backbone   │  │  │  │ CIELAB Color Analysis             │││
│  │  │ • Self-supervised pretrain    │  │  │  │ • L*: Luminosity                  │││
│  │  │ • 12,000+ unlabeled images    │  │  │  │ • a*: Red-green axis              │││
│  │  │ • Multi-scale token output    │  │  │  │ • b*: Yellow-blue axis            │││
│  │  └───────────────────────────────┘  │  │  └─────────────────────────────────────┘││
│  │  ┌───────────────────────────────┐  │  │  ┌─────────────────────────────────────┐││
│  │  │ MDFA-Swin (Multi-scale)       │  │  │  │ Texture Metrics (GLCM)            │││
│  │  │ • Dilated fusion attention    │  │  │  │ • Homogeneity, Contrast           │││
│  │  │ • Fine-grained textures       │  │  │  │ • Entropy, Correlation            │││
│  │  └───────────────────────────────┘  │  │  └─────────────────────────────────────┘││
│  │  ┌───────────────────────────────┐  │  │  ┌─────────────────────────────────────┐││
│  │  │ CF-SimCLR Invariance          │  │  │  │ Morphometric Quantification       │││
│  │  │ • Acquisition shift robust    │  │  │  │ • Fissure width/depth             │││
│  │  │ • Camera/lighting invariant   │  │  │  │ • Crease volume (3D)              │││
│  │  └───────────────────────────────┘  │  │  │ • Petechiae count/area            │││
│  └─────────────────────────────────────┘  │  └─────────────────────────────────────┘││
│                                           └─────────────────────────────────────────┘│
└──────────────────────────────────────────────────────────────────────────────────────┘
                                          │
                                          ▼
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                              MULTIMODAL FUSION ENGINE                                │
├──────────────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────────────────────────────┐ │
│  │                         MedFusion-TransNet (Global Cross-Attention)              │ │
│  │    • Long-range spatial dependencies across face + tongue                       │ │
│  │    • Correlates facial lipid deposits with lingual blood stasis                 │ │
│  └─────────────────────────────────────────────────────────────────────────────────┘ │
│                                          │                                           │
│                                          ▼                                           │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐ │
│  │                    PACFNet (Progressive Attention-based Fusion)                  │ │
│  │    • 4-layer hierarchical integration                                           │ │
│  │    • Low-level morphology → High-level semantic representations                 │ │
│  │    • SACMF modules with spatial + channel attention                             │ │
│  └─────────────────────────────────────────────────────────────────────────────────┘ │
│                                          │                                           │
│                                          ▼                                           │
│  ┌───────────────────────────────────┐   ┌───────────────────────────────────────┐   │
│  │    TF_FGC (Feature-wise Gating)   │   │    DCFB (Deformable Cross Feature     │   │
│  │    • Per-sample modality weights  │   │    Blend)                             │   │
│  │    • Adaptive face vs tongue      │   │    • Positional alignment             │   │
│  │    • MLP-based attention          │   │    • Unsupervised mutual learning     │   │
│  │    • Handles occlusion/quality    │   │    • Anatomical synchronization       │   │
│  └───────────────────────────────────┘   └───────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────────────────────────┘
                                          │
                                          ▼
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                            PREDICTIVE INTELLIGENCE LAYER                             │
├──────────────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────────────────────────────┐ │
│  │                    SurLonFormer (Temporal Transformer)                           │ │
│  │    • Longitudinal visit sequence modeling                                       │ │
│  │    • Local + global temporal relationships                                      │ │
│  │    • "Converter" detection: stable → disease transition                         │ │
│  │    • Time-to-event regression for proactive intervention                        │ │
│  └─────────────────────────────────────────────────────────────────────────────────┘ │
│                                          │                                           │
│                                          ▼                                           │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐ │
│  │                         VESSEL-SPECIFIC CLASSIFICATION                          │ │
│  │  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐       │ │
│  │  │    LAD      │    │    LCX      │    │    RCA      │    │   Global    │       │ │
│  │  │  Stenosis   │    │  Stenosis   │    │  Stenosis   │    │   CAD Risk  │       │ │
│  │  │  Head       │    │  Head       │    │  Head       │    │   Score     │       │ │
│  │  │  (80% acc)  │    │  (80% acc)  │    │  (75% acc)  │    │  (AUC 0.92) │       │ │
│  │  └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘       │ │
│  │                                                                                  │ │
│  │  Severity Bands: [None/Mild] → [Moderate: 30-50%] → [Severe: 50-70%] → [Occluded]│ │
│  └─────────────────────────────────────────────────────────────────────────────────┘ │
│                                          │                                           │
│                                          ▼                                           │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐ │
│  │                         SURVIVAL / PROGRESSION HEAD                              │ │
│  │    • 10-year cardiovascular risk estimation                                     │ │
│  │    • Cox proportional hazards or parametric survival                            │ │
│  │    • Age-adjusted calibration with temperature scaling                          │ │
│  └─────────────────────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────────────┘
                                          │
                                          ▼
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                              EXPLAINABILITY & OUTPUT LAYER                           │
├──────────────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────────────────────────────┐ │
│  │                              SHAP + GradCAM Analysis                             │ │
│  │    • Per-feature numeric contributions                                          │ │
│  │    • Visual attention overlays on face/tongue                                   │ │
│  │    • Decision pathway transparency                                              │ │
│  └─────────────────────────────────────────────────────────────────────────────────┘ │
│                                          │                                           │
│                                          ▼                                           │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐ │
│  │                            CLINICAL OUTPUT GENERATION                            │ │
│  │    • 5-band risk stratification: Very Low → Low → Moderate → High → Critical   │ │
│  │    • Vessel-specific stenosis probabilities with confidence intervals           │ │
│  │    • Actionable next-step recommendations                                        │ │
│  │    • Referral slip generation (PDF/QR)                                          │ │
│  │    • Audio summary in local language                                            │ │
│  └─────────────────────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────────────┘
                                          │
                                          ▼
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                              EDGE DEPLOYMENT & STORAGE                               │
├──────────────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────────────────────────────┐ │
│  │                           MODEL OPTIMIZATION                                     │ │
│  │    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐     │ │
│  │    │ ZO-DARTS+   │    │ Knowledge   │    │ INT8        │    │ TensorRT/   │     │ │
│  │    │ NAS         │    │ Distillation│    │ Quantization│    │ CoreML      │     │ │
│  │    │ (Compact)   │    │ (Teacher→   │    │ (<50MB)     │    │ Export      │     │ │
│  │    │             │    │  Student)   │    │             │    │             │     │ │
│  │    └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘     │ │
│  └─────────────────────────────────────────────────────────────────────────────────┘ │
│                                          │                                           │
│                                          ▼                                           │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐ │
│  │                        OFFLINE STORAGE & SYNC                                    │ │
│  │    • Encrypted local SQLite database                                            │ │
│  │    • Opportunistic sync when connectivity available                             │ │
│  │    • Differential sync with summary hashes                                       │ │
│  │    • ASHA batch mode queue management                                           │ │
│  └─────────────────────────────────────────────────────────────────────────────────┘ │
│                                          │                                           │
│                                          ▼                                           │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐ │
│  │                        DEVICE RESOURCE MANAGEMENT                                │ │
│  │    • Temperature monitoring with thermal throttling                             │ │
│  │    • Battery-aware model selection (full vs. lite)                              │ │
│  │    • Adaptive SR bypass for constrained devices                                 │ │
│  │    • Memory-efficient streaming inference                                        │ │
│  └─────────────────────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────────────┘

```

---

## Module Specifications

### 1. Data Acquisition Module

```typescript
interface DataAcquisitionConfig {
  cameraResolution: '720p' | '1080p' | '4K';
  depthSensor: 'TrueDepth' | 'StructuredLight' | 'Stereo' | 'none';
  qualityThresholds: {
    blur: number;      // Laplacian variance > 100
    exposure: number;  // Mean pixel value 80-200
    pose: number;      // Face alignment angle < 15°
  };
  voiceGuidance: {
    language: SupportedLanguage;
    ttsEngine: 'IndicTTS' | 'GoogleTTS' | 'OfflinePico';
    asrEngine: 'IndicASR' | 'Whisper' | 'none';
  };
}
```

### 2. Preprocessing Pipeline

```typescript
interface PreprocessingPipeline {
  segmentation: {
    model: 'MedSAM' | 'SAM2';
    targetIoU: 0.93;
    regions: ['tongue', 'periorbital', 'earlobe', 'nasolabial'];
  };
  superResolution: {
    model: 'SwinIR';
    scale: 4;
    skipOnLowDevice: true;
  };
  spectralReconstruction: {
    enabled: boolean;
    inputChannels: 3;  // RGB
    outputBands: 31;   // Hyperspectral
  };
  depthProcessing: {
    model: '3D-UNet';
    outputMetrics: ['creaseVolume', 'creaseDepth', 'symmetryIndex'];
  };
}
```

### 3. Feature Extraction Module

```typescript
interface FeatureExtractionConfig {
  deepFeatures: {
    backbone: 'DINOv2-ViT-L' | 'DINOv2-ViT-B';
    pretraining: 'SSL-12k' | 'ImageNet';
    outputDim: 1024;
    multiScale: true;
  };
  handcraftedFeatures: {
    colorSpace: 'CIELAB';
    textureMetrics: ['GLCM', 'LBP', 'Gabor'];
    morphometrics: ['fissureWidth', 'petechiaeDensity', 'coatingThickness'];
  };
  invarianceTraining: {
    method: 'CF-SimCLR';
    augmentations: ['lighting', 'camera', 'pose', 'device'];
  };
}
```

### 4. Multimodal Fusion Engine

```typescript
interface FusionEngineConfig {
  globalAttention: {
    model: 'MedFusion-TransNet';
    heads: 8;
    layers: 6;
    dropout: 0.1;
  };
  progressiveFusion: {
    model: 'PACFNet';
    levels: 4;
    attentionType: 'SACMF';
  };
  adaptiveGating: {
    model: 'TF_FGC';
    modalityWeights: 'learned';
    occlusionHandling: true;
  };
  crossModalBlend: {
    model: 'DCFB';
    deformable: true;
    positionEstimation: true;
  };
}
```

### 5. Predictive Intelligence

```typescript
interface PredictiveConfig {
  temporalModeling: {
    model: 'SurLonFormer';
    sequenceLength: 5;  // visits
    converterDetection: true;
    timeToEventRegression: true;
  };
  vesselPrediction: {
    vessels: ['LAD', 'LCX', 'RCA'];
    severityBands: ['none', 'mild', 'moderate', 'severe', 'occluded'];
    targetAccuracy: { LAD: 0.80, LCX: 0.80, RCA: 0.75 };
  };
  survivalAnalysis: {
    model: 'Cox' | 'Parametric';
    horizons: [1, 5, 10];  // years
    calibration: 'TemperatureScaling';
  };
}
```

### 6. Edge Deployment

```typescript
interface EdgeDeploymentConfig {
  optimization: {
    nas: 'ZO-DARTS+';
    quantization: 'INT8';
    distillation: true;
    targetSize: '50MB';
  };
  runtime: {
    android: 'TensorRT' | 'NNAPI';
    ios: 'CoreML';
    fallbackModel: 'TinyDhadkan';
  };
  performance: {
    targetLatency: 25;  // ms
    coldStart: 1500;    // ms
    throughput: 30;     // subjects/hour
  };
  storage: {
    database: 'SQLite-Encrypted';
    syncProtocol: 'DifferentialSync';
    offlineQueue: true;
  };
}
```

---

## Training Pipeline

### Phase 1: Self-Supervised Pretraining (Week 1-2)
- Dataset: 12,000+ unlabeled face/tongue images
- Method: DINOv2 with contrastive spectral tasks
- Output: Pretrained backbone checkpoints

### Phase 2: Super-Resolution Training (Week 2)
- Dataset: High/low resolution image pairs
- Method: SwinIR with synthetic downsampling
- Output: 4x upscaling model

### Phase 3: Segmentation Fine-tuning (Week 2-3)
- Dataset: Annotated ROI masks
- Method: MedSAM fine-tuning
- Target: IoU > 0.93

### Phase 4: Unimodal Baseline Training (Week 3)
- Separate face-only and tongue-only classifiers
- Establish baseline metrics

### Phase 5: Fusion Training (Week 4)
- Progressive: PACFNet → TF_FGC → DCFB
- Heavy augmentation + domain mixing

### Phase 6: Temporal Training (Week 5)
- SurLonFormer on longitudinal sequences
- Converter detection head

### Phase 7: Compression & Deployment (Week 6)
- ZO-DARTS+ architecture search
- Knowledge distillation
- INT8 quantization
- Edge build generation

---

## Validation Protocol

### Internal Validation
- 5-fold cross-validation on primary dataset
- Stratified by demographics

### External Validation
- Multi-center held-out test sets
- Cross-device evaluation
- Cross-geography evaluation

### Metrics Suite
- AUC-ROC, AUC-PR
- Sensitivity @ 90% specificity
- Calibration plots (reliability diagrams)
- Vessel-specific accuracy
- Per-language UX metrics
- Per-device latency breakdown

---

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    ASHA FIELD DEPLOYMENT                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐       │
│  │ ASHA Worker  │    │ PHC Center   │    │ District     │       │
│  │ Smartphone   │───▶│ Tablet       │───▶│ Server       │       │
│  │ (Offline)    │    │ (Batch sync) │    │ (Dashboard)  │       │
│  └──────────────┘    └──────────────┘    └──────────────┘       │
│        │                    │                    │               │
│        ▼                    ▼                    ▼               │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐       │
│  │ Local DB     │    │ Sync Queue   │    │ Analytics    │       │
│  │ (Encrypted)  │    │ (Priority)   │    │ (Aggregate)  │       │
│  └──────────────┘    └──────────────┘    └──────────────┘       │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Data Requirements

### Required Datasets
1. **Primary Training Set**: Face + tongue images with angiography-confirmed CAD labels
2. **Longitudinal Cohort**: Multi-visit sequences for temporal modeling
3. **Demographic Strata**: Age, sex, skin tone, geographic region
4. **Device Diversity**: Multiple smartphone models for acquisition invariance

### Data Schema
```typescript
interface ScreeningRecord {
  id: string;
  timestamp: Date;
  demographics: {
    age: number;
    sex: 'M' | 'F' | 'O';
    skinTone: FitzpatrickScale;
    region: IndianState;
  };
  images: {
    face: ImageData;
    tongue: ImageData;
    depth?: DepthData;
  };
  labels?: {
    cadPresent: boolean;
    vesselStenosis: {
      LAD: StenosisSeverity;
      LCX: StenosisSeverity;
      RCA: StenosisSeverity;
    };
    angiographyDate?: Date;
  };
  predictions: {
    riskBand: RiskLevel;
    cadProbability: number;
    vesselProbabilities: VesselPredictions;
    converterAlert?: boolean;
  };
}
```

---

*Document Version: 5.0*
*Last Updated: 2026-01-19*
*Classification: Production Architecture Specification*
