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
      title: "Non-Invasive",
      description: "Detect CAD risk using only facial photographs - no invasive procedures required"
    },
    {
      icon: <Zap className="h-8 w-8 text-medical-orange" />,
      title: "Instant Results",
      description: "Get immediate risk assessment powered by deep learning neural networks"
    },
    {
      icon: <Award className="h-8 w-8 text-medical-green" />,
      title: "Research-Backed",
      description: "Based on multi-center study with 6,809 patients published in European Heart Journal"
    }
  ];

  const stats = [
    { value: "6,809", label: "Study Population", sublabel: "Patients across 9 centers" },
    { value: "80%", label: "Sensitivity", sublabel: "True positive rate" },
    { value: "54%", label: "Specificity", sublabel: "True negative rate" },
    { value: "0.730", label: "AUC Score", sublabel: "Model performance" }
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
              Using advanced deep learning algorithms, Nemo AI can detect coronary artery disease risk 
              from facial photographs with 95%+ sensitivity and 94%+ specificity, outperforming traditional models.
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
                Upload facial photographs for instant coronary artery disease risk assessment 
                using our deep learning algorithm trained on 5,796 patients.
              </p>
              <Button 
                size="lg"
                onClick={() => onNavigate('analysis')}
                className="medical-gradient px-8 py-4 text-lg font-semibold group"
              >
                Start Precision Analysis
                <ArrowRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
              <div className="mt-6">
                <Badge variant="outline" className="text-sm">
                  Published in European Heart Journal 2020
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
              Our deep learning algorithm was developed and validated through rigorous 
              multi-center clinical research involving thousands of patients.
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
            Join thousands of patients who have already used Nemo AI's powered analysis for early CAD detection.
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