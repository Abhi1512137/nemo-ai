/**
 * DirectCameraCapture Component v2.0
 * 
 * Competition-grade photo capture with:
 * - Robust camera initialization with multiple fallbacks
 * - Real-time image quality assessment (brightness, blur, face size)
 * - Visual angle overlays with 60° positioning guides
 * - Multi-language voice guidance via Web Speech API
 * - Accessible UI for low-literacy users (icons + color coding)
 */

import { useState, useRef, useCallback, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Camera, X, Check, RotateCw, Volume2, VolumeX,
  ChevronLeft, ChevronRight, Upload, Zap,
  Sun, Focus, AlertTriangle, CheckCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMultiLanguage, type SupportedLanguage } from '@/hooks/useMultiLanguage';
import { toast } from 'sonner';
import {
  ImageQualityAssessor,
  type QualityMetrics,
  type LiveHint,
  buildLiveHint,
  estimateFaceCenter,
  computeMotion,
  normalizeCapturedFrame,
} from '@/utils/imageQualityAssessment';

type PhotoAngle = 'frontal' | 'left-60' | 'right-60' | 'top';

interface AngleConfig {
  id: PhotoAngle;
  labelKey: string;
  descKey: string;
  voiceKey: string;
  angleGuideKey: string;
  rotation: number;
}

const ANGLE_CONFIGS: AngleConfig[] = [
  { id: 'frontal', labelKey: 'analysis.frontalView', descKey: 'analysis.frontalDesc', voiceKey: 'voice.takeFrontalPhoto', angleGuideKey: 'angle.frontal', rotation: 0 },
  { id: 'left-60', labelKey: 'analysis.leftProfile', descKey: 'analysis.leftProfileDesc', voiceKey: 'voice.takeLeftProfile', angleGuideKey: 'angle.left60', rotation: -60 },
  { id: 'right-60', labelKey: 'analysis.rightProfile', descKey: 'analysis.rightProfileDesc', voiceKey: 'voice.takeRightProfile', angleGuideKey: 'angle.right60', rotation: 60 },
  { id: 'top', labelKey: 'analysis.topView', descKey: 'analysis.topViewDesc', voiceKey: 'voice.takeTopView', angleGuideKey: 'angle.top', rotation: 0 }
];

interface CapturedPhoto {
  angle: PhotoAngle;
  file: File;
  preview: string;
  quality?: QualityMetrics;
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
  const [cameraReady, setCameraReady] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const [mode, setMode] = useState<'camera' | 'upload'>('camera');
  const [liveQuality, setLiveQuality] = useState<QualityMetrics | null>(null);
  const [liveHint, setLiveHint] = useState<LiveHint | null>(null);
  const [autoCountdown, setAutoCountdown] = useState<number | null>(null);
  const [retryAttempts, setRetryAttempts] = useState(0);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const qualityCanvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const qualityIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const prevFrameRef = useRef<Uint8ClampedArray | null>(null);
  const stableTicksRef = useRef(0);
  const countdownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSpokenHintRef = useRef<string>('');
  
  const currentAngle = ANGLE_CONFIGS[currentAngleIndex];
  const completedCount = capturedPhotos.length;
  const progress = (completedCount / ANGLE_CONFIGS.length) * 100;

  // Start camera with robust initialization
  const startCamera = useCallback(async () => {
    try {
      setCameraError(null);
      setCameraReady(false);
      
      // Try front camera first, then any camera
      let mediaStream: MediaStream;
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }
        });
      } catch {
        // Fallback: any available camera
        mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
      }
      
      setStream(mediaStream);
      setRetryAttempts(0);
      // Auto-recover if track ends mid-session
      mediaStream.getVideoTracks().forEach(track => {
        track.addEventListener('ended', () => {
          console.warn('[Dhadkan Camera] track ended, attempting recovery');
          setCameraReady(false);
          setStream(null);
        });
      });
    } catch (error: unknown) {
      const err = error as Error;
      console.error('[Dhadkan Camera]', err.name, err.message);
      
      if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setCameraError('no_camera');
      } else if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraError('permission_denied');
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        setCameraError('in_use');
      } else {
        setCameraError('general_error');
      }
      setMode('upload');
    }
  }, []);

  // Stop camera and cleanup
  const stopCamera = useCallback(() => {
    if (qualityIntervalRef.current) {
      clearInterval(qualityIntervalRef.current);
      qualityIntervalRef.current = null;
    }
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setCameraReady(false);
  }, [stream]);

  // Attach stream to video when both are ready
  useEffect(() => {
    const video = videoRef.current;
    if (!stream || !video) return;

    video.srcObject = stream;
    
    const handleCanPlay = () => {
      setCameraReady(true);
      video.play().catch(() => {});
    };
    
    video.addEventListener('canplay', handleCanPlay);
    
    // If already ready
    if (video.readyState >= 3) {
      setCameraReady(true);
      video.play().catch(() => {});
    }
    
    return () => {
      video.removeEventListener('canplay', handleCanPlay);
    };
  }, [stream]);

  // Live quality assessment (every 1.5s when camera is ready)
  useEffect(() => {
    if (!cameraReady || !videoRef.current || mode !== 'camera') {
      setLiveQuality(null);
      setLiveHint(null);
      setAutoCountdown(null);
      stableTicksRef.current = 0;
      prevFrameRef.current = null;
      return;
    }

    const assess = () => {
      const video = videoRef.current;
      const canvas = qualityCanvasRef.current;
      if (!video || !canvas || video.readyState < 2) return;

      canvas.width = 200;
      canvas.height = 150;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(video, 0, 0, 200, 150);
      const quality = ImageQualityAssessor.assessFromCanvas(canvas);
      const frame = ctx.getImageData(0, 0, 200, 150).data;
      const motion = computeMotion(prevFrameRef.current, frame);
      prevFrameRef.current = new Uint8ClampedArray(frame);
      const center = estimateFaceCenter(canvas);
      const hint = buildLiveHint(quality, { dx: center.dx, dy: center.dy }, motion);
      setLiveQuality(quality);
      setLiveHint(hint);

      // Auto-capture stability lock: needs 3 consecutive good ticks
      const stable = hint.code === 'ready' && quality.overall >= 65 && motion < 10;
      if (stable) {
        stableTicksRef.current++;
      } else {
        stableTicksRef.current = 0;
        if (countdownTimerRef.current) {
          clearTimeout(countdownTimerRef.current);
          countdownTimerRef.current = null;
        }
        setAutoCountdown(null);
      }
    };

    assess();
    qualityIntervalRef.current = setInterval(assess, 700);
    
    return () => {
      if (qualityIntervalRef.current) {
        clearInterval(qualityIntervalRef.current);
        qualityIntervalRef.current = null;
      }
      if (countdownTimerRef.current) {
        clearTimeout(countdownTimerRef.current);
        countdownTimerRef.current = null;
      }
    };
  }, [cameraReady, mode, currentAngleIndex]);

  // Spoken hint feedback (debounced, only when meaningful and changed)
  useEffect(() => {
    if (!voiceEnabled || !liveHint) return;
    if (liveHint.severity === 'ok' || liveHint.severity === 'info') return;
    if (lastSpokenHintRef.current === liveHint.code) return;
    lastSpokenHintRef.current = liveHint.code;
    const t = setTimeout(() => speak(liveHint.message), 300);
    return () => clearTimeout(t);
  }, [liveHint, voiceEnabled, speak]);

  // Auto-recover on visibility change (tab returns)
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === 'visible' && mode === 'camera' && !stream && !cameraError && retryAttempts < 3) {
        setRetryAttempts(a => a + 1);
        startCamera();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [mode, stream, cameraError, retryAttempts, startCamera]);

  // Initialize camera on mount
  useEffect(() => {
    if (mode === 'camera') {
      startCamera();
    }
    return () => {
      // Cleanup on unmount
      if (qualityIntervalRef.current) clearInterval(qualityIntervalRef.current);
    };
  }, [mode, startCamera]);

  // Cleanup stream on unmount
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  // Voice guidance when angle changes
  useEffect(() => {
    if (voiceEnabled && currentAngle) {
      const timer = setTimeout(() => {
        const text = t(currentAngle.voiceKey);
        speak(text);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [currentAngleIndex, voiceEnabled, currentAngle, t, speak]);

  // Capture photo from camera
  const capturePhoto = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    setIsCapturing(true);
    
    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      if (!context) return;
      
      canvas.width = video.videoWidth || 1280;
      canvas.height = video.videoHeight || 720;
      
      // Mirror for selfie camera
      context.translate(canvas.width, 0);
      context.scale(-1, 1);
      context.drawImage(video, 0, 0);
      
      // Assess quality
      context.setTransform(1, 0, 0, 1, 0, 0);
      // Lightweight standardization: white-balance + contrast stretch
      try { normalizeCapturedFrame(canvas); } catch { /* non-fatal */ }
      const quality = ImageQualityAssessor.assessFromCanvas(canvas);
      
      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, 'image/jpeg', 0.92);
      });
      
      if (!blob) return;
      
      const file = new File([blob], `${currentAngle.id}-${Date.now()}.jpg`, { type: 'image/jpeg' });
      const preview = URL.createObjectURL(blob);
      
      // Warn if quality is low but still save
      if (!quality.isAcceptable) {
        toast.warning(quality.suggestions[0] || 'Photo quality could be better', {
          description: 'You can retake if needed'
        });
      } else {
        toast.success(`${t(currentAngle.labelKey)} ✓`);
      }
      
      setCapturedPhotos(prev => {
        const filtered = prev.filter(p => p.angle !== currentAngle.id);
        return [...filtered, { angle: currentAngle.id, file, preview, quality }];
      });
      
      // Auto-advance
      if (currentAngleIndex < ANGLE_CONFIGS.length - 1) {
        setTimeout(() => setCurrentAngleIndex(prev => prev + 1), 600);
      }
    } catch (error) {
      console.error('[Dhadkan Capture]', error);
      toast.error(t('common.retry'));
    } finally {
      setIsCapturing(false);
      stableTicksRef.current = 0;
      setAutoCountdown(null);
    }
  }, [currentAngle, currentAngleIndex, t]);

  // Auto-capture: when stable for 3 ticks (~2.1s), start a 3-2-1 countdown then snap.
  useEffect(() => {
    if (mode !== 'camera' || !cameraReady || isCapturing) return;
    if (autoCountdown !== null) return;
    if (stableTicksRef.current < 3) return;
    setAutoCountdown(3);
    let n = 3;
    const tick = () => {
      n -= 1;
      if (n <= 0) {
        setAutoCountdown(null);
        capturePhoto();
      } else {
        setAutoCountdown(n);
        countdownTimerRef.current = setTimeout(tick, 700);
      }
    };
    countdownTimerRef.current = setTimeout(tick, 700);
    return () => {
      if (countdownTimerRef.current) {
        clearTimeout(countdownTimerRef.current);
        countdownTimerRef.current = null;
      }
    };
  }, [liveHint, mode, cameraReady, isCapturing, autoCountdown, capturePhoto]);

  // Handle file upload
  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const preview = URL.createObjectURL(file);
    const quality = await ImageQualityAssessor.assessFromFile(file);
    
    if (!quality.isAcceptable) {
      toast.warning(quality.suggestions[0] || 'Photo quality could be better');
    } else {
      toast.success(`${t(currentAngle.labelKey)} ✓`);
    }
    
    setCapturedPhotos(prev => {
      const filtered = prev.filter(p => p.angle !== currentAngle.id);
      return [...filtered, { angle: currentAngle.id, file, preview, quality }];
    });
    
    if (currentAngleIndex < ANGLE_CONFIGS.length - 1) {
      setTimeout(() => setCurrentAngleIndex(prev => prev + 1), 600);
    }
    
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [currentAngle, currentAngleIndex, t]);

  // Native camera capture (mobile fallback)
  const triggerNativeCamera = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.setAttribute('capture', 'user');
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const preview = URL.createObjectURL(file);
      const quality = await ImageQualityAssessor.assessFromFile(file);
      
      setCapturedPhotos(prev => {
        const filtered = prev.filter(p => p.angle !== currentAngle.id);
        return [...filtered, { angle: currentAngle.id, file, preview, quality }];
      });
      toast.success(`${t(currentAngle.labelKey)} ✓`);
      if (currentAngleIndex < ANGLE_CONFIGS.length - 1) {
        setTimeout(() => setCurrentAngleIndex(prev => prev + 1), 600);
      }
    };
    input.click();
  }, [currentAngle, currentAngleIndex, t]);

  const retakePhoto = useCallback((angle: PhotoAngle) => {
    setCapturedPhotos(prev => prev.filter(p => p.angle !== angle));
    setCurrentAngleIndex(ANGLE_CONFIGS.findIndex(a => a.id === angle));
  }, []);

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

  const getPhotoForAngle = (angle: PhotoAngle) => capturedPhotos.find(p => p.angle === angle);

  const getQualityColor = (score: number) => {
    if (score >= 70) return 'text-emerald-600';
    if (score >= 45) return 'text-amber-600';
    return 'text-red-600';
  };

  const getQualityIcon = (score: number) => {
    if (score >= 70) return <CheckCircle className="h-4 w-4 text-emerald-600" />;
    if (score >= 45) return <AlertTriangle className="h-4 w-4 text-amber-600" />;
    return <AlertTriangle className="h-4 w-4 text-red-600" />;
  };

  return (
    <div className="space-y-4">
      {/* Hidden canvases */}
      <canvas ref={canvasRef} className="hidden" />
      <canvas ref={qualityCanvasRef} className="hidden" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge variant="outline">
            {completedCount}/{ANGLE_CONFIGS.length} {t('common.photos')}
          </Badge>
          <Progress value={progress} className="w-24 h-2" />
        </div>
        
        <div className="flex items-center gap-2">
          <div className="relative">
            <Button variant="outline" size="sm" onClick={() => setShowLanguageSelector(!showLanguageSelector)}>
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
          
          <Button variant="ghost" size="icon" onClick={() => setVoiceEnabled(!voiceEnabled)}>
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
          onClick={() => { stopCamera(); setMode('upload'); }}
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
                  className={cn(
                    "w-full h-full object-cover transform scale-x-[-1]",
                    !cameraReady && "opacity-0"
                  )}
                />
                
                {/* Loading state while camera initializes */}
                {!cameraReady && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center text-white">
                      <RotateCw className="h-8 w-8 animate-spin mx-auto mb-2" />
                      <p className="text-sm">Starting camera...</p>
                    </div>
                  </div>
                )}
                
                {/* Angle overlay guide */}
                {cameraReady && (
                  <div className="absolute inset-0 pointer-events-none">
                    {/* Face outline guide */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className={cn(
                        "border-2 border-dashed rounded-full transition-all duration-300",
                        currentAngle.id === 'frontal' && "w-44 h-56 border-white/60",
                        currentAngle.id === 'left-60' && "w-36 h-52 border-yellow-400/70 -translate-x-6",
                        currentAngle.id === 'right-60' && "w-36 h-52 border-yellow-400/70 translate-x-6",
                        currentAngle.id === 'top' && "w-48 h-40 border-blue-400/70 -translate-y-4"
                      )} />
                    </div>
                    
                    {/* Angle indicator for profiles */}
                    {(currentAngle.id === 'left-60' || currentAngle.id === 'right-60') && (
                      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
                        <div className="bg-black/80 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                          {currentAngle.id === 'left-60' ? (
                            <ChevronLeft className="h-6 w-6 animate-pulse text-yellow-400" />
                          ) : (
                            <ChevronRight className="h-6 w-6 animate-pulse text-yellow-400" />
                          )}
                          <span className="font-bold text-yellow-400">60°</span>
                          <span className="text-sm">{t('angle.degrees')}</span>
                        </div>
                      </div>
                    )}
                    
                    {currentAngle.id === 'top' && (
                      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
                        <div className="bg-black/80 text-blue-400 px-4 py-2 rounded-lg text-center font-bold">
                          ↓ 30° {t('angle.degrees')}
                        </div>
                      </div>
                    )}

                    {/* Live quality indicator */}
                    {liveQuality && (
                      <div className="absolute top-3 left-3 right-3 flex items-center gap-2">
                        <div className={cn(
                          "px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5",
                          liveQuality.overall >= 70 ? "bg-emerald-500/90 text-white" :
                          liveQuality.overall >= 45 ? "bg-amber-500/90 text-white" :
                          "bg-red-500/90 text-white"
                        )}>
                          {getQualityIcon(liveQuality.overall)}
                          <span>{liveQuality.overall}%</span>
                        </div>
                        
                        {liveQuality.brightness.status !== 'good' && (
                          <div className="px-2 py-1 rounded-full bg-black/70 text-white text-xs flex items-center gap-1">
                            <Sun className="h-3 w-3" />
                            {liveQuality.brightness.status === 'too_dark' ? '🌑' : '☀️'}
                          </div>
                        )}
                        
                        {liveQuality.sharpness.status === 'blurry' && (
                          <div className="px-2 py-1 rounded-full bg-black/70 text-white text-xs flex items-center gap-1">
                            <Focus className="h-3 w-3" />
                            Blurry
                          </div>
                        )}
                      </div>
                    )}

                    {/* Single prioritized live hint banner */}
                    {liveHint && (
                      <div className="absolute bottom-16 left-3 right-3 flex justify-center">
                        <div className={cn(
                          "px-4 py-2 rounded-full text-sm font-medium shadow-lg backdrop-blur-sm",
                          liveHint.severity === 'ok' && "bg-emerald-500/90 text-white",
                          liveHint.severity === 'info' && "bg-blue-500/90 text-white",
                          liveHint.severity === 'warning' && "bg-amber-500/95 text-white",
                          liveHint.severity === 'error' && "bg-red-500/95 text-white",
                        )}>
                          {liveHint.message}
                        </div>
                      </div>
                    )}

                    {/* Auto-capture countdown */}
                    {autoCountdown !== null && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="bg-black/60 text-white text-7xl font-bold w-32 h-32 rounded-full flex items-center justify-center animate-pulse">
                          {autoCountdown}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            ) : mode === 'camera' && cameraError ? (
              <div className="flex flex-col items-center justify-center h-full text-white p-6">
                <Camera className="h-12 w-12 mb-4 opacity-50" />
                <p className="text-sm text-center mb-4">
                  {cameraError === 'no_camera' && 'No camera found. Use the buttons below.'}
                  {cameraError === 'permission_denied' && 'Camera permission denied. Please allow in browser settings.'}
                  {cameraError === 'in_use' && 'Camera in use by another app. Close other apps and retry.'}
                  {cameraError === 'general_error' && 'Camera unavailable. Use upload instead.'}
                </p>
                <div className="flex gap-2">
                  <Button variant="default" onClick={() => { setCameraError(null); setMode('camera'); startCamera(); }}>
                    <RotateCw className="h-4 w-4 mr-2" />
                    Retry
                  </Button>
                  <Button variant="secondary" onClick={triggerNativeCamera}>
                    <Camera className="h-4 w-4 mr-2" />
                    {t('analysis.capturePhoto')}
                  </Button>
                  <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                    <Upload className="h-4 w-4 mr-2" />
                    {t('analysis.uploadPhoto')}
                  </Button>
                </div>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-6">
                <Upload className="h-12 w-12 mb-4" />
                <p className="text-sm mb-2 font-medium">{t(currentAngle.labelKey)}</p>
                <p className="text-xs mb-4 text-center">{t(currentAngle.angleGuideKey)}</p>
                <div className="flex gap-2">
                  <Button onClick={triggerNativeCamera}>
                    <Camera className="h-4 w-4 mr-2" />
                    {t('analysis.capturePhoto')}
                  </Button>
                  <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                    <Upload className="h-4 w-4 mr-2" />
                    {t('analysis.uploadPhoto')}
                  </Button>
                </div>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
              </div>
            )}
          </div>

          {/* Angle guidance */}
          <div className="bg-muted p-3 rounded-lg">
            <p className="text-sm font-medium flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" />
              {t('angle.guide')}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {t(currentAngle.angleGuideKey)}
            </p>
          </div>

          {/* Capture button */}
          {mode === 'camera' && stream && cameraReady && (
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
            <div className="flex gap-2">
              <Button size="lg" className="flex-1 h-14" onClick={triggerNativeCamera}>
                <Camera className="h-5 w-5 mr-2" />
                {t('analysis.capturePhoto')}
              </Button>
              <Button size="lg" variant="outline" className="flex-1 h-14" onClick={() => fileInputRef.current?.click()}>
                <Upload className="h-5 w-5 mr-2" />
                {t('analysis.uploadPhoto')}
              </Button>
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Photo thumbnails with quality scores */}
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
                photo ? "border-emerald-500" : isActive ? "border-primary" : "border-muted",
                isActive && "ring-2 ring-primary ring-offset-2"
              )}
            >
              {photo ? (
                <>
                  <img src={photo.preview} alt={t(config.labelKey)} className="w-full h-full object-cover" />
                  <div className="absolute top-1 right-1 bg-emerald-500 text-white rounded-full p-0.5">
                    <Check className="h-3 w-3" />
                  </div>
                  {photo.quality && (
                    <div className={cn("absolute bottom-0 left-0 right-0 text-center text-[10px] font-bold py-0.5", 
                      photo.quality.overall >= 70 ? "bg-emerald-500/90 text-white" :
                      photo.quality.overall >= 45 ? "bg-amber-500/90 text-white" :
                      "bg-red-500/90 text-white"
                    )}>
                      {photo.quality.overall}%
                    </div>
                  )}
                  <Button
                    size="icon"
                    variant="destructive"
                    className="absolute bottom-1 right-1 h-5 w-5"
                    onClick={(e) => { e.stopPropagation(); retakePhoto(config.id); }}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-full bg-muted/50">
                  <Camera className="h-4 w-4 text-muted-foreground" />
                  <span className="text-[10px] text-muted-foreground mt-1">{index + 1}</span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Quality warning */}
      {capturedPhotos.some(p => p.quality && !p.quality.isAcceptable) && (
        <Alert className="border-amber-300 bg-amber-50 dark:bg-amber-950/30">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-amber-700 dark:text-amber-300 text-sm">
            Some photos have low quality. Consider retaking for better accuracy.
          </AlertDescription>
        </Alert>
      )}

      {/* Navigation */}
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => setCurrentAngleIndex(prev => Math.max(0, prev - 1))} disabled={currentAngleIndex === 0}>
          <ChevronLeft className="h-4 w-4 mr-1" />
          {t('common.back')}
        </Button>
        
        {completedCount === ANGLE_CONFIGS.length ? (
          <Button className="flex-1" onClick={handleComplete}>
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

      {onCancel && (
        <Button variant="ghost" className="w-full" onClick={() => { stopCamera(); onCancel(); }}>
          {t('common.cancel')}
        </Button>
      )}
    </div>
  );
}
