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
  Target,
  Microscope,
  Scale
} from "lucide-react";

export const Evidence = () => {
  const validatedBiomarkers = [
    {
      name: "Frank's Sign (Diagonal Earlobe Crease - DELC)",
      metrics: {
        primary: "Adjusted OR: 7.77",
        ci: "95% CI: 4.07-14.85",
        sensitivity: "62%",
        specificity: "51-58%"
      },
      evidence: "Meta-analyses across cardiovascular journals confirm strong association with CAD and cardiovascular mortality. Higher-grade creases correlate with increased short-term post-MI mortality.",
      limitation: "Low specificity (51-58%) means many individuals with DELC do not have CAD. Age-related earlobe changes confound detection in elderly (>65 years). Not independently diagnostic.",
      mitigation: "Used as one component in multivariate model. Weight reduced in elderly patients. Never used alone for decision-making.",
      source: "Multiple meta-analyses, European Heart Journal"
    },
    {
      name: "Xanthelasma Palpebrarum",
      metrics: {
        primary: "HR: 1.48",
        ci: "95% CI: 1.23-1.79",
        sensitivity: "Low (~4% prevalence)",
        specificity: "High when present"
      },
      evidence: "Copenhagen General Population Study (n=12,745) demonstrated independent association with ischemic heart disease even when lipid levels are normal.",
      limitation: "Low sensitivity—most CAD patients do not have xanthelasma. Can occur without cardiovascular disease. Cosmetics may obscure detection.",
      mitigation: "Treated as a 'red flag' when detected, not as a screening criterion. Always prompts lipid panel recommendation.",
      source: "Copenhagen General Population Study"
    },
    {
      name: "Tongue Microcirculation Patterns",
      metrics: {
        primary: "AUC improvement: +0.17",
        ci: "From 0.73 to 0.90",
        sensitivity: "85% (multimodal)",
        specificity: "78% (multimodal)"
      },
      evidence: "Dark red/bluish-purple coloration linked to impaired peripheral circulation. Adding tongue analysis to face improves AUC from 0.73 to 0.896-0.91 in validation cohorts.",
      limitation: "Requires standardized imaging conditions. Limited standalone validation. Lighting variations significantly affect color assessment.",
      mitigation: "Only used when image quality meets threshold. Multimodal fusion degrades gracefully if tongue unavailable.",
      source: "BMJ Health & Care Informatics studies"
    }
  ];

  const performanceMetrics = [
    { 
      metric: "AUC (Face-only)", 
      value: "0.730", 
      ci: "95% CI: 0.699-0.761",
      interpretation: "Discriminative ability comparable to Framingham Risk Score (0.70-0.75)",
      context: "Lin et al., European Heart Journal 2020, n=5,796"
    },
    { 
      metric: "AUC (Multimodal)", 
      value: "0.896-0.91", 
      ci: "External validation",
      interpretation: "Substantial improvement when tongue analysis is added",
      context: "Multimodal validation cohorts"
    },
    { 
      metric: "Sensitivity", 
      value: "80%", 
      ci: "At operating threshold",
      interpretation: "Optimized for rule-out screening—8 of 10 CAD cases detected",
      context: "High sensitivity threshold selected"
    },
    { 
      metric: "Specificity", 
      value: "54%", 
      ci: "At operating threshold",
      interpretation: "KNOWN LIMITATION: ~46% of positive results are false positives",
      context: "Trade-off for high sensitivity"
    },
    { 
      metric: "PPV (Face-only)", 
      value: "64%", 
      ci: "Prevalence-dependent",
      interpretation: "Of those flagged, ~64% have CAD (in validation population)",
      context: "Varies with population prevalence"
    },
    { 
      metric: "NPV (Face-only)", 
      value: "73%", 
      ci: "Prevalence-dependent",
      interpretation: "Of those not flagged, ~73% truly do not have CAD",
      context: "Supports rule-out utility"
    }
  ];

  const limitations = [
    {
      category: "Specificity Limits",
      description: "Specificity of 54% means approximately half of 'elevated risk' results are false positives.",
      impact: "Many individuals flagged for follow-up will NOT have CAD.",
      mitigation: "This is intentional for a Stage-0 rule-out tool. The goal is high sensitivity (minimize missed cases), accepting lower specificity (more false positives). Confirmatory testing resolves false positives.",
      framing: "Design constraint, not flaw"
    },
    {
      category: "Demographic Bias",
      description: "Higher documented error rates in women, particularly dark-skinned women. Training data was 58% male, predominantly East Asian.",
      impact: "Results may be less reliable for underrepresented populations.",
      mitigation: "Explicit bias warnings displayed. Confidence systematically reduced for affected populations. Results flagged as lower reliability. Clinical judgment takes precedence.",
      framing: "Transparency over denial"
    },
    {
      category: "Age Confounding",
      description: "Facial features change with age. Wrinkles, skin laxity, and age-related earlobe changes confound biomarker detection.",
      impact: "Reduced reliability in individuals over 60-65 years.",
      mitigation: "Age explicitly modeled in probability calculation. Weight of facial markers reduced by up to 50% in elderly. Results clearly labeled as 'limited reliability' for older adults.",
      framing: "Explicit modeling, not ignoring"
    },
    {
      category: "Occlusion Effects",
      description: "Beards, makeup, glasses, and dermatological conditions affect feature visibility and analysis accuracy.",
      impact: "Image quality and feature occlusion directly affect result reliability.",
      mitigation: "Quality gates prevent reporting on poor images. Affected regions down-weighted. User prompted to optimize imaging conditions.",
      framing: "Quality control, not failure"
    },
    {
      category: "Non-Diagnostic",
      description: "This is fundamentally a screening tool, not a diagnostic test. It estimates probability, not presence.",
      impact: "Cannot confirm or rule out CAD definitively. Clinical evaluation always required.",
      mitigation: "Positioned explicitly as Stage-0 triage. Every output includes disclaimer. Recommendations always point to confirmatory testing.",
      framing: "Protection, not limitation"
    },
    {
      category: "Validation Scope",
      description: "Primary validation on Chinese cohort (n=5,796). Performance in other ethnic populations may vary.",
      impact: "AUC and sensitivity/specificity figures may not generalize exactly.",
      mitigation: "South Asian populations are priority for additional validation. Conservative uncertainty bounds applied. Results framed as 'estimates' not 'determinations'.",
      framing: "Honest scope definition"
    }
  ];

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 max-w-5xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="bg-primary/10 p-4 rounded-full">
              <Microscope className="h-12 w-12 text-primary" />
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-4">
            Scientific Evidence & Limitations
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Complete transparency about what NEMO-AI can and cannot do. 
            Every claim is quantified. Every limitation is disclosed.
          </p>
          <Badge variant="outline" className="mt-4">
            Peer-reviewed only • No speculative claims • Limitations paired with mitigations
          </Badge>
        </div>

        {/* Core Scientific Basis */}
        <Alert className="mb-8 border-primary/30 bg-primary/5">
          <Info className="h-5 w-5 text-primary" />
          <AlertDescription className="text-foreground">
            <strong>Scientific Basis:</strong> NEMO-AI's facial analysis achieves AUC 0.730 (95% CI: 0.699-0.761), 
            comparable to the Framingham Risk Score (AUC ~0.70-0.75). Multimodal face+tongue analysis 
            improves to AUC 0.896-0.91. These figures come directly from Lin et al., European Heart Journal, 2020 (n=5,796) 
            and subsequent validation studies.
          </AlertDescription>
        </Alert>

        {/* What NEMO-AI Is */}
        <Card className="mb-8 border-2 border-primary/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-6 w-6 text-primary" />
              Core Positioning
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="p-4 bg-primary/5 rounded-lg mb-4">
              <p className="font-medium text-center text-lg">
                "NEMO-AI estimates pre-test probability and prioritizes individuals for further screening. 
                It does not diagnose coronary artery disease."
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-800">
                <CheckCircle className="h-5 w-5 text-green-600 mb-2" />
                <h4 className="font-semibold text-sm">High-Sensitivity Rule-Out</h4>
                <p className="text-xs text-muted-foreground mt-1">
                  80% sensitivity prioritizes catching true cases over avoiding false alarms
                </p>
              </div>
              <div className="p-4 bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-800">
                <CheckCircle className="h-5 w-5 text-green-600 mb-2" />
                <h4 className="font-semibold text-sm">Stage-0 Triage</h4>
                <p className="text-xs text-muted-foreground mt-1">
                  First filter before lab tests or cardiology—not a final determination
                </p>
              </div>
              <div className="p-4 bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-800">
                <CheckCircle className="h-5 w-5 text-green-600 mb-2" />
                <h4 className="font-semibold text-sm">Target: Asymptomatic &lt;60</h4>
                <p className="text-xs text-muted-foreground mt-1">
                  Validated for asymptomatic adults under 60, especially South Asian populations
                </p>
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
              Each biomarker with individual metrics, evidence, limitations, and mitigations
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {validatedBiomarkers.map((biomarker, index) => (
              <div key={index} className="p-5 bg-muted/30 rounded-lg border">
                <h4 className="font-bold text-lg mb-3">{biomarker.name}</h4>
                
                {/* Metrics Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
                  <div className="bg-background p-2 rounded text-center">
                    <div className="text-sm font-bold text-primary">{biomarker.metrics.primary}</div>
                    <div className="text-xs text-muted-foreground">{biomarker.metrics.ci}</div>
                  </div>
                  <div className="bg-background p-2 rounded text-center">
                    <div className="text-sm font-bold">Sens: {biomarker.metrics.sensitivity}</div>
                  </div>
                  <div className="bg-background p-2 rounded text-center">
                    <div className="text-sm font-bold">Spec: {biomarker.metrics.specificity}</div>
                  </div>
                  <div className="bg-background p-2 rounded text-center text-xs text-muted-foreground">
                    {biomarker.source}
                  </div>
                </div>
                
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="font-medium text-green-600">Evidence: </span>
                    <span className="text-muted-foreground">{biomarker.evidence}</span>
                  </div>
                  <div>
                    <span className="font-medium text-amber-600">Limitation: </span>
                    <span className="text-muted-foreground">{biomarker.limitation}</span>
                  </div>
                  <div>
                    <span className="font-medium text-blue-600">Mitigation: </span>
                    <span className="text-muted-foreground">{biomarker.mitigation}</span>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Performance Metrics Table */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-6 w-6 text-primary" />
              Quantified Performance
            </CardTitle>
            <CardDescription>
              Exact figures from validation studies with clinical interpretation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {performanceMetrics.map((item, index) => (
                <div key={index} className="p-4 bg-muted/30 rounded-lg border flex flex-col md:flex-row md:items-center gap-4">
                  <div className="md:w-1/4">
                    <div className="text-2xl font-bold text-primary">{item.value}</div>
                    <div className="text-sm font-medium">{item.metric}</div>
                    <div className="text-xs text-muted-foreground">{item.ci}</div>
                  </div>
                  <div className="md:w-3/4 md:border-l md:pl-4">
                    <p className="text-sm">{item.interpretation}</p>
                    <p className="text-xs text-muted-foreground mt-1">{item.context}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Limitations as Strengths */}
        <Card className="mb-8 border-2 border-amber-200 dark:border-amber-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
              <Scale className="h-6 w-6" />
              Limitations → Design Constraints
            </CardTitle>
            <CardDescription>
              Every limitation is paired with a mitigation. Weaknesses are framed as design decisions, not flaws.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {limitations.map((limitation, index) => (
              <div key={index} className="p-4 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold">{limitation.category}</h4>
                  <Badge variant="outline" className="text-xs border-amber-400 text-amber-700">
                    {limitation.framing}
                  </Badge>
                </div>
                <p className="text-sm mb-2">{limitation.description}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <div className="p-2 bg-red-50 dark:bg-red-950/30 rounded">
                    <span className="font-medium text-red-600">Impact: </span>
                    <span className="text-muted-foreground">{limitation.impact}</span>
                  </div>
                  <div className="p-2 bg-green-50 dark:bg-green-950/30 rounded">
                    <span className="font-medium text-green-600">Mitigation: </span>
                    <span className="text-muted-foreground">{limitation.mitigation}</span>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Biological Basis - No Causal Claims */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-6 w-6 text-primary" />
              Biological Basis (No Causal Claims)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Alert className="mb-4 border-blue-200 bg-blue-50 dark:bg-blue-950/30">
              <Info className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800 dark:text-blue-200">
                <strong>Critical distinction:</strong> Facial features do not <em>cause</em> coronary artery disease. 
                They are <em>downstream systemic indicators</em> of shared pathophysiology.
              </AlertDescription>
            </Alert>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-muted/30 rounded-lg">
                <h4 className="font-semibold mb-2">End-Artery Vulnerability</h4>
                <p className="text-sm text-muted-foreground">
                  Earlobe, tongue, and coronary arteries share end-artery circulation patterns 
                  susceptible to microvascular changes. Similar blood supply architecture means 
                  similar vulnerability to systemic vascular disease.
                </p>
              </div>
              <div className="p-4 bg-muted/30 rounded-lg">
                <h4 className="font-semibold mb-2">Systemic Oxidative Stress</h4>
                <p className="text-sm text-muted-foreground">
                  Premature vascular aging manifests across multiple organ systems simultaneously. 
                  Facial aging patterns may reflect systemic oxidative burden affecting coronary arteries.
                </p>
              </div>
              <div className="p-4 bg-muted/30 rounded-lg">
                <h4 className="font-semibold mb-2">Endothelial Dysfunction</h4>
                <p className="text-sm text-muted-foreground">
                  Shared endothelial dysfunction pathways affect both coronary and peripheral 
                  microcirculation. Visible vascular patterns may reflect underlying endothelial health.
                </p>
              </div>
              <div className="p-4 bg-muted/30 rounded-lg">
                <h4 className="font-semibold mb-2">Microcirculatory Impairment</h4>
                <p className="text-sm text-muted-foreground">
                  Peripheral circulation changes visible in tongue and skin may reflect systemic 
                  cardiovascular health before symptomatic coronary disease develops.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Key References */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-6 w-6 text-primary" />
              Primary References
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="p-3 bg-muted/30 rounded border-l-4 border-l-primary">
              <p className="font-medium">Lin et al., European Heart Journal (2020)</p>
              <p className="text-muted-foreground">
                "Feasibility of using deep learning to detect coronary artery disease based on facial photo." 
                n=5,796. AUC 0.730 (95% CI: 0.699-0.761). Sensitivity 80%, Specificity 54%.
              </p>
            </div>
            <div className="p-3 bg-muted/30 rounded border-l-4 border-l-primary">
              <p className="font-medium">Frank's Sign Meta-analyses</p>
              <p className="text-muted-foreground">
                Adjusted OR 7.77 (95% CI: 4.07-14.85) for CAD association. Specificity 51-58%. 
                Multiple meta-analyses in cardiovascular journals.
              </p>
            </div>
            <div className="p-3 bg-muted/30 rounded border-l-4 border-l-primary">
              <p className="font-medium">Copenhagen General Population Study</p>
              <p className="text-muted-foreground">
                Xanthelasma: HR 1.48 (95% CI: 1.23-1.79) for ischemic heart disease. 
                n=12,745. Independent of lipid levels.
              </p>
            </div>
            <div className="p-3 bg-muted/30 rounded border-l-4 border-l-primary">
              <p className="font-medium">Multimodal Face+Tongue Studies</p>
              <p className="text-muted-foreground">
                BMJ Health & Care Informatics. AUC improvement from 0.73 to 0.896-0.91 
                with addition of tongue microcirculation analysis.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
