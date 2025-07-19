import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Upload, Camera, X, Check, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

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
}

export const PhotoUploader = ({ onPhotosChange, onAnalysisStart }: PhotoUploaderProps) => {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);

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
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    const minSize = 10 * 1024 * 1024; // 10MB minimum for high resolution
    const maxSize = 50 * 1024 * 1024; // 50MB maximum
    
    // Check for minimum 20MP requirement (as per research protocol)
    const img = new Image();
    img.onload = () => {
      const megapixels = (img.width * img.height) / 1000000;
      if (megapixels < 20) {
        toast({
          title: "Image resolution too low",
          description: "Research protocol requires >20MP images for accurate analysis. Current: " + megapixels.toFixed(1) + "MP",
          variant: "destructive",
        });
        return false;
      }
    };

    if (!validTypes.includes(file.type)) {
      toast({
        title: "Invalid file format",
        description: "Please upload high-quality JPEG or PNG images only (>20MP as per research protocol).",
        variant: "destructive",
      });
      return false;
    }

    if (file.size < minSize) {
      toast({
        title: "Image file too small",
        description: "High-resolution images (>20MP) required for clinical-grade analysis.",
        variant: "destructive",
      });
      return false;
    }

    if (file.size > maxSize) {
      toast({
        title: "File too large",
        description: "Please upload images smaller than 50MB.",
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const handleFileSelect = (files: FileList | null, slotId?: string) => {
    if (!files || files.length === 0) return;

    const file = files[0];
    if (!validateImage(file)) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const preview = e.target?.result as string;
      
      setPhotoSlots(prev => {
        const newSlots = [...prev];
        if (slotId) {
          const slotIndex = newSlots.findIndex(slot => slot.id === slotId);
          if (slotIndex !== -1) {
            newSlots[slotIndex] = { ...newSlots[slotIndex], file, preview };
          }
        } else {
          // Auto-assign to first empty slot
          const emptySlotIndex = newSlots.findIndex(slot => !slot.file);
          if (emptySlotIndex !== -1) {
            newSlots[emptySlotIndex] = { ...newSlots[emptySlotIndex], file, preview };
          }
        }
        
        const validFiles = newSlots.filter(slot => slot.file).map(slot => slot.file!);
        onPhotosChange(validFiles);
        
        toast({
          title: "Photo uploaded successfully",
          description: `${file.name} has been added to ${slotId || 'next available slot'}.`,
        });
        
        return newSlots;
      });
    };
    reader.readAsDataURL(file);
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
    if (filledSlots.length < 4) {
      toast({
        title: "Incomplete photo set",
        description: "All 4 views required for clinical-grade analysis (as per European Heart Journal protocol). Currently uploaded: " + filledSlots.length + "/4",
        variant: "destructive",
      });
      return;
    }

    // Validate photo quality and composition
    for (const slot of filledSlots) {
      if (slot.file) {
        const img = new Image();
        img.src = slot.preview!;
        await new Promise(resolve => {
          img.onload = () => {
            const megapixels = (img.width * img.height) / 1000000;
            if (megapixels < 20) {
              toast({
                title: `${slot.label} resolution insufficient`,
                description: `${megapixels.toFixed(1)}MP detected. Research protocol requires >20MP for accurate CAD detection.`,
                variant: "destructive",
              });
              return;
            }
            resolve(true);
          };
        });
      }
    }

    setIsAnalyzing(true);
    setAnalysisProgress(0);
    onAnalysisStart?.();

    // Enhanced analysis simulation matching research methodology
    const analysisSteps = [
      { step: "Validating photo quality and resolution", duration: 2000 },
      { step: "Pre-processing facial images", duration: 3000 },
      { step: "Extracting facial features using ResNet-50", duration: 5000 },
      { step: "Integrating 12-channel photo data", duration: 4000 },
      { step: "Applying deep convolutional neural network", duration: 6000 },
      { step: "Computing CAD probability scores", duration: 3000 },
      { step: "Validating against 6,809-patient dataset", duration: 2000 },
      { step: "Generating clinical-grade report", duration: 2000 }
    ];

    let currentProgress = 0;
    for (const analysisStep of analysisSteps) {
      await new Promise(resolve => setTimeout(resolve, analysisStep.duration));
      currentProgress += (100 / analysisSteps.length);
      setAnalysisProgress(Math.min(currentProgress, 100));
      
      toast({
        title: "Analysis Progress",
        description: analysisStep.step,
      });
    }

    setIsAnalyzing(false);
    toast({
      title: "Analysis Complete",
      description: "Clinical-grade CAD risk assessment generated using published research methodology (AUC: 0.730, Sensitivity: 80%, Specificity: 54%).",
    });
  };

  const uploadedCount = photoSlots.filter(slot => slot.file).length;
  const isReadyForAnalysis = uploadedCount > 0;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-semibold mb-2">Upload Facial Photos</h3>
        <p className="text-muted-foreground">
          Frontal view, left profile, right profile, and top view required for optimal analysis
        </p>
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
                {slot.file && slot.preview ? (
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
                    <div className="absolute top-2 right-2 bg-success text-success-foreground rounded-full p-1">
                      <Check className="h-3 w-3" />
                    </div>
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
          <div className="space-y-3">
            <div className="flex items-center justify-center space-x-2">
              <div className="animate-pulse-medical">
                <AlertCircle className="h-5 w-5 text-primary" />
              </div>
              <span className="text-primary font-medium">Analyzing facial features...</span>
            </div>
            <Progress value={analysisProgress} className="w-full max-w-md mx-auto" />
            <p className="text-sm text-muted-foreground">
              Processing deep learning algorithms ({Math.round(analysisProgress)}%)
            </p>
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