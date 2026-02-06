/**
 * NEMO-AI Maximum Strength Results Display v4.0
 * 
 * Clinical-grade results presentation with:
 * - 5-band risk stratification dashboard
 * - Vessel-specific stenosis visualization
 * - SHAP explainability maps
 * - Temporal risk trajectory
 * - Competitive benchmarking
 * - Action-oriented recommendations
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Heart,
  Activity,
  AlertTriangle,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Target,
  Microscope,
  BarChart3,
  Clock,
  User,
  Eye,
  Shield,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  ArrowRight,
  XCircle,
  Info,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  MaximumStrengthCADEngine,
  MaximumStrengthResult,
  PatientContext,
  RiskBand,
  VesselAnalysis
} from '@/utils/maximumStrengthCADEngine';
import { MedicalIntakeData } from '@/components/MedicalIntakeForm';

interface MaximumStrengthResultsProps {
  photos: File[];
  isVisible: boolean;
  patientData?: MedicalIntakeData;
}

export const MaximumStrengthResults = ({ photos, isVisible, patientData }: MaximumStrengthResultsProps) => {
  const [result, setResult] = useState<MaximumStrengthResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['overview']));

  useEffect(() => {
    if (isVisible && photos.length > 0 && !result) {
      performAnalysis();
    }
  }, [isVisible, photos, result]);

  const performAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const engine = MaximumStrengthCADEngine.getInstance();
      const context: PatientContext = {
        age: patientData?.age || 45,
        gender: patientData?.gender || 'male',
        hasBeard: false,
        wearsMakeup: false,
        wearsGlasses: patientData?.wearsGlasses || false,
        smokingStatus: patientData?.smoking === 'yes' ? 'current' : patientData?.smoking === 'occasionally' ? 'former' : 'never',
        hypertension: patientData?.highBloodPressure === 'yes',
        diabetesStatus: patientData?.diabetes === 'yes' ? 'type2' : patientData?.diabetes === 'not_sure' ? 'prediabetes' : 'none',
        familyHistoryCAD: patientData?.familyHistory === 'yes'
      };
      const analysisResult = await engine.performMaximumAnalysis(photos, context);
      setResult(analysisResult);
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(section)) next.delete(section);
      else next.add(section);
      return next;
    });
  };

  const getRiskStyles = (band: RiskBand) => {
    switch (band) {
      case 'very_low':
        return { bg: 'bg-emerald-50 dark:bg-emerald-950/30', border: 'border-emerald-200 dark:border-emerald-800', text: 'text-emerald-700 dark:text-emerald-300', icon: <CheckCircle className="h-6 w-6" />, label: 'VERY LOW RISK', sublabel: '<15%' };
      case 'low':
        return { bg: 'bg-green-50 dark:bg-green-950/30', border: 'border-green-200 dark:border-green-800', text: 'text-green-700 dark:text-green-300', icon: <CheckCircle className="h-6 w-6" />, label: 'LOW RISK', sublabel: '15-24%' };
      case 'intermediate':
        return { bg: 'bg-amber-50 dark:bg-amber-950/30', border: 'border-amber-200 dark:border-amber-800', text: 'text-amber-700 dark:text-amber-300', icon: <AlertTriangle className="h-6 w-6" />, label: 'INTERMEDIATE RISK', sublabel: '25-44%' };
      case 'elevated':
        return { bg: 'bg-orange-50 dark:bg-orange-950/30', border: 'border-orange-200 dark:border-orange-800', text: 'text-orange-700 dark:text-orange-300', icon: <AlertCircle className="h-6 w-6" />, label: 'ELEVATED RISK', sublabel: '45-59%' };
      case 'high':
        return { bg: 'bg-red-50 dark:bg-red-950/30', border: 'border-red-200 dark:border-red-800', text: 'text-red-700 dark:text-red-300', icon: <XCircle className="h-6 w-6" />, label: 'HIGH RISK', sublabel: '≥60%' };
    }
  };

  const getVesselColor = (probability: number) => {
    if (probability > 0.55) return 'text-red-600 bg-red-100 dark:bg-red-900/30';
    if (probability > 0.30) return 'text-amber-600 bg-amber-100 dark:bg-amber-900/30';
    return 'text-green-600 bg-green-100 dark:bg-green-900/30';
  };

  if (!isVisible) return null;

  if (isAnalyzing || !result) {
    return (
      <Card className="border-2 border-primary/20">
        <CardContent className="p-8 text-center">
          <Activity className="h-12 w-12 text-primary mx-auto mb-4 animate-pulse" />
          <h3 className="text-2xl font-bold mb-2">Maximum Strength Analysis</h3>
          <p className="text-muted-foreground mb-6">Processing with v4.0 engine...</p>
          <div className="max-w-md mx-auto space-y-2 text-sm">
            <div className="flex justify-between"><span>Image Quality Assessment</span><span className="text-primary">✓</span></div>
            <div className="flex justify-between"><span>Biomarker Detection (6 markers)</span><span className="animate-pulse">Processing...</span></div>
            <div className="flex justify-between text-muted-foreground"><span>Vessel-Specific Analysis</span><span>Pending</span></div>
            <div className="flex justify-between text-muted-foreground"><span>Temporal Forecasting</span><span>Pending</span></div>
            <div className="flex justify-between text-muted-foreground"><span>SHAP Explainability</span><span>Pending</span></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const riskStyles = getRiskStyles(result.riskBand);

  return (
    <div className="space-y-6">
      {/* Critical Disclaimer */}
      <Alert variant="default" className="border-2 border-orange-300 dark:border-orange-700 bg-orange-50 dark:bg-orange-950/30">
        <Shield className="h-5 w-5 text-orange-600" />
        <AlertTitle className="text-orange-800 dark:text-orange-200 font-bold">Stage-0 Screening – Not a Diagnosis</AlertTitle>
        <AlertDescription className="text-orange-700 dark:text-orange-300 text-sm mt-1">
          This tool estimates pre-test probability. False positives (~46%) and false negatives (~20%) occur. Clinical confirmation required.
        </AlertDescription>
      </Alert>

      {/* Primary Risk Card */}
      <Card className={cn("border-2", riskStyles.border, riskStyles.bg)}>
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <CardTitle className="flex items-center gap-3">
              <Heart className="h-8 w-8 text-primary" />
              <span>CAD Risk Assessment v4.0</span>
            </CardTitle>
            <Badge className={cn("text-sm px-4 py-2 font-bold", riskStyles.bg, riskStyles.text, riskStyles.border)}>
              {riskStyles.icon}
              <span className="ml-2">{riskStyles.label}</span>
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Core Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-background/80 rounded-lg border">
              <div className="text-3xl font-bold text-primary">{result.riskScore}%</div>
              <div className="text-sm text-muted-foreground">Risk Score</div>
              <div className="text-xs text-muted-foreground">95% CI: {result.confidenceInterval.lower}-{result.confidenceInterval.upper}%</div>
            </div>
            <div className="text-center p-4 bg-background/80 rounded-lg border">
              <div className="text-3xl font-bold text-blue-600">{result.overallConfidence}%</div>
              <div className="text-sm text-muted-foreground">Confidence</div>
              <Badge variant="outline" className="mt-1 text-xs">{result.reliabilityLevel.toUpperCase()}</Badge>
            </div>
            <div className="text-center p-4 bg-background/80 rounded-lg border">
              <div className="text-3xl font-bold text-primary">{result.validationMetrics.auc.toFixed(2)}</div>
              <div className="text-sm text-muted-foreground">Model AUC</div>
              <div className="text-xs text-muted-foreground">{result.validationMetrics.aucCI}</div>
            </div>
            <div className="text-center p-4 bg-background/80 rounded-lg border">
              <div className="text-3xl font-bold text-muted-foreground">{result.processingTimeMs.toFixed(0)}ms</div>
              <div className="text-sm text-muted-foreground">Processing</div>
              <div className="text-xs text-muted-foreground">v{result.engineVersion.split('-')[0]}</div>
            </div>
          </div>

          {/* Clinical Action - Always Visible */}
          <div className={cn(
            "p-4 rounded-lg border-2",
            result.clinicalAction.priority === 'urgent' ? 'border-red-400 bg-red-50 dark:bg-red-950/20' :
            result.clinicalAction.priority === 'priority' ? 'border-orange-400 bg-orange-50 dark:bg-orange-950/20' :
            result.clinicalAction.priority === 'proactive' ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/20' :
            'border-green-400 bg-green-50 dark:bg-green-950/20'
          )}>
            <div className="flex items-start gap-3">
              <Target className="h-6 w-6 text-primary shrink-0" />
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-bold">Next Best Action</h4>
                  <Badge variant="outline" className="text-xs uppercase">{result.clinicalAction.priority}</Badge>
                </div>
                <p className="font-medium text-lg">{result.clinicalAction.primaryAction}</p>
                <p className="text-sm text-muted-foreground mt-1">Timeframe: {result.clinicalAction.timeframe}</p>
                <p className="text-sm text-primary mt-2">{result.clinicalAction.valueProposition}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabbed Detailed Analysis */}
      <Tabs defaultValue="vessels" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="vessels">Vessels</TabsTrigger>
          <TabsTrigger value="biomarkers">Biomarkers</TabsTrigger>
          <TabsTrigger value="trajectory">Trajectory</TabsTrigger>
          <TabsTrigger value="explain">Explain</TabsTrigger>
        </TabsList>

        {/* Vessel Analysis Tab */}
        <TabsContent value="vessels">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-primary" />
                Vessel-Specific Stenosis Analysis
              </CardTitle>
              <CardDescription>LAD 80% accuracy • LCX 80% accuracy • RCA 75% accuracy</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {result.vesselAnalysis.map((vessel) => (
                <div key={vessel.vessel} className={cn("p-4 rounded-lg border", getVesselColor(vessel.stenosisProbability))}>
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <span className="font-bold text-lg">{vessel.vessel}</span>
                      <span className="text-sm ml-2 text-muted-foreground">({vessel.fullName})</span>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">{Math.round(vessel.stenosisProbability * 100)}%</div>
                      <Badge variant="outline" className="text-xs">{vessel.severity.replace('_', '/').toUpperCase()}</Badge>
                    </div>
                  </div>
                  <Progress value={vessel.stenosisProbability * 100} className="h-2 mb-2" />
                  <p className="text-sm text-muted-foreground">{vessel.clinicalImplication}</p>
                  <p className="text-xs mt-1">Territory: {vessel.territoryRisk} • Conf: {Math.round(vessel.confidence * 100)}%</p>
                </div>
              ))}
              {result.multiVesselRisk && (
                <Alert className="border-red-300 bg-red-50 dark:bg-red-950/30">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-700 dark:text-red-300">
                    Multi-vessel involvement detected. Higher complexity disease pattern.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Biomarkers Tab */}
        <TabsContent value="biomarkers">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5 text-primary" />
                Detected Biomarkers
              </CardTitle>
              <CardDescription>Evidence-based markers with individual likelihood ratios</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.entries(result.biomarkers).filter(([_, b]) => b !== null).map(([key, biomarker]) => {
                if (!biomarker) return null;
                return (
                  <div key={key} className={cn(
                    "p-4 rounded-lg border",
                    biomarker.detected ? "bg-amber-50 dark:bg-amber-950/20 border-amber-200" : "bg-muted/30"
                  )}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold">{biomarker.name}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant={biomarker.detected ? "default" : "secondary"}>
                          {biomarker.detected ? 'Detected' : 'Not Detected'}
                        </Badge>
                        <Badge variant="outline" className="text-xs">{biomarker.evidenceStrength}</Badge>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{biomarker.clinicalNote}</p>
                    <div className="flex flex-wrap gap-2 text-xs">
                      <span className="px-2 py-1 bg-background rounded">{biomarker.orOrHr} ({biomarker.ci95})</span>
                      <span className="px-2 py-1 bg-background rounded">LR+: {biomarker.likelihoodRatio.positive.toFixed(2)}</span>
                      <span className="px-2 py-1 bg-background rounded">n={biomarker.sampleSize.toLocaleString()}</span>
                      <span className="px-2 py-1 bg-background rounded">Conf: {Math.round(biomarker.confidence * 100)}%</span>
                    </div>
                    {biomarker.degradationConditions.length > 0 && (
                      <p className="text-xs text-amber-600 mt-2">⚠ {biomarker.degradationConditions.join(', ')}</p>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Temporal Trajectory Tab */}
        <TabsContent value="trajectory">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                10-Year Risk Trajectory
              </CardTitle>
              <CardDescription>Longitudinal risk forecasting with modifiable factor impact</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Trajectory Visualization */}
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="p-3 bg-primary/10 rounded-lg border">
                  <div className="text-2xl font-bold text-primary">{result.temporalForecast.currentRisk}%</div>
                  <div className="text-xs text-muted-foreground">Current</div>
                </div>
                <div className="p-3 bg-muted/30 rounded-lg">
                  <div className="text-xl font-bold">{result.temporalForecast.year1Projection}%</div>
                  <div className="text-xs text-muted-foreground">Year 1</div>
                </div>
                <div className="p-3 bg-muted/30 rounded-lg">
                  <div className="text-xl font-bold">{result.temporalForecast.year5Projection}%</div>
                  <div className="text-xs text-muted-foreground">Year 5</div>
                </div>
                <div className={cn(
                  "p-3 rounded-lg border",
                  result.temporalForecast.year10Projection > 60 ? "bg-red-100 dark:bg-red-900/30 border-red-300" : "bg-muted/30"
                )}>
                  <div className="text-xl font-bold">{result.temporalForecast.year10Projection}%</div>
                  <div className="text-xs text-muted-foreground">Year 10</div>
                </div>
              </div>

              {/* Trajectory Type */}
              <div className={cn(
                "p-4 rounded-lg border",
                result.temporalForecast.trajectoryType === 'converter_risk' ? 'border-red-300 bg-red-50 dark:bg-red-950/20' :
                result.temporalForecast.trajectoryType === 'accelerating' ? 'border-orange-300 bg-orange-50 dark:bg-orange-950/20' :
                'bg-muted/30'
              )}>
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="h-5 w-5 text-primary" />
                  <span className="font-semibold">Trajectory: {result.temporalForecast.trajectoryType.replace('_', ' ').toUpperCase()}</span>
                </div>
                {result.temporalForecast.trajectoryType === 'converter_risk' && (
                  <p className="text-sm text-red-700 dark:text-red-300">
                    Converter probability: {Math.round(result.temporalForecast.converterProbability * 100)}% — elevated risk of progressing to clinical CAD.
                  </p>
                )}
              </div>

              {/* Modifiable Risk Factors */}
              {result.temporalForecast.riskFactorImpact.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Lightbulb className="h-4 w-4 text-primary" />
                    Risk Factor Contributions
                  </h4>
                  {result.temporalForecast.riskFactorImpact.map((factor, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 bg-muted/30 rounded">
                      <span className="text-sm">{factor.factor}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-red-600">+{Math.round(factor.contribution * 100)}%</span>
                        <Badge variant={factor.modifiable ? "default" : "secondary"} className="text-xs">
                          {factor.modifiable ? 'Modifiable' : 'Non-modifiable'}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Explainability Tab */}
        <TabsContent value="explain">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Microscope className="h-5 w-5 text-primary" />
                SHAP Explainability
              </CardTitle>
              <CardDescription>Feature contributions to risk prediction</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {result.shapExplanations.map((shap, idx) => (
                <div key={idx} className={cn(
                  "p-4 rounded-lg border",
                  shap.direction === 'increases_risk' ? 'bg-red-50 dark:bg-red-950/20 border-red-200' :
                  shap.direction === 'decreases_risk' ? 'bg-green-50 dark:bg-green-950/20 border-green-200' :
                  'bg-muted/30'
                )}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold">{shap.region}</span>
                    <Badge variant={shap.direction === 'increases_risk' ? 'destructive' : shap.direction === 'decreases_risk' ? 'default' : 'secondary'}>
                      {shap.direction === 'increases_risk' ? '+' : shap.direction === 'decreases_risk' ? '-' : ''}
                      {Math.abs(Math.round(shap.contribution * 100))}%
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{shap.biologicalMechanism}</p>
                  <p className="text-xs mt-1">Confidence: {Math.round(shap.confidence * 100)}%</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Competitive Benchmarking */}
      <Card>
        <CardHeader>
          <Button variant="ghost" className="w-full justify-between p-0 h-auto hover:bg-transparent" onClick={() => toggleSection('benchmarks')}>
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart3 className="h-5 w-5 text-primary" />
              Competitive Benchmarking
            </CardTitle>
            {expandedSections.has('benchmarks') ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </Button>
        </CardHeader>
        {expandedSections.has('benchmarks') && (
          <CardContent className="space-y-3">
            {result.benchmarks.map((bench, idx) => (
              <div key={idx} className="p-3 bg-muted/30 rounded-lg border">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold">{bench.tool}</span>
                  <Badge variant="outline">AUC {bench.auc}</Badge>
                </div>
                <p className="text-sm text-green-600 dark:text-green-400">✓ {bench.nemoAdvantage}</p>
                <p className="text-xs text-muted-foreground mt-1">{bench.populationContext}</p>
              </div>
            ))}
          </CardContent>
        )}
      </Card>

      {/* Bias Warnings */}
      {result.biasWarnings.length > 0 && (
        <Card className="border-amber-200 dark:border-amber-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
              <AlertTriangle className="h-5 w-5" />
              Bias & Reliability Adjustments
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {result.biasWarnings.map((warning, idx) => (
              <div key={idx} className="p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800">
                <div className="flex items-center justify-between mb-1">
                  <Badge variant="outline" className="text-amber-700 border-amber-400">{warning.population}</Badge>
                  <span className="text-xs text-amber-600">-{Math.round(warning.confidenceAdjustment * 100)}% confidence</span>
                </div>
                <p className="text-sm">{warning.impact}</p>
                <p className="text-xs text-muted-foreground mt-1">Mitigation: {warning.mitigation}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Validation Metrics */}
      <Card>
        <CardHeader>
          <Button variant="ghost" className="w-full justify-between p-0 h-auto hover:bg-transparent" onClick={() => toggleSection('validation')}>
            <CardTitle className="flex items-center gap-2 text-base">
              <Shield className="h-5 w-5 text-primary" />
              Clinical Validation Metrics
            </CardTitle>
            {expandedSections.has('validation') ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </Button>
        </CardHeader>
        {expandedSections.has('validation') && (
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              <div className="text-center p-3 bg-muted/30 rounded-lg">
                <div className="text-xl font-bold text-primary">{result.validationMetrics.auc}</div>
                <div className="text-xs text-muted-foreground">AUC</div>
              </div>
              <div className="text-center p-3 bg-muted/30 rounded-lg">
                <div className="text-xl font-bold">{Math.round(result.validationMetrics.sensitivity * 100)}%</div>
                <div className="text-xs text-muted-foreground">Sensitivity</div>
              </div>
              <div className="text-center p-3 bg-muted/30 rounded-lg">
                <div className="text-xl font-bold">{Math.round(result.validationMetrics.specificity * 100)}%</div>
                <div className="text-xs text-muted-foreground">Specificity</div>
              </div>
              <div className="text-center p-3 bg-muted/30 rounded-lg">
                <div className="text-xl font-bold">{result.validationMetrics.sampleSize.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">Sample Size</div>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">{result.validationMetrics.studyReference}</p>
            <p className="text-xs text-muted-foreground mt-1">Cohort: {result.validationMetrics.validationCohort}</p>
          </CardContent>
        )}
      </Card>

      {/* Comprehensive Disclaimer */}
      <div className="p-4 bg-muted/30 rounded-lg border">
        <h4 className="font-semibold mb-2 text-sm flex items-center gap-2">
          <Info className="h-4 w-4" />
          Medical Disclaimer
        </h4>
        <p className="text-xs text-muted-foreground leading-relaxed">{result.disclaimer}</p>
      </div>
    </div>
  );
};
