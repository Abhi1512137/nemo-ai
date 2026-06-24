import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import {
  Shield,
  Lock,
  Eye,
  Users,
  AlertTriangle,
  CheckCircle,
  FileText,
  Heart,
  Scale,
  UserCheck,
  Trash2,
  Globe,
  AlertCircle,
  ShieldAlert,
  XCircle,
  Gavel
} from "lucide-react";

export const Ethics = () => {
  const privacyPrinciples = [
    {
      icon: <Lock className="h-6 w-6 text-primary" />,
      title: "Data Minimization",
      description: "Only essential data is collected for immediate analysis. Photos are processed locally and not retained beyond the session unless explicitly consented for research purposes.",
      implementation: "Client-side processing. No server uploads by default."
    },
    {
      icon: <Trash2 className="h-6 w-6 text-primary" />,
      title: "Right to Deletion",
      description: "Users can request deletion of any stored data at any time. No facial images are retained without explicit, informed consent. Deletion is immediate and irreversible.",
      implementation: "One-click deletion. No data resurrection."
    },
    {
      icon: <Eye className="h-6 w-6 text-primary" />,
      title: "Radical Transparency",
      description: "Complete disclosure of how data is used, what the AI can and cannot do, all known limitations, and performance in different populations.",
      implementation: "Every limitation documented. No hidden processing."
    },
    {
      icon: <UserCheck className="h-6 w-6 text-primary" />,
      title: "Informed Consent",
      description: "Explicit consent required before any facial biometric analysis. Users must acknowledge that this is screening (not diagnosis) and understand limitations before proceeding.",
      implementation: "Multi-step consent with comprehension checks."
    }
  ];

  const biasDisclosures = [
    {
      population: "Women",
      issue: "Higher error rates documented in women compared to men in validation studies. Training data was 58% male.",
      quantification: "~10-15% higher error rate in women",
      mitigation: "Confidence systematically reduced by 6%. Results flagged with explicit bias warning. Clinical correlation strongly emphasized.",
      enforcement: "Automated 6% confidence penalty applied. Warning displayed in 100% of female patient results.",
      status: "Active mitigation"
    },
    {
      population: "Dark-skinned individuals",
      issue: "Reduced accuracy documented, particularly for dark-skinned women. Known limitation across many AI dermatology/imaging systems.",
      quantification: "~15-20% higher error rate estimated",
      mitigation: "Confidence reduced by 10%. Explicit warning displayed. Clinical examination takes precedence. Active efforts to diversify training data.",
      enforcement: "Automated 10% confidence penalty. Warning visibility: 100%. Data diversification: 23% complete.",
      status: "Active mitigation + ongoing research"
    },
    {
      population: "Elderly (>65 years)",
      issue: "Age-related facial changes (wrinkles, skin laxity, earlobe changes) confound biomarker detection. Validation primarily in 30-60 age range.",
      quantification: "Up to 50% confidence reduction in >70 years",
      mitigation: "Age explicitly modeled as continuous variable. Facial marker weights significantly reduced. Results labeled 'limited reliability' for older adults.",
      enforcement: "60-65: 10-15% penalty. 65-70: 25% penalty. 70+: 45% penalty + mandatory clinical recommendation.",
      status: "Design constraint acknowledged"
    },
    {
      population: "Facial hair / Cosmetics",
      issue: "Beards occlude lower face and earlobes. Makeup alters skin texture appearance. Glasses affect periorbital analysis.",
      quantification: "Variable—8% (glasses) to 12% (full beard) confidence reduction",
      mitigation: "Affected regions excluded or down-weighted. User prompted to optimize imaging conditions. Quality gates prevent low-confidence reporting.",
      enforcement: "Automated quality scoring. Features with >30% occlusion excluded from analysis.",
      status: "Technical mitigation"
    },
    {
      population: "Non-Asian populations",
      issue: "Primary validation on Chinese cohort (n=5,796). Performance in Caucasian, African, and other populations not independently validated.",
      quantification: "Unknown—generalization uncertain",
      mitigation: "Conservative uncertainty bounds applied. Results framed as 'estimates'. South Asian validation is research priority.",
      enforcement: "8% base uncertainty added for non-Asian populations. Explicit disclaimer in results.",
      status: "Validation scope limitation"
    }
  ];

  const automationComplacencyMeasures = [
    {
      measure: "Mandatory Clinical Confirmation",
      description: "Every result explicitly states that clinical evaluation is required. No result is framed as definitive.",
      enforcement: "UI design prevents hiding disclaimer. Cannot proceed without acknowledgment. Disclaimer visibility: 100%.",
      auditability: "Disclaimer acknowledgment logged with timestamp."
    },
    {
      measure: "No Binary Diagnosis",
      description: "Outputs are probability bands (Very Low/Low/Intermediate/Elevated/High), never 'disease/no disease' binaries.",
      enforcement: "Engine architecture physically prevents binary outputs. 5-band risk stratification enforced at code level.",
      auditability: "Output structure validated on every analysis."
    },
    {
      measure: "Confidence Suppression",
      description: "Maximum reported confidence is capped at 88%. Uncertainty is always displayed, never hidden.",
      enforcement: "Hardcoded confidence ceiling at 88%. Minimum uncertainty floor at 8%. Cannot be overridden without code change.",
      auditability: "Confidence values logged and auditable."
    },
    {
      measure: "Human-in-the-Loop Design",
      description: "Dhadkan AI is designed as a decision support tool for healthcare workers, not an autonomous system.",
      enforcement: "Workflow design requires human interpretation. No automated referrals without human review. No direct-to-patient autonomous diagnosis.",
      auditability: "All recommendations require human acknowledgment."
    },
    {
      measure: "Limitation Visibility",
      description: "Known limitations are not buried in fine print—they are prominently displayed alongside results.",
      enforcement: "Bias warnings and reliability scores in primary result view, not expandable sections. Visual prominence enforcement.",
      auditability: "UI rendering verified to show warnings prominently."
    },
    {
      measure: "Symptom Override",
      description: "Any acute symptoms immediately override screening results, directing to emergency evaluation.",
      enforcement: "Symptom detection in intake form triggers immediate clinical referral recommendation, regardless of screening probability.",
      auditability: "Symptom flags logged with automated escalation."
    }
  ];

  const regulatoryAlignment = [
    {
      regulation: "India's DPDP Act 2023",
      description: "Designed to align with Digital Personal Data Protection Act requirements: lawful purpose, consent, purpose limitation, data minimization, storage limitation, and accuracy.",
      status: "Design-aligned"
    },
    {
      regulation: "GDPR Principles",
      description: "Follows core GDPR principles: lawfulness, fairness, transparency, purpose limitation, data minimization, accuracy, storage limitation, integrity, and accountability.",
      status: "Design-aligned"
    },
    {
      regulation: "EU AI Act Considerations",
      description: "Designed with awareness of high-risk AI system requirements: transparency, human oversight, accuracy, robustness, and cybersecurity. Would classify as high-risk medical AI.",
      status: "Awareness-designed"
    },
    {
      regulation: "Medical Device Pathway",
      description: "Structured to potentially pursue EU MDR or FDA 510(k) certification with appropriate clinical validation. Currently positioned as research/screening tool, not regulated device.",
      status: "Pre-regulatory prototype"
    },
    {
      regulation: "WHO Digital Health Guidelines",
      description: "Aligned with WHO recommendations for digital health interventions: evidence-based, context-appropriate, interoperable, and designed with end-users.",
      status: "Principle-aligned"
    }
  ];

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 max-w-5xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="bg-primary/10 p-4 rounded-full">
              <Shield className="h-12 w-12 text-primary" />
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-4">
            Ethics, Privacy & Bias Disclosure
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Complete transparency about how Dhadkan AI handles sensitive biometric data, 
            known algorithmic biases, and safeguards against automation complacency.
          </p>
          <Badge variant="outline" className="mt-4">
            Medical device-grade ethics • WHO-aligned principles • Bias transparency
          </Badge>
        </div>

        {/* Critical Anti-Automation Complacency Warning */}
        <Alert variant="destructive" className="mb-8 border-2">
          <ShieldAlert className="h-6 w-6" />
          <AlertTitle className="text-lg font-bold">Preventing Automation Complacency</AlertTitle>
          <AlertDescription className="mt-3 space-y-2">
            <p><strong>Dhadkan AI is safer than many deployed AI tools precisely because it limits itself.</strong></p>
            <ul className="list-disc list-inside space-y-1 text-sm mt-2">
              <li>A "low risk" result does <strong>NOT</strong> guarantee absence of CAD. NPV is ~73%.</li>
              <li>An "elevated risk" result does <strong>NOT</strong> confirm disease. PPV is ~64%.</li>
              <li>This tool assists—it does <strong>NOT</strong> replace—clinical judgment.</li>
              <li>Any symptoms (chest pain, dyspnea, syncope) warrant immediate clinical evaluation regardless of prior screening result.</li>
            </ul>
          </AlertDescription>
        </Alert>

        {/* Human-in-the-Loop Enforcement */}
        <Card className="mb-8 border-2 border-primary/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCheck className="h-6 w-6 text-primary" />
              Human-in-the-Loop Enforcement
            </CardTitle>
            <CardDescription>
              Explicit design decisions that prevent autonomous operation
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {automationComplacencyMeasures.map((item, index) => (
              <div key={index} className="p-4 bg-muted/30 rounded-lg border">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold">{item.measure}</h4>
                  <Badge variant="outline" className="text-xs">Enforced</Badge>
                </div>
                <p className="text-sm mb-2">{item.description}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                  <div className="p-2 bg-primary/5 rounded">
                    <span className="font-medium text-primary">Enforcement: </span>
                    <span className="text-muted-foreground">{item.enforcement}</span>
                  </div>
                  <div className="p-2 bg-muted/50 rounded">
                    <span className="font-medium">Auditability: </span>
                    <span className="text-muted-foreground">{item.auditability}</span>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Privacy Principles */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-6 w-6 text-primary" />
              Privacy & Data Protection
            </CardTitle>
            <CardDescription>
              Biometric data handling aligned with DPDP Act 2023 and GDPR principles
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {privacyPrinciples.map((principle, index) => (
                <div key={index} className="p-4 bg-muted/30 rounded-lg">
                  <div className="flex items-center gap-3 mb-2">
                    {principle.icon}
                    <h4 className="font-semibold">{principle.title}</h4>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{principle.description}</p>
                  <p className="text-xs text-primary/80">
                    <strong>Implementation:</strong> {principle.implementation}
                  </p>
                </div>
              ))}
            </div>
            
            <div className="mt-6 p-4 bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-800">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <h4 className="font-semibold text-green-800 dark:text-green-200">Local Processing Default</h4>
              </div>
              <p className="text-sm text-green-700 dark:text-green-300">
                All image analysis is performed locally on the user's device by default. 
                Photos are not uploaded to external servers for processing unless explicitly 
                consented for research improvement purposes.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Consent Requirements */}
        <Card className="mb-8 border-2 border-primary/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-6 w-6 text-primary" />
              Informed Consent Requirements
            </CardTitle>
            <CardDescription>
              What users must acknowledge before screening
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              Before using Dhadkan AI, users must explicitly acknowledge and consent to the following:
            </p>
            
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg border-l-4 border-l-primary">
                <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Purpose Understanding</p>
                  <p className="text-sm text-muted-foreground">
                    "I understand this is a screening tool for prioritization, NOT a diagnostic test. 
                    It estimates probability, not presence of disease."
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg border-l-4 border-l-primary">
                <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Facial Biometric Analysis</p>
                  <p className="text-sm text-muted-foreground">
                    "I consent to facial image analysis for cardiovascular risk estimation. 
                    I understand my image will be processed for this purpose."
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg border-l-4 border-l-primary">
                <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Limitation Acknowledgment</p>
                  <p className="text-sm text-muted-foreground">
                    "I understand results may be inaccurate. False positives and false negatives occur. 
                    Specificity is ~54%. Clinical confirmation is always required."
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg border-l-4 border-l-amber-500">
                <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Emergency Exclusion</p>
                  <p className="text-sm text-muted-foreground">
                    "I understand this tool is NOT for emergency use. If I have chest pain, 
                    shortness of breath, or other acute symptoms, I will seek immediate medical care."
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg border-l-4 border-l-blue-500">
                <FileText className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Research Contribution (Optional)</p>
                  <p className="text-sm text-muted-foreground">
                    "I optionally consent to my anonymized data contributing to research improvements. 
                    This is separate from screening consent and can be declined without affecting use."
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bias & Fairness Disclosure */}
        <Card className="mb-8 border-2 border-amber-200 dark:border-amber-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
              <Users className="h-6 w-6" />
              Bias & Fairness Disclosure
            </CardTitle>
            <CardDescription>
              Known demographic disparities with quantified impact and active mitigations
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert className="bg-amber-50 dark:bg-amber-950/30 border-amber-200">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-700 dark:text-amber-300">
                AI systems trained on historical medical data exhibit performance disparities 
                across demographic groups. We disclose these limitations openly and implement 
                active mitigations rather than denying their existence.
              </AlertDescription>
            </Alert>
            
            <div className="space-y-4">
              {biasDisclosures.map((disclosure, index) => (
                <div key={index} className="p-4 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="outline" className="text-amber-700 border-amber-400 font-semibold">
                      {disclosure.population}
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      {disclosure.status}
                    </Badge>
                  </div>
                  <p className="text-sm mb-2">{disclosure.issue}</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                    <div className="p-2 bg-red-50 dark:bg-red-950/30 rounded">
                      <span className="font-medium text-red-600">Impact: </span>
                      <span className="text-muted-foreground">{disclosure.quantification}</span>
                    </div>
                    <div className="p-2 bg-green-50 dark:bg-green-950/30 rounded">
                      <span className="font-medium text-green-600">Mitigation: </span>
                      <span className="text-muted-foreground">{disclosure.mitigation}</span>
                    </div>
                    <div className="p-2 bg-blue-50 dark:bg-blue-950/30 rounded">
                      <span className="font-medium text-blue-600">Enforcement: </span>
                      <span className="text-muted-foreground">{disclosure.enforcement}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Regulatory Alignment */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gavel className="h-6 w-6 text-primary" />
              Regulatory Alignment
            </CardTitle>
            <CardDescription>
              Designed with compliance pathways in mind
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {regulatoryAlignment.map((item, index) => (
                <div key={index} className="p-4 bg-muted/30 rounded-lg flex flex-col md:flex-row gap-4 items-start">
                  <div className="md:w-1/4">
                    <h4 className="font-semibold">{item.regulation}</h4>
                    <Badge variant="outline" className="mt-1 text-xs">{item.status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground md:w-3/4">{item.description}</p>
                </div>
              ))}
            </div>
            
            <Alert className="mt-6 border-blue-200 bg-blue-50 dark:bg-blue-950/30">
              <Globe className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800 dark:text-blue-200">
                <strong>Current Status:</strong> Dhadkan AI is a research prototype. It has not received 
                formal regulatory approval as a medical device. Clinical validation studies and 
                regulatory submissions would be required before deployment as a certified medical device.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        {/* Ethical Use Guidelines */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-6 w-6 text-primary" />
              Ethical Use Guidelines
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-800">
                <CheckCircle className="h-6 w-6 text-green-600 mb-2" />
                <h4 className="font-semibold">Appropriate Uses</h4>
                <ul className="text-sm text-muted-foreground mt-2 space-y-1">
                  <li>• Community health screening programs</li>
                  <li>• Risk awareness and health education</li>
                  <li>• Prioritizing confirmatory cardiac testing</li>
                  <li>• Research and algorithm improvement</li>
                  <li>• ASHA/CHW-assisted population screening</li>
                </ul>
              </div>
              
              <div className="p-4 bg-red-50 dark:bg-red-950/30 rounded-lg border border-red-200 dark:border-red-800">
                <XCircle className="h-6 w-6 text-red-600 mb-2" />
                <h4 className="font-semibold">Prohibited Uses</h4>
                <ul className="text-sm text-muted-foreground mt-2 space-y-1">
                  <li>• Making diagnostic or treatment decisions</li>
                  <li>• Emergency or acute care settings</li>
                  <li>• Insurance underwriting or coverage decisions</li>
                  <li>• Employment screening or discrimination</li>
                  <li>• Replacing clinical examination</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Final Statement */}
        <Card className="border-2 border-primary/30">
          <CardContent className="p-6 text-center">
            <Shield className="h-8 w-8 text-primary mx-auto mb-4" />
            <h3 className="font-bold text-lg mb-2">Our Commitment</h3>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Dhadkan AI is designed to be safer than many deployed AI tools precisely because it 
              acknowledges what it cannot do. We prioritize transparency over marketing claims, 
              conservative estimates over confident predictions, and human oversight over automation. 
              This is not a limitation—it is the foundation of responsible AI in healthcare.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
