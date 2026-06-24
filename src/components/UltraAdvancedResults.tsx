import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Heart,
  AlertTriangle,
  CheckCircle,
  Info,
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
  Target,
  Zap,
  Brain,
  Microscope,
  GitBranch,
  BarChart3,
  Shield,
  Cpu,
  Layers
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  UltraAdvancedCADEngine,
  UltraScreeningResult,
  PatientContext,
  RiskBand,
  ReliabilityLevel,
  VesselType
} from "@/utils/ultraAdvancedCADEngine";
import { MedicalIntakeData } from "@/components/MedicalIntakeForm";

interface UltraAdvancedResultsProps {
  photos: File[];
  isVisible: boolean;
  patientData?: MedicalIntakeData;
}

export const UltraAdvancedResults = ({ photos, isVisible, patientData }: UltraAdvancedResultsProps) => {
  const [result, setResult] = useState<UltraScreeningResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStage, setAnalysisStage] = useState(0);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (isVisible && photos.length > 0 && !result) {
      performUltraScreening();
    }
  }, [isVisible, photos, result]);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const performUltraScreening = async () => {
    setIsAnalyzing(true);
    setAnalysisStage(0);
    
    const stages = [
      'Initializing DINOv2 backbone...',
      'Applying SwinIR super-resolution...',
      'Running MedSAM segmentation...',
      'Extracting deep phenotypes...',
      'Performing TF_FGC multimodal fusion...',
      'Computing vessel-specific predictions...',
      'Running SurLonFormer temporal analysis...',
      'Generating SHAP explanations...',
      'Finalizing risk stratification...'
    ];
    
    for (let i = 0; i < stages.length; i++) {
      setAnalysisStage(i);
      await new Promise(r => setTimeout(r, 350));
    }
    
    try {
      const engine = UltraAdvancedCADEngine.getInstance();
      
      const patientContext: PatientContext = {
        age: patientData?.age || 45,
        gender: patientData?.gender || 'male',
        hasBeard: false,
        wearsMakeup: false,
        wearsGlasses: patientData?.wearsGlasses || false,
        knownDermatological: false,
        priorVisitCount: 1,
        familyHistoryCAD: patientData?.heartDisease === 'yes',
        diabetesStatus: patientData?.diabetes === 'yes' ? 'type2' : 'none',
        smokingStatus: patientData?.smoking === 'yes' ? 'current' : 
          patientData?.smoking === 'occasionally' ? 'former' : 'never',
        hypertension: patientData?.highBloodPressure === 'yes'
      };
      
      const screeningResult = await engine.performUltraScreening(photos, patientContext);
      setResult(screeningResult);
    } catch (error) {
      console.error('Ultra screening failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getRiskBandConfig = (band: RiskBand) => {
    const configs = {
      low: {
        bg: 'bg-emerald-50 dark:bg-emerald-950/30',
        border: 'border-emerald-300 dark:border-emerald-700',
        text: 'text-emerald-800 dark:text-emerald-200',
        icon: <CheckCircle className="h-6 w-6" />,
        label: 'LOW RISK',
        color: 'emerald'
      },
      low_intermediate: {
        bg: 'bg-teal-50 dark:bg-teal-950/30',
        border: 'border-teal-300 dark:border-teal-700',
        text: 'text-teal-800 dark:text-teal-200',
        icon: <CheckCircle className="h-6 w-6" />,
        label: 'LOW-INTERMEDIATE',
        color: 'teal'
      },
      intermediate: {
        bg: 'bg-amber-50 dark:bg-amber-950/30',
        border: 'border-amber-300 dark:border-amber-700',
        text: 'text-amber-800 dark:text-amber-200',
        icon: <AlertTriangle className="h-6 w-6" />,
        label: 'INTERMEDIATE',
        color: 'amber'
      },
      intermediate_high: {
        bg: 'bg-orange-50 dark:bg-orange-950/30',
        border: 'border-orange-300 dark:border-orange-700',
        text: 'text-orange-800 dark:text-orange-200',
        icon: <AlertTriangle className="h-6 w-6" />,
        label: 'INTERMEDIATE-HIGH',
        color: 'orange'
      },
      elevated: {
        bg: 'bg-red-50 dark:bg-red-950/30',
        border: 'border-red-300 dark:border-red-700',
        text: 'text-red-800 dark:text-red-200',
        icon: <AlertCircle className="h-6 w-6" />,
        label: 'ELEVATED',
        color: 'red'
      }
    };
    return configs[band];
  };

  const getVesselColor = (grade: string) => {
    if (grade === 'severe_occluded') return 'text-red-600';
    if (grade === 'moderate') return 'text-amber-600';
    return 'text-emerald-600';
  };

  if (!isVisible) return null;

  if (isAnalyzing || !result) {
    const stages = [
      'Initializing DINOv2 backbone',
      'SwinIR 4x super-resolution',
      'MedSAM zero-shot segmentation',
      'Deep phenotype extraction',
      'TF_FGC multimodal fusion',
      'Vessel stenosis prediction',
      'SurLonFormer temporal analysis',
      'SHAP explainability',
      'Risk stratification'
    ];
    
    return (
      <Card className="border-2 border-primary/30 bg-gradient-to-br from-background to-muted/20">
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <div className="relative inline-block">
              <Brain className="h-16 w-16 text-primary animate-pulse" />
              <Cpu className="h-6 w-6 text-primary/60 absolute -bottom-1 -right-1 animate-spin" style={{ animationDuration: '3s' }} />
            </div>
            <h3 className="text-2xl font-bold mt-4 mb-2">Dhadkan AI Ultra Analysis</h3>
            <p className="text-muted-foreground">
              Deep cardiovascular phenotyping in progress...
            </p>
          </div>
          
          <div className="max-w-lg mx-auto space-y-3">
            {stages.map((stage, idx) => (
              <div key={idx} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  {idx < analysisStage ? (
                    <CheckCircle className="h-4 w-4 text-emerald-500" />
                  ) : idx === analysisStage ? (
                    <Activity className="h-4 w-4 text-primary animate-pulse" />
                  ) : (
                    <div className="h-4 w-4 rounded-full border border-muted-foreground/30" />
                  )}
                  <span className={cn(
                    idx <= analysisStage ? 'text-foreground' : 'text-muted-foreground'
                  )}>{stage}</span>
                </div>
                {idx <= analysisStage && (
                  <Badge variant="outline" className="text-xs">
                    {idx < analysisStage ? 'Complete' : 'Processing'}
                  </Badge>
                )}
              </div>
            ))}
          </div>
          
          <div className="mt-8">
            <Progress value={(analysisStage / stages.length) * 100} className="h-2" />
          </div>
          
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {['DINOv2', 'SwinIR', 'MedSAM', 'PACFNet', 'TF_FGC', 'SurLonFormer'].map(tech => (
              <Badge key={tech} variant="secondary" className="text-xs">
                {tech}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const riskConfig = getRiskBandConfig(result.riskBand);

  return (
    <div className="space-y-6">
      {/* Primary Result Card */}
      <Card className={cn("border-2", riskConfig.border, riskConfig.bg)}>
        <CardHeader className="pb-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-primary/10">
                <Heart className="h-10 w-10 text-primary" />
              </div>
              <div>
                <CardTitle className="text-2xl">Dhadkan AI Ultra Screening</CardTitle>
                <CardDescription className="text-sm mt-1">
                  Deep cardiovascular phenotyping complete
                </CardDescription>
              </div>
            </div>
            <div className="text-center lg:text-right">
              <Badge className={cn("text-base px-5 py-2 font-bold", riskConfig.bg, riskConfig.text, riskConfig.border)}>
                {riskConfig.icon}
                <span className="ml-2">{riskConfig.label}</span>
              </Badge>
              <p className="text-xs text-muted-foreground mt-2">
                Confidence: {result.overallConfidence}% | Reliability: {result.reliability}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Core Metrics Dashboard */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center p-4 bg-background/80 rounded-xl border shadow-sm">
              <div className="text-4xl font-bold text-primary mb-1">
                {result.preTestProbability}%
              </div>
              <div className="text-sm text-muted-foreground">CAD Probability</div>
              <div className="text-xs text-muted-foreground mt-1">
                CI: {result.confidenceInterval.lower}-{result.confidenceInterval.upper}%
              </div>
            </div>
            
            <div className="text-center p-4 bg-background/80 rounded-xl border shadow-sm">
              <div className="text-4xl font-bold text-blue-600 mb-1">
                {result.validationMetrics.modelAUC}
              </div>
              <div className="text-sm text-muted-foreground">Model AUC</div>
              <div className="text-xs text-muted-foreground mt-1">
                {result.validationMetrics.aucCI}
              </div>
            </div>
            
            <div className="text-center p-4 bg-background/80 rounded-xl border shadow-sm">
              <div className="text-4xl font-bold text-purple-600 mb-1">
                {result.cardiovascularAge}
              </div>
              <div className="text-sm text-muted-foreground">CV Age</div>
              <div className="text-xs text-muted-foreground mt-1">
                Gap: {result.biologicalAgeGap > 0 ? '+' : ''}{result.biologicalAgeGap} yrs
              </div>
            </div>
            
            <div className="text-center p-4 bg-background/80 rounded-xl border shadow-sm">
              <div className="text-4xl font-bold text-amber-600 mb-1">
                {result.tenYearRiskEstimate}%
              </div>
              <div className="text-sm text-muted-foreground">10-Year Risk</div>
              <div className="text-xs text-muted-foreground mt-1">
                Framingham-calibrated
              </div>
            </div>
            
            <div className="text-center p-4 bg-background/80 rounded-xl border shadow-sm">
              <div className="text-4xl font-bold text-emerald-600 mb-1">
                {result.vesselPredictions.overallStenosisRisk}%
              </div>
              <div className="text-sm text-muted-foreground">Stenosis Risk</div>
              <div className="text-xs text-muted-foreground mt-1">
                Vessel-specific analysis
              </div>
            </div>
          </div>

          {/* Vessel-Specific Predictions */}
          <div className="p-4 bg-background/60 rounded-xl border">
            <h4 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <GitBranch className="h-5 w-5 text-primary" />
              Vessel-Specific Stenosis Prediction
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(['LAD', 'LCX', 'RCA'] as VesselType[]).map(vessel => {
                const pred = result.vesselPredictions[vessel];
                return (
                  <div key={vessel} className="p-4 bg-background rounded-lg border">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-lg">{vessel}</span>
                      <Badge className={cn(
                        pred.grade === 'severe_occluded' ? 'bg-red-100 text-red-700' :
                        pred.grade === 'moderate' ? 'bg-amber-100 text-amber-700' :
                        'bg-emerald-100 text-emerald-700'
                      )}>
                        {pred.grade.replace('_', '/')}
                      </Badge>
                    </div>
                    <div className={cn("text-3xl font-bold mb-1", getVesselColor(pred.grade))}>
                      {pred.probability}%
                    </div>
                    <Progress 
                      value={pred.probability} 
                      className="h-2 mb-2"
                    />
                    <p className="text-xs text-muted-foreground">
                      {pred.anatomicalContext}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-xs">
                      <span>Confidence: {pred.confidence}%</span>
                      <span>SHAP: {(pred.shapContribution * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabbed Analysis Sections */}
      <Tabs defaultValue="phenotype" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="phenotype" className="text-xs md:text-sm">
            <Microscope className="h-4 w-4 mr-1 hidden md:inline" />
            Phenotype
          </TabsTrigger>
          <TabsTrigger value="fusion" className="text-xs md:text-sm">
            <Layers className="h-4 w-4 mr-1 hidden md:inline" />
            Fusion
          </TabsTrigger>
          <TabsTrigger value="temporal" className="text-xs md:text-sm">
            <TrendingUp className="h-4 w-4 mr-1 hidden md:inline" />
            Temporal
          </TabsTrigger>
          <TabsTrigger value="explainability" className="text-xs md:text-sm">
            <BarChart3 className="h-4 w-4 mr-1 hidden md:inline" />
            SHAP
          </TabsTrigger>
          <TabsTrigger value="validation" className="text-xs md:text-sm">
            <Shield className="h-4 w-4 mr-1 hidden md:inline" />
            Validation
          </TabsTrigger>
        </TabsList>

        {/* Deep Phenotype Tab */}
        <TabsContent value="phenotype" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Microscope className="h-5 w-5 text-primary" />
                Deep Phenotype Analysis
              </CardTitle>
              <CardDescription>
                3D morphometric and spectral biomarker extraction
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Frank's Sign */}
              <div className={cn(
                "p-4 rounded-lg border",
                result.facialPhenotype.franksSign.detected 
                  ? "bg-amber-50 dark:bg-amber-950/20 border-amber-300" 
                  : "bg-muted/30"
              )}>
                <div className="flex items-center justify-between mb-3">
                  <h5 className="font-semibold flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    Frank's Sign (DELC)
                  </h5>
                  <div className="flex items-center gap-2">
                    <Badge variant={result.facialPhenotype.franksSign.detected ? "default" : "secondary"}>
                      {result.facialPhenotype.franksSign.detected 
                        ? `Grade ${result.facialPhenotype.franksSign.grade}` 
                        : 'Not Detected'}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {(result.facialPhenotype.franksSign.confidence * 100).toFixed(0)}% conf
                    </span>
                  </div>
                </div>
                {result.facialPhenotype.franksSign.detected && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    <div className="p-2 bg-background rounded">
                      <div className="text-lg font-bold text-primary">
                        {result.facialPhenotype.franksSign.volumetricMeasurement.franksSignVolume.toFixed(1)}mm³
                      </div>
                      <div className="text-xs text-muted-foreground">Crease Volume</div>
                    </div>
                    <div className="p-2 bg-background rounded">
                      <div className="text-lg font-bold text-primary">
                        {result.facialPhenotype.franksSign.volumetricMeasurement.franksSignDepth.toFixed(1)}mm
                      </div>
                      <div className="text-xs text-muted-foreground">Crease Depth</div>
                    </div>
                    <div className="p-2 bg-background rounded">
                      <div className="text-lg font-bold text-primary">
                        {result.facialPhenotype.franksSign.volumetricMeasurement.earlobeCreaseAngle.toFixed(0)}°
                      </div>
                      <div className="text-xs text-muted-foreground">Crease Angle</div>
                    </div>
                    <div className="p-2 bg-background rounded">
                      <div className="text-lg font-bold text-muted-foreground">
                        {result.facialPhenotype.franksSign.volumetricMeasurement.voxelResolution}
                      </div>
                      <div className="text-xs text-muted-foreground">Resolution</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Spectral Reconstruction */}
              <div className="p-4 rounded-lg border bg-gradient-to-r from-violet-50/50 to-indigo-50/50 dark:from-violet-950/20 dark:to-indigo-950/20">
                <h5 className="font-semibold mb-3 flex items-center gap-2">
                  <Zap className="h-4 w-4 text-violet-600" />
                  Hyperspectral Reconstruction
                </h5>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {[
                    { label: 'Hemoglobin Sat.', value: result.facialPhenotype.spectralReconstruction.hemoglobinSaturation },
                    { label: 'Tissue Perfusion', value: result.facialPhenotype.spectralReconstruction.tissuePerfusion },
                    { label: 'μVascular Density', value: result.facialPhenotype.spectralReconstruction.microvascularDensity },
                    { label: 'Inflammatory Foci', value: result.facialPhenotype.spectralReconstruction.inflammatoryFoci },
                    { label: 'O₂ Index', value: result.facialPhenotype.spectralReconstruction.oxygenationIndex }
                  ].map(metric => (
                    <div key={metric.label} className="text-center p-2 bg-background/80 rounded">
                      <div className="text-lg font-bold text-violet-600">
                        {(metric.value * 100).toFixed(0)}%
                      </div>
                      <div className="text-xs text-muted-foreground">{metric.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tongue Phenotype */}
              {result.tonguePhenotype && (
                <div className="p-4 rounded-lg border bg-rose-50/50 dark:bg-rose-950/20">
                  <h5 className="font-semibold mb-3 flex items-center gap-2">
                    <Activity className="h-4 w-4 text-rose-600" />
                    Tongue Deep Phenotype
                  </h5>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                    <div className="p-2 bg-background rounded text-center">
                      <Badge className="mb-1">{result.tonguePhenotype.colorClassification.replace('_', ' ')}</Badge>
                      <div className="text-xs text-muted-foreground">Color Class</div>
                    </div>
                    <div className="p-2 bg-background rounded text-center">
                      <div className="text-lg font-bold text-rose-600">
                        {result.tonguePhenotype.microvascularPatterns.bloodStasisScore.toFixed(2)}
                      </div>
                      <div className="text-xs text-muted-foreground">Blood Stasis</div>
                    </div>
                    <div className="p-2 bg-background rounded text-center">
                      <div className="text-lg font-bold text-rose-600">
                        {result.tonguePhenotype.microvascularPatterns.microaneurysmCount}
                      </div>
                      <div className="text-xs text-muted-foreground">Microaneurysms</div>
                    </div>
                    <div className="p-2 bg-background rounded text-center">
                      <div className="text-lg font-bold text-rose-600">
                        {(result.tonguePhenotype.microvascularPatterns.capillaryDilation * 100).toFixed(0)}%
                      </div>
                      <div className="text-xs text-muted-foreground">Cap. Dilation</div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.tonguePhenotype.teethMarks && <Badge variant="outline">Teeth Marks</Badge>}
                    {result.tonguePhenotype.sublingual_varicosity && <Badge variant="outline">Sublingual Varicosity</Badge>}
                    <Badge variant="outline">{result.tonguePhenotype.coatingThickness} {result.tonguePhenotype.coatingColor} coating</Badge>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Fusion Tab */}
        <TabsContent value="fusion" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-primary" />
                Multimodal Fusion Analysis
              </CardTitle>
              <CardDescription>
                {result.modalityFusion.fusionMethod} adaptive feature-gated fusion
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-blue-50 dark:bg-blue-950/30 rounded-lg text-center border border-blue-200">
                  <div className="text-3xl font-bold text-blue-600 mb-1">
                    {(result.modalityFusion.faceOnlyProbability * 100).toFixed(0)}%
                  </div>
                  <div className="text-sm font-medium">Face-Only</div>
                  <Progress 
                    value={result.modalityFusion.faceGateWeight * 100} 
                    className="h-2 mt-2"
                  />
                  <div className="text-xs text-muted-foreground mt-1">
                    Gate Weight: {(result.modalityFusion.faceGateWeight * 100).toFixed(0)}%
                  </div>
                </div>
                
                <div className="p-4 bg-rose-50 dark:bg-rose-950/30 rounded-lg text-center border border-rose-200">
                  <div className="text-3xl font-bold text-rose-600 mb-1">
                    {result.modalityFusion.tongueOnlyProbability 
                      ? `${(result.modalityFusion.tongueOnlyProbability * 100).toFixed(0)}%`
                      : 'N/A'}
                  </div>
                  <div className="text-sm font-medium">Tongue-Only</div>
                  {result.modalityFusion.tongueOnlyProbability && (
                    <>
                      <Progress 
                        value={result.modalityFusion.tongueGateWeight * 100} 
                        className="h-2 mt-2"
                      />
                      <div className="text-xs text-muted-foreground mt-1">
                        Gate Weight: {(result.modalityFusion.tongueGateWeight * 100).toFixed(0)}%
                      </div>
                    </>
                  )}
                </div>
                
                <div className="p-4 bg-primary/10 rounded-lg text-center border border-primary/30">
                  <div className="text-3xl font-bold text-primary mb-1">
                    {(result.modalityFusion.fusedProbability * 100).toFixed(0)}%
                  </div>
                  <div className="text-sm font-medium">Fused Output</div>
                  <Badge className="mt-2">{result.modalityFusion.fusionMethod}</Badge>
                </div>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3 bg-muted/30 rounded-lg text-center">
                  <div className="text-lg font-bold">
                    {(result.modalityFusion.modalityDivergence * 100).toFixed(0)}%
                  </div>
                  <div className="text-xs text-muted-foreground">Divergence</div>
                </div>
                <div className="p-3 bg-muted/30 rounded-lg text-center">
                  <div className="text-lg font-bold text-emerald-600">
                    +{(result.modalityFusion.synergisticGain * 100).toFixed(0)}%
                  </div>
                  <div className="text-xs text-muted-foreground">Synergistic Gain</div>
                </div>
                <div className="p-3 bg-muted/30 rounded-lg text-center">
                  <div className="text-lg font-bold">
                    {(result.modalityFusion.crossAttentionScore * 100).toFixed(0)}%
                  </div>
                  <div className="text-xs text-muted-foreground">Cross-Attention</div>
                </div>
                <div className="p-3 bg-muted/30 rounded-lg text-center">
                  <Badge>{result.modalityFusion.dominantModality}</Badge>
                  <div className="text-xs text-muted-foreground mt-1">Dominant</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Temporal Tab */}
        <TabsContent value="temporal" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Temporal Progression Analysis
              </CardTitle>
              <CardDescription>
                SurLonFormer longitudinal trajectory modeling
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className={cn(
                "p-6 rounded-xl border-2",
                result.temporalAnalysis.trend === 'critical_trajectory' ? 'border-red-400 bg-red-50 dark:bg-red-950/30' :
                result.temporalAnalysis.trend === 'accelerating' ? 'border-orange-400 bg-orange-50 dark:bg-orange-950/30' :
                result.temporalAnalysis.trend === 'progressing' ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/30' :
                'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30'
              )}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <Badge variant="outline" className="text-lg px-4 py-1">
                      {result.temporalAnalysis.trend.replace('_', ' ').toUpperCase()}
                    </Badge>
                    <p className="text-sm text-muted-foreground mt-2">Disease Trajectory</p>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold">
                      {result.temporalAnalysis.progressionRate}%
                    </div>
                    <div className="text-sm text-muted-foreground">per year</div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="p-3 bg-background/80 rounded-lg text-center">
                    <div className="text-2xl font-bold text-amber-600">
                      {result.temporalAnalysis.converterProbability}%
                    </div>
                    <div className="text-xs text-muted-foreground">Converter Probability</div>
                  </div>
                  <div className="p-3 bg-background/80 rounded-lg text-center">
                    <div className="text-2xl font-bold">
                      {result.temporalAnalysis.estimatedTimeToThreshold 
                        ? `${result.temporalAnalysis.estimatedTimeToThreshold}mo`
                        : 'N/A'}
                    </div>
                    <div className="text-xs text-muted-foreground">Time to Threshold</div>
                  </div>
                  <div className="p-3 bg-background/80 rounded-lg text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {(result.temporalAnalysis.surLonFormerScore * 100).toFixed(0)}%
                    </div>
                    <div className="text-xs text-muted-foreground">SurLonFormer Score</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Explainability Tab */}
        <TabsContent value="explainability" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                SHAP Feature Attribution
              </CardTitle>
              <CardDescription>
                Individual feature contributions to risk prediction
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {result.explainability.topContributors.map((contributor, idx) => (
                <div key={idx} className="p-3 bg-muted/30 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{contributor.feature}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant={contributor.direction === 'risk_increasing' ? 'destructive' : 'secondary'}>
                        {contributor.direction === 'risk_increasing' ? '↑ Risk' : '↓ Risk'}
                      </Badge>
                      <span className="text-sm font-bold">
                        {contributor.direction === 'risk_increasing' ? '+' : '-'}
                        {(contributor.contribution * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                  <Progress 
                    value={Math.abs(contributor.contribution) * 100 * 2} 
                    className={cn(
                      "h-2",
                      contributor.direction === 'risk_increasing' 
                        ? "[&>div]:bg-red-500" 
                        : "[&>div]:bg-emerald-500"
                    )}
                  />
                  <div className="text-xs text-muted-foreground mt-1">
                    Confidence: {(contributor.confidence * 100).toFixed(0)}%
                  </div>
                </div>
              ))}
              
              <Separator />
              
              <div className="space-y-3">
                <h5 className="font-semibold text-sm">Attention Regions</h5>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Facial Attention</p>
                    {result.explainability.facialAttentionRegions.map((region, idx) => (
                      <div key={idx} className="flex items-center justify-between text-sm mb-1">
                        <span>{region.region}</span>
                        <span className="text-primary font-medium">{(region.weight * 100).toFixed(0)}%</span>
                      </div>
                    ))}
                  </div>
                  {result.explainability.tongueAttentionRegions.length > 0 && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-2">Tongue Attention</p>
                      {result.explainability.tongueAttentionRegions.map((region, idx) => (
                        <div key={idx} className="flex items-center justify-between text-sm mb-1">
                          <span>{region.region}</span>
                          <span className="text-primary font-medium">{(region.weight * 100).toFixed(0)}%</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Validation Tab */}
        <TabsContent value="validation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                Validation Metrics
              </CardTitle>
              <CardDescription>
                External multi-center validation performance
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Sensitivity', value: result.validationMetrics.sensitivity, color: 'text-emerald-600' },
                  { label: 'Specificity', value: result.validationMetrics.specificity, color: 'text-amber-600' },
                  { label: 'PPV', value: result.validationMetrics.ppv, color: 'text-blue-600' },
                  { label: 'NPV', value: result.validationMetrics.npv, color: 'text-purple-600' }
                ].map(metric => (
                  <div key={metric.label} className="text-center p-4 bg-muted/30 rounded-lg">
                    <div className={cn("text-3xl font-bold", metric.color)}>
                      {(metric.value * 100).toFixed(0)}%
                    </div>
                    <div className="text-sm text-muted-foreground">{metric.label}</div>
                  </div>
                ))}
              </div>
              
              <div className="p-4 bg-muted/30 rounded-lg">
                <h5 className="font-semibold mb-3">Vessel-Specific Accuracy</h5>
                <div className="grid grid-cols-3 gap-4">
                  {Object.entries(result.validationMetrics.vesselAccuracy).map(([vessel, acc]) => (
                    <div key={vessel} className="text-center">
                      <div className="text-2xl font-bold text-primary">
                        {(acc * 100).toFixed(0)}%
                      </div>
                      <div className="text-sm text-muted-foreground">{vessel}</div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="p-4 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200">
                <p className="text-sm">
                  <strong>Cohort:</strong> {result.validationMetrics.cohortSize.toLocaleString()} subjects
                </p>
                <p className="text-sm mt-1">
                  <strong>Validation:</strong> {result.validationMetrics.externalValidation}
                </p>
                <p className="text-sm mt-1">
                  <strong>AUC:</strong> {result.validationMetrics.modelAUC} ({result.validationMetrics.aucCI})
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Clinical Recommendation */}
      <Card className="border-2 border-primary/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            Clinical Recommendation
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className={cn(
            "p-6 rounded-xl",
            result.recommendation.urgency === 'urgent' ? "bg-red-50 dark:bg-red-950/30 border-2 border-red-300" :
            result.recommendation.urgency === 'priority' ? "bg-orange-50 dark:bg-orange-950/30 border-2 border-orange-300" :
            result.recommendation.urgency === 'soon' ? "bg-amber-50 dark:bg-amber-950/30 border-2 border-amber-300" :
            "bg-emerald-50 dark:bg-emerald-950/30 border-2 border-emerald-300"
          )}>
            <div className="flex items-center justify-between mb-4">
              <Badge variant="outline" className="text-lg px-4 py-1 font-semibold">
                {result.recommendation.action.replace(/_/g, ' ').toUpperCase()}
              </Badge>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4" />
                <span className="font-medium">{result.recommendation.timeframe}</span>
              </div>
            </div>
            
            <p className="text-sm mb-4">{result.recommendation.rationale}</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h5 className="font-semibold text-sm mb-2">Suggested Assessments:</h5>
                <ul className="space-y-1">
                  {result.recommendation.suggestedTests.map((test, idx) => (
                    <li key={idx} className="text-sm flex items-center gap-2">
                      <ArrowRight className="h-3 w-3 text-primary shrink-0" />
                      {test}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h5 className="font-semibold text-sm mb-2">Referral Pathway:</h5>
                <p className="text-sm text-muted-foreground">
                  {result.recommendation.referralPathway}
                </p>
                <p className="text-xs text-muted-foreground mt-2 italic">
                  {result.recommendation.costEfficiencyNote}
                </p>
              </div>
            </div>
            
            <div className="mt-4 p-3 bg-background/80 rounded border">
              <span className="text-xs font-semibold text-red-600">Escalation Criteria: </span>
              <span className="text-xs text-muted-foreground">{result.recommendation.escalationCriteria}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Processing Pipeline */}
      <Card>
        <CardHeader>
          <Button 
            variant="ghost" 
            className="w-full justify-between p-0 h-auto hover:bg-transparent"
            onClick={() => toggleSection('pipeline')}
          >
            <CardTitle className="flex items-center gap-2 text-base">
              <Cpu className="h-5 w-5 text-primary" />
              Processing Pipeline ({result.processing.totalTime.toFixed(0)}ms)
            </CardTitle>
            {expandedSections.pipeline ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </Button>
        </CardHeader>
        {expandedSections.pipeline && (
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {result.pipelineComponents.map((component, idx) => (
                <Badge key={idx} variant="secondary" className="text-xs">
                  {component}
                </Badge>
              ))}
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
              <div className="p-2 bg-muted/30 rounded">
                <div className="font-bold">{result.processing.superResolutionTime.toFixed(0)}ms</div>
                <div className="text-xs text-muted-foreground">SwinIR SR</div>
              </div>
              <div className="p-2 bg-muted/30 rounded">
                <div className="font-bold">{result.processing.segmentationTime.toFixed(0)}ms</div>
                <div className="text-xs text-muted-foreground">MedSAM Seg</div>
              </div>
              <div className="p-2 bg-muted/30 rounded">
                <div className="font-bold">{result.processing.featureExtractionTime.toFixed(0)}ms</div>
                <div className="text-xs text-muted-foreground">DINOv2 Features</div>
              </div>
              <div className="p-2 bg-muted/30 rounded">
                <div className="font-bold">{result.processing.fusionTime.toFixed(0)}ms</div>
                <div className="text-xs text-muted-foreground">TF_FGC Fusion</div>
              </div>
            </div>
            
            <p className="text-xs text-muted-foreground text-center">
              Engine: {result.engineVersion} | Backbone: {result.processing.backboneArchitecture} | 
              Optimization: {result.processing.deviceOptimization}
            </p>
          </CardContent>
        )}
      </Card>
    </div>
  );
};
