import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Globe, Volume2 } from 'lucide-react';
import { languages, type Language } from '@/utils/languages';

interface LanguageSelectorProps {
  currentLanguage: Language;
  onLanguageChange: (language: Language) => void;
  onVoiceGuidance?: () => void;
}

export const LanguageSelector = ({ 
  currentLanguage, 
  onLanguageChange, 
  onVoiceGuidance 
}: LanguageSelectorProps) => {
  return (
    <div className="flex items-center gap-2">
      <Select value={currentLanguage} onValueChange={onLanguageChange}>
        <SelectTrigger className="w-auto min-w-[120px]">
          <Globe className="h-4 w-4 mr-2" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(languages).map(([code, name]) => (
            <SelectItem key={code} value={code}>
              {name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      
      {onVoiceGuidance && (
        <Button
          variant="outline"
          size="sm"
          onClick={onVoiceGuidance}
          className="flex items-center gap-2"
        >
          <Volume2 className="h-4 w-4" />
          🔊
        </Button>
      )}
    </div>
  );
};