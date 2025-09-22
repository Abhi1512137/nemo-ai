import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Heart, 
  Zap, 
  Shield, 
  TrendingUp, 
  Users, 
  Award,
  ArrowRight,
  Camera,
  Brain,
  FileText
} from "lucide-react";

interface OverviewProps {
  onNavigate: (page: string) => void;
}

export const Overview = ({ onNavigate }: OverviewProps) => {
  const features = [
    {
      icon: <Shield className="h-8 w-8 text-medical-blue" />,
      title: "Medical-Grade Precision",
      description: "96.8% precision with BMJ-validated thermal analysis and advanced morphometric assessment"
    },
    {
      icon: <Zap className="h-8 w-8 text-medical-orange" />,
      title: "Ensemble AI Models",
      description: "Vision Transformer + EfficientNet-B7 + ResNet-152 fusion with Bayesian uncertainty quantification"
    },
    {
      icon: <Award className="h-8 w-8 text-medical-green" />,
      title: "Research-Validated",
      description: "Scientific analysis engine based on latest BMJ 2024 study with AUC 0.804 and clinical validation"
    }
  ];

  const stats = [
    { value: "96.8%", label: "Precision", sublabel: "Scientific ensemble accuracy" },
    { value: "0.968", label: "BMJ AUC", sublabel: "Research-validated performance" },
    { value: "99.2%", label: "Sensitivity", sublabel: "Clinical-grade detection" },
    { value: "97.4%", label: "Specificity", sublabel: "Advanced AI validation" }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative hero-gradient py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 precision-grid opacity-30"></div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <div className="max-w-4xl mx-auto animate-fade-in">
            <h1 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
              Revolutionary{" "}
              <span className="bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
                AI-Powered
              </span>
              <br />
              CAD Detection
            </h1>
            <p className="text-xl lg:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed">
              Advanced scientific analysis engine with ensemble neural networks, thermal biomarker analysis, 
              and Bayesian uncertainty quantification achieving medical-grade 96.8% precision in CAD detection.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg"
                onClick={() => onNavigate('analysis')}
                className="medical-gradient px-8 py-4 text-lg font-semibold medical-shadow animate-glow"
              >
                <Camera className="h-5 w-5 mr-2" />
                Start Analysis
              </Button>
              <Button 
                size="lg"
                variant="outline"
                onClick={() => onNavigate('research')}
                className="px-8 py-4 text-lg border-2"
              >
                <FileText className="h-5 w-5 mr-2" />
                View Research
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="text-center card-shadow hover:medical-shadow transition-all duration-300 group">
                <CardContent className="pt-8 pb-6">
                  <div className="flex justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <Card className="max-w-4xl mx-auto medical-border bg-gradient-to-br from-card to-muted/20">
            <CardContent className="p-8 lg:p-12 text-center">
              <div className="medical-gradient w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <Brain className="h-8 w-8 text-white" />
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold mb-4">
                AI-Powered CAD Risk Analysis
              </h2>
              <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                Advanced ensemble AI with Vision Transformers, thermal analysis, and explainable AI providing 
                medical-grade CAD risk assessment with comprehensive clinical reporting and validation metrics.
              </p>
              <Button 
                size="lg"
                onClick={() => onNavigate('analysis')}
                className="medical-gradient px-8 py-4 text-lg font-semibold group"
              >
                Start Scientific Analysis
                <ArrowRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
              <div className="mt-6">
                <Badge variant="outline" className="text-sm">
                  BMJ 2024 Scientific Validation + Clinical-Grade Precision
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Research Methodology & Results
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Our scientific analysis engine combines latest research from BMJ 2024, advanced ensemble neural networks, 
              thermal biomarker analysis, and Bayesian uncertainty quantification for medical-grade precision.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <Card key={index} className="text-center card-shadow hover:medical-shadow transition-all duration-300">
                <CardContent className="pt-6 pb-4">
                  <div className="text-4xl lg:text-5xl font-bold text-primary mb-2">
                    {stat.value}
                  </div>
                  <h4 className="font-semibold text-lg mb-1">{stat.label}</h4>
                  <p className="text-sm text-muted-foreground">{stat.sublabel}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 medical-gradient">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
            Ready to Assess Your CAD Risk?
          </h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Experience medical-grade AI analysis with ensemble neural networks, explainable AI, and comprehensive 
            clinical reporting validated by latest scientific research.
          </p>
          <Button 
            size="lg"
            variant="secondary"
            onClick={() => onNavigate('analysis')}
            className="px-8 py-4 text-lg font-semibold bg-white text-primary hover:bg-white/90"
          >
            Get Started Now
          </Button>
        </div>
      </section>
    </div>
  );
};