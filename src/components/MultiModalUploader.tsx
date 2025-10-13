import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Upload, FileText, Activity, Eye, Beaker, TrendingUp, CheckCircle, AlertCircle } from "lucide-react";
import { toast } from "sonner";

interface MultiModalData {
  facialPhotos: File[];
  ecgFile?: File;
  retinaFile?: File;
  labResults?: {
    ldl?: number;
    hdl?: number;
    hba1c?: number;
    troponin?: number;
    bnp?: number;
  };
  priorReports?: string[];
  longitudinalData?: {
    previousAnalysisId?: string;
    previousScore?: number;
  };
}

interface MultiModalUploaderProps {
  onDataComplete: (data: MultiModalData) => void;
  facialPhotos: File[];
}

export const MultiModalUploader = ({ onDataComplete, facialPhotos }: MultiModalUploaderProps) => {
  const [ecgFile, setEcgFile] = useState<File>();
  const [retinaFile, setRetinaFile] = useState<File>();
  const [labResults, setLabResults] = useState({
    ldl: "",
    hdl: "",
    hba1c: "",
    troponin: "",
    bnp: ""
  });

  const handleECGUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setEcgFile(file);
      toast.success("ECG file uploaded");
    }
  };

  const handleRetinaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setRetinaFile(file);
      toast.success("Retinal image uploaded");
    }
  };

  const handleLabChange = (field: string, value: string) => {
    setLabResults(prev => ({ ...prev, [field]: value }));
  };

  const handleContinue = () => {
    const parsedLabs = {
      ldl: labResults.ldl ? parseFloat(labResults.ldl) : undefined,
      hdl: labResults.hdl ? parseFloat(labResults.hdl) : undefined,
      hba1c: labResults.hba1c ? parseFloat(labResults.hba1c) : undefined,
      troponin: labResults.troponin ? parseFloat(labResults.troponin) : undefined,
      bnp: labResults.bnp ? parseFloat(labResults.bnp) : undefined,
    };

    onDataComplete({
      facialPhotos,
      ecgFile,
      retinaFile,
      labResults: parsedLabs,
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Activity className="h-5 w-5 text-primary" />
            <span>Multi-Modal Data Integration</span>
            <Badge variant="secondary">Optional - Improves Accuracy</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* ECG Upload */}
          <div className="space-y-2">
            <Label className="flex items-center space-x-2">
              <Activity className="h-4 w-4" />
              <span>ECG Data (12-Lead or Single-Lead)</span>
            </Label>
            <div className="flex items-center space-x-3">
              <Input
                type="file"
                accept=".pdf,.xml,.txt"
                onChange={handleECGUpload}
                className="flex-1"
              />
              {ecgFile && <CheckCircle className="h-5 w-5 text-green-600" />}
            </div>
            <p className="text-sm text-muted-foreground">
              Supports PDF, XML, or TXT formats. Adding ECG can improve AUC by ~3%.
            </p>
          </div>

          {/* Retinal Image Upload */}
          <div className="space-y-2">
            <Label className="flex items-center space-x-2">
              <Eye className="h-4 w-4" />
              <span>Retinal Fundus Photography</span>
            </Label>
            <div className="flex items-center space-x-3">
              <Input
                type="file"
                accept="image/*"
                onChange={handleRetinaUpload}
                className="flex-1"
              />
              {retinaFile && <CheckCircle className="h-5 w-5 text-green-600" />}
            </div>
            <p className="text-sm text-muted-foreground">
              Retinal vessel analysis provides additional cardiovascular biomarkers.
            </p>
          </div>

          {/* Lab Results */}
          <div className="space-y-4">
            <Label className="flex items-center space-x-2">
              <Beaker className="h-4 w-4" />
              <span>Laboratory Results</span>
            </Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <Label htmlFor="ldl" className="text-xs">LDL (mg/dL)</Label>
                <Input
                  id="ldl"
                  type="number"
                  placeholder="e.g., 140"
                  value={labResults.ldl}
                  onChange={(e) => handleLabChange("ldl", e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="hdl" className="text-xs">HDL (mg/dL)</Label>
                <Input
                  id="hdl"
                  type="number"
                  placeholder="e.g., 45"
                  value={labResults.hdl}
                  onChange={(e) => handleLabChange("hdl", e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="hba1c" className="text-xs">HbA1c (%)</Label>
                <Input
                  id="hba1c"
                  type="number"
                  step="0.1"
                  placeholder="e.g., 6.1"
                  value={labResults.hba1c}
                  onChange={(e) => handleLabChange("hba1c", e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="troponin" className="text-xs">Troponin (ng/mL)</Label>
                <Input
                  id="troponin"
                  type="number"
                  step="0.01"
                  placeholder="e.g., 0.03"
                  value={labResults.troponin}
                  onChange={(e) => handleLabChange("troponin", e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="bnp" className="text-xs">BNP (pg/mL)</Label>
                <Input
                  id="bnp"
                  type="number"
                  placeholder="e.g., 120"
                  value={labResults.bnp}
                  onChange={(e) => handleLabChange("bnp", e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button variant="outline" onClick={() => onDataComplete({ facialPhotos })}>
              Skip - Use Facial Photos Only
            </Button>
            <Button onClick={handleContinue} className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4" />
              <span>Continue with Enhanced Analysis</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
