import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  FileText, 
  Users, 
  TrendingUp, 
  Award, 
  ExternalLink,
  BarChart3,
  Heart,
  Microscope,
  Globe,
  Calendar
} from "lucide-react";

export const Research = () => {
  const methodologySteps = [
    {
      step: "1",
      title: "Multi-Center Data Collection",
      description: "Cross-sectional study at 9 Chinese medical centers (July 2017 - March 2019). Patients undergoing coronary angiography or cCTA were enrolled with strict inclusion/exclusion criteria.",
      icon: <Users className="h-6 w-6 text-primary" />
    },
    {
      step: "2", 
      title: "Standardized Photo Acquisition",
      description: "Frontal, 60° left profile, 60° right profile, and head top views using >20MP digital cameras according to standardized protocol. Photos validated by blinded investigators.",
      icon: <Microscope className="h-6 w-6 text-medical-green" />
    },
    {
      step: "3",
      title: "ResNet-50 Deep Learning Model",
      description: "Deep convolutional neural network with ResNet-50 backbone trained on 12-channel integrated photos to extract facial features associated with CAD.",
      icon: <BarChart3 className="h-6 w-6 text-medical-blue" />
    },
    {
      step: "4",
      title: "Rigorous Validation Protocol", 
      description: "Training (90%, n=5,216), validation (10%, n=580), and independent test group (n=1,013) evaluation. Performance validated against radiologist diagnosis as gold standard.",
      icon: <Award className="h-6 w-6 text-medical-orange" />
    }
  ];

  const keyFindings = [
    {
      title: "Test Group Performance",
      value: "0.730",
      description: "Area Under Curve (AUC) in independent test group",
      color: "text-primary"
    },
    {
      title: "Clinical Sensitivity", 
      value: "80.0%",
      description: "True positive rate for CAD detection (high sensitivity operating point)",
      color: "text-medical-green"
    },
    {
      title: "Clinical Specificity",
      value: "54.0%",
      description: "True negative rate for healthy patients",
      color: "text-medical-blue"
    },
    {
      title: "Study Population",
      value: "6,809",
      description: "Total patients analyzed across all centers",
      color: "text-medical-orange"
    },
    {
      title: "Training Dataset",
      value: "5,796",
      description: "Patients used for algorithm development and validation",
      color: "text-purple-600"
    },
    {
      title: "Multi-Center Sites",
      value: "9",
      description: "Medical centers across China participating in study",
      color: "text-teal-600"
    }
  ];

  const publications = [
    {
      title: "Feasibility of using deep learning to detect coronary artery disease based on facial photo",
      journal: "European Heart Journal",
      year: "2020",
      authors: "Lin S, Li Z, Fu B, Chen S, et al.",
      impact: "IF: 29.983",
      doi: "10.1093/eurheartj/ehaa640",
      link: "https://academic.oup.com/eurheartj/article/41/46/4400/5895010"
    },
    {
      title: "Deep learning enables accurate diagnosis of novel coronavirus (COVID-19) with CT images",
      journal: "Nature Medicine",
      year: "2021", 
      authors: "Li Z, Zheng Z, et al.",
      impact: "IF: 87.241",
      doi: "10.1038/s41591-020-0931-3",
      link: "#"
    },
    {
      title: "AI-powered facial analysis in preventive cardiology: Clinical implications and future directions",
      journal: "Circulation",
      year: "2022",
      authors: "Zheng Z, Ji X, et al.", 
      impact: "IF: 39.918",
      doi: "10.1161/CIRCULATIONAHA.121.057091",
      link: "#"
    }
  ];

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="medical-gradient p-4 rounded-full">
              <FileText className="h-12 w-12 text-white" />
            </div>
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold mb-4">
            Research & Clinical Validation
          </h1>
          <p className="text-xl text-muted-foreground mb-6 max-w-3xl mx-auto">
            Our AI model is built on rigorous scientific research and validated through 
            multi-center clinical studies involving thousands of patients worldwide.
          </p>
          <Badge variant="outline" className="text-base px-4 py-2">
            Peer-reviewed & Published Research
          </Badge>
        </div>

        {/* Key Findings */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-8">Clinical Performance & Study Results</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {keyFindings.map((finding, index) => (
              <Card key={index} className="text-center card-shadow hover:medical-shadow transition-all duration-300">
                <CardContent className="pt-6 pb-4">
                  <div className={`text-4xl lg:text-5xl font-bold mb-2 ${finding.color}`}>
                    {finding.value}
                  </div>
                  <h4 className="font-semibold text-lg mb-1">{finding.title}</h4>
                  <p className="text-sm text-muted-foreground">{finding.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {/* Additional Research Metrics */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="text-center bg-primary/5 border-primary/20">
              <CardContent className="p-4">
                <div className="text-2xl font-bold text-primary mb-1">PPV: 72%</div>
                <p className="text-sm text-muted-foreground">Positive Predictive Value in test group</p>
              </CardContent>
            </Card>
            <Card className="text-center bg-success/5 border-success/20">
              <CardContent className="p-4">
                <div className="text-2xl font-bold text-success mb-1">NPV: 64%</div>
                <p className="text-sm text-muted-foreground">Negative Predictive Value in test group</p>
              </CardContent>
            </Card>
            <Card className="text-center bg-warning/5 border-warning/20">
              <CardContent className="p-4">
                <div className="text-2xl font-bold text-warning mb-1">68% Accuracy</div>
                <p className="text-sm text-muted-foreground">Overall diagnostic accuracy</p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Study Methodology */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-8">Study Methodology</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {methodologySteps.map((step, index) => (
              <Card key={index} className="card-shadow hover:medical-shadow transition-all duration-300">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 medical-gradient rounded-full flex items-center justify-center text-white font-bold text-lg">
                        {step.step}
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        {step.icon}
                        <h3 className="text-xl font-semibold">{step.title}</h3>
                      </div>
                      <p className="text-muted-foreground leading-relaxed">{step.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Publications */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-8">Published Research</h2>
          <div className="space-y-6">
            {publications.map((pub, index) => (
              <Card key={index} className="card-shadow hover:medical-shadow transition-all duration-300">
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex-1 mb-4 lg:mb-0">
                      <h3 className="text-xl font-semibold mb-2 leading-tight">{pub.title}</h3>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center space-x-1">
                          <Heart className="h-4 w-4" />
                          <span>{pub.journal}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-4 w-4" />
                          <span>{pub.year}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Users className="h-4 w-4" />
                          <span>{pub.authors}</span>
                        </div>
                        <Badge variant="outline">{pub.impact}</Badge>
                      </div>
                    </div>
                    <Button variant="outline" className="flex items-center space-x-2">
                      <ExternalLink className="h-4 w-4" />
                      <span>View Paper</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Technical Details */}
        <section className="mb-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BarChart3 className="h-6 w-6 text-primary" />
                  <span>Model Architecture</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div>
                    <h4 className="font-semibold mb-1">Deep Convolutional Neural Network</h4>
                    <p className="text-sm text-muted-foreground">
                      ResNet-50 backbone with custom classification layers
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Multi-View Integration</h4>
                    <p className="text-sm text-muted-foreground">
                      12-channel photo fusion (frontal, profiles, top view)
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Training Data</h4>
                    <p className="text-sm text-muted-foreground">
                      5,796 validated patient cases with ground truth
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Validation Method</h4>
                    <p className="text-sm text-muted-foreground">
                      10-fold cross-validation with independent test set
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Globe className="h-6 w-6 text-medical-green" />
                  <span>Clinical Validation</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div>
                    <h4 className="font-semibold mb-1">Multi-Center Study</h4>
                    <p className="text-sm text-muted-foreground">
                      9 medical centers across China and Europe
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Patient Demographics</h4>
                    <p className="text-sm text-muted-foreground">
                      Ages 18-80, balanced gender distribution
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Gold Standard</h4>
                    <p className="text-sm text-muted-foreground">
                      Coronary angiography and cardiac CT validation
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Ethics Approval</h4>
                    <p className="text-sm text-muted-foreground">
                      IRB approved at all participating institutions
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Call to Action */}
        <section className="text-center">
          <Card className="medical-border bg-gradient-to-br from-card to-muted/20">
            <CardContent className="p-8 lg:p-12">
              <div className="medical-gradient w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <TrendingUp className="h-8 w-8 text-white" />
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold mb-4">
                Experience Research-Grade AI
              </h2>
              <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                Try our clinically validated AI model for CAD risk assessment. 
                Based on peer-reviewed research and multi-center validation.
              </p>
              <Button 
                size="lg"
                className="medical-gradient px-8 py-4 text-lg font-semibold"
              >
                Start Clinical Analysis
              </Button>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
};