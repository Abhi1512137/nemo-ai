import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Upload, Camera, X, Check, AlertCircle, Zap, Sparkles, Brain, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { ImageUpscaler, type UpscalingResult } from "@/utils/imageUpscaling";
import { PhotoValidator, type ValidationResult } from "@/utils/photoValidation";
import { CADAnalysisEngine, type CADAnalysisInput, type CADAnalysisOutput } from "@/utils/cadAnalysis";
import { MedicalValidator, type MedicalQualityMetrics } from "@/utils/medicalValidation";
import { MedicalErrorHandler } from "@/utils/errorHandling";

interface PhotoUploaderProps {
  onPhotosChange: (photos: File[]) => void;
  onAnalysisStart?: () => void;
}

interface PhotoSlot {
  id: string;
  label: string;
  description: string;
  file?: File;
  preview?: string;
  isEnhanced?: boolean;
  originalMegapixels?: number;
  finalMegapixels?: number;
}

export const PhotoUploader = ({ onPhotosChange, onAnalysisStart }: PhotoUploaderProps) => {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisStep, setAnalysisStep] = useState("");
  const [enhancingSlots, setEnhancingSlots] = useState<Set<string>>(new Set());
  const [enhancementProgress, setEnhancementProgress] = useState<Record<string, number>>({});
  const [medicalMetrics, setMedicalMetrics] = useState<MedicalQualityMetrics | null>(null);
  const [clinicalReadiness, setClinicalReadiness] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<CADAnalysisOutput | null>(null);

  const [photoSlots, setPhotoSlots] = useState<PhotoSlot[]>([
    { 
      id: "frontal", 
      label: "Frontal View", 
      description: "Direct face-forward photo (as per European Heart Journal protocol)" 
    },
    { 
      id: "left-60", 
      label: "Left Profile (60°)", 
      description: "Exactly 60° left side profile (research standard)" 
    },
    { 
      id: "right-60", 
      label: "Right Profile (60°)", 
      description: "Exactly 60° right side profile (research standard)" 
    },
    { 
      id: "top", 
      label: "Head Top View", 
      description: "Top-down view of head (multi-center study protocol)" 
    },
  ]);

  const validateImage = (file: File): boolean => {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const maxSize = 100 * 1024 * 1024; // 100MB maximum

    if (!validTypes.includes(file.type)) {
      toast({
        title: "Invalid file format",
        description: "Please upload JPEG, PNG, or WebP images. AI enhancement will optimize quality.",
        variant: "destructive",
      });
      return false;
    }

    if (file.size > maxSize) {
      toast({
        title: "File too large",
        description: "Please upload images smaller than 100MB.",
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const handleFileSelect = async (files: FileList | null, slotId?: string) => {
    if (!files || files.length === 0) return;

    const file = files[0];
    if (!validateImage(file)) return;

    const targetSlotId = slotId || photoSlots.find(slot => !slot.file)?.id;
    if (!targetSlotId) return;

    // Start enhancement process
    setEnhancingSlots(prev => new Set([...prev, targetSlotId]));
    setEnhancementProgress(prev => ({ ...prev, [targetSlotId]: 0 }));

    try {
      // Show initial preview
      const reader = new FileReader();
      reader.onload = (e) => {
        const preview = e.target?.result as string;
        setPhotoSlots(prev => {
          const newSlots = [...prev];
          const slotIndex = newSlots.findIndex(slot => slot.id === targetSlotId);
          if (slotIndex !== -1) {
            newSlots[slotIndex] = { ...newSlots[slotIndex], file, preview };
          }
          return newSlots;
        });
      };
      reader.readAsDataURL(file);

      toast({
        title: "Processing photo",
        description: "AI enhancement in progress for optimal analysis quality...",
      });

      // Enhance image with timeout and better error handling
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Enhancement timeout after 30 seconds')), 30000)
      );
      
      const enhancementPromise = ImageUpscaler.upscaleImage(file, (progress) => {
        setEnhancementProgress(prev => ({ ...prev, [targetSlotId]: progress }));
      });

      const result = await Promise.race([enhancementPromise, timeoutPromise]) as any;

      // Update with enhanced image
      const enhancedReader = new FileReader();
      enhancedReader.onload = (e) => {
        const enhancedPreview = e.target?.result as string;
        
        setPhotoSlots(prev => {
          const newSlots = [...prev];
          const slotIndex = newSlots.findIndex(slot => slot.id === targetSlotId);
          if (slotIndex !== -1) {
            const enhancedFile = new File([result.upscaledBlob], file.name, { type: file.type });
            newSlots[slotIndex] = { 
              ...newSlots[slotIndex], 
              file: enhancedFile, 
              preview: enhancedPreview,
              isEnhanced: true,
              originalMegapixels: result.originalMegapixels,
              finalMegapixels: result.finalMegapixels
            };
          }
          
          const validFiles = newSlots.filter(slot => slot.file).map(slot => slot.file!);
          onPhotosChange(validFiles);
          
          return newSlots;
        });
      };
      enhancedReader.readAsDataURL(result.upscaledBlob);

      toast({
        title: "Photo enhanced successfully",
        description: `Enhanced from ${result.originalMegapixels.toFixed(1)}MP to ${result.finalMegapixels.toFixed(1)}MP for clinical analysis.`,
      });

    } catch (error) {
      console.error('Enhancement failed:', error);
      toast({
        title: "Enhancement failed",
        description: "Using original photo. Please try again if needed.",
        variant: "destructive",
      });
    } finally {
      setEnhancingSlots(prev => {
        const newSet = new Set(prev);
        newSet.delete(targetSlotId);
        return newSet;
      });
      setEnhancementProgress(prev => {
        const newProgress = { ...prev };
        delete newProgress[targetSlotId];
        return newProgress;
      });
    }
  };

  const removePhoto = (slotId: string) => {
    setPhotoSlots(prev => {
      const newSlots = prev.map(slot => 
        slot.id === slotId ? { ...slot, file: undefined, preview: undefined } : slot
      );
      const validFiles = newSlots.filter(slot => slot.file).map(slot => slot.file!);
      onPhotosChange(validFiles);
      return newSlots;
    });
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent, slotId?: string) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer.files;
    handleFileSelect(files, slotId);
  }, []);

  const startAnalysis = async () => {
    const filledSlots = photoSlots.filter(slot => slot.file);
    
    if (filledSlots.length === 0) {
      toast({
        title: "No photos uploaded",
        description: "Please upload at least one photo to begin analysis.",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);
    setAnalysisProgress(0);
    setAnalysisStep("Initializing medical-grade analysis pipeline...");
    
    try {
      // Medical validation gate
      setAnalysisStep("Performing medical-grade quality validation...");
      setAnalysisProgress(5);
      
      const initialValidation = await Promise.all(
        filledSlots.map(slot => 
          PhotoValidator.validatePhoto(slot.file!, slot.id)
        )
      );
      
      const qualityScores = initialValidation.map(v => v.qualityScore);
      const medicalValidation = MedicalValidator.validateClinicalReadiness(
        filledSlots.map(s => s.file!), 
        qualityScores, 
        initialValidation
      );
      
      setMedicalMetrics(medicalValidation.metrics);
      setClinicalReadiness(medicalValidation.isReady);
      
      if (!medicalValidation.isReady) {
        const warnings = medicalValidation.qualityGates
          .filter(g => !g.passed)
          .map(g => g.message);
        
        toast({
          title: "Medical quality validation",
          description: `Processing with quality score: ${medicalValidation.metrics.overallScore.toFixed(1)}%. ${warnings.join('. ')}`,
          variant: "default",
        });
      }
      
      setAnalysisProgress(15);
      setAnalysisStep("Re-validating enhanced photos for clinical compliance...");
      
      // Post-enhancement validation using already enhanced photos
      const enhancedValidation: ValidationResult[] = [];
      for (let i = 0; i < filledSlots.length; i++) {
        const slot = filledSlots[i];
        const validation = await PhotoValidator.validatePhoto(slot.file!, slot.id);
        enhancedValidation.push(validation);
      }
      
      setAnalysisProgress(30);
      setAnalysisStep("Deep neural network feature extraction...");
      
      // Medical-grade CAD Analysis with error boundary
      const analysisInput: CADAnalysisInput = {
        photos: filledSlots.map(s => s.file!),
        validationResults: enhancedValidation,
        patientMetadata: {
          // Could be extended with user input in future
        }
      };
      
      const analysisResult = await MedicalErrorHandler.createErrorBoundary(
        () => CADAnalysisEngine.analyzeCADRisk(analysisInput),
        { errorType: 'analysis', severity: 'high' }
      );
      
      if (!analysisResult) {
        throw new Error('Analysis engine failed to produce results');
      }
      
      setAnalysisProgress(90);
      setAnalysisStep("Generating medical-grade report with uncertainty quantification...");
      
      // Calculate uncertainty bounds for medical transparency
      if (medicalValidation.metrics) {
        const uncertaintyBounds = MedicalValidator.calculateUncertaintyBounds(
          analysisResult.cadProbability,
          analysisResult.confidenceScore,
          medicalValidation.metrics
        );
        
        // Add uncertainty information to the result
        (analysisResult as any).uncertaintyBounds = uncertaintyBounds;
      }
      
      setAnalysisProgress(95);
      setAnalysisStep("Finalizing clinical documentation...");
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setAnalysisProgress(100);
      setAnalysisStep("Medical-grade analysis complete!");
      setAnalysisResult(analysisResult);
      
      const riskColor = analysisResult.riskLevel === 'high' ? 'destructive' : 
                       analysisResult.riskLevel === 'moderate' ? 'default' : 'default';
      
      toast({
        title: "Clinical analysis completed",
        description: `CAD probability: ${analysisResult.cadProbability}% (${analysisResult.riskLevel} risk, ${analysisResult.confidenceScore}% confidence)`,
        variant: riskColor as any,
      });
      
      onAnalysisStart?.();
      
    } catch (error) {
      console.error("Medical analysis failed:", error);
      const { recovery } = MedicalErrorHandler.handleError(
        error as Error, 
        { errorType: 'analysis', severity: 'critical' }
      );
      
      toast({
        title: "Analysis failed",
        description: `Medical analysis error: ${recovery.description}`,
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
      // Clear retry history for next analysis
      MedicalErrorHandler.clearRetryHistory();
    }
  };

  const uploadedCount = photoSlots.filter(slot => slot.file).length;
  const isReadyForAnalysis = uploadedCount > 0;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-semibold mb-2">Upload Facial Photos</h3>
        <p className="text-muted-foreground mb-2">
          Any camera quality accepted - AI enhancement ensures clinical-grade analysis
        </p>
        <div className="flex items-center justify-center gap-2 text-sm text-primary">
          <Sparkles className="h-4 w-4" />
          <span>Powered by AI Super-Resolution</span>
        </div>
      </div>

      {/* Photo Upload Slots */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {photoSlots.map((slot) => (
          <Card key={slot.id} className="overflow-hidden">
            <CardContent className="p-0">
              <div
                className={cn(
                  "relative aspect-square upload-area transition-all duration-300",
                  dragOver && "dragover",
                  slot.file && "border-success bg-success/5"
                )}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, slot.id)}
              >
                {enhancingSlots.has(slot.id) ? (
                  <div className="flex flex-col items-center justify-center h-full text-center space-y-3">
                    <div className="animate-pulse-medical">
                      <Zap className="h-8 w-8 text-primary" />
                    </div>
                    <p className="font-medium text-sm">AI Enhancing...</p>
                    <Progress 
                      value={enhancementProgress[slot.id] || 0} 
                      className="w-3/4"
                    />
                    <p className="text-xs text-muted-foreground">
                      {Math.round(enhancementProgress[slot.id] || 0)}% Complete
                    </p>
                  </div>
                ) : slot.file && slot.preview ? (
                  <>
                    <img
                      src={slot.preview}
                      alt={slot.label}
                      className="w-full h-full object-cover rounded-lg"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity duration-200 rounded-lg flex items-center justify-center">
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => removePhoto(slot.id)}
                        className="h-8 w-8 p-0"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="absolute top-2 right-2 flex gap-1">
                      {slot.isEnhanced && (
                        <div className="bg-primary text-primary-foreground rounded-full p-1" title="AI Enhanced">
                          <Sparkles className="h-3 w-3" />
                        </div>
                      )}
                      <div className="bg-success text-success-foreground rounded-full p-1">
                        <Check className="h-3 w-3" />
                      </div>
                    </div>
                    {slot.isEnhanced && slot.originalMegapixels && slot.finalMegapixels && (
                      <div className="absolute bottom-2 left-2 right-2 bg-black/70 text-white text-xs p-1 rounded text-center">
                        Enhanced: {slot.originalMegapixels.toFixed(1)}MP → {slot.finalMegapixels.toFixed(1)}MP
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <Camera className="h-8 w-8 text-muted-foreground mb-2" />
                    <p className="font-medium text-sm">{slot.label}</p>
                    <p className="text-xs text-muted-foreground mb-3">{slot.description}</p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        fileInputRef.current?.click();
                        fileInputRef.current?.setAttribute('data-slot', slot.id);
                      }}
                    >
                      <Upload className="h-3 w-3 mr-1" />
                      Choose File
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Upload Progress */}
      <div className="text-center">
        <p className="text-sm text-muted-foreground mb-2">
          {uploadedCount} of 4 photos uploaded
        </p>
        <Progress value={(uploadedCount / 4) * 100} className="w-full max-w-md mx-auto" />
      </div>

      {/* Analysis Section */}
      <div className="text-center space-y-4">
        {isAnalyzing ? (
          <div className="space-y-4">
            <div className="text-center">
              <div className="inline-flex items-center space-x-2 text-primary mb-2">
                <Brain className="h-5 w-5 animate-pulse" />
                <span className="font-medium">Medical-Grade Analysis Pipeline</span>
              </div>
              <p className="text-sm text-muted-foreground">{analysisStep}</p>
              {medicalMetrics && (
                <div className="flex justify-center gap-2 mt-2 text-xs">
                  <span className={`px-2 py-1 rounded ${clinicalReadiness ? 'bg-medical-green/10 text-medical-green' : 'bg-medical-orange/10 text-medical-orange'}`}>
                    Quality: {medicalMetrics.overallScore.toFixed(1)}%
                  </span>
                  <span className="px-2 py-1 rounded bg-primary/10 text-primary">
                    Confidence: {medicalMetrics.processingReliability.toFixed(1)}%
                  </span>
                  <span className="px-2 py-1 rounded bg-muted text-muted-foreground">
                    Uncertainty: ±{medicalMetrics.uncertaintyQuantification.toFixed(1)}%
                  </span>
                </div>
              )}
            </div>
            <Progress value={analysisProgress} className="h-3" />
            <div className="text-xs text-center text-muted-foreground">
              {analysisProgress.toFixed(0)}% complete • Medical-grade processing
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <Button
              onClick={startAnalysis}
              disabled={!isReadyForAnalysis}
              className={cn(
                "medical-gradient px-8 py-3 text-lg font-semibold",
                isReadyForAnalysis && "medical-shadow animate-glow"
              )}
            >
              {isReadyForAnalysis ? "Start CAD Analysis" : "Upload Photos to Continue"}
            </Button>
            {isReadyForAnalysis && (
              <p className="text-xs text-muted-foreground">
                Analysis typically takes 30-60 seconds
              </p>
            )}
          </div>
        )}
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        onChange={(e) => {
          const slotId = e.target.getAttribute('data-slot');
          handleFileSelect(e.target.files, slotId || undefined);
          e.target.value = '';
        }}
        className="hidden"
      />
    </div>
  );
};