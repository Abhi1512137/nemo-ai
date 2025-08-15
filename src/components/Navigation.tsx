import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Heart, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useLanguage } from "@/hooks/useLanguage";
import { useVoiceGuidance } from "@/hooks/useVoiceGuidance";

interface NavigationProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const Navigation = ({ currentPage, onNavigate }: NavigationProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { currentLanguage, changeLanguage, t } = useLanguage();
  const { speak } = useVoiceGuidance();

  const handleVoiceGuidance = () => {
    speak(t('subtitle'), currentLanguage);
  };

  const navItems = [
    { id: "overview", label: t('ui.overview') },
    { id: "analysis", label: t('ui.analysis') },
    { id: "research", label: t('ui.research') },
  ];

  return (
    <nav className="bg-card border-b border-border sticky top-0 z-50 backdrop-blur-sm bg-card/95">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="medical-gradient p-2 rounded-lg">
              <Heart className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg text-foreground">{t('appTitle')}</h1>
              <p className="text-xs text-muted-foreground">{t('subtitle')}</p>
            </div>
          </div>

          {/* Language Selector and Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4">
            <LanguageSelector 
              currentLanguage={currentLanguage}
              onLanguageChange={changeLanguage}
              onVoiceGuidance={handleVoiceGuidance}
            />
            <div className="flex items-center space-x-1">
              {navItems.map((item) => (
                <Button
                  key={item.id}
                  variant={currentPage === item.id ? "default" : "ghost"}
                  onClick={() => onNavigate(item.id)}
                  className="font-medium"
                >
                  {item.label}
                </Button>
              ))}
              <Button className="ml-4 medical-gradient">{t('ui.getStarted')}</Button>
            </div>
          </div>

          {/* Mobile menu button */}
          <Button
            variant="ghost"
            size="sm"
            className="md:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-border">
            <div className="flex flex-col space-y-2">
              <div className="mb-4">
                <LanguageSelector 
                  currentLanguage={currentLanguage}
                  onLanguageChange={changeLanguage}
                  onVoiceGuidance={handleVoiceGuidance}
                />
              </div>
              {navItems.map((item) => (
                <Button
                  key={item.id}
                  variant={currentPage === item.id ? "default" : "ghost"}
                  onClick={() => {
                    onNavigate(item.id);
                    setIsMenuOpen(false);
                  }}
                  className={cn(
                    "justify-start font-medium",
                    currentPage === item.id && "medical-gradient"
                  )}
                >
                  {item.label}
                </Button>
              ))}
              <Button className="medical-gradient mt-2">{t('ui.getStarted')}</Button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};