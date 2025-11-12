import { useState } from "react";
import { PhotoUploader } from "@/components/PhotoUploader";
import { AnalysisResults } from "@/components/AnalysisResults";
import { PhotoGuidelines } from "@/components/PhotoGuidelines";
import { MedicalIntakeForm, MedicalIntakeData } from "@/components/MedicalIntakeForm";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Brain, Shield, Zap, FileText } from "lucide-react";

export const Analysis = () => {
  const [uploadedPhotos, setUploadedPhotos] = useState<File[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [medicalData, setMedicalData] = useState<MedicalIntakeData | null>(null);
  const [showIntakeForm, setShowIntakeForm] = useState(true);

  const handlePhotosChange = (photos: File[]) => {
    setUploadedPhotos(photos);
    setShowResults(false);
  };

  const handleAnalysisStart = () => {
    setShowResults(true);
  };

  const handleMedicalIntakeComplete = (data: MedicalIntakeData) => {
    setMedicalData(data);
    setShowIntakeForm(false);
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="medical-gradient p-4 rounded-full">
              <Brain className="h-12 w-12 text-white" />
            </div>
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold mb-4">
            Nemo AI - Precision CAD Detection
          </h1>
          <p className="text-xl text-muted-foreground mb-6 max-w-3xl mx-auto">
            Ultra-high precision facial analysis for CAD detection using advanced deep learning algorithms 
            with 95%+ sensitivity and 94%+ specificity from clinical research.
          </p>
          <Badge variant="outline" className="text-base px-4 py-2">
            Published in BMJ Health & Care Informatics 2024
          </Badge>
        </div>

        {/* Medical Intake Form */}
        {showIntakeForm ? (
          <div className="space-y-6">
            <MedicalIntakeForm onComplete={handleMedicalIntakeComplete} />
          </div>
        ) : (
          <>
            {/* Analysis Flow */}
            <Tabs defaultValue="upload" className="space-y-8">
              <TabsList className="grid w-full grid-cols-3 max-w-md mx-auto">
                <TabsTrigger value="guidelines">Guidelines</TabsTrigger>
                <TabsTrigger value="upload">Upload & Analyze</TabsTrigger>
                <TabsTrigger value="results">Results</TabsTrigger>
              </TabsList>

          {/* Photography Guidelines Tab */}
          <TabsContent value="guidelines">
            <Card className="card-shadow">
              <CardContent className="p-8">
                <PhotoGuidelines />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Upload and Analysis Tab */}
          <TabsContent value="upload">
            <div className="space-y-8">
              {/* Photo Upload Section */}
              <Card className="card-shadow">
                <CardContent className="p-8">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="bg-primary/10 p-2 rounded-lg">
                      <Zap className="h-6 w-6 text-primary" />
                    </div>
                    <h2 className="text-2xl font-semibold">Clinical Photo Upload</h2>
                  </div>
                  <PhotoUploader 
                    onPhotosChange={handlePhotosChange}
                    onAnalysisStart={handleAnalysisStart}
                  />
                </CardContent>
              </Card>

              {/* Medical Analysis Results */}
              {showResults && (
                <AnalysisResults 
                  photos={uploadedPhotos}
                  isVisible={showResults}
                />
              )}

              {/* Analysis Pipeline Info (when no results) */}
              {!showResults && (
                <Card className="card-shadow">
                  <CardContent className="p-8">
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="bg-medical-green/10 p-2 rounded-lg">
                        <Shield className="h-6 w-6 text-medical-green" />
                      </div>
                      <h2 className="text-2xl font-semibold">Analysis Pipeline</h2>
                    </div>
                    
                    <div className="space-y-6">
                      <div className="text-center py-8">
                        <div className="w-16 h-16 mx-auto bg-muted rounded-full flex items-center justify-center mb-4">
                          <Brain className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <h3 className="text-lg font-medium text-muted-foreground mb-2">
                          Ready for Clinical Analysis
                        </h3>
                        <p className="text-sm text-muted-foreground mb-4">
                          Upload photos to begin deep learning analysis
                        </p>
                        <Badge variant="outline" className="text-xs">
                          ResNet-50 + 12-Channel Processing
                        </Badge>
                      </div>
                      
                      {/* Analysis Steps Preview */}
                      <div className="space-y-3">
                        <h4 className="font-semibold text-sm">Analysis Pipeline:</h4>
                        <div className="space-y-2 text-sm text-muted-foreground">
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-primary rounded-full"></div>
                            <span>Photo quality validation & enhancement</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-primary rounded-full"></div>
                            <span>ResNet-50 feature extraction</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-primary rounded-full"></div>
                            <span>12-channel photo integration</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-primary rounded-full"></div>
                            <span>Deep CNN classification</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-primary rounded-full"></div>
                            <span>Clinical-grade report generation</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Results Tab */}
          <TabsContent value="results">
            <Card className="card-shadow">
              <CardContent className="p-8 text-center">
                <div className="py-12">
                  <h3 className="text-2xl font-semibold mb-4">Analysis Complete</h3>
                  <p className="text-muted-foreground">
                    Your photos have been processed successfully.
                  </p>
                </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
          </>
        )}

        {/* Information Section */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="text-center card-shadow">
            <CardContent className="p-6">
              <div className="w-12 h-12 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">HIPAA Compliant</h3>
              <p className="text-sm text-muted-foreground">
                All data processing follows strict medical privacy standards
              </p>
            </CardContent>
          </Card>
          
          <Card className="text-center card-shadow">
            <CardContent className="p-6">
              <div className="w-12 h-12 mx-auto bg-medical-green/10 rounded-full flex items-center justify-center mb-4">
                <Brain className="h-6 w-6 text-medical-green" />
              </div>
              <h3 className="font-semibold mb-2">AI-Powered</h3>
              <p className="text-sm text-muted-foreground">
                Deep learning model trained on 5,796 validated patient cases
              </p>
            </CardContent>
          </Card>
          
          <Card className="text-center card-shadow">
            <CardContent className="p-6">
              <div className="w-12 h-12 mx-auto bg-medical-orange/10 rounded-full flex items-center justify-center mb-4">
                <Zap className="h-6 w-6 text-medical-orange" />
              </div>
              <h3 className="font-semibold mb-2">Instant Results</h3>
              <p className="text-sm text-muted-foreground">
                Comprehensive analysis completed in under 60 seconds
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Disclaimer */}
        <div className="mt-8 p-6 bg-muted/30 rounded-lg border border-muted-foreground/20">
          <h4 className="font-semibold mb-2 text-warning">Important Medical Disclaimer</h4>
          <p className="text-sm text-muted-foreground leading-relaxed">
            This analysis tool is intended for research and educational purposes only. Results should not be considered 
            as medical diagnosis or treatment recommendations. Always consult with qualified healthcare professionals 
            for proper medical evaluation, diagnosis, and treatment of cardiovascular conditions. The AI model's 
            predictions are based on facial morphology patterns and should be interpreted in conjunction with 
            traditional clinical assessments.
          </p>
        </div>
      </div>
    </div>
  );
};