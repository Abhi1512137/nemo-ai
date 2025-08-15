import { Circle, AlertTriangle, AlertCircle, Heart } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RiskIndicatorProps {
  riskLevel: string;
  riskDescription: string;
  size?: 'sm' | 'md' | 'lg';
}

export const RiskIndicator = ({ riskLevel, riskDescription, size = 'md' }: RiskIndicatorProps) => {
  const getRiskConfig = (risk: string) => {
    const normalizedRisk = risk.toLowerCase();
    
    switch (normalizedRisk) {
      case 'minimal':
      case 'low':
        return {
          color: 'bg-green-500',
          textColor: 'text-green-700',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          icon: Circle,
          label: '🟢 Low Risk',
          animation: ''
        };
      case 'moderate':
        return {
          color: 'bg-yellow-500',
          textColor: 'text-yellow-700',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          icon: AlertTriangle,
          label: '🟡 Moderate Risk',
          animation: ''
        };
      case 'high':
        return {
          color: 'bg-orange-500',
          textColor: 'text-orange-700',
          bgColor: 'bg-orange-50',
          borderColor: 'border-orange-200',
          icon: AlertTriangle,
          label: '🟠 High Risk',
          animation: ''
        };
      case 'critical':
      case 'emergency':
        return {
          color: 'bg-red-500',
          textColor: 'text-red-700',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          icon: AlertCircle,
          label: '🔴 Critical Risk',
          animation: 'animate-pulse'
        };
      default:
        return {
          color: 'bg-green-500',
          textColor: 'text-green-700',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          icon: Circle,
          label: '🟢 Low Risk',
          animation: ''
        };
    }
  };

  const config = getRiskConfig(riskLevel);
  const Icon = config.icon;
  
  const sizeClasses = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6'
  };

  const iconSizes = {
    sm: 'h-6 w-6',
    md: 'h-8 w-8',
    lg: 'h-12 w-12'
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl'
  };

  return (
    <div className={cn(
      "rounded-xl border-2 text-center",
      config.bgColor,
      config.borderColor,
      config.textColor,
      config.animation,
      sizeClasses[size]
    )}>
      <div className="flex flex-col items-center space-y-2">
        {/* Traffic Light Indicator */}
        <div className="flex items-center space-x-3">
          <div className={cn(
            "rounded-full w-6 h-6",
            config.color
          )} />
          <Icon className={cn(iconSizes[size], config.textColor)} />
        </div>
        
        {/* Risk Label */}
        <div className={cn("font-bold", textSizes[size])}>
          {config.label}
        </div>
        
        {/* Simple Description */}
        <div className="text-sm font-medium">
          {riskDescription}
        </div>
      </div>
    </div>
  );
};