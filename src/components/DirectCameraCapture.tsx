/**
 * DirectCameraCapture Component
 * 
 * Direct camera capture with visual angle guidance for 60° profiles.
 * Features:
 * - Live camera preview
 * - Visual angle overlay guides
 * - Voice guidance in selected language
 * - Multi-language support
 */

import { useState, useRef, useCallback, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Camera, 
  X, 
  Check, 
  RotateCw, 
  Volume2, 
  VolumeX,
  ChevronLeft,
  ChevronRight,
  Upload,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMultiLanguage, type SupportedLanguage } from '@/hooks/useMultiLanguage';
import { toast } from 'sonner';

type PhotoAngle = 'frontal' | 'left-60' | 'right-60' | 'top';

interface AngleConfig {
  id: PhotoAngle;
  labelKey: string;
  descKey: string;
  voiceKey: string;
  angleGuideKey: string;
  rotation: number; // Visual guide rotation
}

const ANGLE_CONFIGS: AngleConfig[] = [
  {
    id: 'frontal',
    labelKey: 'analysis.frontalView',
    descKey: 'analysis.frontalDesc',
    voiceKey: 'voice.takeFrontalPhoto',
    angleGuideKey: 'angle.frontal',
    rotation: 0
  },
  {
    id: 'left-60',
    labelKey: 'analysis.leftProfile',
    descKey: 'analysis.leftProfileDesc',
    voiceKey: 'voice.takeLeftProfile',
    angleGuideKey: 'angle.left60',
    rotation: -60
  },
  {
    id: 'right-60',
    labelKey: 'analysis.rightProfile',
    descKey: 'analysis.rightProfileDesc',
    voiceKey: 'voice.takeRightProfile',
    angleGuideKey: 'angle.right60',
    rotation: 60
  },
  {
    id: 'top',
    labelKey: 'analysis.topView',
    descKey: 'analysis.topViewDesc',
    voiceKey: 'voice.takeTopView',
    angleGuideKey: 'angle.top',
    rotation: 0
  }
];

interface CapturedPhoto {
  angle: PhotoAngle;
  file: File;
  preview: string;
}

interface DirectCameraCaptureProps {
  onPhotosComplete: (photos: File[]) => void;
  onCancel?: () => void;
}

export function DirectCameraCapture({ onPhotosComplete, onCancel }: DirectCameraCaptureProps) {
  const { t, currentLanguage, switchLanguage, speak, isSpeaking, languages } = useMultiLanguage();
  
  const [currentAngleIndex, setCurrentAngleIndex] = useState(0);
  const [capturedPhotos, setCapturedPhotos] = useState<CapturedPhoto[]>([]);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [mode, setMode] = useState<'camera' | 'upload'>('camera');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const currentAngle = ANGLE_CONFIGS[currentAngleIndex];
  const completedCount = capturedPhotos.length;
  const progress = (completedCount / ANGLE_CONFIGS.length) * 100;

  // Start camera
  const startCamera = useCallback(async () => {
    try {
      setCameraError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'user',
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        }
      });
      setStream(mediaStream);
      // Don't set srcObject here — the video element may not exist yet.
      // A separate useEffect handles it when both stream and ref are ready.
    } catch (error: unknown) {
      const err = error as Error;
      console.error('Camera error:', err);
      const isNotFound = err.name === 'NotFoundError' || err.name === 'DeviceNotFoundError';
      const isNotAllowed = err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError';
      
      if (isNotFound) {
        setCameraError('No camera detected. Use the buttons below to take photos with your device camera or upload from gallery.');
      } else if (isNotAllowed) {
        setCameraError('Camera permission denied. Please allow camera access in browser settings, or use file upload.');
      } else {
        setCameraError('Camera unavailable. Use the upload button below — it will open your device camera.');
      }
      setMode('upload');
    }
  }, []);

  // Stop camera
  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  // Attach stream to video element when both are ready (fixes the black screen bug)
  useEffect(() => {
    if (stream && videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  // Initialize camera on mount
  useEffect(() => {
    if (mode === 'camera') {
      startCamera();
    }
    return () => stopCamera();
  }, [mode]);

  // Voice guidance when angle changes — with delay to let voices load
  useEffect(() => {
    if (voiceEnabled && currentAngle) {
      // Small delay to avoid TTS race conditions and let voices load
      const timer = setTimeout(() => {
        const text = t(currentAngle.voiceKey);
        speak(text);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [currentAngleIndex, voiceEnabled]);

  // Capture photo from camera
  const capturePhoto = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    setIsCapturing(true);
    
    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      
      if (!context) return;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      // Mirror the image for selfie camera
      context.translate(canvas.width, 0);
      context.scale(-1, 1);
      context.drawImage(video, 0, 0);
      
      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, 'image/jpeg', 0.95);
      });
      
      if (!blob) return;
      
      const file = new File([blob], `${currentAngle.id}-${Date.now()}.jpg`, { type: 'image/jpeg' });
      const preview = URL.createObjectURL(blob);
      
      setCapturedPhotos(prev => {
        // Replace existing photo for this angle or add new
        const filtered = prev.filter(p => p.angle !== currentAngle.id);
        return [...filtered, { angle: currentAngle.id, file, preview }];
      });
      
      toast.success(t('analysis.capturePhoto') + ' ✓');
      
      // Auto-advance to next angle
      if (currentAngleIndex < ANGLE_CONFIGS.length - 1) {
        setTimeout(() => setCurrentAngleIndex(prev => prev + 1), 500);
      }
    } catch (error) {
      console.error('Capture error:', error);
      toast.error(t('common.retry'));
    } finally {
      setIsCapturing(false);
    }
  }, [currentAngle, currentAngleIndex, t]);

  // Handle file upload
  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const preview = URL.createObjectURL(file);
    setCapturedPhotos(prev => {
      const filtered = prev.filter(p => p.angle !== currentAngle.id);
      return [...filtered, { angle: currentAngle.id, file, preview }];
    });
    
    toast.success(t('analysis.uploadPhoto') + ' ✓');
    
    // Auto-advance to next angle
    if (currentAngleIndex < ANGLE_CONFIGS.length - 1) {
      setTimeout(() => setCurrentAngleIndex(prev => prev + 1), 500);
    }
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [currentAngle, currentAngleIndex, t]);

  // Retake photo for specific angle
  const retakePhoto = useCallback((angle: PhotoAngle) => {
    setCapturedPhotos(prev => prev.filter(p => p.angle !== angle));
    const angleIndex = ANGLE_CONFIGS.findIndex(a => a.id === angle);
    setCurrentAngleIndex(angleIndex);
  }, []);

  // Complete and submit
  const handleComplete = useCallback(() => {
    if (capturedPhotos.length < ANGLE_CONFIGS.length) {
      toast.error(`${t('common.photos')}: ${capturedPhotos.length}/${ANGLE_CONFIGS.length}`);
      return;
    }
    
    stopCamera();
    const orderedPhotos = ANGLE_CONFIGS.map(config => 
      capturedPhotos.find(p => p.angle === config.id)?.file
    ).filter(Boolean) as File[];
    
    onPhotosComplete(orderedPhotos);
  }, [capturedPhotos, stopCamera, onPhotosComplete, t]);

  // Get photo for angle
  const getPhotoForAngle = (angle: PhotoAngle) => {
    return capturedPhotos.find(p => p.angle === angle);
  };

  return (
    <div className="space-y-4">
      {/* Header with language selector */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge variant="outline">
            {completedCount}/{ANGLE_CONFIGS.length} {t('common.photos')}
          </Badge>
          <Progress value={progress} className="w-24 h-2" />
        </div>
        
        <div className="flex items-center gap-2">
          {/* Language selector */}
          <div className="relative">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowLanguageSelector(!showLanguageSelector)}
            >
              {languages.find(l => l.code === currentLanguage)?.nativeName || 'EN'}
            </Button>
            
            {showLanguageSelector && (
              <Card className="absolute right-0 top-10 z-50 w-48 max-h-64 overflow-y-auto">
                <CardContent className="p-2">
                  {languages.map(lang => (
                    <Button
                      key={lang.code}
                      variant={currentLanguage === lang.code ? "default" : "ghost"}
                      size="sm"
                      className="w-full justify-start mb-1"
                      onClick={() => {
                        switchLanguage(lang.code as SupportedLanguage);
                        setShowLanguageSelector(false);
                      }}
                    >
                      {lang.nativeName}
                    </Button>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
          
          {/* Voice toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setVoiceEnabled(!voiceEnabled)}
          >
            {voiceEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mode toggle */}
      <div className="flex gap-2">
        <Button
          variant={mode === 'camera' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setMode('camera')}
          className="flex-1"
        >
          <Camera className="h-4 w-4 mr-2" />
          {t('analysis.useCamera')}
        </Button>
        <Button
          variant={mode === 'upload' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setMode('upload')}
          className="flex-1"
        >
          <Upload className="h-4 w-4 mr-2" />
          {t('analysis.uploadFile')}
        </Button>
      </div>

      {/* Main capture area */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center justify-between">
            <span>{t(currentAngle.labelKey)}</span>
            <Badge variant="secondary">
              {currentAngleIndex + 1} {t('common.of')} {ANGLE_CONFIGS.length}
            </Badge>
          </CardTitle>
          <p className="text-sm text-muted-foreground">{t(currentAngle.descKey)}</p>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Camera/Upload view */}
          <div className="relative aspect-[4/3] bg-black rounded-lg overflow-hidden">
            {mode === 'camera' && stream ? (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover transform scale-x-[-1]"
                />
                <canvas ref={canvasRef} className="hidden" />
                
                {/* Angle overlay guide */}
                <div className="absolute inset-0 pointer-events-none">
                  {/* Center face guide */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-48 h-64 border-2 border-dashed border-white/50 rounded-full" />
                  </div>
                  
                  {/* Angle indicator for profiles */}
                  {(currentAngle.id === 'left-60' || currentAngle.id === 'right-60') && (
                    <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
                      <div className="bg-black/70 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                        {currentAngle.id === 'left-60' ? (
                          <ChevronLeft className="h-6 w-6 animate-pulse" />
                        ) : (
                          <ChevronRight className="h-6 w-6 animate-pulse" />
                        )}
                        <span className="font-bold">60°</span>
                        <span className="text-sm">{t('angle.degrees')}</span>
                      </div>
                    </div>
                  )}
                  
                  {/* Top view indicator */}
                  {currentAngle.id === 'top' && (
                    <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
                      <div className="bg-black/70 text-white px-4 py-2 rounded-lg text-center">
                        <span className="text-sm">↓ 30° {t('angle.degrees')}</span>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : mode === 'camera' && cameraError ? (
              <div className="flex flex-col items-center justify-center h-full text-white p-6">
                <Camera className="h-12 w-12 mb-4 opacity-50" />
                <p className="text-sm text-center mb-4">{cameraError}</p>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Camera className="h-5 w-5 mr-2" />
                  {t('analysis.capturePhoto')} / {t('analysis.uploadPhoto')}
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="user"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-6">
                <Upload className="h-12 w-12 mb-4" />
                <p className="text-sm mb-2 font-medium">{t(currentAngle.labelKey)}</p>
                <p className="text-xs mb-4 text-center">{t(currentAngle.angleGuideKey)}</p>
                <div className="flex gap-2">
                  <Button
                    onClick={() => {
                      // Create a camera-specific input
                      const input = document.createElement('input');
                      input.type = 'file';
                      input.accept = 'image/*';
                      input.capture = 'user';
                      input.onchange = (e) => {
                        const file = (e.target as HTMLInputElement).files?.[0];
                        if (file) {
                          const preview = URL.createObjectURL(file);
                          setCapturedPhotos(prev => {
                            const filtered = prev.filter(p => p.angle !== currentAngle.id);
                            return [...filtered, { angle: currentAngle.id, file, preview }];
                          });
                          toast.success(t('analysis.capturePhoto') + ' ✓');
                          if (currentAngleIndex < ANGLE_CONFIGS.length - 1) {
                            setTimeout(() => setCurrentAngleIndex(prev => prev + 1), 500);
                          }
                        }
                      };
                      input.click();
                    }}
                  >
                    <Camera className="h-4 w-4 mr-2" />
                    {t('analysis.capturePhoto')}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    {t('analysis.uploadPhoto')}
                  </Button>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </div>
            )}
          </div>

          {/* Angle guidance text */}
          <div className="bg-muted p-3 rounded-lg">
            <p className="text-sm font-medium flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" />
              {t('angle.guide')}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {t(currentAngle.angleGuideKey)}
            </p>
          </div>

          {/* Capture/Upload button */}
          {mode === 'camera' && stream && (
            <Button
              size="lg"
              className="w-full h-14"
              onClick={capturePhoto}
              disabled={isCapturing}
            >
              {isCapturing ? (
                <RotateCw className="h-5 w-5 mr-2 animate-spin" />
              ) : (
                <Camera className="h-5 w-5 mr-2" />
              )}
              {t('analysis.capturePhoto')}
            </Button>
          )}

          {mode === 'upload' && (
            <>
              <Button
                size="lg"
                className="w-full h-14"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-5 w-5 mr-2" />
                {t('analysis.uploadPhoto')}
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="user"
                className="hidden"
                onChange={handleFileUpload}
              />
            </>
          )}
        </CardContent>
      </Card>

      {/* Photo thumbnails */}
      <div className="grid grid-cols-4 gap-2">
        {ANGLE_CONFIGS.map((config, index) => {
          const photo = getPhotoForAngle(config.id);
          const isActive = index === currentAngleIndex;
          
          return (
            <button
              key={config.id}
              onClick={() => setCurrentAngleIndex(index)}
              className={cn(
                "relative aspect-square rounded-lg border-2 overflow-hidden transition-all",
                photo ? "border-success" : isActive ? "border-primary" : "border-muted",
                isActive && "ring-2 ring-primary ring-offset-2"
              )}
            >
              {photo ? (
                <>
                  <img
                    src={photo.preview}
                    alt={t(config.labelKey)}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-1 right-1 bg-success text-success-foreground rounded-full p-0.5">
                    <Check className="h-3 w-3" />
                  </div>
                  <Button
                    size="icon"
                    variant="destructive"
                    className="absolute bottom-1 right-1 h-5 w-5"
                    onClick={(e) => {
                      e.stopPropagation();
                      retakePhoto(config.id);
                    }}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-full bg-muted/50">
                  <Camera className="h-4 w-4 text-muted-foreground" />
                  <span className="text-[10px] text-muted-foreground mt-1">
                    {index + 1}
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Navigation */}
      <div className="flex gap-2">
        <Button
          variant="outline"
          onClick={() => setCurrentAngleIndex(prev => Math.max(0, prev - 1))}
          disabled={currentAngleIndex === 0}
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          {t('common.back')}
        </Button>
        
        {completedCount === ANGLE_CONFIGS.length ? (
          <Button
            className="flex-1"
            onClick={handleComplete}
          >
            <Check className="h-4 w-4 mr-2" />
            {t('common.complete')} & {t('analysis.startAnalysis')}
          </Button>
        ) : (
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => setCurrentAngleIndex(prev => Math.min(ANGLE_CONFIGS.length - 1, prev + 1))}
            disabled={currentAngleIndex === ANGLE_CONFIGS.length - 1}
          >
            {t('common.continue')}
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        )}
      </div>

      {/* Cancel button */}
      {onCancel && (
        <Button
          variant="ghost"
          className="w-full"
          onClick={() => {
            stopCamera();
            onCancel();
          }}
        >
          {t('common.cancel')}
        </Button>
      )}
    </div>
  );
}
