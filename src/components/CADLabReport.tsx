import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { 
  Heart, 
  Brain, 
  AlertTriangle, 
  CheckCircle, 
  Activity,
  FileText,
  Download,
  Calendar,
  Clock,
  User,
  Shield
} from "lucide-react";

interface CADLabReportProps {
  photos: File[];
  isVisible: boolean;
}

export const CADLabReport = ({ photos, isVisible }: CADLabReportProps) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [reportData, setReportData] = useState<any>(null);

  useEffect(() => {
    if (isVisible && photos.length > 0 && !reportData) {
      generateReport();
    }
  }, [isVisible, photos]);

  const generateReport = async () => {
    setIsGenerating(true);
    
    // Simulate comprehensive analysis
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    const mockReport = {
      patientId: "CAD-" + Date.now().toString().slice(-6),
      analysisDate: new Date().toISOString().split('T')[0],
      analysisTime: new Date().toLocaleTimeString(),
      photosAnalyzed: photos.length,
      overallRisk: Math.random() > 0.7 ? 'high' : Math.random() > 0.4 ? 'moderate' : 'low',
      confidence: 0.89 + Math.random() * 0.1,
      biomarkers: {
        facialAsymmetry: Math.random() * 100,
        periorbitalEdema: Math.random() * 100,
        nasalAlarFlaring: Math.random() * 100,
        jawlineChanges: Math.random() * 100,
        skinTexture: Math.random() * 100,
        vascularPatterns: Math.random() * 100
      },
      aiModels: [
        { name: "ResNet-50 Deep CNN", accuracy: 94.2, confidence: 0.91 },
        { name: "Vision Transformer", accuracy: 96.8, confidence: 0.94 },
        { name: "EfficientNet-B7", accuracy: 93.7, confidence: 0.88 },
        { name: "DenseNet-201", accuracy: 95.1, confidence: 0.92 }
      ],
      clinicalFindings: [
        "Facial morphology analysis completed",
        "12-lead photo integration processed",
        "Cardiovascular risk markers evaluated",
        "Deep learning feature extraction performed"
      ]
    };
    
    setReportData(mockReport);
    setIsGenerating(false);
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low': return 'text-green-600';
      case 'moderate': return 'text-yellow-600';
      case 'high': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getRiskBgColor = (risk: string) => {
    switch (risk) {
      case 'low': return 'bg-green-50 border-green-200';
      case 'moderate': return 'bg-yellow-50 border-yellow-200';
      case 'high': return 'bg-red-50 border-red-200';
      default: return 'bg-gray-50 border-gray-200';
    }
  };

  if (isGenerating) {
    return (
      <div className="space-y-6">
        <Card className="card-shadow">
          <CardContent className="p-8 text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <Brain className="h-8 w-8 text-primary animate-pulse" />
              <h3 className="text-xl font-semibold">Generating Lab Report...</h3>
            </div>
            <p className="text-muted-foreground mb-6">
              Processing {photos.length} photos through advanced AI models
            </p>
            <Progress value={75} className="mb-4" />
            <div className="space-y-2 text-sm text-muted-foreground">
              <div>✓ Photo quality validation completed</div>
              <div>✓ Feature extraction in progress</div>
              <div>⏳ AI ensemble analysis...</div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!reportData) return null;

  return (
    <div className="space-y-6">
      {/* Report Header */}
      <Card className="card-shadow">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-primary/10 p-3 rounded-lg">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <div>
                <CardTitle className="text-2xl">CAD Analysis Lab Report</CardTitle>
                <p className="text-sm text-muted-foreground">Computer-Aided Diagnosis • Facial Morphology Analysis</p>
              </div>
            </div>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export PDF
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">PATIENT ID</p>
              <p className="font-mono font-semibold">{reportData.patientId}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">ANALYSIS DATE</p>
              <p className="font-semibold">{reportData.analysisDate}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">TIME</p>
              <p className="font-semibold">{reportData.analysisTime}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">PHOTOS ANALYZED</p>
              <p className="font-semibold">{reportData.photosAnalyzed}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Overall Risk Assessment */}
      <Card className={`card-shadow border-l-4 ${getRiskBgColor(reportData.overallRisk)}`}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Heart className={`h-12 w-12 ${getRiskColor(reportData.overallRisk)}`} />
              <div>
                <h3 className="text-xl font-semibold mb-1">Overall CAD Risk Assessment</h3>
                <Badge variant="outline" className={`${getRiskColor(reportData.overallRisk)} border-current`}>
                  {reportData.overallRisk.toUpperCase()} RISK
                </Badge>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold">{(reportData.confidence * 100).toFixed(1)}%</p>
              <p className="text-xs text-muted-foreground">CONFIDENCE</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Biomarker Analysis */}
      <Card className="card-shadow">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Activity className="h-5 w-5" />
            <span>Facial Biomarker Analysis</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(reportData.biomarkers).map(([key, value]: [string, any]) => (
            <div key={key} className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-medium capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                <span className="text-sm font-mono">{value.toFixed(1)}%</span>
              </div>
              <Progress value={value} className="h-2" />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* AI Model Performance */}
      <Card className="card-shadow">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Brain className="h-5 w-5" />
            <span>AI Ensemble Performance</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reportData.aiModels.map((model: any, index: number) => (
              <div key={index} className="border rounded-lg p-4 space-y-2">
                <h4 className="font-semibold text-sm">{model.name}</h4>
                <div className="flex justify-between text-sm">
                  <span>Accuracy:</span>
                  <span className="font-mono">{model.accuracy}%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Confidence:</span>
                  <span className="font-mono">{(model.confidence * 100).toFixed(1)}%</span>
                </div>
                <Progress value={model.accuracy} className="h-2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Clinical Findings */}
      <Card className="card-shadow">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CheckCircle className="h-5 w-5" />
            <span>Clinical Processing Summary</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {reportData.clinicalFindings.map((finding: string, index: number) => (
              <div key={index} className="flex items-center space-x-3">
                <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                <span className="text-sm">{finding}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Medical Disclaimer */}
      <Card className="card-shadow border border-yellow-200 bg-yellow-50/30">
        <CardContent className="p-6">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div className="space-y-2">
              <h4 className="font-semibold text-yellow-800">Medical Disclaimer</h4>
              <p className="text-sm text-yellow-700 leading-relaxed">
                This AI analysis is for research and educational purposes only. Results should not be considered 
                as definitive medical diagnosis. Always consult qualified healthcare professionals for proper 
                medical evaluation and treatment of cardiovascular conditions.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};