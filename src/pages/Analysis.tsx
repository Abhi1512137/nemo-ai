import { useState } from "react";
import { DirectCameraCapture } from "@/components/DirectCameraCapture";
import { MaximumStrengthResults } from "@/components/MaximumStrengthResults";
import { PhotoGuidelines } from "@/components/PhotoGuidelines";
import { MedicalIntakeForm, MedicalIntakeData } from "@/components/MedicalIntakeForm";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Brain, Shield, Zap, AlertTriangle, Camera, Volume2, Globe } from "lucide-react";
import { useMultiLanguage, type SupportedLanguage } from "@/hooks/useMultiLanguage";

export const Analysis = () => {
  const { t, currentLanguage, switchLanguage, languages, voicePrompt, isSpeaking } = useMultiLanguage();
  
  const [uploadedPhotos, setUploadedPhotos] = useState<File[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [medicalData, setMedicalData] = useState<MedicalIntakeData | null>(null);
  const [showIntakeForm, setShowIntakeForm] = useState(true);
  const [activeTab, setActiveTab] = useState("upload");
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);

  const handlePhotosComplete = (photos: File[]) => {
    setUploadedPhotos(photos);
    setShowResults(true);
    setActiveTab("results");
    voicePrompt("resultsReady");
  };

  const handleMedicalIntakeComplete = (data: MedicalIntakeData) => {
    setMedicalData(data);
    setShowIntakeForm(false);
    voicePrompt("welcome");
  };

  const handleNewScreening = () => {
    setUploadedPhotos([]);
    setShowResults(false);
    setActiveTab("upload");
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="flex justify-center items-center gap-4 mb-6">
            <div className="bg-primary/10 p-4 rounded-full">
              <Brain className="h-12 w-12 text-primary" />
            </div>
            
            {/* Language selector */}
            <div className="relative">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowLanguageSelector(!showLanguageSelector)}
                className="flex items-center gap-2"
              >
                <Globe className="h-4 w-4" />
                {languages.find(l => l.code === currentLanguage)?.nativeName || 'EN'}
              </Button>
              
              {showLanguageSelector && (
                <Card className="absolute right-0 top-12 z-50 w-48 max-h-64 overflow-y-auto shadow-lg">
                  <CardContent className="p-2">
                    {languages.map(lang => (
                      <Button
                        key={lang.code}
                        variant={currentLanguage === lang.code ? "default" : "ghost"}
                        size="sm"
                        className="w-full justify-start mb-1"
                        onClick={() => {
                          switchLanguage(lang.code as SupportedLanguage);
                          setShowLanguageSelector(false);
                        }}
                      >
                        <span className="mr-2">{lang.nativeName}</span>
                        <span className="text-xs text-muted-foreground">({lang.name})</span>
                      </Button>
                    ))}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
          
          <h1 className="text-3xl lg:text-4xl font-bold mb-4">
            {t('analysis.title')}
          </h1>
          <p className="text-lg text-muted-foreground mb-4 max-w-3xl mx-auto">
            {t('analysis.subtitle')}
          </p>
          <Badge variant="outline" className="text-sm px-3 py-1">
            Rule-Out Screening Tool • Not a Diagnostic
          </Badge>
        </div>
        
        {/* Critical Positioning Banner */}
        <Alert className="mb-8 border-amber-300 bg-amber-50 dark:bg-amber-950/30">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-amber-700 dark:text-amber-300 text-sm">
            <strong>Important:</strong> This tool estimates pre-test probability and prioritizes individuals for further screening. 
            It does not diagnose coronary artery disease. Target population: asymptomatic adults under 60.
          </AlertDescription>
        </Alert>

        {/* Medical Intake Form */}
        {showIntakeForm ? (
          <div className="space-y-6">
            <MedicalIntakeForm onComplete={handleMedicalIntakeComplete} />
          </div>
        ) : (
          <>
            {/* Analysis Flow */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
              <TabsList className="grid w-full grid-cols-3 max-w-md mx-auto">
                <TabsTrigger value="guidelines">{t('angle.guide')}</TabsTrigger>
                <TabsTrigger value="upload">
                  <Camera className="h-4 w-4 mr-2" />
                  {t('analysis.capturePhoto')}
                </TabsTrigger>
                <TabsTrigger value="results">{t('result.riskLevel')}</TabsTrigger>
              </TabsList>

              {/* Photography Guidelines Tab */}
              <TabsContent value="guidelines">
                <Card className="card-shadow">
                  <CardContent className="p-8">
                    <PhotoGuidelines />
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Upload/Capture Tab */}
              <TabsContent value="upload">
                <div className="space-y-8">
                  {/* Direct Camera Capture */}
                  <Card className="card-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-center space-x-3 mb-6">
                        <div className="bg-primary/10 p-2 rounded-lg">
                          <Camera className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <h2 className="text-2xl font-semibold">{t('analysis.capturePhoto')}</h2>
                          <p className="text-sm text-muted-foreground">
                            4 {t('common.photos')} - {t('analysis.frontalView')}, {t('analysis.leftProfile')}, {t('analysis.rightProfile')}, {t('analysis.topView')}
                          </p>
                        </div>
                        {isSpeaking && (
                          <Badge variant="secondary" className="ml-auto">
                            <Volume2 className="h-3 w-3 mr-1 animate-pulse" />
                            Speaking...
                          </Badge>
                        )}
                      </div>
                      
                      <DirectCameraCapture 
                        onPhotosComplete={handlePhotosComplete}
                      />
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Results Tab */}
              <TabsContent value="results">
                {showResults ? (
                  <div className="space-y-6">
                    <MaximumStrengthResults 
                      photos={uploadedPhotos}
                      isVisible={showResults}
                      patientData={medicalData || undefined}
                    />
                    <div className="flex justify-center">
                      <Button
                        variant="outline"
                        onClick={handleNewScreening}
                      >
                        Start New Screening
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Card className="card-shadow">
                    <CardContent className="p-8 text-center">
                      <div className="py-12">
                        <Brain className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-2xl font-semibold mb-4">Ready for Analysis</h3>
                        <p className="text-muted-foreground mb-6">
                          Complete photo capture to view your results
                        </p>
                        <Button onClick={() => setActiveTab("upload")}>
                          <Camera className="h-4 w-4 mr-2" />
                          {t('analysis.capturePhoto')}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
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
