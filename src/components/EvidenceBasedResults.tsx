import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Heart,
  AlertTriangle,
  CheckCircle,
  Info,
  ShieldAlert,
  Activity,
  ArrowRight,
  FileText,
  User,
  Clock,
  TrendingUp,
  AlertCircle,
  Eye
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  EvidenceBasedCADEngine,
  NEMOScreeningResult,
  PatientContext,
  RiskBand,
  ReliabilityLevel
} from "@/utils/evidenceBasedCADEngine";
import { MedicalIntakeData } from "@/components/MedicalIntakeForm";

interface EvidenceBasedResultsProps {
  photos: File[];
  isVisible: boolean;
  patientData?: MedicalIntakeData;
}

export const EvidenceBasedResults = ({ photos, isVisible, patientData }: EvidenceBasedResultsProps) => {
  const [result, setResult] = useState<NEMOScreeningResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    if (isVisible && photos.length > 0 && !result) {
      performScreening();
    }
  }, [isVisible, photos, result]);

  const performScreening = async () => {
    setIsAnalyzing(true);
    
    try {
      const engine = EvidenceBasedCADEngine.getInstance();
      
      // Convert medical intake data to patient context
      const patientContext: PatientContext = {
        age: patientData?.age || 45,
        gender: patientData?.gender || 'male',
        hasBeard: false, // Could be added to intake form
        wearsMakeup: false,
        wearsGlasses: patientData?.wearsGlasses || false,
        knownDermatological: false
      };
      
      const screeningResult = await engine.performScreening(photos, patientContext);
      setResult(screeningResult);
    } catch (error) {
      console.error('Screening failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getRiskBandStyles = (band: RiskBand) => {
    switch (band) {
      case 'low':
        return {
          bg: 'bg-green-50 dark:bg-green-950/30',
          border: 'border-green-200 dark:border-green-800',
          text: 'text-green-800 dark:text-green-200',
          icon: <CheckCircle className="h-6 w-6" />,
          label: 'LOW PRE-TEST PROBABILITY'
        };
      case 'intermediate':
        return {
          bg: 'bg-amber-50 dark:bg-amber-950/30',
          border: 'border-amber-200 dark:border-amber-800',
          text: 'text-amber-800 dark:text-amber-200',
          icon: <AlertTriangle className="h-6 w-6" />,
          label: 'INTERMEDIATE PRE-TEST PROBABILITY'
        };
      case 'elevated':
        return {
          bg: 'bg-red-50 dark:bg-red-950/30',
          border: 'border-red-200 dark:border-red-800',
          text: 'text-red-800 dark:text-red-200',
          icon: <AlertCircle className="h-6 w-6" />,
          label: 'ELEVATED PRE-TEST PROBABILITY'
        };
    }
  };

  const getReliabilityStyles = (level: ReliabilityLevel) => {
    switch (level) {
      case 'high':
        return { color: 'text-green-600', bg: 'bg-green-100 dark:bg-green-900/30' };
      case 'moderate':
        return { color: 'text-amber-600', bg: 'bg-amber-100 dark:bg-amber-900/30' };
      case 'low':
      case 'insufficient':
        return { color: 'text-red-600', bg: 'bg-red-100 dark:bg-red-900/30' };
    }
  };

  if (!isVisible) return null;

  if (isAnalyzing || !result) {
    return (
      <Card className="border-2 border-primary/20">
        <CardContent className="p-8 text-center">
          <Activity className="h-12 w-12 text-primary mx-auto mb-4 animate-pulse" />
          <h3 className="text-2xl font-bold mb-2">Analyzing Images</h3>
          <p className="text-muted-foreground mb-6">
            Processing {photos.length} photo(s) with evidence-based screening pipeline...
          </p>
          <div className="max-w-md mx-auto space-y-2">
            <div className="flex justify-between text-sm">
              <span>Quality Assessment</span>
              <span className="text-primary">✓</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Biomarker Detection</span>
              <span className="text-muted-foreground animate-pulse">Processing...</span>
            </div>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Uncertainty Quantification</span>
              <span>Pending</span>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const riskStyles = getRiskBandStyles(result.riskBand);
  const reliabilityStyles = getReliabilityStyles(result.reliability.level);

  return (
    <div className="space-y-6">
      {/* Critical Disclaimer Banner */}
      <Alert variant="default" className="border-2 border-orange-300 dark:border-orange-700 bg-orange-50 dark:bg-orange-950/30">
        <ShieldAlert className="h-5 w-5 text-orange-600" />
        <AlertTitle className="text-orange-800 dark:text-orange-200 font-bold">
          Screening Tool – Not a Diagnosis
        </AlertTitle>
        <AlertDescription className="text-orange-700 dark:text-orange-300 text-sm mt-2">
          This tool estimates pre-test probability and prioritizes individuals for further screening. 
          It <strong>does not diagnose</strong> coronary artery disease. Always consult qualified healthcare professionals.
        </AlertDescription>
      </Alert>

      {/* Primary Result Card */}
      <Card className={cn("border-2", riskStyles.border, riskStyles.bg)}>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-3">
              <Heart className="h-8 w-8 text-primary" />
              <span>CAD Screening Result</span>
            </CardTitle>
            <Badge className={cn("text-base px-4 py-2 font-bold", riskStyles.bg, riskStyles.text, riskStyles.border)}>
              {riskStyles.icon}
              <span className="ml-2">{riskStyles.label}</span>
            </Badge>
          </div>
          <CardDescription className="text-base mt-2">
            Stage-0 triage screening for prioritizing confirmatory testing
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Probability Display with Confidence Interval */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-background/80 rounded-lg">
              <div className="text-4xl font-bold text-primary mb-1">
                {result.preTestProbability}%
              </div>
              <div className="text-sm text-muted-foreground">Pre-Test Probability</div>
              <div className="text-xs text-muted-foreground mt-1">
                95% CI: {result.confidenceInterval.lower}% - {result.confidenceInterval.upper}%
              </div>
            </div>
            
            <div className="text-center p-4 bg-background/80 rounded-lg">
              <div className="text-4xl font-bold mb-1" style={{ color: reliabilityStyles.color.replace('text-', '#') }}>
                {result.overallConfidence}%
              </div>
              <div className="text-sm text-muted-foreground">Confidence</div>
              <div className={cn("text-xs mt-1 px-2 py-0.5 rounded inline-block", reliabilityStyles.bg)}>
                {result.reliability.level.toUpperCase()} RELIABILITY
              </div>
            </div>
            
            <div className="text-center p-4 bg-background/80 rounded-lg">
              <div className="text-4xl font-bold text-blue-600 mb-1">
                {result.validationMetrics.auc.toFixed(2)}
              </div>
              <div className="text-sm text-muted-foreground">Validation AUC</div>
              <div className="text-xs text-muted-foreground mt-1">
                {result.tongueModality?.available ? 'Multimodal' : 'Face-only'} analysis
              </div>
            </div>
          </div>

          {/* Age Warning if applicable */}
          {result.ageAdjustmentApplied && (
            <Alert variant="default" className="bg-amber-50 dark:bg-amber-950/20 border-amber-200">
              <Info className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-700 dark:text-amber-300 text-sm">
                <strong>Age Note:</strong> {result.ageNote}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Biomarker Findings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5 text-primary" />
            Detected Biomarkers
          </CardTitle>
          <CardDescription>
            Evidence-based facial biomarkers with clinical associations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Frank's Sign */}
          <div className={cn(
            "p-4 rounded-lg border",
            result.biomarkers.franksSign.detected 
              ? "bg-amber-50 dark:bg-amber-950/20 border-amber-200" 
              : "bg-muted/30"
          )}>
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold">{result.biomarkers.franksSign.name}</span>
              <Badge variant={result.biomarkers.franksSign.detected ? "default" : "secondary"}>
                {result.biomarkers.franksSign.detected ? 'Detected' : 'Not Detected'}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-2">
              {result.biomarkers.franksSign.clinicalNote}
            </p>
            <p className="text-xs text-muted-foreground italic">
              Evidence: {result.biomarkers.franksSign.evidenceBase}
            </p>
          </div>

          {/* Xanthelasma */}
          <div className={cn(
            "p-4 rounded-lg border",
            result.biomarkers.xanthelasma.detected 
              ? "bg-amber-50 dark:bg-amber-950/20 border-amber-200" 
              : "bg-muted/30"
          )}>
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold">{result.biomarkers.xanthelasma.name}</span>
              <Badge variant={result.biomarkers.xanthelasma.detected ? "default" : "secondary"}>
                {result.biomarkers.xanthelasma.detected ? 'Detected' : 'Not Detected'}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-2">
              {result.biomarkers.xanthelasma.clinicalNote}
            </p>
            <p className="text-xs text-muted-foreground italic">
              Evidence: {result.biomarkers.xanthelasma.evidenceBase}
            </p>
          </div>

          {/* Modality Status */}
          <div className="flex gap-4 pt-2">
            <div className="flex items-center gap-2">
              <div className={cn(
                "w-3 h-3 rounded-full",
                result.faceModality.available ? "bg-green-500" : "bg-gray-300"
              )} />
              <span className="text-sm">Face Analysis: {result.faceModality.available ? 'Active' : 'Unavailable'}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className={cn(
                "w-3 h-3 rounded-full",
                result.tongueModality?.available ? "bg-green-500" : "bg-gray-300"
              )} />
              <span className="text-sm">Tongue Analysis: {result.tongueModality?.available ? 'Active' : 'Not Available'}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reliability & Bias Warnings */}
      {(result.biasWarnings.length > 0 || result.reliability.level !== 'high') && (
        <Card className="border-amber-200 dark:border-amber-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
              <AlertTriangle className="h-5 w-5" />
              Reliability Considerations
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {result.reliability.reasons.map((reason, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <Info className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                <span className="text-sm">{reason}</span>
              </div>
            ))}
            
            {result.biasWarnings.length > 0 && (
              <>
                <Separator />
                <div className="space-y-3">
                  <span className="font-semibold text-sm">Potential Bias Factors:</span>
                  {result.biasWarnings.map((warning, idx) => (
                    <div key={idx} className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-lg">
                      <p className="text-sm font-medium">{warning.description}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Mitigation: {warning.mitigation}
                      </p>
                    </div>
                  ))}
                </div>
              </>
            )}

            {result.confoundersDetected.length > 0 && (
              <>
                <Separator />
                <div>
                  <span className="font-semibold text-sm">Detected Confounders:</span>
                  <ul className="mt-2 space-y-1">
                    {result.confoundersDetected.map((confounder, idx) => (
                      <li key={idx} className="text-sm text-muted-foreground flex items-center gap-2">
                        <span className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
                        {confounder}
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Clinical Recommendation */}
      <Card className="border-2 border-primary/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Recommended Next Steps
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className={cn(
            "p-4 rounded-lg",
            result.recommendation.action === 'priority_referral' 
              ? "bg-red-50 dark:bg-red-950/20" 
              : result.recommendation.action === 'confirmatory_screening'
              ? "bg-amber-50 dark:bg-amber-950/20"
              : "bg-green-50 dark:bg-green-950/20"
          )}>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline" className="font-semibold">
                {result.recommendation.action.replace(/_/g, ' ').toUpperCase()}
              </Badge>
              <span className="text-sm text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {result.recommendation.timeframe}
              </span>
            </div>
            <p className="text-sm mb-4">{result.recommendation.rationale}</p>
            
            <div>
              <span className="font-semibold text-sm">Suggested Assessments:</span>
              <ul className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2">
                {result.recommendation.suggestedTests.map((test, idx) => (
                  <li key={idx} className="text-sm flex items-center gap-2">
                    <ArrowRight className="h-3 w-3 text-primary shrink-0" />
                    {test}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription className="text-sm">
              These recommendations are for screening prioritization only. 
              Clinical judgment and standard medical evaluation should guide actual care decisions.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Validation Metrics (Collapsible) */}
      <Card>
        <CardHeader>
          <Button 
            variant="ghost" 
            className="w-full justify-between p-0 h-auto hover:bg-transparent"
            onClick={() => setShowDetails(!showDetails)}
          >
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="h-5 w-5 text-primary" />
              Validation & Scientific Basis
            </CardTitle>
            <span className="text-muted-foreground text-sm">
              {showDetails ? 'Hide' : 'Show'} details
            </span>
          </Button>
        </CardHeader>
        {showDetails && (
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-muted/30 rounded-lg">
                <div className="text-xl font-bold text-primary">
                  {(result.validationMetrics.sensitivity * 100).toFixed(0)}%
                </div>
                <div className="text-xs text-muted-foreground">Sensitivity</div>
              </div>
              <div className="text-center p-3 bg-muted/30 rounded-lg">
                <div className="text-xl font-bold text-primary">
                  {(result.validationMetrics.specificity * 100).toFixed(0)}%
                </div>
                <div className="text-xs text-muted-foreground">Specificity</div>
              </div>
              <div className="text-center p-3 bg-muted/30 rounded-lg">
                <div className="text-xl font-bold text-primary">
                  {(result.validationMetrics.ppv * 100).toFixed(0)}%
                </div>
                <div className="text-xs text-muted-foreground">PPV</div>
              </div>
              <div className="text-center p-3 bg-muted/30 rounded-lg">
                <div className="text-xl font-bold text-primary">
                  {(result.validationMetrics.npv * 100).toFixed(0)}%
                </div>
                <div className="text-xs text-muted-foreground">NPV</div>
              </div>
            </div>
            
            <div className="p-3 bg-muted/30 rounded-lg">
              <span className="text-sm font-medium">Reference: </span>
              <span className="text-sm text-muted-foreground">
                {result.validationMetrics.studyReference}
              </span>
            </div>

            <div className="text-xs text-muted-foreground space-y-1">
              <p><strong>Biological Basis:</strong> Facial and tongue biomarkers reflect systemic vascular health through shared end-artery vulnerability, oxidative stress pathways, and endothelial dysfunction.</p>
              <p><strong>Limitation:</strong> Specificity is limited (~54% for face-only). These markers are downstream indicators, not causes of CAD.</p>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Final Disclaimer */}
      <div className="p-4 bg-muted/50 rounded-lg border text-sm">
        <h4 className="font-semibold mb-2 flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-primary" />
          Important Disclaimer
        </h4>
        <p className="text-muted-foreground text-xs leading-relaxed">
          {result.disclaimer}
        </p>
      </div>
    </div>
  );
};
