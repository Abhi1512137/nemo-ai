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
  Eye,
  ChevronDown,
  ChevronUp,
  Scale,
  Target
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  EvidenceBasedCADEngine,
  DhadkanScreeningResult,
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
  const [result, setResult] = useState<DhadkanScreeningResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showBiomarkerDetails, setShowBiomarkerDetails] = useState(false);
  const [showValidationDetails, setShowValidationDetails] = useState(false);
  const [showModalityDetails, setShowModalityDetails] = useState(false);

  useEffect(() => {
    if (isVisible && photos.length > 0 && !result) {
      performScreening();
    }
  }, [isVisible, photos, result]);

  const performScreening = async () => {
    setIsAnalyzing(true);
    
    try {
      const engine = EvidenceBasedCADEngine.getInstance();
      
      const patientContext: PatientContext = {
        age: patientData?.age || 45,
        gender: patientData?.gender || 'male',
        hasBeard: false,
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
          label: 'LOW PRE-TEST PROBABILITY',
          sublabel: '<25% estimated probability'
        };
      case 'intermediate':
        return {
          bg: 'bg-amber-50 dark:bg-amber-950/30',
          border: 'border-amber-200 dark:border-amber-800',
          text: 'text-amber-800 dark:text-amber-200',
          icon: <AlertTriangle className="h-6 w-6" />,
          label: 'INTERMEDIATE PRE-TEST PROBABILITY',
          sublabel: '25-49% estimated probability'
        };
      case 'elevated':
        return {
          bg: 'bg-red-50 dark:bg-red-950/30',
          border: 'border-red-200 dark:border-red-800',
          text: 'text-red-800 dark:text-red-200',
          icon: <AlertCircle className="h-6 w-6" />,
          label: 'ELEVATED PRE-TEST PROBABILITY',
          sublabel: '≥50% estimated probability'
        };
    }
  };

  const getReliabilityColor = (level: ReliabilityLevel) => {
    switch (level) {
      case 'high': return 'text-green-600';
      case 'moderate': return 'text-amber-600';
      case 'low': return 'text-red-600';
      case 'insufficient': return 'text-red-700';
    }
  };

  if (!isVisible) return null;

  if (isAnalyzing || !result) {
    return (
      <Card className="border-2 border-primary/20">
        <CardContent className="p-8 text-center">
          <Activity className="h-12 w-12 text-primary mx-auto mb-4 animate-pulse" />
          <h3 className="text-2xl font-bold mb-2">Evidence-Based Screening</h3>
          <p className="text-muted-foreground mb-6">
            Processing with probabilistic gated pipeline...
          </p>
          <div className="max-w-md mx-auto space-y-3">
            <div className="flex justify-between text-sm">
              <span>Image Quality Assessment</span>
              <span className="text-primary">✓</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Biomarker Detection (Frank's Sign, Xanthelasma)</span>
              <span className="text-muted-foreground animate-pulse">Processing...</span>
            </div>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Uncertainty Quantification</span>
              <span>Pending</span>
            </div>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Age-Aware Probability Calculation</span>
              <span>Pending</span>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const riskStyles = getRiskBandStyles(result.riskBand);

  return (
    <div className="space-y-6">
      {/* Critical Disclaimer Banner - Always First */}
      <Alert variant="default" className="border-2 border-orange-300 dark:border-orange-700 bg-orange-50 dark:bg-orange-950/30">
        <ShieldAlert className="h-5 w-5 text-orange-600" />
        <AlertTitle className="text-orange-800 dark:text-orange-200 font-bold">
          Stage-0 Triage Screening – Not a Diagnosis
        </AlertTitle>
        <AlertDescription className="text-orange-700 dark:text-orange-300 text-sm mt-2 space-y-1">
          <p>This tool estimates pre-test probability and prioritizes individuals for further screening. 
          It <strong>does not diagnose</strong> coronary artery disease.</p>
          <p className="text-xs">• False positives expected (specificity ~54%) • False negatives occur (sensitivity 80%) • Clinical confirmation always required</p>
        </AlertDescription>
      </Alert>

      {/* Primary Result Card */}
      <Card className={cn("border-2", riskStyles.border, riskStyles.bg)}>
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <CardTitle className="flex items-center gap-3">
              <Heart className="h-8 w-8 text-primary" />
              <span>CAD Screening Result</span>
            </CardTitle>
            <div className="text-center">
              <Badge className={cn("text-sm px-4 py-2 font-bold", riskStyles.bg, riskStyles.text, riskStyles.border)}>
                {riskStyles.icon}
                <span className="ml-2">{riskStyles.label}</span>
              </Badge>
              <p className="text-xs text-muted-foreground mt-1">{riskStyles.sublabel}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Core Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-background/80 rounded-lg border">
              <div className="text-3xl font-bold text-primary mb-1">
                {result.preTestProbability}%
              </div>
              <div className="text-sm text-muted-foreground">Pre-Test Probability</div>
              <div className="text-xs text-muted-foreground mt-1">
                95% CI: {result.confidenceInterval.lower}%-{result.confidenceInterval.upper}%
              </div>
            </div>
            
            <div className="text-center p-4 bg-background/80 rounded-lg border">
              <div className={cn("text-3xl font-bold mb-1", getReliabilityColor(result.reliability.level))}>
                {result.reliability.score}
              </div>
              <div className="text-sm text-muted-foreground">Reliability Score</div>
              <Badge variant="outline" className="mt-1 text-xs">
                {result.reliability.level.toUpperCase()}
              </Badge>
            </div>
            
            <div className="text-center p-4 bg-background/80 rounded-lg border">
              <div className="text-3xl font-bold text-blue-600 mb-1">
                {result.validationMetrics.auc.toFixed(2)}
              </div>
              <div className="text-sm text-muted-foreground">Validation AUC</div>
              <div className="text-xs text-muted-foreground mt-1">
                {result.validationMetrics.aucConfidenceInterval}
              </div>
            </div>
            
            <div className="text-center p-4 bg-background/80 rounded-lg border">
              <div className="text-3xl font-bold text-muted-foreground mb-1">
                ±{Math.round(result.uncertainty.total * 100)}%
              </div>
              <div className="text-sm text-muted-foreground">Uncertainty</div>
              <Badge variant="outline" className="mt-1 text-xs">
                {result.uncertainty.calibrationStatus}
              </Badge>
            </div>
          </div>

          {/* Probability Interpretation */}
          <div className="p-4 bg-background/60 rounded-lg border">
            <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
              <Target className="h-4 w-4 text-primary" />
              Clinical Interpretation
            </h4>
            <p className="text-sm text-muted-foreground">
              {result.probabilityInterpretation}
            </p>
          </div>

          {/* Age Assessment - Always Visible */}
          <div className={cn(
            "p-4 rounded-lg border",
            result.ageAssessment.group === 'elderly' 
              ? "bg-red-50 dark:bg-red-950/20 border-red-200" 
              : result.ageAssessment.group === 'extended'
              ? "bg-amber-50 dark:bg-amber-950/20 border-amber-200"
              : "bg-green-50 dark:bg-green-950/20 border-green-200"
          )}>
            <div className="flex items-start gap-3">
              <User className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-sm">
                  Age Assessment: {result.ageAssessment.chronologicalAge} years 
                  <Badge variant="outline" className="ml-2 text-xs">
                    {result.ageAssessment.group === 'target' ? 'Optimal Range' : 
                     result.ageAssessment.group === 'extended' ? 'Extended Range' : 'Limited Reliability'}
                  </Badge>
                </h4>
                <p className="text-sm text-muted-foreground mt-1">{result.ageAssessment.rationale}</p>
                <p className="text-xs mt-2 font-medium">{result.ageAssessment.visualExplanation}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Modality Fusion Analysis */}
      <Card>
        <CardHeader>
          <Button 
            variant="ghost" 
            className="w-full justify-between p-0 h-auto hover:bg-transparent"
            onClick={() => setShowModalityDetails(!showModalityDetails)}
          >
            <CardTitle className="flex items-center gap-2 text-base">
              <Scale className="h-5 w-5 text-primary" />
              Modality Analysis: {result.modalityFusion.fusionMethod}
            </CardTitle>
            {showModalityDetails ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </Button>
        </CardHeader>
        {showModalityDetails && (
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-muted/30 rounded-lg text-center">
                <div className="text-2xl font-bold text-primary">
                  {Math.round(result.modalityFusion.faceOnlyProbability * 100)}%
                </div>
                <div className="text-sm text-muted-foreground">Face-Only Probability</div>
                <div className={cn(
                  "w-3 h-3 rounded-full mx-auto mt-2",
                  result.faceModality.available ? "bg-green-500" : "bg-gray-300"
                )} />
              </div>
              
              <div className="p-4 bg-muted/30 rounded-lg text-center">
                <div className="text-2xl font-bold text-primary">
                  {result.modalityFusion.tongueOnlyProbability 
                    ? `${Math.round(result.modalityFusion.tongueOnlyProbability * 100)}%` 
                    : 'N/A'}
                </div>
                <div className="text-sm text-muted-foreground">Tongue-Only Probability</div>
                <div className={cn(
                  "w-3 h-3 rounded-full mx-auto mt-2",
                  result.tongueModality?.available ? "bg-green-500" : "bg-gray-300"
                )} />
              </div>
              
              <div className="p-4 bg-primary/10 rounded-lg text-center border border-primary/30">
                <div className="text-2xl font-bold text-primary">
                  {Math.round(result.modalityFusion.fusedProbability * 100)}%
                </div>
                <div className="text-sm font-medium">Fused Probability</div>
                <Badge className="mt-2">{result.modalityFusion.dominantModality}</Badge>
              </div>
            </div>
            
            {result.modalityFusion.divergence > 0.10 && (
              <Alert className="border-amber-200 bg-amber-50 dark:bg-amber-950/30">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-amber-700 dark:text-amber-300 text-sm">
                  Modality divergence detected ({Math.round(result.modalityFusion.divergence * 100)}% difference). 
                  Results should be interpreted with additional caution.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        )}
      </Card>

      {/* Biomarker Findings */}
      <Card>
        <CardHeader>
          <Button 
            variant="ghost" 
            className="w-full justify-between p-0 h-auto hover:bg-transparent"
            onClick={() => setShowBiomarkerDetails(!showBiomarkerDetails)}
          >
            <CardTitle className="flex items-center gap-2 text-base">
              <Eye className="h-5 w-5 text-primary" />
              Detected Biomarkers (Evidence-Based)
            </CardTitle>
            {showBiomarkerDetails ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </Button>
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
              <div className="flex items-center gap-2">
                <Badge variant={result.biomarkers.franksSign.detected ? "default" : "secondary"}>
                  {result.biomarkers.franksSign.detected ? 'Detected' : 'Not Detected'}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  Conf: {Math.round(result.biomarkers.franksSign.confidence * 100)}%
                </span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mb-2">
              {result.biomarkers.franksSign.clinicalNote}
            </p>
            {showBiomarkerDetails && (
              <div className="mt-3 pt-3 border-t text-xs space-y-1">
                <p><strong>Evidence:</strong> {result.biomarkers.franksSign.evidenceBase.metric}</p>
                <p><strong>Limitation:</strong> {result.biomarkers.franksSign.evidenceBase.limitation}</p>
                <p><strong>Reliability Weight:</strong> {Math.round(result.biomarkers.franksSign.reliabilityWeight * 100)}%</p>
                {result.biomarkers.franksSign.degradationConditions.length > 0 && (
                  <p className="text-amber-600">
                    <strong>Degradation:</strong> {result.biomarkers.franksSign.degradationConditions.join(', ')}
                  </p>
                )}
              </div>
            )}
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
              <div className="flex items-center gap-2">
                <Badge variant={result.biomarkers.xanthelasma.detected ? "default" : "secondary"}>
                  {result.biomarkers.xanthelasma.detected ? 'Detected' : 'Not Detected'}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  Conf: {Math.round(result.biomarkers.xanthelasma.confidence * 100)}%
                </span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              {result.biomarkers.xanthelasma.clinicalNote}
            </p>
            {showBiomarkerDetails && (
              <div className="mt-3 pt-3 border-t text-xs space-y-1">
                <p><strong>Evidence:</strong> {result.biomarkers.xanthelasma.evidenceBase.metric}</p>
                <p><strong>Source:</strong> {result.biomarkers.xanthelasma.evidenceBase.source} (n={result.biomarkers.xanthelasma.evidenceBase.sampleSize.toLocaleString()})</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Reliability & Bias Warnings */}
      {(result.biasWarnings.length > 0 || result.reliability.level !== 'high') && (
        <Card className="border-amber-200 dark:border-amber-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
              <AlertTriangle className="h-5 w-5" />
              Reliability Considerations & Bias Warnings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">{result.reliability.clinicalImplication}</p>
            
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
                  <span className="font-semibold text-sm">Active Bias Mitigations:</span>
                  {result.biasWarnings.map((warning, idx) => (
                    <div key={idx} className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <Badge variant="outline" className="text-xs">{warning.population}</Badge>
                        <span className="text-xs text-muted-foreground">
                          Confidence -{Math.round(warning.confidenceSuppression * 100)}%
                        </span>
                      </div>
                      <p className="text-sm">{warning.description}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        <strong>Mitigation:</strong> {warning.mitigation}
                      </p>
                    </div>
                  ))}
                </div>
              </>
            )}

            {result.reliability.mitigations.length > 0 && (
              <>
                <Separator />
                <div>
                  <span className="font-semibold text-sm">Recommended Actions:</span>
                  <ul className="mt-2 space-y-1">
                    {result.reliability.mitigations.map((mitigation, idx) => (
                      <li key={idx} className="text-sm text-muted-foreground flex items-center gap-2">
                        <ArrowRight className="h-3 w-3 text-primary shrink-0" />
                        {mitigation}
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
            Conditional Recommendation
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className={cn(
            "p-4 rounded-lg",
            result.recommendation.action === 'priority_assessment' 
              ? "bg-red-50 dark:bg-red-950/20" 
              : result.recommendation.action === 'confirmatory_screening'
              ? "bg-amber-50 dark:bg-amber-950/20"
              : "bg-green-50 dark:bg-green-950/20"
          )}>
            <div className="flex items-center gap-2 mb-3">
              <Badge variant="outline" className="font-semibold">
                {result.recommendation.action.replace(/_/g, ' ').toUpperCase()}
              </Badge>
              <span className="text-sm text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {result.recommendation.timeframe}
              </span>
            </div>
            <p className="text-sm mb-4">{result.recommendation.rationale}</p>
            
            <div className="mb-4">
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
            
            <div className="p-3 bg-background/80 rounded border">
              <span className="text-xs font-semibold">Escalation Criteria: </span>
              <span className="text-xs text-muted-foreground">{result.recommendation.escalationCriteria}</span>
            </div>
          </div>

          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription className="text-sm">
              These recommendations are for screening prioritization only. 
              Clinical judgment and standard medical evaluation should guide actual care decisions.
              <span className="block mt-1 text-xs text-muted-foreground">
                Evidence Level: {result.recommendation.evidenceLevel}
              </span>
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
            onClick={() => setShowValidationDetails(!showValidationDetails)}
          >
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="h-5 w-5 text-primary" />
              Validation Metrics & Scientific Basis
            </CardTitle>
            {showValidationDetails ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </Button>
        </CardHeader>
        {showValidationDetails && (
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="text-center p-3 bg-muted/30 rounded-lg">
                <div className="text-xl font-bold text-primary">
                  {(result.validationMetrics.sensitivity * 100).toFixed(0)}%
                </div>
                <div className="text-xs text-muted-foreground">Sensitivity</div>
              </div>
              <div className="text-center p-3 bg-muted/30 rounded-lg">
                <div className="text-xl font-bold text-amber-600">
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
            
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center p-3 bg-muted/30 rounded-lg">
                <div className="text-lg font-bold text-primary">
                  {result.validationMetrics.positiveLikelihoodRatio.toFixed(2)}
                </div>
                <div className="text-xs text-muted-foreground">Positive LR</div>
              </div>
              <div className="text-center p-3 bg-muted/30 rounded-lg">
                <div className="text-lg font-bold text-primary">
                  {result.validationMetrics.negativeLikelihoodRatio.toFixed(2)}
                </div>
                <div className="text-xs text-muted-foreground">Negative LR</div>
              </div>
            </div>
            
            <div className="p-3 bg-muted/30 rounded-lg">
              <p className="text-sm">
                <strong>Reference:</strong> {result.validationMetrics.studyReference}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Validation cohort: {result.validationMetrics.validationCohort} (n={result.validationMetrics.sampleSize.toLocaleString()})
              </p>
            </div>

            <div className="text-xs text-muted-foreground space-y-2 p-3 bg-background/60 rounded-lg">
              <p><strong>Biological Basis:</strong> Facial and tongue biomarkers reflect systemic vascular health through shared end-artery vulnerability, oxidative stress pathways, and endothelial dysfunction. These are downstream indicators, not causes of CAD.</p>
              <p><strong>Key Limitation:</strong> Specificity is ~54%—approximately half of elevated-risk results are false positives. This is intentional for a rule-out screening tool.</p>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Final Scientific Disclaimer */}
      <div className="p-4 bg-muted/50 rounded-lg border">
        <h4 className="font-semibold mb-2 flex items-center gap-2 text-sm">
          <ShieldAlert className="h-4 w-4 text-primary" />
          Scientific Disclaimer
        </h4>
        <p className="text-muted-foreground text-xs leading-relaxed">
          {result.scientificDisclaimer}
        </p>
      </div>

      {/* Clinical Disclaimer */}
      <div className="p-4 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-800">
        <h4 className="font-semibold mb-2 flex items-center gap-2 text-sm text-red-800 dark:text-red-200">
          <AlertCircle className="h-4 w-4" />
          Clinical Disclaimer
        </h4>
        <p className="text-red-700 dark:text-red-300 text-xs leading-relaxed whitespace-pre-line">
          {result.disclaimer}
        </p>
      </div>
    </div>
  );
};
