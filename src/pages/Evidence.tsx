import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import {
  FileText,
  BookOpen,
  AlertTriangle,
  CheckCircle,
  XCircle,
  TrendingUp,
  Users,
  BarChart3,
  Shield,
  Info,
  Target
} from "lucide-react";

export const Evidence = () => {
  const validatedFindings = [
    {
      biomarker: "Frank's Sign (Diagonal Earlobe Crease)",
      evidence: "Meta-analyses show adjusted OR up to 7.77 for CAD association. Higher-grade creases linked to increased post-MI mortality.",
      specificity: "51-58%",
      limitation: "Low specificity limits diagnostic utility. Age and ethnic variations exist.",
      source: "Multiple meta-analyses, cardiovascular journals"
    },
    {
      biomarker: "Xanthelasma",
      evidence: "Independently associated with ischemic heart disease even with normal lipid levels.",
      specificity: "Moderate",
      limitation: "Can occur without underlying cardiovascular disease.",
      source: "Copenhagen General Population Study"
    },
    {
      biomarker: "Tongue Microcirculation",
      evidence: "Dark red/bluish-purple coloration linked to impaired peripheral circulation. AUC improvement to 0.896-0.91 with multimodal analysis.",
      specificity: "Higher with multimodal",
      limitation: "Requires standardized imaging. Limited standalone validation.",
      source: "BMJ Health & Care Informatics studies"
    }
  ];

  const performanceMetrics = [
    { metric: "Face-only AI AUC", value: "0.73", context: "Better than Diamond-Forrester (0.70-0.75)" },
    { metric: "Multimodal AUC", value: "0.896-0.91", context: "External validation cohorts" },
    { metric: "Sensitivity (high threshold)", value: "80%", context: "Optimized for rule-out screening" },
    { metric: "Specificity", value: "54%", context: "Known limitation - requires confirmatory testing" }
  ];

  const limitations = [
    {
      category: "Specificity",
      description: "Frank's sign specificity is only 51-58%. High false positive rate expected.",
      impact: "Many individuals flagged will NOT have CAD."
    },
    {
      category: "Demographic Bias",
      description: "Higher documented error rates in dark-skinned women and certain ethnic groups.",
      impact: "Results may be less reliable for these populations."
    },
    {
      category: "Age Confounding",
      description: "Facial features change with age. Wrinkles can mimic pathological markers.",
      impact: "Reduced reliability in individuals over 60-65 years."
    },
    {
      category: "Occlusion",
      description: "Beards, makeup, glasses, and dermatological conditions affect analysis.",
      impact: "Image quality directly affects result reliability."
    },
    {
      category: "Not Diagnostic",
      description: "This is a screening tool for prioritization, not a diagnostic test.",
      impact: "Cannot replace clinical examination or standard cardiac workup."
    }
  ];

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 max-w-5xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="bg-primary/10 p-4 rounded-full">
              <FileText className="h-12 w-12 text-primary" />
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-4">
            Evidence & Scientific Basis
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            NEMO-AI is built strictly on peer-reviewed clinical evidence. 
            This page details the scientific foundation, validated performance, and known limitations.
          </p>
          <Badge variant="outline" className="mt-4">
            No speculative claims • Peer-reviewed only
          </Badge>
        </div>

        {/* Core Positioning */}
        <Card className="mb-8 border-2 border-primary/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-6 w-6 text-primary" />
              What NEMO-AI Is
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-800">
                <CheckCircle className="h-6 w-6 text-green-600 mb-2" />
                <h4 className="font-semibold">High-Sensitivity Rule-Out Tool</h4>
                <p className="text-sm text-muted-foreground">Designed to identify low-probability individuals who may not need immediate cardiac workup.</p>
              </div>
              <div className="p-4 bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-800">
                <CheckCircle className="h-6 w-6 text-green-600 mb-2" />
                <h4 className="font-semibold">Stage-0 Triage</h4>
                <p className="text-sm text-muted-foreground">First step in a multi-stage CAD screening pipeline. Prioritizes who needs confirmatory testing.</p>
              </div>
              <div className="p-4 bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-800">
                <CheckCircle className="h-6 w-6 text-green-600 mb-2" />
                <h4 className="font-semibold">Low-Cost Screening</h4>
                <p className="text-sm text-muted-foreground">Smartphone-based, non-invasive. Suitable for resource-limited settings.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* What NEMO is NOT */}
        <Card className="mb-8 border-2 border-red-200 dark:border-red-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700 dark:text-red-300">
              <XCircle className="h-6 w-6" />
              What NEMO-AI is NOT
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-red-50 dark:bg-red-950/30 rounded-lg border border-red-200 dark:border-red-800">
                <XCircle className="h-5 w-5 text-red-600 mb-2" />
                <h4 className="font-semibold">Not a Diagnostic Tool</h4>
                <p className="text-sm text-muted-foreground">Cannot diagnose CAD. Results must be confirmed with standard clinical evaluation.</p>
              </div>
              <div className="p-4 bg-red-50 dark:bg-red-950/30 rounded-lg border border-red-200 dark:border-red-800">
                <XCircle className="h-5 w-5 text-red-600 mb-2" />
                <h4 className="font-semibold">Not for Emergency Use</h4>
                <p className="text-sm text-muted-foreground">Not validated for acute chest pain or emergency settings. Seek immediate care for symptoms.</p>
              </div>
              <div className="p-4 bg-red-50 dark:bg-red-950/30 rounded-lg border border-red-200 dark:border-red-800">
                <XCircle className="h-5 w-5 text-red-600 mb-2" />
                <h4 className="font-semibold">Not 100% Accurate</h4>
                <p className="text-sm text-muted-foreground">False positives and false negatives occur. Specificity is limited (~54%).</p>
              </div>
              <div className="p-4 bg-red-50 dark:bg-red-950/30 rounded-lg border border-red-200 dark:border-red-800">
                <XCircle className="h-5 w-5 text-red-600 mb-2" />
                <h4 className="font-semibold">Not a Replacement for Doctors</h4>
                <p className="text-sm text-muted-foreground">Clinical judgment remains essential. This tool supports, not replaces, healthcare professionals.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Validated Biomarkers */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-primary" />
              Validated Biomarkers
            </CardTitle>
            <CardDescription>
              Research-backed facial and oral biomarkers used in NEMO-AI analysis
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {validatedFindings.map((finding, index) => (
              <div key={index} className="p-4 bg-muted/30 rounded-lg">
                <h4 className="font-semibold text-lg mb-2">{finding.biomarker}</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-green-600">Evidence: </span>
                    <span className="text-muted-foreground">{finding.evidence}</span>
                  </div>
                  <div>
                    <span className="font-medium text-amber-600">Limitation: </span>
                    <span className="text-muted-foreground">{finding.limitation}</span>
                  </div>
                </div>
                <div className="mt-2 text-xs text-muted-foreground">
                  <span className="font-medium">Specificity: </span>{finding.specificity} | 
                  <span className="font-medium"> Source: </span>{finding.source}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Performance Metrics */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-6 w-6 text-primary" />
              Validated Performance Metrics
            </CardTitle>
            <CardDescription>
              From peer-reviewed clinical validation studies
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {performanceMetrics.map((item, index) => (
                <div key={index} className="p-4 bg-muted/30 rounded-lg text-center">
                  <div className="text-3xl font-bold text-primary mb-1">{item.value}</div>
                  <div className="font-medium">{item.metric}</div>
                  <div className="text-xs text-muted-foreground mt-1">{item.context}</div>
                </div>
              ))}
            </div>
            
            <Alert className="mt-6">
              <Info className="h-4 w-4" />
              <AlertDescription>
                AUC of 0.73 for face-only analysis is comparable to or exceeds traditional risk scores 
                like Framingham (0.70-0.75) in specific populations. However, moderate specificity means 
                confirmatory testing is always required.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        {/* Known Limitations */}
        <Card className="mb-8 border-2 border-amber-200 dark:border-amber-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
              <AlertTriangle className="h-6 w-6" />
              Known Limitations & Weaknesses
            </CardTitle>
            <CardDescription>
              Transparency about what this technology cannot do
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {limitations.map((limitation, index) => (
              <div key={index} className="p-4 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold">{limitation.category}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{limitation.description}</p>
                    <p className="text-sm mt-2">
                      <span className="font-medium">Impact: </span>
                      <span className="text-amber-700 dark:text-amber-300">{limitation.impact}</span>
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* India-First Context */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-6 w-6 text-primary" />
              Why India-First?
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-muted/30 rounded-lg">
                <h4 className="font-semibold mb-2">Earlier CAD Onset</h4>
                <p className="text-sm text-muted-foreground">
                  South Asians develop CAD 5-10 years earlier than Western populations. 
                  Early screening is critical.
                </p>
              </div>
              <div className="p-4 bg-muted/30 rounded-lg">
                <h4 className="font-semibold mb-2">Under-Prediction by Western Scores</h4>
                <p className="text-sm text-muted-foreground">
                  Standard risk calculators (Framingham) underestimate CAD risk in Indian populations.
                </p>
              </div>
              <div className="p-4 bg-muted/30 rounded-lg">
                <h4 className="font-semibold mb-2">Limited Diagnostics Access</h4>
                <p className="text-sm text-muted-foreground">
                  Rural areas lack CT scanners, cath labs, and cardiologists. 
                  Low-cost screening can bridge this gap.
                </p>
              </div>
            </div>
            
            <div className="p-4 bg-primary/5 rounded-lg">
              <h4 className="font-semibold mb-2">Proposed Workflow</h4>
              <div className="flex flex-col md:flex-row items-start md:items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Badge>Step 1</Badge>
                  <span>NEMO-AI Screening (ASHA workers)</span>
                </div>
                <span className="hidden md:block">→</span>
                <div className="flex items-center gap-2">
                  <Badge>Step 2</Badge>
                  <span>Prioritized Lab Tests</span>
                </div>
                <span className="hidden md:block">→</span>
                <div className="flex items-center gap-2">
                  <Badge>Step 3</Badge>
                  <span>Cardiology Referral (if needed)</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Biological Explainability */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-6 w-6 text-primary" />
              Biological Basis (No Causal Claims)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Alert className="mb-4">
              <Info className="h-4 w-4" />
              <AlertDescription>
                <strong>Important:</strong> Facial features do not <em>cause</em> CAD. 
                They are downstream systemic indicators of shared pathophysiology.
              </AlertDescription>
            </Alert>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-muted/30 rounded-lg">
                <h4 className="font-semibold mb-2">End-Artery Vulnerability</h4>
                <p className="text-sm text-muted-foreground">
                  Earlobe, tongue, and coronary arteries share end-artery circulation patterns 
                  susceptible to microvascular changes.
                </p>
              </div>
              <div className="p-4 bg-muted/30 rounded-lg">
                <h4 className="font-semibold mb-2">Systemic Oxidative Stress</h4>
                <p className="text-sm text-muted-foreground">
                  Premature vascular aging manifests across multiple organ systems, 
                  including visible facial changes.
                </p>
              </div>
              <div className="p-4 bg-muted/30 rounded-lg">
                <h4 className="font-semibold mb-2">Endothelial Dysfunction</h4>
                <p className="text-sm text-muted-foreground">
                  Shared endothelial dysfunction pathways affect both coronary and 
                  peripheral microcirculation.
                </p>
              </div>
              <div className="p-4 bg-muted/30 rounded-lg">
                <h4 className="font-semibold mb-2">Microcirculatory Impairment</h4>
                <p className="text-sm text-muted-foreground">
                  Peripheral circulation changes (visible in tongue, skin) may reflect 
                  systemic cardiovascular health.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* References */}
        <Card>
          <CardHeader>
            <CardTitle>Key References</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="p-3 bg-muted/30 rounded">
              <p className="font-medium">Lin et al., European Heart Journal (2020)</p>
              <p className="text-muted-foreground">Feasibility of using deep learning to detect CAD based on facial photo. AUC 0.730.</p>
            </div>
            <div className="p-3 bg-muted/30 rounded">
              <p className="font-medium">Multimodal Validation Studies</p>
              <p className="text-muted-foreground">Face + tongue AI achieving AUC 0.896-0.91 in external validation cohorts.</p>
            </div>
            <div className="p-3 bg-muted/30 rounded">
              <p className="font-medium">Frank's Sign Meta-Analyses</p>
              <p className="text-muted-foreground">Diagonal earlobe crease association with CAD, OR up to 7.77.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
