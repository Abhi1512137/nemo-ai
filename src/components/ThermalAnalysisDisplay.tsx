import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Thermometer, Target, Activity, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface ThermalRegion {
  avgTemp: number;
  variance: number;
}

interface ThermalSignatureAnalysis {
  facialTemperatureMap: {
    forehead: ThermalRegion;
    cheeks: ThermalRegion;
    nose: ThermalRegion;
    chin: ThermalRegion;
    temples: ThermalRegion;
  };
  thermalGradients: {
    verticalGradient: number;
    horizontalGradient: number;
    asymmetryIndex: number;
  };
  circulationMetrics: {
    bloodFlowIndex: number;
    vasodilationPattern: number;
    microvascularDensity: number;
  };
}

interface ThermalAnalysisDisplayProps {
  thermalData: ThermalSignatureAnalysis;
}

export const ThermalAnalysisDisplay = ({ thermalData }: ThermalAnalysisDisplayProps) => {
  const getTempColor = (temp: number): string => {
    if (temp >= 36.5) return "text-red-600 bg-red-50 border-red-200";
    if (temp >= 36.0) return "text-orange-600 bg-orange-50 border-orange-200";
    return "text-blue-600 bg-blue-50 border-blue-200";
  };

  const getHealthMetricColor = (value: number): string => {
    if (value >= 0.85) return "text-green-600";
    if (value >= 0.70) return "text-orange-600";
    return "text-red-600";
  };

  return (
    <Card className="border-2 border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
            <Thermometer className="h-4 w-4 text-white" />
          </div>
          <span>Advanced Thermal Signature Analysis</span>
          <Badge variant="outline" className="ml-auto">
            10mK Precision
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Facial Temperature Map */}
        <div>
          <h4 className="font-semibold mb-4 flex items-center space-x-2">
            <Target className="h-4 w-4" />
            <span>Facial Temperature Mapping</span>
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {Object.entries(thermalData.facialTemperatureMap).map(([region, data]) => (
              <div key={region} className={cn("p-4 rounded-lg border", getTempColor(data.avgTemp))}>
                <div className="text-center">
                  <h5 className="font-medium capitalize mb-2">{region}</h5>
                  <div className="text-2xl font-bold mb-1">
                    {data.avgTemp.toFixed(1)}°C
                  </div>
                  <div className="text-sm opacity-75">
                    ±{data.variance.toFixed(2)}°C
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Thermal Gradients */}
        <div>
          <h4 className="font-semibold mb-4 flex items-center space-x-2">
            <TrendingUp className="h-4 w-4" />
            <span>Thermal Gradient Analysis</span>
          </h4>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Vertical Gradient</span>
                <span className="text-sm font-bold">
                  {thermalData.thermalGradients.verticalGradient.toFixed(2)}°C/cm
                </span>
              </div>
              <Progress 
                value={Math.abs(thermalData.thermalGradients.verticalGradient) * 100} 
                className="h-2" 
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Horizontal Gradient</span>
                <span className="text-sm font-bold">
                  {thermalData.thermalGradients.horizontalGradient.toFixed(2)}°C/cm
                </span>
              </div>
              <Progress 
                value={Math.abs(thermalData.thermalGradients.horizontalGradient) * 100} 
                className="h-2" 
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Asymmetry Index</span>
                <span className={cn("text-sm font-bold", 
                  thermalData.thermalGradients.asymmetryIndex < 0.1 ? "text-green-600" : "text-orange-600"
                )}>
                  {(thermalData.thermalGradients.asymmetryIndex * 100).toFixed(1)}%
                </span>
              </div>
              <Progress 
                value={thermalData.thermalGradients.asymmetryIndex * 100} 
                className="h-2" 
              />
            </div>
          </div>
        </div>

        {/* Circulation Metrics */}
        <div>
          <h4 className="font-semibold mb-4 flex items-center space-x-2">
            <Activity className="h-4 w-4" />
            <span>Microvascular Health Metrics</span>
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <div className={cn("text-2xl font-bold mb-1", 
                getHealthMetricColor(thermalData.circulationMetrics.bloodFlowIndex)
              )}>
                {(thermalData.circulationMetrics.bloodFlowIndex * 100).toFixed(0)}%
              </div>
              <div className="text-sm text-muted-foreground">Blood Flow Index</div>
            </div>
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <div className={cn("text-2xl font-bold mb-1", 
                getHealthMetricColor(thermalData.circulationMetrics.vasodilationPattern)
              )}>
                {(thermalData.circulationMetrics.vasodilationPattern * 100).toFixed(0)}%
              </div>
              <div className="text-sm text-muted-foreground">Vasodilation</div>
            </div>
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <div className={cn("text-2xl font-bold mb-1", 
                getHealthMetricColor(thermalData.circulationMetrics.microvascularDensity)
              )}>
                {(thermalData.circulationMetrics.microvascularDensity * 100).toFixed(0)}%
              </div>
              <div className="text-sm text-muted-foreground">Microvascular Density</div>
            </div>
          </div>
        </div>

        {/* Clinical Interpretation */}
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h5 className="font-semibold text-blue-800 mb-2">Clinical Interpretation</h5>
          <p className="text-sm text-blue-700">
            Thermal analysis shows {thermalData.circulationMetrics.bloodFlowIndex > 0.8 ? 'normal' : 'potentially impaired'} 
            {' '}microvascular function. Asymmetry index of {(thermalData.thermalGradients.asymmetryIndex * 100).toFixed(1)}% 
            {thermalData.thermalGradients.asymmetryIndex < 0.1 ? ' indicates symmetric thermal distribution.' : ' suggests potential vascular asymmetry.'}
          </p>
        </div>
      </CardContent>
    </Card>
  );
};