/**
 * Dhadkan AI Screening Results Display v7.0
 * 
 * Ultra-hardened physiological measurement instrument output.
 * 
 * v7.0 DISPLAY CHANGES:
 * - 6-axis Signal Reliability Score (SRS) visualization
 * - Physiological waveform reconstruction metrics
 * - PVSI with multi-window + phase synchronization breakdown
 * - True mathematical confidence (never cosmetic)
 * - Temporal output smoothing — demo-stable
 * - Confidence capped at 75%
 * - All language: "screening-level physiological signal assessment"
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Heart, Activity, AlertTriangle, CheckCircle, AlertCircle,
  TrendingUp, Target, Microscope, BarChart3, Eye, Shield,
  ChevronDown, ChevronUp, Lightbulb, XCircle, Info, Signal,
  RefreshCw, Waves, Gauge, Radar,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  MaximumStrengthCADEngine, MaximumStrengthResult, PatientContext, RiskBand,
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
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (isVisible && photos.length > 0 && !result) {
      performAnalysis();
    }
  }, [isVisible, photos, result]);

  const performAnalysis = async () => {
    setIsAnalyzing(true);
    setStage(0);
    // Staged perceived-progress indicator (purely cosmetic — engine runs in parallel)
    const stageTimer = setInterval(() => {
      setStage(s => (s < 4 ? s + 1 : s));
    }, 450);
    try {
      const engine = MaximumStrengthCADEngine.getInstance();
      const context: PatientContext = {
        age: patientData?.age || 45,
        gender: patientData?.gender || 'male',
        hasBeard: false, wearsMakeup: false,
        wearsGlasses: patientData?.wearsGlasses || false,
        smokingStatus: patientData?.smoking === 'yes' ? 'current' : patientData?.smoking === 'occasionally' ? 'former' : 'never',
        hypertension: patientData?.highBloodPressure === 'yes',
        diabetesStatus: patientData?.diabetes === 'yes' ? 'type2' : patientData?.diabetes === 'not_sure' ? 'prediabetes' : 'none',
        familyHistoryCAD: patientData?.familyHistory === 'yes',
      };
      const analysisResult = await engine.performMaximumAnalysis(photos, context);
      setResult(analysisResult);
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      clearInterval(stageTimer);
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
      case 'very_low': return { bg: 'bg-emerald-50 dark:bg-emerald-950/30', border: 'border-emerald-200 dark:border-emerald-800', text: 'text-emerald-700 dark:text-emerald-300', icon: <CheckCircle className="h-6 w-6" />, label: 'VERY LOW', sublabel: 'Pre-test probability <15%' };
      case 'low': return { bg: 'bg-green-50 dark:bg-green-950/30', border: 'border-green-200 dark:border-green-800', text: 'text-green-700 dark:text-green-300', icon: <CheckCircle className="h-6 w-6" />, label: 'LOW', sublabel: 'Pre-test probability 15-24%' };
      case 'intermediate': return { bg: 'bg-amber-50 dark:bg-amber-950/30', border: 'border-amber-200 dark:border-amber-800', text: 'text-amber-700 dark:text-amber-300', icon: <AlertTriangle className="h-6 w-6" />, label: 'INTERMEDIATE', sublabel: 'Pre-test probability 25-44%' };
      case 'elevated': return { bg: 'bg-orange-50 dark:bg-orange-950/30', border: 'border-orange-200 dark:border-orange-800', text: 'text-orange-700 dark:text-orange-300', icon: <AlertCircle className="h-6 w-6" />, label: 'ELEVATED', sublabel: 'Pre-test probability 45-59%' };
      case 'high': return { bg: 'bg-red-50 dark:bg-red-950/30', border: 'border-red-200 dark:border-red-800', text: 'text-red-700 dark:text-red-300', icon: <XCircle className="h-6 w-6" />, label: 'HIGH', sublabel: 'Pre-test probability ≥60%' };
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 0.60) return 'text-emerald-600';
    if (score >= 0.38) return 'text-amber-600';
    return 'text-red-600';
  };

  if (!isVisible) return null;

  if (isAnalyzing || !result) {
    const stages = [
      'Preparing images',
      'Extracting physiological signals',
      'Assessing patterns',
      'Calibrating risk estimate',
      'Finalizing screening output',
    ];
    return (
      <Card className="border-2 border-primary/20">
        <CardContent className="p-8 text-center">
          <Activity className="h-12 w-12 text-primary mx-auto mb-4 animate-pulse" />
          <h3 className="text-2xl font-bold mb-2">Physiological Signal Analysis</h3>
          <p className="text-muted-foreground mb-6">Running cautious, calibrated screening pipeline…</p>
          <div className="max-w-md mx-auto space-y-2 text-sm text-left">
            {stages.map((label, i) => (
              <div key={label} className="flex justify-between items-center">
                <span className={cn(i > stage && "text-muted-foreground")}>{label}</span>
                <span>
                  {i < stage ? <span className="text-emerald-600">✓</span>
                    : i === stage ? <span className="text-primary animate-pulse">In progress…</span>
                    : <span className="text-muted-foreground">Pending</span>}
                </span>
              </div>
            ))}
          </div>
          <Progress value={(stage / 4) * 100} className="h-1.5 mt-4 max-w-md mx-auto" />
        </CardContent>
      </Card>
    );
  }

  const riskStyles = getRiskStyles(result.riskBand);
  const srs = result.signalReliability.srsV7;
  const wf = result.signalReliability.physiologicalWaveform;

  return (
    <div className="space-y-6">
      {/* Trust signal chips */}
      {result.trustSignals.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {result.trustSignals.map((s) => (
            <Badge key={s} variant="secondary" className="text-xs gap-1">
              <CheckCircle className="h-3 w-3 text-emerald-600" />
              {s}
            </Badge>
          ))}
        </div>
      )}

      {/* Critical Disclaimer */}
      <Alert variant="default" className="border-2 border-orange-300 dark:border-orange-700 bg-orange-50 dark:bg-orange-950/30">
        <Shield className="h-5 w-5 text-orange-600" />
        <AlertTitle className="text-orange-800 dark:text-orange-200 font-bold">Stage-0 Screening Instrument — Not a Diagnosis</AlertTitle>
        <AlertDescription className="text-orange-700 dark:text-orange-300 text-sm mt-1">
          This instrument estimates pre-test probability using physiological vascular stability signals. Expected false positives: ~46%. Expected false negatives: ~20%. 
          Clinical confirmation is always required. This is a screening aid, not a diagnostic instrument.
        </AlertDescription>
      </Alert>

      {/* Rescan Recommendation */}
      {result.signalReliability.recommendRescan && (
        <Alert className="border-2 border-red-400 dark:border-red-700 bg-red-50 dark:bg-red-950/30">
          <RefreshCw className="h-5 w-5 text-red-600" />
          <AlertTitle className="text-red-800 dark:text-red-200 font-bold">Low Confidence — Repeat Capture Recommended</AlertTitle>
          <AlertDescription className="text-red-700 dark:text-red-300 text-sm mt-1">
            {result.signalReliability.suppressionReason || 'Signal quality insufficient for reliable screening. Please retake photos in better lighting with a steady hold.'}
            <span className="block mt-1 font-medium">The system prefers honest uncertainty over false precision.</span>
          </AlertDescription>
        </Alert>
      )}

      {/* Quality Notice (non-rescan) */}
      {!result.signalReliability.recommendRescan && result.signalReliability.suppressionReason && (
        <Alert className="border-2 border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30">
          <Signal className="h-5 w-5 text-amber-600" />
          <AlertTitle className="text-amber-800 dark:text-amber-200 font-bold">Signal Quality Notice</AlertTitle>
          <AlertDescription className="text-amber-700 dark:text-amber-300 text-sm mt-1">
            {result.signalReliability.suppressionReason}
          </AlertDescription>
        </Alert>
      )}

      {/* PVSI Card — core physiological index */}
      <Card className="border-2 border-primary/20">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Waves className="h-5 w-5 text-primary" />
            Physiological Vascular Stability Index (PVSI)
          </CardTitle>
          <CardDescription>Composite index derived from temporal perfusion signals, cross-region agreement, phase synchronization, and multi-window consistency. Risk is derived from this index, not directly predicted.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className={cn("text-4xl font-bold", getScoreColor(result.pvsi.overall))}>
                {Math.round(result.pvsi.overall * 100)}
              </div>
              <div className="text-xs text-muted-foreground">PVSI Score</div>
            </div>
            <div className="flex-1">
              <Progress value={result.pvsi.overall * 100} className="h-3 mb-2" />
              <p className="text-sm text-muted-foreground">{result.pvsi.interpretation}</p>
            </div>
          </div>
          <div className="grid grid-cols-3 md:grid-cols-5 gap-2 text-xs">
            {[
              { label: 'Perfusion', value: result.pvsi.perfusionStability },
              { label: 'Temporal', value: result.pvsi.temporalCoherence },
              { label: 'Region Agree.', value: result.pvsi.crossRegionAgreement },
              { label: 'Phase Sync', value: result.pvsi.phaseSynchronization },
              { label: 'Var. Damping', value: result.pvsi.varianceDampingFactor },
            ].map(({ label, value }) => (
              <div key={label} className="text-center p-2 bg-muted/30 rounded">
                <div className={cn("font-bold", getScoreColor(value))}>{Math.round(value * 100)}</div>
                <div className="text-muted-foreground">{label}</div>
              </div>
            ))}
          </div>
          {/* Multi-window agreement */}
          <div className="grid grid-cols-3 gap-2 text-xs pt-2 border-t">
            <div className="text-center p-2 bg-muted/20 rounded">
              <div className={cn("font-bold", getScoreColor(result.pvsi.shortWindowPVSI))}>{Math.round(result.pvsi.shortWindowPVSI * 100)}</div>
              <div className="text-muted-foreground">Short Window</div>
            </div>
            <div className="text-center p-2 bg-muted/20 rounded">
              <div className={cn("font-bold", getScoreColor(result.pvsi.mediumWindowPVSI))}>{Math.round(result.pvsi.mediumWindowPVSI * 100)}</div>
              <div className="text-muted-foreground">Medium Window</div>
            </div>
            <div className="text-center p-2 bg-muted/20 rounded">
              <div className={cn("font-bold", getScoreColor(result.pvsi.multiWindowAgreement))}>{Math.round(result.pvsi.multiWindowAgreement * 100)}</div>
              <div className="text-muted-foreground">Window Agree.</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Primary Screening Card */}
      <Card className={cn("border-2", riskStyles.border, riskStyles.bg)}>
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <CardTitle className="flex items-center gap-3">
              <Heart className="h-8 w-8 text-primary" />
              <span>Cardiovascular Screening Assessment</span>
            </CardTitle>
            <Badge className={cn("text-sm px-4 py-2 font-bold", riskStyles.bg, riskStyles.text, riskStyles.border)}>
              {riskStyles.icon}
              <span className="ml-2">{riskStyles.label}</span>
            </Badge>
          </div>
          <CardDescription>{riskStyles.sublabel}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-background/80 rounded-lg border">
              <div className="text-3xl font-bold text-primary">{result.riskScore}%</div>
              <div className="text-sm text-muted-foreground">Screening Indication</div>
              <div className="text-xs text-muted-foreground">Estimate range: {result.confidenceInterval.lower}–{result.confidenceInterval.upper}%</div>
            </div>
            <div className="text-center p-4 bg-background/80 rounded-lg border">
              <div className={cn("text-3xl font-bold", getScoreColor(result.signalReliability.overall))}>
                {Math.round(result.signalReliability.overall * 100)}%
              </div>
              <div className="text-sm text-muted-foreground">Signal Strength</div>
              <Badge variant="outline" className="mt-1 text-xs">{result.reliabilityLevel.toUpperCase()}</Badge>
            </div>
            <div className="text-center p-4 bg-background/80 rounded-lg border">
              <div className="text-3xl font-bold text-primary">{result.validationMetrics.auc.toFixed(2)}</div>
              <div className="text-sm text-muted-foreground">Model AUC</div>
              <div className="text-xs text-muted-foreground">{result.validationMetrics.aucCI}</div>
            </div>
            <div className="text-center p-4 bg-background/80 rounded-lg border">
              <div className="text-3xl font-bold text-muted-foreground">{result.overallConfidence}%</div>
              <div className="text-sm text-muted-foreground">Confidence Level</div>
              <div className="text-xs text-muted-foreground">Conservative cap 75%</div>
            </div>
          </div>

          {/* 6-Axis Signal Integrity (v7.0) */}
          <div className="p-4 bg-background/60 rounded-lg border">
            <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <Radar className="h-4 w-4 text-primary" />
              6-Axis Signal Integrity (SRS v7.0)
            </h4>
            <div className="grid grid-cols-3 md:grid-cols-7 gap-2 text-xs">
              {[
                { label: 'Motion', value: 1 - srs.motionInstability, bad: srs.motionInstability > 0.5 },
                { label: 'Lum. Drift', value: 1 - srs.luminanceDrift, bad: srs.luminanceDrift > 0.4 },
                { label: 'ROI Track', value: 1 - srs.roiTrackingDeviation, bad: srs.roiTrackingDeviation > 0.5 },
                { label: 'Px Noise', value: 1 - srs.pixelTemporalNoise, bad: srs.pixelTemporalNoise > 0.5 },
                { label: 'Compress.', value: 1 - srs.compressionArtifacts, bad: srs.compressionArtifacts > 0.4 },
                { label: 'Exposure', value: 1 - srs.exposureFluctuation, bad: srs.exposureFluctuation > 0.4 },
                { label: 'Composite', value: srs.compositeScore, bad: !srs.passesHardGate },
              ].map(({ label, value, bad }) => (
                <div key={label} className={cn("text-center p-2 rounded", bad ? "bg-red-50 dark:bg-red-950/20" : "bg-muted/30")}>
                  <div className={cn("font-bold text-sm", getScoreColor(value))}>{Math.round(value * 100)}</div>
                  <div className="text-muted-foreground">{label}</div>
                </div>
              ))}
            </div>
            {srs.gateFailureReasons.length > 0 && (
              <div className="mt-2 p-2 bg-red-50 dark:bg-red-950/20 rounded border border-red-200 text-xs text-red-700 dark:text-red-300">
                ⚠ {srs.gateFailureReasons.join(' • ')}
              </div>
            )}
          </div>

          {/* Physiological Waveform Reconstruction (v7.0) */}
          <div className="p-4 bg-background/60 rounded-lg border">
            <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <Gauge className="h-4 w-4 text-primary" />
              Physiological Waveform Reconstruction
            </h4>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-2 text-xs">
              {[
                { label: 'Periodicity', value: wf.pulsePeriodicity },
                { label: 'Beat Var.', value: wf.interBeatVariability },
                { label: 'Amplitude', value: wf.amplitudeModulation },
                { label: 'Entropy', value: 1 - wf.signalEntropy },
                { label: 'Smoothness', value: wf.waveformSmoothness },
                { label: 'Recon. Quality', value: wf.reconstructionQuality },
              ].map(({ label, value }) => (
                <div key={label} className="text-center p-2 bg-muted/30 rounded">
                  <div className={cn("font-bold", getScoreColor(value))}>{Math.round(value * 100)}</div>
                  <div className="text-muted-foreground">{label}</div>
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-2 text-xs text-muted-foreground">
              <span>Drift corrected: {wf.baselineDriftCorrected ? '✓' : '✗'}</span>
              <span>Band-pass applied: {wf.bandPassApplied ? '✓' : '✗'}</span>
            </div>
          </div>

          {/* Clinical Action */}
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
                  <h4 className="font-bold">Suggested Next Step</h4>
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

      {/* Consistency Card (v7.1) */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Signal className="h-5 w-5 text-primary" />
            Consistency & Stability
          </CardTitle>
          <CardDescription>Internal agreement across photos and across repeated runs in this session.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-start gap-3">
            <Badge
              variant="outline"
              className={cn(
                "uppercase text-xs shrink-0",
                result.consistency.crossPhotoLevel === 'high' && "border-emerald-400 text-emerald-700",
                result.consistency.crossPhotoLevel === 'moderate' && "border-amber-400 text-amber-700",
                result.consistency.crossPhotoLevel === 'limited' && "border-red-400 text-red-700",
              )}
            >
              Inter-photo: {result.consistency.crossPhotoLevel}
            </Badge>
            <p className="text-muted-foreground">{result.consistency.crossPhotoNarrative}</p>
          </div>
          <div className="flex items-start gap-3">
            <Badge
              variant="outline"
              className={cn(
                "uppercase text-xs shrink-0",
                result.consistency.crossRunStability === 'stable' && "border-emerald-400 text-emerald-700",
                result.consistency.crossRunStability === 'minor_variation' && "border-amber-400 text-amber-700",
                result.consistency.crossRunStability === 'unstable' && "border-red-400 text-red-700",
              )}
            >
              Cross-run: {result.consistency.crossRunStability.replace('_', ' ')}
            </Badge>
            <p className="text-muted-foreground">{result.consistency.crossRunNarrative}</p>
          </div>
        </CardContent>
      </Card>

      {/* Tabbed Detailed Analysis */}
      <Tabs defaultValue="biomarkers" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="biomarkers">Indicators</TabsTrigger>
          <TabsTrigger value="vessels">Vessels</TabsTrigger>
          <TabsTrigger value="trajectory">Trajectory</TabsTrigger>
          <TabsTrigger value="explain">Explain</TabsTrigger>
        </TabsList>

        <TabsContent value="biomarkers">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Eye className="h-5 w-5 text-primary" /> Physiological Indicators Detected</CardTitle>
              <CardDescription>Evidence-based facial markers with individual likelihood ratios. Detection is probabilistic, not definitive.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.entries(result.biomarkers).filter(([_, b]) => b !== null).map(([key, biomarker]) => {
                if (!biomarker) return null;
                return (
                  <div key={key} className={cn("p-4 rounded-lg border", biomarker.detected ? "bg-amber-50 dark:bg-amber-950/20 border-amber-200" : "bg-muted/30")}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold">{biomarker.name}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant={biomarker.detected ? "default" : "secondary"}>{biomarker.detected ? 'Signal Detected' : 'Not Detected'}</Badge>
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

        <TabsContent value="vessels">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Heart className="h-5 w-5 text-primary" /> Vessel Territory Screening Signals</CardTitle>
              <CardDescription>Estimated per-territory signals derived from PVSI. Statistical estimates, not imaging findings.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {result.vesselAnalysis.map((vessel) => {
                const color = vessel.stenosisProbability > 0.55 ? 'text-red-600 bg-red-100 dark:bg-red-900/30' : vessel.stenosisProbability > 0.30 ? 'text-amber-600 bg-amber-100 dark:bg-amber-900/30' : 'text-green-600 bg-green-100 dark:bg-green-900/30';
                return (
                  <div key={vessel.vessel} className={cn("p-4 rounded-lg border", color)}>
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <span className="font-bold text-lg">{vessel.vessel}</span>
                        <span className="text-sm ml-2 text-muted-foreground">({vessel.fullName})</span>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold">{Math.round(vessel.stenosisProbability * 100)}%</div>
                        <Badge variant="outline" className="text-xs">Screening Signal</Badge>
                      </div>
                    </div>
                    <Progress value={vessel.stenosisProbability * 100} className="h-2 mb-2" />
                    <p className="text-sm text-muted-foreground">{vessel.clinicalImplication}</p>
                    <p className="text-xs mt-1">Territory: {vessel.territoryRisk} • Conf: {Math.round(vessel.confidence * 100)}%</p>
                  </div>
                );
              })}
              {result.multiVesselRisk && (
                <Alert className="border-amber-300 bg-amber-50 dark:bg-amber-950/30">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <AlertDescription className="text-amber-700 dark:text-amber-300">
                    Screening signals elevated in multiple territories. Clinical evaluation recommended.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trajectory">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5 text-primary" /> Projected Screening Trajectory</CardTitle>
              <CardDescription>Estimated trajectory based on PVSI-derived signals and modifiable risk factors. Not a prediction of future events.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="p-3 bg-primary/10 rounded-lg border"><div className="text-2xl font-bold text-primary">{result.temporalForecast.currentRisk}%</div><div className="text-xs text-muted-foreground">Current</div></div>
                <div className="p-3 bg-muted/30 rounded-lg"><div className="text-xl font-bold">{result.temporalForecast.year1Projection}%</div><div className="text-xs text-muted-foreground">Year 1</div></div>
                <div className="p-3 bg-muted/30 rounded-lg"><div className="text-xl font-bold">{result.temporalForecast.year5Projection}%</div><div className="text-xs text-muted-foreground">Year 5</div></div>
                <div className={cn("p-3 rounded-lg border", result.temporalForecast.year10Projection > 60 ? "bg-red-100 dark:bg-red-900/30 border-red-300" : "bg-muted/30")}><div className="text-xl font-bold">{result.temporalForecast.year10Projection}%</div><div className="text-xs text-muted-foreground">Year 10</div></div>
              </div>

              <div className={cn("p-4 rounded-lg border", result.temporalForecast.trajectoryType === 'converter_risk' ? 'border-red-300 bg-red-50 dark:bg-red-950/20' : result.temporalForecast.trajectoryType === 'accelerating' ? 'border-orange-300 bg-orange-50 dark:bg-orange-950/20' : 'bg-muted/30')}>
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="h-5 w-5 text-primary" />
                  <span className="font-semibold">Trajectory: {result.temporalForecast.trajectoryType.replace(/_/g, ' ').toUpperCase()}</span>
                </div>
                {result.temporalForecast.trajectoryType === 'converter_risk' && (
                  <p className="text-sm text-red-700 dark:text-red-300">Estimated progression probability: {Math.round(result.temporalForecast.converterProbability * 100)}%</p>
                )}
                <p className="text-xs text-muted-foreground mt-2">Trajectory estimates are based on population-level data. Individual outcomes may vary significantly.</p>
              </div>

              {result.temporalForecast.riskFactorImpact.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-semibold flex items-center gap-2"><Lightbulb className="h-4 w-4 text-primary" /> Risk Factor Contributions</h4>
                  {result.temporalForecast.riskFactorImpact.map((factor, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 bg-muted/30 rounded">
                      <span className="text-sm">{factor.factor}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-red-600">+{Math.round(factor.contribution * 100)}%</span>
                        <Badge variant={factor.modifiable ? "default" : "secondary"} className="text-xs">{factor.modifiable ? 'Modifiable' : 'Non-modifiable'}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="explain">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Microscope className="h-5 w-5 text-primary" /> Physiological Explainability</CardTitle>
              <CardDescription>How each physiological signal contributed to the PVSI-derived screening output. All explanations map to biological mechanisms.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {result.shapExplanations.map((shap, idx) => (
                <div key={idx} className={cn("p-4 rounded-lg border", shap.direction === 'increases_risk' ? 'bg-red-50 dark:bg-red-950/20 border-red-200' : shap.direction === 'decreases_risk' ? 'bg-green-50 dark:bg-green-950/20 border-green-200' : 'bg-muted/30')}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold">{shap.region}</span>
                    <Badge variant={shap.direction === 'increases_risk' ? 'destructive' : shap.direction === 'decreases_risk' ? 'default' : 'secondary'}>
                      {shap.direction === 'increases_risk' ? '+' : shap.direction === 'decreases_risk' ? '-' : ''}{Math.abs(Math.round(shap.contribution * 100))}%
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
            <CardTitle className="flex items-center gap-2 text-base"><BarChart3 className="h-5 w-5 text-primary" /> Comparative Benchmarking</CardTitle>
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
                <p className="text-sm text-emerald-600 dark:text-emerald-400">✓ {bench.dhadkanAdvantage}</p>
                <p className="text-xs text-amber-600 dark:text-amber-400 mt-0.5">⚠ {bench.limitation}</p>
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
            <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-300"><AlertTriangle className="h-5 w-5" /> Bias & Uncertainty Adjustments</CardTitle>
            <CardDescription>Transparency about known sources of uncertainty in this screening result.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {result.biasWarnings.map((warning, idx) => (
              <div key={idx} className="p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800">
                <div className="flex items-center justify-between mb-1">
                  <Badge variant="outline" className="text-amber-700 border-amber-400">{warning.population}</Badge>
                  <span className="text-xs text-amber-600">−{Math.round(warning.confidenceAdjustment * 100)}% confidence</span>
                </div>
                <p className="text-sm">{warning.impact}</p>
                <p className="text-xs text-muted-foreground mt-1">{warning.mitigation}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Validation Metrics */}
      <Card>
        <CardHeader>
          <Button variant="ghost" className="w-full justify-between p-0 h-auto hover:bg-transparent" onClick={() => toggleSection('validation')}>
            <CardTitle className="flex items-center gap-2 text-base"><Shield className="h-5 w-5 text-primary" /> Clinical Validation Metrics</CardTitle>
            {expandedSections.has('validation') ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </Button>
        </CardHeader>
        {expandedSections.has('validation') && (
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              <div className="text-center p-3 bg-muted/30 rounded-lg"><div className="text-xl font-bold text-primary">{result.validationMetrics.auc}</div><div className="text-xs text-muted-foreground">AUC</div></div>
              <div className="text-center p-3 bg-muted/30 rounded-lg"><div className="text-xl font-bold">{Math.round(result.validationMetrics.sensitivity * 100)}%</div><div className="text-xs text-muted-foreground">Sensitivity</div></div>
              <div className="text-center p-3 bg-muted/30 rounded-lg"><div className="text-xl font-bold">{Math.round(result.validationMetrics.specificity * 100)}%</div><div className="text-xs text-muted-foreground">Specificity</div></div>
              <div className="text-center p-3 bg-muted/30 rounded-lg"><div className="text-xl font-bold">{result.validationMetrics.sampleSize.toLocaleString()}</div><div className="text-xs text-muted-foreground">Sample Size</div></div>
            </div>
            <p className="text-sm text-muted-foreground">{result.validationMetrics.studyReference}</p>
            <p className="text-xs text-muted-foreground mt-1">Cohort: {result.validationMetrics.validationCohort}</p>
            <p className="text-xs text-amber-600 mt-2">Note: Validation data is from the Lin et al. study. Dhadkan AI's prototype has not been independently validated on a clinical dataset.</p>
          </CardContent>
        )}
      </Card>

      {/* Comprehensive Disclaimer */}
      <div className="p-4 bg-muted/30 rounded-lg border">
        <h4 className="font-semibold mb-2 text-sm flex items-center gap-2"><Info className="h-4 w-4" /> Medical Disclaimer & Limitations</h4>
        <p className="text-xs text-muted-foreground leading-relaxed">{result.disclaimer}</p>
        <div className="mt-3 text-xs text-muted-foreground space-y-1">
          <p>• This instrument cannot diagnose coronary artery disease or any medical condition.</p>
          <p>• Results are screening-level physiological signal assessments — they estimate pre-test probability, not disease status.</p>
          <p>• The system should not be used for individuals with acute symptoms.</p>
          <p>• True confidence scores are mathematically derived from signal quality, temporal stability, and cross-region agreement — never cosmetic.</p>
          <p>• Confidence is hard-capped at 75% to prevent overreliance on screening signals.</p>
          <p>• Risk is derived from PVSI (Physiological Vascular Stability Index), not directly predicted.</p>
          <p>• v{result.engineVersion} • Processed in {result.processingTimeMs.toFixed(0)}ms</p>
        </div>
      </div>
    </div>
  );
};
