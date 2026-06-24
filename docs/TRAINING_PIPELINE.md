# Dhadkan AI Training Pipeline Documentation

## Production Training Infrastructure v1.0

---

## 1. Data Curation Pipeline

### 1.1 Multi-Center Dataset Assembly

```yaml
Dataset Requirements:
  Primary Sources:
    - Angiography-confirmed CAD cohorts (N ≥ 5,000)
    - CCTA-validated subclinical cohorts (N ≥ 3,000)
    - Longitudinal follow-up cohorts (N ≥ 1,500, ≥2 visits)
  
  Modalities per Subject:
    - Face RGB: frontal + 45° bilateral (3 images minimum)
    - Tongue RGB: dorsal view, standardized lighting
    - Depth map: TrueDepth or structured light (optional)
    - Metadata: age, sex, smoking, diabetes, hypertension
  
  Stratification:
    - Age bands: 30-45, 45-55, 55-65, 65+
    - Sex: 50% female target
    - Skin tone: Fitzpatrick I-VI balanced
    - Device: ≥5 smartphone models
    - Geography: North/South/East/West India representation
```

### 1.2 Label Schema

```typescript
interface CADLabels {
  // Binary CAD presence
  cad_present: boolean;
  
  // Vessel-specific stenosis (3-class)
  lad_stenosis: 'none_mild' | 'moderate' | 'severe_occluded';
  lcx_stenosis: 'none_mild' | 'moderate' | 'severe_occluded';
  rca_stenosis: 'none_mild' | 'moderate' | 'severe_occluded';
  
  // Severity grading
  gensini_score?: number;
  syntax_score?: number;
  
  // Outcomes (if available)
  mace_event?: boolean;
  mace_time_months?: number;
  revascularization?: 'none' | 'pci' | 'cabg';
}

interface BiomarkerLabels {
  // Frank's sign (earlobe crease)
  franks_sign_left: 0 | 1 | 2 | 3;  // severity grade
  franks_sign_right: 0 | 1 | 2 | 3;
  
  // Xanthelasma
  xanthelasma_present: boolean;
  xanthelasma_area_mm2?: number;
  
  // Tongue features
  tongue_color: 'pink' | 'pale' | 'red' | 'purple' | 'blue';
  tongue_coating: 'none' | 'thin_white' | 'thick_white' | 'yellow' | 'grey';
  tongue_fissures: 'none' | 'mild' | 'moderate' | 'severe';
  sublingual_veins: 'normal' | 'dilated' | 'tortuous';
}
```

---

## 2. Self-Supervised Pretraining

### 2.1 DINOv2 Pretraining Protocol

```python
# DINOv2 Pretraining Configuration
pretraining_config = {
    "backbone": "vit_large_patch14",
    "image_size": 518,
    "patch_size": 14,
    
    # Dataset
    "unlabeled_corpus_size": 12000,
    "domains": ["face", "tongue", "medical_general"],
    
    # Training
    "epochs": 100,
    "batch_size": 64,
    "base_lr": 0.0005,
    "warmup_epochs": 10,
    "weight_decay": 0.04,
    
    # DINO-specific
    "teacher_temp": 0.04,
    "student_temp": 0.1,
    "center_momentum": 0.9,
    "local_crops_number": 8,
    "global_crops_scale": (0.4, 1.0),
    "local_crops_scale": (0.05, 0.4),
    
    # Checkpointing
    "save_freq": 10,
    "checkpoint_dir": "./checkpoints/dinov2_pretrain/"
}
```

### 2.2 CF-SimCLR Acquisition Invariance

```python
# Counterfactual Contrastive Learning for Domain Invariance
cf_simclr_config = {
    "backbone": "dinov2_vit_large",
    "projection_dim": 128,
    
    # Counterfactual augmentations (acquisition shifts)
    "cf_augmentations": {
        "camera_simulation": {
            "sensor_noise": (0.01, 0.05),
            "color_cast": (-0.1, 0.1),
            "jpeg_quality": (50, 95),
            "resolution_scale": (0.5, 1.0)
        },
        "lighting_simulation": {
            "brightness": (0.7, 1.3),
            "contrast": (0.8, 1.2),
            "color_temp": (4000, 7000),  # Kelvin
            "shadow_intensity": (0.0, 0.3)
        },
        "pose_simulation": {
            "rotation": (-15, 15),  # degrees
            "translation": (-0.1, 0.1),  # fraction
            "scale": (0.9, 1.1)
        }
    },
    
    # Training
    "temperature": 0.07,
    "epochs": 50,
    "batch_size": 256,
    "learning_rate": 0.001
}
```

---

## 3. Super-Resolution Pipeline (SwinIR)

### 3.1 Training Configuration

```python
swinir_config = {
    "model": {
        "upscale": 4,
        "in_chans": 3,
        "img_size": 64,
        "window_size": 8,
        "img_range": 1.0,
        "depths": [6, 6, 6, 6, 6, 6],
        "embed_dim": 180,
        "num_heads": [6, 6, 6, 6, 6, 6],
        "mlp_ratio": 2,
        "upsampler": "pixelshuffle"
    },
    
    "training": {
        "dataset": "paired_hr_lr_medical",
        "patch_size": 64,
        "batch_size": 32,
        "epochs": 500,
        "learning_rate": 2e-4,
        "lr_scheduler": "cosine_annealing",
        "loss": {
            "l1_weight": 1.0,
            "perceptual_weight": 0.1,
            "gan_weight": 0.0  # Optional GAN loss
        }
    },
    
    "augmentation": {
        "horizontal_flip": True,
        "vertical_flip": True,
        "rotation": [0, 90, 180, 270],
        "mixup_alpha": 0.2
    }
}
```

### 3.2 Synthetic Training Data Generation

```python
def generate_sr_training_pairs(hr_images, degradation_config):
    """
    Generate Low-Resolution training pairs from High-Resolution images
    using realistic degradation simulation.
    """
    degradations = {
        "blur_kernels": ["gaussian", "motion", "defocus"],
        "blur_sigma": (0.5, 4.0),
        "downsample_modes": ["bicubic", "bilinear", "area"],
        "noise_types": ["gaussian", "poisson", "speckle"],
        "noise_level": (0, 25),
        "jpeg_quality": (30, 95),
        "resize_scales": [0.25, 0.5]
    }
    
    # Apply random degradation pipeline
    # Returns (LR, HR) pairs for training
```

---

## 4. Segmentation Fine-tuning (MedSAM)

### 4.1 MedSAM Configuration

```python
medsam_config = {
    "base_model": "medsam_vit_b",
    "image_encoder": "vit_b",
    
    "regions": {
        "tongue": {
            "train_samples": 2000,
            "val_samples": 400,
            "target_iou": 0.95
        },
        "earlobe_left": {
            "train_samples": 1500,
            "val_samples": 300,
            "target_iou": 0.93
        },
        "earlobe_right": {
            "train_samples": 1500,
            "val_samples": 300,
            "target_iou": 0.93
        },
        "periorbital": {
            "train_samples": 1000,
            "val_samples": 200,
            "target_iou": 0.90
        }
    },
    
    "training": {
        "epochs": 100,
        "batch_size": 8,
        "learning_rate": 1e-5,
        "weight_decay": 0.01,
        "optimizer": "AdamW",
        "loss": "dice_bce_combined"
    }
}
```

---

## 5. Multimodal Fusion Training

### 5.1 Progressive Training Protocol

```python
fusion_training_protocol = {
    "stage_1_unimodal": {
        "description": "Train individual modality encoders",
        "epochs": 50,
        "models": ["face_encoder", "tongue_encoder", "depth_encoder"],
        "freeze_backbone": False,
        "learning_rate": 1e-4
    },
    
    "stage_2_early_fusion": {
        "description": "PACFNet progressive attention fusion",
        "epochs": 30,
        "freeze": ["backbone"],
        "train": ["pacfnet_layers", "attention_modules"],
        "learning_rate": 5e-5
    },
    
    "stage_3_gated_fusion": {
        "description": "TF_FGC adaptive feature gating",
        "epochs": 20,
        "freeze": ["backbone", "pacfnet_layers"],
        "train": ["gating_network", "classifier_heads"],
        "learning_rate": 1e-5
    },
    
    "stage_4_dcfb_alignment": {
        "description": "Deformable Cross Feature Blend for positional alignment",
        "epochs": 15,
        "freeze": ["backbone"],
        "train": ["dcfb_module", "fusion_layers"],
        "learning_rate": 5e-6
    },
    
    "stage_5_end_to_end": {
        "description": "Fine-tune entire pipeline end-to-end",
        "epochs": 10,
        "freeze": [],
        "learning_rate": 1e-6,
        "gradient_clip": 1.0
    }
}
```

### 5.2 Loss Functions

```python
loss_configuration = {
    "classification_losses": {
        "cad_binary": {
            "type": "focal_loss",
            "gamma": 2.0,
            "alpha": 0.75,
            "weight": 1.0
        },
        "risk_band": {
            "type": "ordinal_cross_entropy",
            "num_classes": 5,
            "weight": 0.8
        },
        "vessel_specific": {
            "type": "multi_task_focal",
            "tasks": ["lad", "lcx", "rca"],
            "weight": 1.5
        }
    },
    
    "auxiliary_losses": {
        "feature_consistency": {
            "type": "cosine_embedding_loss",
            "weight": 0.1
        },
        "modality_alignment": {
            "type": "contrastive_loss",
            "temperature": 0.07,
            "weight": 0.2
        },
        "biomarker_regression": {
            "type": "smooth_l1",
            "targets": ["crease_volume", "coating_density"],
            "weight": 0.3
        }
    },
    
    "regularization": {
        "gating_entropy": {
            "description": "Encourage decisive gating",
            "weight": 0.05
        },
        "attention_sparsity": {
            "description": "Sparse attention maps",
            "weight": 0.02
        }
    }
}
```

---

## 6. Temporal Model Training (SurLonFormer)

### 6.1 Longitudinal Sequence Training

```python
temporal_config = {
    "model": {
        "architecture": "surlonformer",
        "encoder": "dinov2_fused",
        "hidden_dim": 512,
        "num_heads": 8,
        "num_layers": 6,
        "max_sequence_length": 10,  # visits
        "time_encoding": "sinusoidal_relative"
    },
    
    "tasks": {
        "converter_detection": {
            "type": "binary_classification",
            "description": "Predict transition to severe CAD",
            "weight": 1.0
        },
        "time_to_event": {
            "type": "survival_regression",
            "description": "Predict months to MACE",
            "weight": 0.8
        },
        "progression_trajectory": {
            "type": "ordinal_sequence",
            "description": "Predict risk band progression",
            "weight": 0.6
        }
    },
    
    "training": {
        "epochs": 100,
        "batch_size": 16,
        "learning_rate": 1e-4,
        "sequence_sampling": "balanced_converter",
        "augmentation": {
            "temporal_dropout": 0.1,
            "visit_shuffle": False,
            "time_jitter": 30  # days
        }
    }
}
```

---

## 7. Neural Architecture Search (ZO-DARTS+)

### 7.1 Search Configuration

```python
nas_config = {
    "search_space": {
        "backbone_choices": ["mobilenetv3", "efficientnet_b0", "shufflenet"],
        "fusion_choices": ["concat", "attention", "gated"],
        "head_choices": ["linear", "mlp_2layer", "mlp_3layer"],
        "activation_choices": ["relu", "gelu", "swish"],
        "normalization_choices": ["batchnorm", "layernorm", "groupnorm"]
    },
    
    "constraints": {
        "max_flops": 500_000_000,  # 500M FLOPs
        "max_params": 10_000_000,  # 10M parameters
        "max_latency_ms": 25,
        "target_device": "snapdragon_665"
    },
    
    "search": {
        "algorithm": "zo_darts_plus",
        "probability_normalization": "sparsemax",
        "epochs": 50,
        "arch_learning_rate": 3e-4,
        "weight_learning_rate": 1e-3,
        "annealing_epochs": 10
    },
    
    "output": {
        "top_k_architectures": 5,
        "save_path": "./nas_results/",
        "export_onnx": True
    }
}
```

### 7.2 Knowledge Distillation

```python
distillation_config = {
    "teacher": {
        "model": "full_multimodal_fusion",
        "checkpoint": "./checkpoints/best_full_model.pth"
    },
    
    "student": {
        "model": "nas_compact_architecture",
        "checkpoint": "./nas_results/best_arch.pth"
    },
    
    "training": {
        "epochs": 100,
        "batch_size": 64,
        "temperature": 4.0,
        "alpha": 0.7,  # Weight for distillation loss
        "learning_rate": 1e-3,
        
        "losses": {
            "kl_divergence": 0.7,
            "feature_matching": 0.2,
            "hard_label": 0.1
        }
    }
}
```

---

## 8. Quantization & Edge Optimization

### 8.1 INT8 Quantization Pipeline

```python
quantization_config = {
    "calibration": {
        "dataset_size": 1000,
        "method": "entropy",  # or "minmax", "percentile"
        "per_channel": True
    },
    
    "tensorrt": {
        "precision": "int8",
        "workspace_size": 1 << 30,  # 1GB
        "max_batch_size": 4,
        "dla_core": -1,  # Disable DLA for compatibility
        "calibrator": "entropy2"
    },
    
    "coreml": {
        "precision": "int8",
        "compute_units": "all",
        "minimum_ios_version": "14.0"
    },
    
    "validation": {
        "accuracy_drop_threshold": 0.02,  # Max 2% accuracy drop
        "latency_target_ms": 25,
        "memory_target_mb": 50
    }
}
```

---

## 9. Data Augmentation Suite

```python
augmentation_pipeline = {
    "geometric": {
        "horizontal_flip": {"p": 0.5},
        "rotation": {"limit": 15, "p": 0.3},
        "affine": {"scale": (0.9, 1.1), "translate": 0.1, "p": 0.3},
        "perspective": {"scale": 0.05, "p": 0.2}
    },
    
    "color": {
        "brightness_contrast": {"brightness": 0.2, "contrast": 0.2, "p": 0.5},
        "hue_saturation": {"hue": 10, "saturation": 20, "p": 0.3},
        "rgb_shift": {"r": 15, "g": 15, "b": 15, "p": 0.3},
        "clahe": {"clip_limit": 2.0, "p": 0.2}
    },
    
    "noise": {
        "gaussian_noise": {"var_limit": (10, 50), "p": 0.2},
        "iso_noise": {"intensity": 0.1, "p": 0.2},
        "jpeg_compression": {"quality": (50, 90), "p": 0.3}
    },
    
    "domain_specific": {
        "skin_tone_shift": {"range": 0.15, "p": 0.3},
        "lighting_simulation": {"types": ["indoor", "outdoor", "clinical"], "p": 0.4},
        "device_simulation": {"models": ["low_end", "mid_range", "high_end"], "p": 0.3}
    },
    
    "advanced": {
        "mixup": {"alpha": 0.2, "p": 0.3},
        "cutmix": {"alpha": 1.0, "p": 0.2},
        "cutout": {"num_holes": 4, "max_size": 32, "p": 0.2}
    }
}
```

---

## 10. Training Monitoring & Checkpointing

```python
monitoring_config = {
    "logging": {
        "platform": "wandb",  # or tensorboard
        "project": "dhadkan ai-production",
        "log_frequency": 100,  # steps
        "log_images": True,
        "log_gradients": True
    },
    
    "checkpointing": {
        "save_frequency": 5,  # epochs
        "save_best": True,
        "best_metric": "val_auc",
        "keep_top_k": 3,
        "save_optimizer": True
    },
    
    "early_stopping": {
        "patience": 15,
        "min_delta": 0.001,
        "monitor": "val_auc"
    },
    
    "learning_rate_schedule": {
        "type": "cosine_annealing_warm_restarts",
        "T_0": 10,
        "T_mult": 2,
        "eta_min": 1e-7
    }
}
```

---

## Appendix: Hardware Requirements

```yaml
Training Infrastructure:
  GPU: 8x NVIDIA A100 80GB (recommended) or 4x V100 32GB (minimum)
  CPU: 64+ cores
  RAM: 512GB
  Storage: 10TB NVMe SSD
  
Inference Targets:
  High-end mobile: Snapdragon 8 Gen 2, A16 Bionic
  Mid-range mobile: Snapdragon 7 Gen 1, Dimensity 8100
  Low-end mobile: Snapdragon 665, Helio G85
  
Edge Devices:
  NVIDIA Jetson Orin Nano (clinic deployment)
  Raspberry Pi 4 with Coral TPU (experimental)
```
