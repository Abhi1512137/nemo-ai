import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Heart, 
  Brain, 
  Shield, 
  Zap, 
  Users, 
  Globe, 
  Camera,
  FileText,
  Activity,
  Microscope,
  Smartphone,
  WifiOff,
  Languages
} from "lucide-react";
import heroImage from "@/assets/hero-image.jpg";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-10"
          style={{ backgroundImage: `url(${heroImage})` }}
        />
        <div className="relative container mx-auto px-4 py-20 lg:py-32">
          <div className="max-w-4xl mx-auto text-center">
            <Badge variant="outline" className="mb-6 px-4 py-2 text-sm">
              <Heart className="h-4 w-4 mr-2 text-red-500" />
              AI-Powered CAD Risk Screening
            </Badge>
            
            <h1 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
              <span className="text-primary">Dhadkan AI</span>
              <br />
              <span className="text-foreground">Non-Invasive Cardiac Screening</span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Revolutionary multimodal AI system for early detection of coronary artery disease risk 
              using facial and tongue analysis. Designed for rural India, accessible everywhere.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Button asChild size="lg" className="text-lg px-8">
                <Link to="/analysis">
                  <Camera className="mr-2 h-5 w-5" />
                  Start Screening
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="text-lg px-8">
                <Link to="/overview">
                  <FileText className="mr-2 h-5 w-5" />
                  Learn More
                </Link>
              </Button>
            </div>
            
            {/* Key Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
              <div className="text-center p-4">
                <div className="text-3xl font-bold text-primary">92%</div>
                <div className="text-sm text-muted-foreground">Target AUC</div>
              </div>
              <div className="text-center p-4">
                <div className="text-3xl font-bold text-primary">&lt;25ms</div>
                <div className="text-sm text-muted-foreground">Inference Time</div>
              </div>
              <div className="text-center p-4">
                <div className="text-3xl font-bold text-primary">11</div>
                <div className="text-sm text-muted-foreground">Languages</div>
              </div>
              <div className="text-center p-4">
                <div className="text-3xl font-bold text-primary">100%</div>
                <div className="text-sm text-muted-foreground">Offline Capable</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Production-Grade CAD Screening
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Built with state-of-the-art deep learning architectures optimized for 
              real-world deployment in resource-limited settings.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Brain className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>DINOv2 Vision Backbone</CardTitle>
                <CardDescription>
                  Self-supervised ViT-Large backbone pretrained on medical imagery for 
                  robust feature extraction across diverse populations.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Activity className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>MedFusion-TransNet</CardTitle>
                <CardDescription>
                  Advanced multimodal fusion with PACFNet progressive attention and 
                  TF_FGC gating for optimal feature integration.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Microscope className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Vessel-Specific Prediction</CardTitle>
                <CardDescription>
                  Individual risk assessment for LAD, LCX, and RCA vessels with 
                  severity grading and confidence intervals.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Smartphone className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Edge-Optimized</CardTitle>
                <CardDescription>
                  ZO-DARTS+ neural architecture search produces sub-50MB quantized 
                  models for deployment on basic smartphones.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <WifiOff className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Offline-First</CardTitle>
                <CardDescription>
                  Complete screening workflow operates without connectivity. 
                  Encrypted local storage with opportunistic sync.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Languages className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>11 Indian Languages</CardTitle>
                <CardDescription>
                  Full voice guidance and TTS support in Hindi, Bengali, Telugu, 
                  Tamil, and 7 more regional languages.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Technical Architecture Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              End-to-End Architecture
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              From image capture to clinical-grade risk assessment in a single unified pipeline.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold shrink-0">
                  1
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Voice-Guided Capture</h3>
                  <p className="text-muted-foreground text-sm">
                    Real-time quality scoring with corrective audio prompts in local language.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold shrink-0">
                  2
                </div>
                <div>
                  <h3 className="font-semibold mb-1">SwinIR Super-Resolution</h3>
                  <p className="text-muted-foreground text-sm">
                    Enhance microvascular detail from low-quality camera input.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold shrink-0">
                  3
                </div>
                <div>
                  <h3 className="font-semibold mb-1">MedSAM Segmentation</h3>
                  <p className="text-muted-foreground text-sm">
                    Precise ROI extraction for face, tongue, and earlobe regions.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold shrink-0">
                  4
                </div>
                <div>
                  <h3 className="font-semibold mb-1">DINOv2 Feature Extraction</h3>
                  <p className="text-muted-foreground text-sm">
                    Multi-scale token extraction with handcrafted clinical metrics fusion.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold shrink-0">
                  5
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Multimodal Fusion</h3>
                  <p className="text-muted-foreground text-sm">
                    PACFNet + TF_FGC gating with DCFB positional alignment.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold shrink-0">
                  6
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Risk Stratification</h3>
                  <p className="text-muted-foreground text-sm">
                    5-band risk output with vessel-specific probabilities and SHAP explainability.
                  </p>
                </div>
              </div>
            </div>

            <Card className="p-8 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
              <div className="text-center space-y-6">
                <div className="w-20 h-20 mx-auto bg-primary/20 rounded-full flex items-center justify-center">
                  <Heart className="h-10 w-10 text-primary" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold mb-2">Clinical-Grade Output</h3>
                  <p className="text-muted-foreground">
                    Comprehensive risk report with actionable recommendations
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-4 pt-4">
                  <div className="text-center">
                    <div className="text-lg font-bold text-primary">LAD</div>
                    <div className="text-xs text-muted-foreground">Left Anterior</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-primary">LCX</div>
                    <div className="text-xs text-muted-foreground">Circumflex</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-primary">RCA</div>
                    <div className="text-xs text-muted-foreground">Right Coronary</div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Community Screening Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <Badge variant="secondary" className="mb-6">
              <Users className="h-4 w-4 mr-2" />
              Community Health Deployment
            </Badge>
            
            <h2 className="text-3xl lg:text-4xl font-bold mb-6">
              Built for Community Health Workers
            </h2>
            
            <p className="text-lg text-muted-foreground mb-8">
              Multi-language voice-guided screening designed for community health campaigns.
              Works offline on low-end devices with real-time quality feedback.
            </p>
            
            <div className="grid md:grid-cols-3 gap-8 mb-12">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <Globe className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Offline Operation</h3>
                <p className="text-sm text-muted-foreground">
                  Works without internet in remote villages
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <Languages className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Voice Guidance</h3>
                <p className="text-sm text-muted-foreground">
                  TTS in 11 Indian languages for assisted screening
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <Shield className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Privacy First</h3>
                <p className="text-sm text-muted-foreground">
                  On-device processing, no data leaves the phone
                </p>
              </div>
            </div>
            
            <Button asChild size="lg">
              <Link to="/analysis">
                Start Screening
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <Card className="max-w-3xl mx-auto bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
            <CardContent className="p-12 text-center">
              <Zap className="h-12 w-12 mx-auto mb-6 text-primary" />
              <h2 className="text-3xl font-bold mb-4">
                Start Screening Now
              </h2>
              <p className="text-lg text-muted-foreground mb-8">
                Complete a non-invasive CAD risk assessment in under 60 seconds.
              </p>
              <Button asChild size="lg" className="text-lg px-8">
                <Link to="/analysis">
                  Begin Analysis
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <Heart className="h-6 w-6 text-primary" />
              <span className="font-bold text-lg">Dhadkan AI</span>
            </div>
            <div className="flex space-x-6 text-sm text-muted-foreground">
              <Link to="/overview" className="hover:text-foreground transition-colors">
                Overview
              </Link>
              <Link to="/research" className="hover:text-foreground transition-colors">
                Research
              </Link>
              <Link to="/evidence" className="hover:text-foreground transition-colors">
                Evidence
              </Link>
              <Link to="/ethics" className="hover:text-foreground transition-colors">
                Ethics
              </Link>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
            <p>
              Dhadkan AI is a research tool for CAD risk stratification. 
              It is not a diagnostic device and should not replace clinical evaluation.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
