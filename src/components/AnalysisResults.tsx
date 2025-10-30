import { useState, useEffect, Suspense, lazy } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Heart, 
  AlertTriangle, 
  CheckCircle, 
  Brain,
  Microscope,
  Activity,
  FileText
} from "lucide-react";
import { cn } from "@/lib/utils";
import { UltraPrecisionCADEngine, type UltraPrecisionResult } from "@/utils/ultraPrecisionCADEngine";
const MedicalReportGenerator = lazy(() => import("@/components/MedicalReportGenerator").then(m => ({ default: m.MedicalReportGenerator })));

interface AnalysisResultsProps {
  photos: File[];
  isVisible: boolean;
}

export const AnalysisResults = ({ photos, isVisible }: AnalysisResultsProps) => {
  const [result, setResult] = useState<UltraPrecisionResult | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showPDFReport, setShowPDFReport] = useState(false);

  useEffect(() => {
    if (isVisible && photos.length > 0 && !result) {
      performUltraPrecisionAnalysis();
    }
  }, [isVisible, photos, result]);

  const performUltraPrecisionAnalysis = async () => {
    setIsGenerating(true);
    
    try {
      console.log('🚀 Starting Ultra-Precision CAD Analysis...');
      const startTime = performance.now();
      
      const engine = UltraPrecisionCADEngine.getInstance();
      const analysisResult = await engine.performUltraPrecisionAnalysis(photos);
      
      const endTime = performance.now();
      console.log(`✅ Analysis completed in ${(endTime - startTime).toFixed(2)}ms`);
      
      setResult(analysisResult);
    } catch (error) {
      console.error('Ultra-precision analysis failed:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const getRiskColor = (risk: 'low' | 'moderate' | 'high') => {
    switch (risk) {
      case 'low': return 'text-green-700 bg-green-50 border-green-200';
      case 'moderate': return 'text-orange-700 bg-orange-50 border-orange-200';
      case 'high': return 'text-red-700 bg-red-50 border-red-200';
    }
  };

  const getRiskIcon = (risk: 'low' | 'moderate' | 'high') => {
    switch (risk) {
      case 'low': return <CheckCircle className="h-6 w-6" />;
      case 'moderate': return <AlertTriangle className="h-6 w-6" />;
      case 'high': return <AlertTriangle className="h-6 w-6 animate-pulse" />;
    }
  };

  if (!isVisible) return null;

  if (isGenerating || !result) {
    return (
      <div className="space-y-6">
        <Card className="border-2 border-primary/20">
          <CardContent className="p-8 text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <Brain className="h-10 w-10 text-primary animate-pulse" />
              <h3 className="text-2xl font-bold">Analyzing Photos</h3>
            </div>
            <p className="text-lg text-muted-foreground mb-6">
              Processing {photos.length} photos with AI ensemble models...
            </p>
            <div className="flex justify-center space-x-4">
              {['ViT-CLIP', 'EfficientNet', 'ResNet', 'DenseNet'].map((model, index) => (
                <div key={index} className="text-center">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mb-2 animate-pulse">
                    <Brain className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-xs font-medium">{model}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Primary Risk Assessment */}
      <Card className="border-2 border-primary/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-3">
              <Heart className="h-8 w-8 text-primary" />
              <span>CAD Risk Assessment</span>
            </CardTitle>
            <Badge className={cn("text-lg px-4 py-2", getRiskColor(result.riskLevel))}>
              {getRiskIcon(result.riskLevel)}
              <span className="ml-2 font-bold">{result.riskLevel.toUpperCase()} RISK</span>
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-gradient-to-br from-primary/5 to-primary/10 rounded-lg">
              <div className="text-3xl font-bold text-primary mb-2">
                {result.cadProbability.toFixed(1)}%
              </div>
              <div className="text-sm text-muted-foreground">CAD Probability</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/30 dark:to-green-900/30 rounded-lg">
              <div className="text-3xl font-bold text-green-700 dark:text-green-400 mb-2">
                {result.confidenceScore}%
              </div>
              <div className="text-sm text-muted-foreground">Confidence</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/30 dark:to-blue-900/30 rounded-lg">
              <div className="text-3xl font-bold text-blue-700 dark:text-blue-400 mb-2">
                {result.clinicalMetrics.auc.toFixed(3)}
              </div>
              <div className="text-sm text-muted-foreground">Model AUC</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Findings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-3">
            <Activity className="h-6 w-6 text-primary" />
            <span>Key Findings</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {result.explainability.facialBiomarkers.slice(0, 2).map((biomarker, idx) => (
            <div key={idx} className="p-3 bg-muted/30 rounded-lg">
              <div className="flex items-center justify-between mb-1">
                <span className="font-medium text-sm">{biomarker.region}</span>
                <Badge variant={biomarker.contribution > 0 ? "destructive" : "secondary"} className="text-xs">
                  {biomarker.contribution > 0 ? '+' : ''}{(biomarker.contribution * 100).toFixed(1)}%
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">{biomarker.clinicalRelevance}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Clinical Recommendations */}
      <Card className="border-2 border-orange-200 dark:border-orange-800">
        <CardHeader>
          <CardTitle className="flex items-center space-x-3">
            <Microscope className="h-6 w-6 text-primary" />
            <span>Clinical Recommendations</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-muted/30 rounded-lg">
            <div className="font-semibold mb-2">Next Steps:</div>
            <p className="text-sm text-muted-foreground">
              {result.riskLevel === 'high' 
                ? 'Urgent cardiology consultation recommended within 1-2 weeks. Consider ECG, stress test, and cardiac imaging.'
                : result.riskLevel === 'moderate'
                ? 'Schedule follow-up with primary care within 1 month. Discuss cardiovascular risk factors and lifestyle modifications.'
                : 'Continue routine health maintenance. Annual cardiovascular risk assessment recommended.'
              }
            </p>
          </div>

          <div className="p-4 bg-muted/30 rounded-lg">
            <div className="font-semibold mb-2">Lifestyle Optimization:</div>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Mediterranean diet with heart-healthy foods</li>
              <li>• 150+ minutes moderate exercise weekly</li>
              <li>• Stress management and adequate sleep</li>
              <li>• Maintain healthy BMI (18.5-24.9)</li>
            </ul>
          </div>

          <Button onClick={() => setShowPDFReport(true)} className="w-full">
            <FileText className="h-4 w-4 mr-2" />
            Generate Detailed Report
          </Button>
        </CardContent>
      </Card>

      {/* PDF Report Generator */}
      {showPDFReport && (
        <Suspense fallback={<div className="p-6 text-center text-muted-foreground">Loading report tools…</div>}>
          <MedicalReportGenerator
            analysisResult={result}
            onClose={() => setShowPDFReport(false)}
          />
        </Suspense>
      )}

      {/* Medical Disclaimer */}
      <div className="p-4 bg-muted/30 rounded-lg border border-muted-foreground/20">
        <h4 className="font-semibold mb-2 text-sm">⚠️ Important Medical Disclaimer</h4>
        <p className="text-xs text-muted-foreground leading-relaxed">
          This analysis is for research and educational purposes only. Not a diagnostic tool. 
          Always consult qualified healthcare professionals for proper medical evaluation and treatment.
        </p>
      </div>
    </div>
  );
};
