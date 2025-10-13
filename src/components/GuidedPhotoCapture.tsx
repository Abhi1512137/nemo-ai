import { useState, useRef, useCallback, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Camera, CheckCircle, RotateCw, AlertCircle, Zap } from "lucide-react";
import { toast } from "sonner";

type CaptureAngle = "front" | "left-45" | "right-45" | "up" | "down";

interface AngleGuide {
  angle: CaptureAngle;
  title: string;
  instruction: string;
  completed: boolean;
}

interface GuidedPhotoCaptureProps {
  onPhotosComplete: (photos: File[]) => void;
}

export const GuidedPhotoCapture = ({ onPhotosComplete }: GuidedPhotoCaptureProps) => {
  const [currentAngleIndex, setCurrentAngleIndex] = useState(0);
  const [capturedPhotos, setCapturedPhotos] = useState<{ [key in CaptureAngle]?: File }>({});
  const [isCapturing, setIsCapturing] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [qualityScore, setQualityScore] = useState<number>(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const angles: AngleGuide[] = [
    {
      angle: "front",
      title: "Frontal View",
      instruction: "Look directly at the camera. Keep your face centered and ensure good lighting.",
      completed: !!capturedPhotos.front
    },
    {
      angle: "left-45",
      title: "Left 45° Profile",
      instruction: "Turn your head 45° to the left. Maintain good posture.",
      completed: !!capturedPhotos["left-45"]
    },
    {
      angle: "right-45",
      title: "Right 45° Profile",
      instruction: "Turn your head 45° to the right. Keep your chin level.",
      completed: !!capturedPhotos["right-45"]
    },
    {
      angle: "up",
      title: "Looking Up",
      instruction: "Tilt your head slightly upward (~20°). This captures different facial features.",
      completed: !!capturedPhotos.up
    },
    {
      angle: "down",
      title: "Looking Down",
      instruction: "Tilt your head slightly downward (~20°). Almost done!",
      completed: !!capturedPhotos.down
    }
  ];

  const currentAngle = angles[currentAngleIndex];
  const completedCount = Object.keys(capturedPhotos).length;
  const progress = (completedCount / angles.length) * 100;

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    // Simulate quality scoring based on lighting and face detection
    const interval = setInterval(() => {
      const randomQuality = 70 + Math.random() * 30; // Simulate 70-100% quality
      setQualityScore(Math.round(randomQuality));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 1920, height: 1080 }
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (error) {
      toast.error("Camera access denied. Please enable camera permissions.");
    }
  };

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");

    if (!context) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0);

    canvas.toBlob((blob) => {
      if (!blob) return;

      const file = new File([blob], `${currentAngle.angle}-${Date.now()}.jpg`, {
        type: "image/jpeg"
      });

      setCapturedPhotos(prev => ({
        ...prev,
        [currentAngle.angle]: file
      }));

      toast.success(`${currentAngle.title} captured!`);

      if (currentAngleIndex < angles.length - 1) {
        setCurrentAngleIndex(prev => prev + 1);
      }
    }, "image/jpeg", 0.95);
  }, [currentAngle, currentAngleIndex]);

  const handleComplete = () => {
    const photoFiles = Object.values(capturedPhotos);
    if (photoFiles.length === angles.length) {
      onPhotosComplete(photoFiles);
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    } else {
      toast.error("Please capture all required angles");
    }
  };

  const retakePhoto = (angle: CaptureAngle) => {
    setCapturedPhotos(prev => {
      const updated = { ...prev };
      delete updated[angle];
      return updated;
    });
    const angleIndex = angles.findIndex(a => a.angle === angle);
    setCurrentAngleIndex(angleIndex);
    toast.info(`Retaking ${angles[angleIndex].title}`);
  };

  const getQualityColor = (score: number) => {
    if (score >= 85) return "text-green-600 bg-green-50";
    if (score >= 70) return "text-yellow-600 bg-yellow-50";
    return "text-red-600 bg-red-50";
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <Camera className="h-5 w-5 text-primary" />
              <span>Guided Photo Capture</span>
            </CardTitle>
            <Badge variant="outline">
              {completedCount} / {angles.length} Complete
            </Badge>
          </div>
          <Progress value={progress} className="mt-4" />
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Camera View */}
          <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover transform scale-x-[-1]"
            />
            <canvas ref={canvasRef} className="hidden" />
            
            {/* Quality Indicator */}
            <div className="absolute top-4 right-4">
              <Badge className={getQualityColor(qualityScore)}>
                <Zap className="h-3 w-3 mr-1" />
                Quality: {qualityScore}%
              </Badge>
            </div>

            {/* Angle Guide Overlay */}
            <div className="absolute bottom-4 left-4 right-4 bg-black/70 backdrop-blur-sm p-4 rounded-lg">
              <h4 className="text-white font-semibold mb-1">{currentAngle.title}</h4>
              <p className="text-white/80 text-sm">{currentAngle.instruction}</p>
            </div>
          </div>

          {/* Capture Button */}
          <div className="flex justify-center">
            <Button
              size="lg"
              onClick={capturePhoto}
              disabled={qualityScore < 70}
              className="flex items-center space-x-2"
            >
              <Camera className="h-5 w-5" />
              <span>Capture {currentAngle.title}</span>
            </Button>
          </div>

          {qualityScore < 70 && (
            <div className="flex items-center justify-center space-x-2 text-sm text-muted-foreground">
              <AlertCircle className="h-4 w-4" />
              <span>Improve lighting for better quality (minimum 70%)</span>
            </div>
          )}

          {/* Captured Photos Review */}
          <div className="grid grid-cols-5 gap-3">
            {angles.map((angle) => (
              <div key={angle.angle} className="text-center space-y-2">
                <div className={`relative rounded-lg border-2 aspect-square flex items-center justify-center ${
                  capturedPhotos[angle.angle] 
                    ? "border-green-500 bg-green-50" 
                    : currentAngle.angle === angle.angle
                    ? "border-primary bg-primary/5"
                    : "border-muted bg-muted/30"
                }`}>
                  {capturedPhotos[angle.angle] ? (
                    <>
                      <CheckCircle className="h-8 w-8 text-green-600" />
                      <Button
                        size="sm"
                        variant="ghost"
                        className="absolute top-1 right-1"
                        onClick={() => retakePhoto(angle.angle)}
                      >
                        <RotateCw className="h-3 w-3" />
                      </Button>
                    </>
                  ) : (
                    <Camera className="h-6 w-6 text-muted-foreground" />
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{angle.title}</p>
              </div>
            ))}
          </div>

          {/* Complete Button */}
          {completedCount === angles.length && (
            <Button
              size="lg"
              onClick={handleComplete}
              className="w-full flex items-center justify-center space-x-2"
            >
              <CheckCircle className="h-5 w-5" />
              <span>Complete & Analyze</span>
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
