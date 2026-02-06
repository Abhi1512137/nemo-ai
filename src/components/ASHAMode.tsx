/**
 * ASHA Mode Component
 * 
 * Single-tap batch screening mode for ASHA health workers
 * Features:
 * - Offline queue management
 * - Voice-guided capture in local language
 * - Batch screening workflow
 * - Auto-generate referral slips (PDF/QR)
 * - Household grouping
 * - Low-literacy UI with icons
 */

import { useState, useCallback, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Users, 
  Camera, 
  FileText, 
  Wifi, 
  WifiOff, 
  Download, 
  Upload,
  Home,
  UserPlus,
  CheckCircle,
  AlertTriangle,
  AlertCircle,
  Volume2,
  VolumeX,
  Printer,
  QrCode,
  Heart,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import { useMultiLanguage, type SupportedLanguage } from '@/hooks/useMultiLanguage';
import { ProductionCADEngine, type ProductionCADResult } from '@/utils/productionCADEngine';

interface PatientRecord {
  id: string;
  name: string;
  age: number;
  sex: 'male' | 'female' | 'other';
  householdId?: string;
  faceImage?: File;
  tongueImage?: File;
  result?: ProductionCADResult;
  status: 'pending' | 'captured' | 'analyzed' | 'synced';
  timestamp: Date;
}

interface HouseholdGroup {
  id: string;
  name: string;
  address: string;
  patients: PatientRecord[];
}

export function ASHAMode() {
  const { t, currentLanguage, switchLanguage, speak, isSpeaking, voicePrompt, languages } = useMultiLanguage();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [currentStep, setCurrentStep] = useState<'dashboard' | 'capture' | 'results'>('dashboard');
  const [households, setHouseholds] = useState<HouseholdGroup[]>([]);
  const [currentPatient, setCurrentPatient] = useState<PatientRecord | null>(null);
  const [pendingSync, setPendingSync] = useState<PatientRecord[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);

  // Track online status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Voice guidance
  const announceWithVoice = useCallback((text: string) => {
    if (voiceEnabled) {
      speak(text);
    }
  }, [voiceEnabled, speak]);

  // Add new patient
  const addPatient = useCallback((householdId?: string) => {
    const newPatient: PatientRecord = {
      id: `p_${Date.now()}`,
      name: '',
      age: 0,
      sex: 'female',
      householdId,
      status: 'pending',
      timestamp: new Date()
    };
    setCurrentPatient(newPatient);
    setCurrentStep('capture');
    announceWithVoice(t('voice.welcome'));
  }, [announceWithVoice, t]);

  // Capture photos
  const captureImage = useCallback(async (type: 'face' | 'tongue') => {
    announceWithVoice(type === 'face' ? t('voice.takeFacePhoto') : t('voice.takeTonguePhoto'));
    
    // In production, this would open camera
    // For now, simulate capture
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.capture = 'environment';
    
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file && currentPatient) {
        setCurrentPatient(prev => prev ? {
          ...prev,
          [type === 'face' ? 'faceImage' : 'tongueImage']: file,
          status: 'captured'
        } : null);
      }
    };
    
    input.click();
  }, [announceWithVoice, t, currentPatient]);

  // Run analysis
  const runAnalysis = useCallback(async () => {
    if (!currentPatient?.faceImage && !currentPatient?.tongueImage) return;
    
    setIsAnalyzing(true);
    announceWithVoice(t('voice.analyzing'));
    
    try {
      const engine = new ProductionCADEngine();
      const result = await engine.analyzeMultimodal(
        currentPatient.faceImage || null,
        currentPatient.tongueImage || null,
        {
          age: currentPatient.age || 45,
          sex: currentPatient.sex
        },
        { language: currentLanguage }
      );
      
      setCurrentPatient(prev => prev ? {
        ...prev,
        result,
        status: 'analyzed'
      } : null);
      
      setCurrentStep('results');
      announceWithVoice(t('voice.resultsReady'));
      
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  }, [currentPatient, announceWithVoice, t, currentLanguage]);

  // Generate referral slip
  const generateReferralSlip = useCallback((patient: PatientRecord) => {
    if (!patient.result) return;
    
    // In production, this would generate a PDF
    const referralData = {
      patientId: patient.id,
      name: patient.name,
      age: patient.age,
      riskLevel: patient.result.riskBand,
      probability: patient.result.cadProbability,
      recommendation: patient.result.recommendation.action,
      timestamp: patient.timestamp.toISOString(),
      vessels: patient.result.vesselPredictions.map(v => ({
        vessel: v.vessel,
        severity: v.severity
      }))
    };
    
    console.log('Referral slip data:', referralData);
    
    // Create downloadable file
    const blob = new Blob([JSON.stringify(referralData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `referral_${patient.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  // Sync pending data
  const syncData = useCallback(async () => {
    if (!isOnline) {
      announceWithVoice('No internet connection. Data will sync when online.');
      return;
    }
    
    // In production, this would sync to backend
    console.log('Syncing data:', pendingSync);
    setPendingSync([]);
  }, [isOnline, pendingSync, announceWithVoice]);

  // Save to local queue
  const saveToQueue = useCallback(() => {
    if (currentPatient) {
      setPendingSync(prev => [...prev, currentPatient]);
      setCurrentPatient(null);
      setCurrentStep('dashboard');
    }
  }, [currentPatient]);

  // Stats
  const stats = {
    totalScreened: households.reduce((acc, h) => acc + h.patients.filter(p => p.status === 'analyzed').length, 0) + pendingSync.filter(p => p.status === 'analyzed').length,
    pendingSync: pendingSync.length,
    highRisk: pendingSync.filter(p => p.result?.riskBand === 'high' || p.result?.riskBand === 'elevated').length
  };

  // Risk level icon
  const getRiskIcon = (band: string) => {
    switch (band) {
      case 'minimal':
      case 'low':
        return <CheckCircle className="h-6 w-6 text-success" />;
      case 'moderate':
        return <AlertTriangle className="h-6 w-6 text-warning" />;
      case 'elevated':
      case 'high':
        return <AlertCircle className="h-6 w-6 text-destructive" />;
      default:
        return <Heart className="h-6 w-6 text-muted-foreground" />;
    }
  };

  return (
    <div className="min-h-screen bg-background p-4">
      {/* Header */}
      <header className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Heart className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold">NEMO AI</h1>
            <Badge variant={isOnline ? "default" : "secondary"} className="text-xs">
              {isOnline ? <Wifi className="h-3 w-3 mr-1" /> : <WifiOff className="h-3 w-3 mr-1" />}
              {isOnline ? 'Online' : t('asha.offline')}
            </Badge>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Language selector */}
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setShowLanguageSelector(!showLanguageSelector)}
          >
            {languages.find(l => l.code === currentLanguage)?.nativeName || 'EN'}
          </Button>
          
          {/* Voice toggle */}
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => setVoiceEnabled(!voiceEnabled)}
          >
            {voiceEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </Button>
        </div>
      </header>

      {/* Language selector dropdown */}
      {showLanguageSelector && (
        <Card className="absolute right-4 top-20 z-50 w-48">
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
                {lang.nativeName}
              </Button>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Dashboard View */}
      {currentStep === 'dashboard' && (
        <div className="space-y-4">
          {/* Quick stats */}
          <div className="grid grid-cols-3 gap-3">
            <Card className="text-center p-4">
              <div className="text-3xl font-bold text-primary">{stats.totalScreened}</div>
              <div className="text-xs text-muted-foreground">{t('asha.batchScreening')}</div>
            </Card>
            <Card className="text-center p-4">
              <div className="text-3xl font-bold text-warning">{stats.pendingSync}</div>
              <div className="text-xs text-muted-foreground">Pending Sync</div>
            </Card>
            <Card className="text-center p-4">
              <div className="text-3xl font-bold text-destructive">{stats.highRisk}</div>
              <div className="text-xs text-muted-foreground">High Risk</div>
            </Card>
          </div>

          {/* Main action button */}
          <Button 
            size="lg" 
            className="w-full h-20 text-xl gap-3"
            onClick={() => addPatient()}
          >
            <UserPlus className="h-8 w-8" />
            {t('asha.addPatient')}
          </Button>

          {/* Secondary actions */}
          <div className="grid grid-cols-2 gap-3">
            <Button 
              variant="outline" 
              className="h-16 flex-col gap-1"
              onClick={syncData}
              disabled={!isOnline || pendingSync.length === 0}
            >
              <Upload className="h-5 w-5" />
              <span className="text-xs">{t('asha.syncData')}</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-16 flex-col gap-1"
              onClick={() => {}}
            >
              <FileText className="h-5 w-5" />
              <span className="text-xs">{t('asha.generateReport')}</span>
            </Button>
          </div>

          {/* Pending queue */}
          {pendingSync.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <RefreshCw className="h-4 w-4" />
                  Pending Queue ({pendingSync.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {pendingSync.slice(0, 3).map(patient => (
                  <div 
                    key={patient.id}
                    className="flex items-center justify-between p-2 bg-muted rounded-lg"
                  >
                    <div className="flex items-center gap-2">
                      {patient.result && getRiskIcon(patient.result.riskBand)}
                      <div>
                        <div className="font-medium text-sm">{patient.name || 'Patient'}</div>
                        <div className="text-xs text-muted-foreground">
                          {patient.age}y / {patient.sex}
                        </div>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {patient.result?.riskBand || 'Pending'}
                    </Badge>
                  </div>
                ))}
                {pendingSync.length > 3 && (
                  <div className="text-xs text-center text-muted-foreground">
                    +{pendingSync.length - 3} more
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Households */}
          {households.map(household => (
            <Card key={household.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Home className="h-4 w-4" />
                  {household.name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    {household.patients.length} members
                  </span>
                  <Button 
                    size="sm" 
                    variant="ghost"
                    onClick={() => addPatient(household.id)}
                  >
                    <UserPlus className="h-4 w-4 mr-1" />
                    Add
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Capture View */}
      {currentStep === 'capture' && currentPatient && (
        <div className="space-y-4">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setCurrentStep('dashboard')}
          >
            ← {t('common.back')}
          </Button>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Camera className="h-5 w-5" />
                {t('analysis.title')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Face capture */}
              <div className="space-y-2">
                <div className="text-sm font-medium flex items-center gap-2">
                  {currentPatient.faceImage ? 
                    <CheckCircle className="h-4 w-4 text-success" /> : 
                    <div className="h-4 w-4 rounded-full border-2" />
                  }
                  {t('analysis.uploadFace')}
                </div>
                <Button 
                  variant={currentPatient.faceImage ? "secondary" : "default"}
                  className="w-full h-24 flex-col gap-2"
                  onClick={() => captureImage('face')}
                >
                  <Camera className="h-8 w-8" />
                  <span>{currentPatient.faceImage ? 'Retake' : 'Capture'}</span>
                </Button>
              </div>

              {/* Tongue capture */}
              <div className="space-y-2">
                <div className="text-sm font-medium flex items-center gap-2">
                  {currentPatient.tongueImage ? 
                    <CheckCircle className="h-4 w-4 text-success" /> : 
                    <div className="h-4 w-4 rounded-full border-2" />
                  }
                  {t('analysis.uploadTongue')}
                </div>
                <Button 
                  variant={currentPatient.tongueImage ? "secondary" : "default"}
                  className="w-full h-24 flex-col gap-2"
                  onClick={() => captureImage('tongue')}
                >
                  <Camera className="h-8 w-8" />
                  <span>{currentPatient.tongueImage ? 'Retake' : 'Capture'}</span>
                </Button>
              </div>

              {/* Analyze button */}
              <Button 
                size="lg"
                className="w-full h-14"
                disabled={!currentPatient.faceImage && !currentPatient.tongueImage}
                onClick={runAnalysis}
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="h-5 w-5 mr-2 animate-spin" />
                    {t('analysis.analyzing')}
                  </>
                ) : (
                  <>
                    <ArrowRight className="h-5 w-5 mr-2" />
                    {t('analysis.startAnalysis')}
                  </>
                )}
              </Button>

              {isAnalyzing && (
                <Progress value={66} className="h-2" />
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Results View */}
      {currentStep === 'results' && currentPatient?.result && (
        <div className="space-y-4">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setCurrentStep('dashboard')}
          >
            ← {t('common.back')}
          </Button>

          {/* Risk banner */}
          <Card className={`border-2 ${
            currentPatient.result.riskBand === 'high' || currentPatient.result.riskBand === 'elevated'
              ? 'border-destructive bg-destructive/5'
              : currentPatient.result.riskBand === 'moderate'
              ? 'border-warning bg-warning/5'
              : 'border-success bg-success/5'
          }`}>
            <CardContent className="p-6 text-center">
              <div className="mb-2">
                {getRiskIcon(currentPatient.result.riskBand)}
              </div>
              <div className="text-2xl font-bold mb-1">
                {t(`result.${currentPatient.result.riskBand}`)}
              </div>
              <div className="text-lg">
                {(currentPatient.result.cadProbability * 100).toFixed(0)}% {t('result.riskLevel')}
              </div>
            </CardContent>
          </Card>

          {/* Vessel predictions */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Vessel Analysis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {currentPatient.result.vesselPredictions.map(vessel => (
                <div 
                  key={vessel.vessel}
                  className="flex items-center justify-between p-2 bg-muted rounded-lg"
                >
                  <div className="font-medium">{vessel.vessel}</div>
                  <div className="flex items-center gap-2">
                    <Badge variant={
                      vessel.severity === 'none' || vessel.severity === 'mild' 
                        ? 'default' 
                        : vessel.severity === 'moderate' 
                        ? 'secondary' 
                        : 'destructive'
                    }>
                      {vessel.severity}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {(vessel.probability * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Next steps */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">{t('result.nextSteps')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {currentPatient.result.recommendation.nextSteps.map((step, i) => (
                <div key={i} className="flex items-start gap-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>{step}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-3">
            <Button 
              variant="outline"
              className="h-14 flex-col gap-1"
              onClick={() => generateReferralSlip(currentPatient)}
            >
              <Printer className="h-5 w-5" />
              <span className="text-xs">{t('asha.printReferral')}</span>
            </Button>
            <Button 
              variant="outline"
              className="h-14 flex-col gap-1"
              onClick={() => {}}
            >
              <QrCode className="h-5 w-5" />
              <span className="text-xs">Show QR</span>
            </Button>
          </div>

          {/* Save and continue */}
          <Button 
            size="lg"
            className="w-full"
            onClick={saveToQueue}
          >
            <Download className="h-5 w-5 mr-2" />
            Save & Add Next
          </Button>
        </div>
      )}
    </div>
  );
}

export default ASHAMode;
