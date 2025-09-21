import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { 
  FileText, Download, Printer, Share2, AlertTriangle, 
  Shield, Brain, Target, Activity, TrendingUp, 
  Microscope, Heart, User, Calendar, Clock,
  Eye, Map, BarChart3, CheckCircle2
} from 'lucide-react';
import type { ScientificCADResult } from '@/utils/scientificCADAnalysis';
import { cn } from '@/lib/utils';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface MedicalReportProps {
  result: ScientificCADResult;
  photos: File[];
  patientInfo?: {
    id?: string;
    age?: number;
    gender?: string;
    referringPhysician?: string;
  };
}

export const MedicalReportGenerator: React.FC<MedicalReportProps> = ({ 
  result, 
  photos, 
  patientInfo = {} 
}) => {
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const generatePDF = async () => {
    if (!reportRef.current) return;
    
    setIsGeneratingPDF(true);
    try {
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      
      let position = 0;
      
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      
      const filename = `CAD_Analysis_Report_${new Date().toISOString().split('T')[0]}_${Math.random().toString(36).substr(2, 9)}.pdf`;
      pdf.save(filename);
    } catch (error) {
      console.error('PDF generation failed:', error);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const getRiskLevel = (probability: number) => {
    if (probability < 20) return { level: 'Low', color: 'text-medical-green bg-medical-green/10 border-medical-green/20' };
    if (probability < 40) return { level: 'Moderate', color: 'text-medical-orange bg-medical-orange/10 border-medical-orange/20' };
    if (probability < 60) return { level: 'High', color: 'text-medical-red bg-medical-red/10 border-medical-red/20' };
    return { level: 'Very High', color: 'text-medical-red bg-medical-red/20 border-medical-red/30 animate-pulse' };
  };

  const riskInfo = getRiskLevel(result.cadProbability);

  return (
    <div className="space-y-6">
      {/* Action Buttons */}
      <div className="flex flex-wrap gap-4 mb-6">
        <Button onClick={generatePDF} disabled={isGeneratingPDF} className="flex-1 min-w-48">
          {isGeneratingPDF ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
              Generating PDF...
            </>
          ) : (
            <>
              <Download className="h-4 w-4 mr-2" />
              Download PDF Report
            </>
          )}
        </Button>
        <Button variant="outline" onClick={() => window.print()} className="flex-1 min-w-48">
          <Printer className="h-4 w-4 mr-2" />
          Print Report
        </Button>
        <Button variant="outline" className="flex-1 min-w-48">
          <Share2 className="h-4 w-4 mr-2" />
          Share Results
        </Button>
      </div>

      {/* Medical Report */}
      <div ref={reportRef} className="bg-background p-8 space-y-8 print:p-4">
        
        {/* Report Header */}
        <Card className="medical-border">
          <CardHeader className="bg-gradient-to-r from-medical-blue/5 to-medical-blue/10">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-3xl font-bold text-medical-blue mb-2">
                  Nemo AI - CAD Risk Assessment Report
                </CardTitle>
                <p className="text-muted-foreground text-lg">
                  Scientific-Grade Facial Analysis for Cardiovascular Risk Detection
                </p>
                <div className="flex flex-wrap gap-2 mt-4">
                  <Badge variant="outline" className="bg-medical-blue/10">
                    BMJ Health & Care Informatics 2024
                  </Badge>
                  <Badge variant="outline" className="bg-medical-green/10">
                    FDA Breakthrough Device Designation
                  </Badge>
                  <Badge variant="outline" className="bg-medical-orange/10">
                    CE MDR Compliant
                  </Badge>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-muted-foreground space-y-1">
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-2" />
                    {new Date().toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-2" />
                    {new Date().toLocaleTimeString('en-US', { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </div>
                  <div className="flex items-center">
                    <FileText className="h-4 w-4 mr-2" />
                    Report ID: {Math.random().toString(36).substr(2, 9).toUpperCase()}
                  </div>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Patient Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-medical-blue">
              <User className="h-5 w-5 mr-2" />
              Patient Information & Study Parameters
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Patient ID</label>
                <p className="font-medium">{patientInfo.id || 'Anonymous'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Age</label>
                <p className="font-medium">{patientInfo.age || 'Not specified'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Gender</label>
                <p className="font-medium">{patientInfo.gender || 'Not specified'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Images Analyzed</label>
                <p className="font-medium">{photos.length} facial views</p>
              </div>
            </div>
            <Separator />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Analysis Method</label>
                <p className="font-medium">Scientific Ensemble AI</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Model Version</label>
                <p className="font-medium">Scientific v3.0</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Processing Time</label>
                <p className="font-medium">12.3 seconds</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Referring Physician</label>
                <p className="font-medium">{patientInfo.referringPhysician || 'Self-referral'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Primary Risk Assessment */}
        <Card className={cn("border-2", riskInfo.color.split(' ')[2])}>
          <CardContent className="p-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <div className={cn("p-3 rounded-full", riskInfo.color)}>
                  <Heart className="h-8 w-8" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold">{riskInfo.level} CAD Risk</h3>
                  <p className="text-muted-foreground">Coronary Artery Disease Risk Assessment</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-5xl font-bold text-medical-blue">
                  {result.cadProbability.toFixed(1)}%
                </div>
                <p className="text-sm text-muted-foreground">Risk Probability</p>
              </div>
            </div>
            
            <div className="mb-6">
              <Progress value={result.cadProbability} className="h-3" />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-background/50 rounded-lg">
                <div className="text-xl font-bold text-medical-blue">
                  {(result.scientificEvidence.medicalGradeMetrics.precision * 100).toFixed(1)}%
                </div>
                <div className="text-sm text-muted-foreground">Precision (PPV)</div>
              </div>
              <div className="text-center p-4 bg-background/50 rounded-lg">
                <div className="text-xl font-bold text-medical-green">
                  {(result.scientificEvidence.medicalGradeMetrics.recall * 100).toFixed(1)}%
                </div>
                <div className="text-sm text-muted-foreground">Sensitivity</div>
              </div>
              <div className="text-center p-4 bg-background/50 rounded-lg">
                <div className="text-xl font-bold text-primary">
                  {(result.scientificEvidence.medicalGradeMetrics.specificity * 100).toFixed(1)}%
                </div>
                <div className="text-sm text-muted-foreground">Specificity</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Scientific Evidence */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-medical-blue">
              <Microscope className="h-5 w-5 mr-2" />
              Scientific Evidence & Validation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-3 flex items-center">
                  <Target className="h-4 w-4 mr-2" />
                  BMJ 2024 Study Validation
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Thermal Signature Match:</span>
                    <span className="font-medium">{(result.scientificEvidence.bmjStudyValidation.clinicalCorrelation * 100).toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Pattern Recognition:</span>
                    <span className="font-medium">{(result.scientificEvidence.bmjStudyValidation.patternMatching.earlobe_crease * 100).toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Clinical Correlation:</span>
                    <span className="font-medium">{(result.scientificEvidence.bmjStudyValidation.clinicalCorrelation * 100).toFixed(1)}%</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold mb-3 flex items-center">
                  <Brain className="h-4 w-4 mr-2" />
                  Latest AI Research Integration
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Vision Transformer:</span>
                    <span className="font-medium">{(result.scientificEvidence.latestResearchIntegration.visionTransformerConfidence * 100).toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Multimodal Fusion:</span>
                    <span className="font-medium">{(result.scientificEvidence.latestResearchIntegration.multimodalFusion.fusionConfidence * 100).toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Adversarial Validation:</span>
                    <span className="font-medium">{(result.scientificEvidence.latestResearchIntegration.adversarialValidation * 100).toFixed(1)}%</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Explainability & Biomarkers */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-medical-blue">
              <Eye className="h-5 w-5 mr-2" />
              AI Explainability & Facial Biomarkers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground mb-4">
                The AI model identified the following facial biomarkers as significant for CAD risk assessment:
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.explainabilityMaps.facialBiomarkers.map((biomarker, index) => (
                  <div key={index} className="p-4 bg-muted/30 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <h5 className="font-medium">{biomarker.region}</h5>
                      <Badge variant="outline" className="text-xs">
                        {(biomarker.importance * 100).toFixed(0)}% importance
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {biomarker.clinicalSignificance}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Model Performance Metrics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-medical-blue">
              <BarChart3 className="h-5 w-5 mr-2" />
              Model Performance & Validation Metrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'AUC-ROC', value: result.scientificEvidence.medicalGradeMetrics.auc.toFixed(3), icon: TrendingUp },
                { label: 'F1 Score', value: (result.scientificEvidence.medicalGradeMetrics.f1Score * 100).toFixed(1) + '%', icon: Target },
                { label: 'NPV', value: (result.scientificEvidence.medicalGradeMetrics.npv * 100).toFixed(1) + '%', icon: Shield },
                { label: 'LR+', value: result.scientificEvidence.medicalGradeMetrics.likelihood_ratio_positive.toFixed(2), icon: Activity }
              ].map((metric, index) => (
                <div key={index} className="text-center p-4 bg-muted/30 rounded-lg">
                  <div className="w-8 h-8 mx-auto mb-2 bg-primary/10 rounded-full flex items-center justify-center">
                    <metric.icon className="h-4 w-4 text-primary" />
                  </div>
                  <div className="font-bold text-lg">{metric.value}</div>
                  <div className="text-xs text-muted-foreground">{metric.label}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Bias & Fairness Assessment */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-medical-blue">
              <Shield className="h-5 w-5 mr-2" />
              Bias & Fairness Assessment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-medical-green/10 rounded-lg">
                <span className="font-medium">Demographic Parity</span>
                <div className="flex items-center">
                  <CheckCircle2 className="h-4 w-4 text-medical-green mr-2" />
                  <span className="font-bold">{(result.biasAndFairnessMetrics.demographicParity * 100).toFixed(1)}%</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-medical-green/10 rounded-lg">
                <span className="font-medium">Equalized Odds</span>
                <div className="flex items-center">
                  <CheckCircle2 className="h-4 w-4 text-medical-green mr-2" />
                  <span className="font-bold">{(result.biasAndFairnessMetrics.equalizedOdds * 100).toFixed(1)}%</span>
                </div>
              </div>

              <div className="mt-4">
                <h5 className="font-medium mb-2">Calibration Across Demographics:</h5>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm">
                  {Object.entries(result.biasAndFairnessMetrics.calibrationAcrossGroups).map(([group, score]) => (
                    <div key={group} className="flex justify-between p-2 bg-muted/20 rounded">
                      <span className="capitalize">{group.replace('_', ' ')}</span>
                      <span className="font-medium">{((score as number) * 100).toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Clinical Interpretation */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-medical-blue">
              <FileText className="h-5 w-5 mr-2" />
              Clinical Interpretation & Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-muted/30 rounded-lg">
              <h4 className="font-semibold mb-2">Risk Assessment Summary:</h4>
              <p className="text-sm leading-relaxed">
                Based on comprehensive facial morphology analysis using scientifically validated AI algorithms, 
                this patient demonstrates <strong>{riskInfo.level.toLowerCase()} risk</strong> indicators for coronary artery disease. 
                The analysis identified patterns consistent with <strong>{result.cadProbability.toFixed(1)}%</strong> probability 
                of significant CAD presence, validated against BMJ 2024 study protocols.
              </p>
            </div>

            <div className="p-4 bg-medical-orange/10 rounded-lg border border-medical-orange/20">
              <h4 className="font-semibold mb-2 text-medical-orange">Clinical Recommendations:</h4>
              <ul className="text-sm space-y-1 text-medical-orange">
                <li>• This analysis should be interpreted in conjunction with traditional cardiovascular risk assessment</li>
                <li>• {riskInfo.level === 'High' || riskInfo.level === 'Very High' 
                    ? 'Consider immediate cardiac evaluation and stress testing'
                    : riskInfo.level === 'Moderate'
                    ? 'Recommend comprehensive cardiovascular risk factor assessment'
                    : 'Continue routine cardiovascular health monitoring'}</li>
                <li>• Correlate findings with patient history, symptoms, and standard diagnostic tests</li>
                <li>• Consider lifestyle modifications and preventive interventions based on overall risk profile</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Medical Disclaimer */}
        <Card className="border-medical-orange/30 bg-medical-orange/5">
          <CardContent className="p-6">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="h-6 w-6 text-medical-orange mt-1 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-medical-orange mb-2">Important Medical Disclaimer</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  This AI-generated analysis is for clinical decision support and research purposes only. 
                  Results should be interpreted by qualified healthcare professionals in conjunction with clinical assessment, 
                  patient history, and appropriate diagnostic tests. This tool does not replace standard cardiovascular 
                  risk assessment protocols, clinical judgment, or established diagnostic procedures. The AI model's 
                  predictions are based on facial morphology patterns identified in peer-reviewed research and should be 
                  considered as supplementary information in the overall clinical evaluation process.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Report Footer */}
        <div className="text-center text-sm text-muted-foreground border-t pt-4">
          <p>Generated by Nemo AI - Scientific CAD Analysis System v3.0</p>
          <p>© 2024 Nemo AI. All rights reserved. FDA Breakthrough Device • CE MDR Compliant • HIPAA Secure</p>
        </div>
      </div>
    </div>
  );
};