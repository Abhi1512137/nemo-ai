import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Heart, 
  Shield, 
  TrendingUp, 
  Users, 
  ArrowRight,
  Camera,
  Brain,
  FileText,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Target,
  Globe,
  Stethoscope
} from "lucide-react";

interface OverviewProps {
  onNavigate?: (page: string) => void;
}

export const Overview = ({ onNavigate }: OverviewProps) => {
  return (
    <div className="min-h-screen">
      {/* Hero Section - Problem-First Framing */}
      <section className="relative py-16 lg:py-24 bg-gradient-to-b from-background to-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            {/* Critical Positioning */}
            <div className="text-center mb-8">
              <Badge variant="outline" className="mb-4 text-sm px-4 py-1">
                Stage-0 Triage Tool • Not a Diagnostic
              </Badge>
              <h1 className="text-4xl lg:text-5xl font-bold mb-6 leading-tight">
                Early CAD Screening for{" "}
                <span className="text-primary">Underserved Populations</span>
              </h1>
              <p className="text-xl text-muted-foreground mb-6 max-w-3xl mx-auto leading-relaxed">
                A non-invasive, smartphone-based screening tool designed to identify individuals 
                who may benefit from confirmatory cardiovascular testing—particularly in settings 
                where access to traditional diagnostics is limited.
              </p>
            </div>

            {/* Core Disclaimer - Always Visible */}
            <Alert className="mb-8 border-amber-300 bg-amber-50 dark:bg-amber-950/30">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              <AlertDescription className="text-amber-800 dark:text-amber-200">
                <strong>Important:</strong> This tool estimates pre-test probability and prioritizes 
                individuals for further screening. It does not diagnose coronary artery disease. 
                All results require clinical confirmation.
              </AlertDescription>
            </Alert>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg"
                onClick={() => onNavigate('analysis')}
                className="px-8 py-4 text-lg font-semibold"
              >
                <Camera className="h-5 w-5 mr-2" />
                Begin Screening
              </Button>
              <Button 
                size="lg"
                variant="outline"
                onClick={() => onNavigate('evidence')}
                className="px-8 py-4 text-lg"
              >
                <FileText className="h-5 w-5 mr-2" />
                View Evidence
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* The Problem - Epidemiological Framing */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">The Detection Gap</h2>
              <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
                Coronary artery disease remains the leading cause of death globally. 
                In South Asia, CAD presents 5-10 years earlier than in Western populations, 
                yet screening access remains severely limited.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="border-l-4 border-l-red-500">
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold text-red-600 mb-2">17.9M</div>
                  <p className="font-semibold mb-1">Annual Deaths</p>
                  <p className="text-sm text-muted-foreground">
                    Cardiovascular disease deaths globally (WHO, 2019)
                  </p>
                </CardContent>
              </Card>
              
              <Card className="border-l-4 border-l-amber-500">
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold text-amber-600 mb-2">5-10 yrs</div>
                  <p className="font-semibold mb-1">Earlier Onset</p>
                  <p className="text-sm text-muted-foreground">
                    South Asians develop CAD earlier than Western populations
                  </p>
                </CardContent>
              </Card>
              
              <Card className="border-l-4 border-l-blue-500">
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold text-blue-600 mb-2">&lt;5%</div>
                  <p className="font-semibold mb-1">Screening Access</p>
                  <p className="text-sm text-muted-foreground">
                    Rural Indian population with access to cardiac diagnostics
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* The Solution - Simple Flow */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Screen → Stratify → Refer</h2>
              <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
                Dhadkan AI provides a low-cost, first-pass screening layer to prioritize 
                individuals for confirmatory cardiovascular assessment.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <Camera className="h-8 w-8 text-primary" />
                </div>
                <Badge className="mb-3">Step 1</Badge>
                <h3 className="font-semibold text-lg mb-2">Screen</h3>
                <p className="text-sm text-muted-foreground">
                  Smartphone facial photo analysis for validated biomarkers 
                  (Frank's sign, vascular patterns)
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <TrendingUp className="h-8 w-8 text-primary" />
                </div>
                <Badge className="mb-3">Step 2</Badge>
                <h3 className="font-semibold text-lg mb-2">Stratify</h3>
                <p className="text-sm text-muted-foreground">
                  Probabilistic risk stratification: Low / Intermediate / Elevated 
                  pre-test probability bands
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <Stethoscope className="h-8 w-8 text-primary" />
                </div>
                <Badge className="mb-3">Step 3</Badge>
                <h3 className="font-semibold text-lg mb-2">Refer</h3>
                <p className="text-sm text-muted-foreground">
                  Prioritized recommendations for lipid panel, ECG, or 
                  cardiology referral based on risk band
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Scientific Basis - Numbers Only */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Validated Performance</h2>
              <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
                Based on peer-reviewed research. No speculative claims.
              </p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <Card className="text-center">
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold text-primary mb-1">0.73</div>
                  <p className="text-sm font-medium">AUC (Face-only)</p>
                  <p className="text-xs text-muted-foreground mt-1">95% CI: 0.699-0.761</p>
                </CardContent>
              </Card>
              
              <Card className="text-center">
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold text-primary mb-1">80%</div>
                  <p className="text-sm font-medium">Sensitivity</p>
                  <p className="text-xs text-muted-foreground mt-1">High sensitivity for rule-out</p>
                </CardContent>
              </Card>
              
              <Card className="text-center">
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold text-amber-600 mb-1">54%</div>
                  <p className="text-sm font-medium">Specificity</p>
                  <p className="text-xs text-muted-foreground mt-1">Known limitation</p>
                </CardContent>
              </Card>
              
              <Card className="text-center">
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold text-primary mb-1">0.90</div>
                  <p className="text-sm font-medium">AUC (Multimodal)</p>
                  <p className="text-xs text-muted-foreground mt-1">Face + tongue analysis</p>
                </CardContent>
              </Card>
            </div>
            
            <div className="text-center text-sm text-muted-foreground">
              <p>Source: Lin et al., European Heart Journal, 2020 (n=5,796)</p>
              <p>Comparable to Framingham Risk Score (AUC ~0.70-0.75) in validation populations</p>
            </div>
          </div>
        </div>
      </section>

      {/* What Dhadkan AI Is and Is NOT */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* What It Is */}
              <Card className="border-2 border-green-200 dark:border-green-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-300">
                    <CheckCircle className="h-6 w-6" />
                    What Dhadkan AI Is
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-1 shrink-0" />
                    <span className="text-sm">High-sensitivity "rule-out" screening tool</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-1 shrink-0" />
                    <span className="text-sm">Stage-0 triage in multi-stage CAD pipeline</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-1 shrink-0" />
                    <span className="text-sm">Pre-test probability estimator</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-1 shrink-0" />
                    <span className="text-sm">Low-cost, smartphone-based, community-deployable</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-1 shrink-0" />
                    <span className="text-sm">Optimized for asymptomatic adults under 60</span>
                  </div>
                </CardContent>
              </Card>
              
              {/* What It Is NOT */}
              <Card className="border-2 border-red-200 dark:border-red-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-red-700 dark:text-red-300">
                    <XCircle className="h-6 w-6" />
                    What Dhadkan AI is NOT
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-2">
                    <XCircle className="h-4 w-4 text-red-600 mt-1 shrink-0" />
                    <span className="text-sm">NOT a diagnostic tool—cannot diagnose CAD</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <XCircle className="h-4 w-4 text-red-600 mt-1 shrink-0" />
                    <span className="text-sm">NOT for emergency or acute chest pain</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <XCircle className="h-4 w-4 text-red-600 mt-1 shrink-0" />
                    <span className="text-sm">NOT 100% accurate—false positives/negatives occur</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <XCircle className="h-4 w-4 text-red-600 mt-1 shrink-0" />
                    <span className="text-sm">NOT a replacement for clinical examination</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <XCircle className="h-4 w-4 text-red-600 mt-1 shrink-0" />
                    <span className="text-sm">NOT validated for elderly (&gt;65) populations</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* India-First Rationale */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <div className="flex justify-center mb-4">
                <Globe className="h-12 w-12 text-primary" />
              </div>
              <h2 className="text-3xl font-bold mb-4">Why India First?</h2>
              <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
                Dhadkan AI is designed for deployment in resource-limited settings where traditional 
                cardiac diagnostics are unavailable or unaffordable.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardContent className="pt-6">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Target className="h-5 w-5 text-primary" />
                    Epidemiological Fit
                  </h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• South Asians develop CAD 5-10 years earlier</li>
                    <li>• Traditional risk scores (Framingham) underestimate risk</li>
                    <li>• Higher prevalence of metabolic syndrome</li>
                    <li>• Need for population-scale, low-cost screening</li>
                  </ul>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    Healthcare System Fit
                  </h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• ASHA worker-deployable at village level</li>
                    <li>• Smartphone-only requirement (no lab equipment)</li>
                    <li>• Reduces unnecessary referrals to overburdened hospitals</li>
                    <li>• Prioritizes who actually needs specialist care</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
            
            <div className="mt-8 p-6 bg-primary/5 rounded-lg border border-primary/20">
              <h4 className="font-semibold mb-3">Proposed Two-Stage Workflow</h4>
              <div className="flex flex-col md:flex-row items-start md:items-center gap-4 text-sm">
                <div className="flex items-center gap-2 bg-background px-4 py-2 rounded-lg">
                  <Badge>Stage 0</Badge>
                  <span>Dhadkan AI Screening (ASHA/CHW)</span>
                </div>
                <ArrowRight className="hidden md:block h-5 w-5 text-muted-foreground" />
                <div className="flex items-center gap-2 bg-background px-4 py-2 rounded-lg">
                  <Badge>Stage 1</Badge>
                  <span>Prioritized Labs (PHC)</span>
                </div>
                <ArrowRight className="hidden md:block h-5 w-5 text-muted-foreground" />
                <div className="flex items-center gap-2 bg-background px-4 py-2 rounded-lg">
                  <Badge>Stage 2</Badge>
                  <span>Cardiology (if indicated)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA - Calm, Inevitable */}
      <section className="py-16 bg-primary/5">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-3xl mx-auto">
            <Brain className="h-12 w-12 text-primary mx-auto mb-6" />
            <h2 className="text-3xl font-bold mb-4">
              Conservative by Design. Impactful at Scale.
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Dhadkan AI prioritizes safety and transparency. Every limitation is disclosed. 
              Every uncertainty is quantified. The goal is not to diagnose—it's to ensure 
              no one who needs testing goes unscreened.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg"
                onClick={() => onNavigate('analysis')}
                className="px-8 py-4 text-lg"
              >
                Start Screening
                <ArrowRight className="h-5 w-5 ml-2" />
              </Button>
              <Button 
                size="lg"
                variant="outline"
                onClick={() => onNavigate('ethics')}
                className="px-8 py-4 text-lg"
              >
                <Shield className="h-5 w-5 mr-2" />
                View Ethics & Privacy
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
