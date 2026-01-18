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
  Globe
} from "lucide-react";

export const Ethics = () => {
  const privacyPrinciples = [
    {
      icon: <Lock className="h-6 w-6 text-primary" />,
      title: "Data Minimization",
      description: "Only essential data is collected. Photos are processed for analysis and not stored beyond the session unless explicitly consented."
    },
    {
      icon: <Trash2 className="h-6 w-6 text-primary" />,
      title: "Right to Deletion",
      description: "Users can request deletion of any stored data at any time. No facial images are retained without explicit consent."
    },
    {
      icon: <Eye className="h-6 w-6 text-primary" />,
      title: "Transparency",
      description: "Complete disclosure of how data is used, what the AI can and cannot do, and all known limitations."
    },
    {
      icon: <UserCheck className="h-6 w-6 text-primary" />,
      title: "Informed Consent",
      description: "Explicit consent required before any facial biometric analysis. Users must understand the purpose and limitations."
    }
  ];

  const biasDisclosures = [
    {
      population: "Women",
      issue: "Higher error rates documented in women compared to men in validation studies.",
      mitigation: "Results flagged with reliability warnings. Additional clinical correlation recommended."
    },
    {
      population: "Dark-skinned individuals",
      issue: "Reduced accuracy documented, particularly for dark-skinned women.",
      mitigation: "Explicit bias warnings displayed. Lower confidence assigned to affected analyses."
    },
    {
      population: "Elderly (>60-65 years)",
      issue: "Age-related facial changes confound biomarker detection.",
      mitigation: "Facial marker weights significantly reduced. Results interpreted with caution."
    },
    {
      population: "Individuals with facial hair/makeup",
      issue: "Occlusions affect feature detection accuracy.",
      mitigation: "Quality warnings displayed. Recommendations to remove obstructions if possible."
    }
  ];

  const regulatoryAlignment = [
    {
      regulation: "India's DPDP Act 2023",
      description: "Designed to align with India's Digital Personal Data Protection Act requirements for consent, purpose limitation, and data minimization."
    },
    {
      regulation: "GDPR Principles",
      description: "Follows core GDPR principles of lawfulness, fairness, transparency, and purpose limitation."
    },
    {
      regulation: "EU AI Act Considerations",
      description: "Designed with awareness of high-risk AI system requirements including transparency, human oversight, and accuracy."
    },
    {
      regulation: "Medical Device Aspirations",
      description: "Structured to potentially pursue EU MDR or FDA 510(k) certification with appropriate clinical validation."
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
            We believe in complete transparency about how NEMO-AI works, its limitations, 
            and the ethical considerations governing its use.
          </p>
          <Badge variant="outline" className="mt-4">
            Responsible AI • Privacy-First • Bias Transparency
          </Badge>
        </div>

        {/* Automation Complacency Warning */}
        <Alert variant="destructive" className="mb-8">
          <AlertTriangle className="h-5 w-5" />
          <AlertTitle>Preventing Automation Complacency</AlertTitle>
          <AlertDescription className="mt-2">
            <strong>Do not rely solely on NEMO-AI results.</strong> This tool is designed to assist, 
            not replace, clinical judgment. A "low risk" result does not guarantee absence of CAD. 
            An "elevated risk" result does not confirm disease. Always combine with standard medical evaluation.
          </AlertDescription>
        </Alert>

        {/* Privacy Principles */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-6 w-6 text-primary" />
              Privacy & Data Protection
            </CardTitle>
            <CardDescription>
              How we handle your sensitive biometric data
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
                  <p className="text-sm text-muted-foreground">{principle.description}</p>
                </div>
              ))}
            </div>
            
            <div className="mt-6 p-4 bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-800">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <h4 className="font-semibold text-green-800 dark:text-green-200">Local Processing</h4>
              </div>
              <p className="text-sm text-green-700 dark:text-green-300">
                All image analysis is performed locally on your device. 
                Photos are not uploaded to external servers for processing.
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
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              Before using NEMO-AI, users must acknowledge and consent to the following:
            </p>
            
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Purpose Understanding</p>
                  <p className="text-sm text-muted-foreground">
                    I understand this is a screening tool for prioritization, not a diagnostic test.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Facial Biometric Analysis</p>
                  <p className="text-sm text-muted-foreground">
                    I consent to facial image analysis for cardiovascular risk assessment.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Limitation Acknowledgment</p>
                  <p className="text-sm text-muted-foreground">
                    I understand results may be inaccurate and require clinical confirmation.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg">
                <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Research Awareness</p>
                  <p className="text-sm text-muted-foreground">
                    I understand my anonymized data may contribute to research improvements (optional).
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
              Known demographic disparities in AI performance
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert className="bg-amber-50 dark:bg-amber-950/30 border-amber-200">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-700 dark:text-amber-300">
                AI systems trained on historical medical data often exhibit performance disparities 
                across demographic groups. We disclose these limitations openly.
              </AlertDescription>
            </Alert>
            
            <div className="space-y-4">
              {biasDisclosures.map((disclosure, index) => (
                <div key={index} className="p-4 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline" className="text-amber-700 border-amber-400">
                      {disclosure.population}
                    </Badge>
                  </div>
                  <p className="text-sm mb-2">
                    <span className="font-medium text-red-600">Issue: </span>
                    {disclosure.issue}
                  </p>
                  <p className="text-sm">
                    <span className="font-medium text-green-600">Mitigation: </span>
                    {disclosure.mitigation}
                  </p>
                </div>
              ))}
            </div>
            
            <div className="p-4 bg-muted/30 rounded-lg">
              <h4 className="font-semibold mb-2">Ongoing Fairness Efforts</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Continuous monitoring of performance across demographic groups</li>
                <li>• Active efforts to diversify training data representation</li>
                <li>• Algorithmic fairness constraints in model development</li>
                <li>• Transparent reporting of performance disparities</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Regulatory Alignment */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scale className="h-6 w-6 text-primary" />
              Regulatory Alignment
            </CardTitle>
            <CardDescription>
              Designed with compliance in mind
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {regulatoryAlignment.map((item, index) => (
                <div key={index} className="p-4 bg-muted/30 rounded-lg">
                  <h4 className="font-semibold mb-2">{item.regulation}</h4>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
              ))}
            </div>
            
            <Alert className="mt-6">
              <Globe className="h-4 w-4" />
              <AlertDescription>
                <strong>Note:</strong> NEMO-AI is currently a research prototype. 
                It has not yet received formal regulatory approval as a medical device.
                Clinical validation studies would be required for regulatory submission.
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
                  <li>• Risk awareness and education</li>
                  <li>• Prioritizing confirmatory testing</li>
                  <li>• Research and development</li>
                </ul>
              </div>
              
              <div className="p-4 bg-red-50 dark:bg-red-950/30 rounded-lg border border-red-200 dark:border-red-800">
                <AlertTriangle className="h-6 w-6 text-red-600 mb-2" />
                <h4 className="font-semibold">Inappropriate Uses</h4>
                <ul className="text-sm text-muted-foreground mt-2 space-y-1">
                  <li>• Making diagnostic or treatment decisions</li>
                  <li>• Emergency or acute care settings</li>
                  <li>• Insurance or employment decisions</li>
                  <li>• Replacing clinical examination</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact */}
        <Card>
          <CardContent className="p-6 text-center">
            <h3 className="font-semibold mb-2">Questions or Concerns?</h3>
            <p className="text-sm text-muted-foreground">
              If you have questions about our ethics, privacy practices, or bias mitigation efforts, 
              please contact us. We are committed to continuous improvement and transparency.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
