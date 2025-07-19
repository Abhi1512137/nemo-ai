import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Camera, 
  CheckCircle, 
  AlertTriangle, 
  Info,
  Users,
  Heart,
  Award,
  Zap
} from "lucide-react";

export const PhotoGuidelines = () => {
  const guidelines = [
    {
      title: "Camera Requirements",
      icon: <Camera className="h-6 w-6 text-primary" />,
      requirements: [
        "Minimum 20 megapixels (as per research protocol)",
        "High-quality digital camera or smartphone",
        "Good lighting conditions (natural light preferred)",
        "Stable camera position (use tripod if available)"
      ]
    },
    {
      title: "Photo Composition",
      icon: <Users className="h-6 w-6 text-medical-green" />,
      requirements: [
        "Clear, unobstructed view of the face",
        "Subject looking directly at camera (frontal view)",
        "Neutral expression, eyes open",
        "No makeup, glasses, or facial accessories",
        "Hair pulled back to show ears and forehead"
      ]
    },
    {
      title: "Technical Specifications",
      icon: <Award className="h-6 w-6 text-medical-blue" />,
      requirements: [
        "JPEG or PNG format only",
        "Minimum file size: 10MB for high resolution",
        "Maximum file size: 50MB",
        "Resolution: Minimum 5000x3000 pixels",
        "No digital enhancement or filters applied"
      ]
    }
  ];

  const photoViews = [
    {
      view: "Frontal View",
      description: "Direct face-forward photo with subject looking straight at camera",
      angle: "0°",
      critical: true
    },
    {
      view: "Left Profile (60°)",
      description: "Subject rotated exactly 60 degrees to the left",
      angle: "60° Left",
      critical: true
    },
    {
      view: "Right Profile (60°)", 
      description: "Subject rotated exactly 60 degrees to the right",
      angle: "60° Right",
      critical: true
    },
    {
      view: "Head Top View",
      description: "Top-down view of the head and scalp area",
      angle: "Top-down",
      critical: true
    }
  ];

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-4">Clinical Photography Protocol</h2>
        <p className="text-lg text-muted-foreground mb-6">
          Follow these standardized guidelines based on the European Heart Journal research protocol
          for optimal CAD detection accuracy.
        </p>
        <Badge variant="outline" className="text-base px-4 py-2">
          Research-Grade Standards Required
        </Badge>
      </div>

      {/* Photo Requirements */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {guidelines.map((guideline, index) => (
          <Card key={index} className="card-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                {guideline.icon}
                <span>{guideline.title}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {guideline.requirements.map((req, reqIndex) => (
                  <li key={reqIndex} className="flex items-start space-x-2">
                    <CheckCircle className="h-4 w-4 text-medical-green mt-0.5 flex-shrink-0" />
                    <span className="text-sm">{req}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Required Photo Views */}
      <div className="space-y-4">
        <h3 className="text-2xl font-semibold text-center">Required Photo Views</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {photoViews.map((view, index) => (
            <Card key={index} className="card-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold">{view.view}</h4>
                  <Badge variant="outline" className="text-xs">
                    {view.angle}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-2">{view.description}</p>
                {view.critical && (
                  <div className="flex items-center space-x-1">
                    <AlertTriangle className="h-3 w-3 text-warning" />
                    <span className="text-xs text-warning">Critical for analysis</span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Important Alerts */}
      <div className="space-y-4">
        <Alert className="border-primary/20 bg-primary/5">
          <Info className="h-4 w-4 text-primary" />
          <AlertDescription className="text-primary">
            <strong>Research Validation:</strong> The AI model was trained and validated using this exact photography 
            protocol across 6,809 patients in a multi-center study. Deviating from these guidelines may significantly 
            impact analysis accuracy.
          </AlertDescription>
        </Alert>

        <Alert className="border-warning/20 bg-warning/5">
          <AlertTriangle className="h-4 w-4 text-warning" />
          <AlertDescription className="text-warning">
            <strong>Quality Assurance:</strong> Photos not meeting the 20MP+ requirement or proper composition 
            will be automatically rejected by our quality validation system to maintain clinical-grade accuracy.
          </AlertDescription>
        </Alert>

        <Alert className="border-medical-green/20 bg-medical-green/5">
          <Heart className="h-4 w-4 text-medical-green" />
          <AlertDescription className="text-medical-green">
            <strong>Clinical Performance:</strong> When protocol is followed correctly, the system achieves 
            80% sensitivity and 54% specificity as validated in peer-reviewed research.
          </AlertDescription>
        </Alert>
      </div>

      {/* Technical Validation */}
      <Card className="bg-muted/30 border-muted-foreground/20">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Zap className="h-6 w-6 text-primary" />
            <span>Automated Quality Validation</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Our system automatically validates each uploaded photo for:
          </p>
          <ul className="space-y-1 text-sm">
            <li className="flex items-center space-x-2">
              <CheckCircle className="h-3 w-3 text-medical-green" />
            <span>Minimum 20MP resolution requirement</span>
            </li>
            <li className="flex items-center space-x-2">
              <CheckCircle className="h-3 w-3 text-medical-green" />
              <span>Proper facial composition and framing</span>
            </li>
            <li className="flex items-center space-x-2">
              <CheckCircle className="h-3 w-3 text-medical-green" />
              <span>Adequate lighting and image quality</span>
            </li>
            <li className="flex items-center space-x-2">
              <CheckCircle className="h-3 w-3 text-medical-green" />
              <span>Absence of obstructions or artifacts</span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};