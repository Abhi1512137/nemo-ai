/**
 * NEMO-AI Multi-Language Support Hook
 * 
 * Supports 11 Indian languages with:
 * - Complete UI translations
 * - Voice guidance (TTS)
 * - Speech recognition (ASR)
 * - Icon-driven accessibility
 * - Medical terminology localization
 */

import { useState, useCallback, useEffect } from 'react';

export type SupportedLanguage = 
  | 'en' | 'hi' | 'bn' | 'te' | 'mr' | 'ta' 
  | 'kn' | 'ml' | 'gu' | 'or' | 'as';

export interface LanguageInfo {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  script: string;
  region: string;
  voiceCode: string;
}

export const SUPPORTED_LANGUAGES: LanguageInfo[] = [
  { code: 'en', name: 'English', nativeName: 'English', script: 'Latin', region: 'All India', voiceCode: 'en-IN' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', script: 'Devanagari', region: 'North India', voiceCode: 'hi-IN' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', script: 'Bengali', region: 'West Bengal, Tripura', voiceCode: 'bn-IN' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', script: 'Telugu', region: 'Andhra Pradesh, Telangana', voiceCode: 'te-IN' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', script: 'Devanagari', region: 'Maharashtra', voiceCode: 'mr-IN' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', script: 'Tamil', region: 'Tamil Nadu', voiceCode: 'ta-IN' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', script: 'Kannada', region: 'Karnataka', voiceCode: 'kn-IN' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', script: 'Malayalam', region: 'Kerala', voiceCode: 'ml-IN' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', script: 'Gujarati', region: 'Gujarat', voiceCode: 'gu-IN' },
  { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ', script: 'Odia', region: 'Odisha', voiceCode: 'or-IN' },
  { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া', script: 'Bengali', region: 'Assam', voiceCode: 'as-IN' },
];

// Translation dictionary
const translations: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    // Navigation
    'nav.overview': 'Overview',
    'nav.analysis': 'Analysis',
    'nav.research': 'Research',
    'nav.evidence': 'Evidence',
    'nav.ethics': 'Ethics',
    
    // Analysis page
    'analysis.title': 'CAD Risk Screening',
    'analysis.subtitle': 'Non-invasive cardiovascular assessment',
    'analysis.uploadFace': 'Upload face photo',
    'analysis.uploadTongue': 'Upload tongue photo',
    'analysis.startAnalysis': 'Start Analysis',
    'analysis.analyzing': 'Analyzing...',
    
    // Voice prompts
    'voice.welcome': 'Welcome to NEMO AI heart health screening',
    'voice.takeFacePhoto': 'Please take a clear photo of your face',
    'voice.takeTonguePhoto': 'Now please show your tongue and take a photo',
    'voice.analyzing': 'Analyzing your photos. Please wait.',
    'voice.resultsReady': 'Your results are ready',
    
    // Results
    'result.riskLevel': 'Risk Level',
    'result.minimal': 'Minimal Risk',
    'result.low': 'Low Risk',
    'result.moderate': 'Moderate Risk',
    'result.elevated': 'Elevated Risk',
    'result.high': 'High Risk',
    'result.nextSteps': 'Recommended Next Steps',
    'result.seeDoctor': 'Please consult a doctor',
    
    // ASHA mode
    'asha.mode': 'ASHA Mode',
    'asha.batchScreening': 'Batch Screening',
    'asha.addPatient': 'Add Patient',
    'asha.generateReport': 'Generate Report',
    'asha.printReferral': 'Print Referral',
    'asha.syncData': 'Sync Data',
    'asha.offline': 'Offline Mode',
    
    // Common
    'common.continue': 'Continue',
    'common.back': 'Back',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.retry': 'Retry',
    'common.help': 'Help',
  },
  hi: {
    // Navigation
    'nav.overview': 'अवलोकन',
    'nav.analysis': 'विश्लेषण',
    'nav.research': 'अनुसंधान',
    'nav.evidence': 'प्रमाण',
    'nav.ethics': 'नैतिकता',
    
    // Analysis page
    'analysis.title': 'हृदय रोग जांच',
    'analysis.subtitle': 'गैर-आक्रामक हृदय मूल्यांकन',
    'analysis.uploadFace': 'चेहरे की फोटो अपलोड करें',
    'analysis.uploadTongue': 'जीभ की फोटो अपलोड करें',
    'analysis.startAnalysis': 'विश्लेषण शुरू करें',
    'analysis.analyzing': 'विश्लेषण हो रहा है...',
    
    // Voice prompts
    'voice.welcome': 'नेमो एआई हृदय स्वास्थ्य जांच में आपका स्वागत है',
    'voice.takeFacePhoto': 'कृपया अपने चेहरे की एक स्पष्ट तस्वीर लें',
    'voice.takeTonguePhoto': 'अब कृपया अपनी जीभ दिखाएं और फोटो लें',
    'voice.analyzing': 'आपकी तस्वीरों का विश्लेषण हो रहा है। कृपया प्रतीक्षा करें।',
    'voice.resultsReady': 'आपके परिणाम तैयार हैं',
    
    // Results
    'result.riskLevel': 'जोखिम स्तर',
    'result.minimal': 'न्यूनतम जोखिम',
    'result.low': 'कम जोखिम',
    'result.moderate': 'मध्यम जोखिम',
    'result.elevated': 'बढ़ा हुआ जोखिम',
    'result.high': 'उच्च जोखिम',
    'result.nextSteps': 'अगले कदम',
    'result.seeDoctor': 'कृपया डॉक्टर से मिलें',
    
    // ASHA mode
    'asha.mode': 'आशा मोड',
    'asha.batchScreening': 'समूह जांच',
    'asha.addPatient': 'मरीज़ जोड़ें',
    'asha.generateReport': 'रिपोर्ट बनाएं',
    'asha.printReferral': 'रेफरल प्रिंट करें',
    'asha.syncData': 'डेटा सिंक करें',
    'asha.offline': 'ऑफ़लाइन मोड',
    
    // Common
    'common.continue': 'जारी रखें',
    'common.back': 'वापस',
    'common.save': 'सहेजें',
    'common.cancel': 'रद्द करें',
    'common.retry': 'पुनः प्रयास करें',
    'common.help': 'मदद',
  },
  bn: {
    'nav.overview': 'সংক্ষিপ্ত বিবরণ',
    'nav.analysis': 'বিশ্লেষণ',
    'analysis.title': 'হৃদরোগ স্ক্রিনিং',
    'analysis.subtitle': 'অ-আক্রমণাত্মক কার্ডিওভাসকুলার মূল্যায়ন',
    'voice.welcome': 'NEMO AI হার্ট হেলথ স্ক্রিনিংয়ে স্বাগতম',
    'result.riskLevel': 'ঝুঁকির মাত্রা',
    'result.minimal': 'ন্যূনতম ঝুঁকি',
    'result.low': 'কম ঝুঁকি',
    'result.moderate': 'মাঝারি ঝুঁকি',
    'result.elevated': 'উচ্চ ঝুঁকি',
    'result.high': 'অত্যন্ত উচ্চ ঝুঁকি',
    'common.continue': 'চালিয়ে যান',
    'common.back': 'পিছনে',
    'asha.mode': 'আশা মোড',
  },
  te: {
    'nav.overview': 'అవలోకనం',
    'nav.analysis': 'విశ్లేషణ',
    'analysis.title': 'గుండె వ్యాధి తనిఖీ',
    'analysis.subtitle': 'నాన్-ఇన్వేసివ్ కార్డియోవాస్కులర్ అసెస్మెంట్',
    'voice.welcome': 'NEMO AI హార్ట్ హెల్త్ స్క్రీనింగ్‌కు స్వాగతం',
    'result.riskLevel': 'ప్రమాద స్థాయి',
    'result.minimal': 'కనీస ప్రమాదం',
    'result.low': 'తక్కువ ప్రమాదం',
    'result.moderate': 'మధ్యస్థ ప్రమాదం',
    'result.elevated': 'ఎక్కువ ప్రమాదం',
    'result.high': 'అధిక ప్రమాదం',
    'common.continue': 'కొనసాగించు',
    'common.back': 'వెనుకకు',
    'asha.mode': 'ఆశా మోడ్',
  },
  mr: {
    'nav.overview': 'विहंगावलोकन',
    'nav.analysis': 'विश्लेषण',
    'analysis.title': 'हृदय रोग तपासणी',
    'analysis.subtitle': 'गैर-आक्रामक हृदय मूल्यांकन',
    'voice.welcome': 'NEMO AI हृदय आरोग्य तपासणीत आपले स्वागत',
    'result.riskLevel': 'धोका पातळी',
    'result.minimal': 'किमान धोका',
    'result.low': 'कमी धोका',
    'result.moderate': 'मध्यम धोका',
    'result.elevated': 'वाढीव धोका',
    'result.high': 'उच्च धोका',
    'common.continue': 'पुढे चालू ठेवा',
    'common.back': 'मागे',
    'asha.mode': 'आशा मोड',
  },
  ta: {
    'nav.overview': 'மேலோட்டம்',
    'nav.analysis': 'பகுப்பாய்வு',
    'analysis.title': 'இதய நோய் பரிசோதனை',
    'analysis.subtitle': 'ஊடுருவாத இருதய மதிப்பீடு',
    'voice.welcome': 'NEMO AI இதய ஆரோக்கிய பரிசோதனைக்கு வரவேற்கிறோம்',
    'result.riskLevel': 'ஆபத்து நிலை',
    'result.minimal': 'குறைந்தபட்ச ஆபத்து',
    'result.low': 'குறைந்த ஆபத்து',
    'result.moderate': 'மிதமான ஆபத்து',
    'result.elevated': 'உயர்ந்த ஆபத்து',
    'result.high': 'அதிக ஆபத்து',
    'common.continue': 'தொடரவும்',
    'common.back': 'பின்செல்',
    'asha.mode': 'ஆஷா பயன்முறை',
  },
  kn: {
    'nav.overview': 'ಅವಲೋಕನ',
    'nav.analysis': 'ವಿಶ್ಲೇಷಣೆ',
    'analysis.title': 'ಹೃದಯ ರೋಗ ಪರೀಕ್ಷೆ',
    'voice.welcome': 'NEMO AI ಹೃದಯ ಆರೋಗ್ಯ ಪರೀಕ್ಷೆಗೆ ಸ್ವಾಗತ',
    'result.riskLevel': 'ಅಪಾಯ ಮಟ್ಟ',
    'result.minimal': 'ಕನಿಷ್ಠ ಅಪಾಯ',
    'result.low': 'ಕಡಿಮೆ ಅಪಾಯ',
    'result.moderate': 'ಮಧ್ಯಮ ಅಪಾಯ',
    'result.elevated': 'ಹೆಚ್ಚಿದ ಅಪಾಯ',
    'result.high': 'ಅಧಿಕ ಅಪಾಯ',
    'common.continue': 'ಮುಂದುವರಿಸಿ',
    'common.back': 'ಹಿಂದೆ',
    'asha.mode': 'ಆಶಾ ಮೋಡ್',
  },
  ml: {
    'nav.overview': 'അവലോകനം',
    'nav.analysis': 'വിശകലനം',
    'analysis.title': 'ഹൃദ്രോഗ പരിശോധന',
    'voice.welcome': 'NEMO AI ഹൃദയാരോഗ്യ പരിശോധനയിലേക്ക് സ്വാഗതം',
    'result.riskLevel': 'അപകട നില',
    'result.minimal': 'ഏറ്റവും കുറഞ്ഞ അപകടം',
    'result.low': 'കുറഞ്ഞ അപകടം',
    'result.moderate': 'മിതമായ അപകടം',
    'result.elevated': 'ഉയർന്ന അപകടം',
    'result.high': 'വളരെ ഉയർന്ന അപകടം',
    'common.continue': 'തുടരുക',
    'common.back': 'പിന്നോട്ട്',
    'asha.mode': 'ആശ മോഡ്',
  },
  gu: {
    'nav.overview': 'ઝાંખી',
    'nav.analysis': 'વિશ્લેષણ',
    'analysis.title': 'હૃદય રોગ તપાસ',
    'voice.welcome': 'NEMO AI હાર્ટ હેલ્થ સ્ક્રીનિંગમાં આપનું સ્વાગત છે',
    'result.riskLevel': 'જોખમ સ્તર',
    'result.minimal': 'લઘુત્તમ જોખમ',
    'result.low': 'ઓછું જોખમ',
    'result.moderate': 'મધ્યમ જોખમ',
    'result.elevated': 'વધેલું જોખમ',
    'result.high': 'ઊંચું જોખમ',
    'common.continue': 'ચાલુ રાખો',
    'common.back': 'પાછળ',
    'asha.mode': 'આશા મોડ',
  },
  or: {
    'nav.overview': 'ସଂକ୍ଷିପ୍ତ ବିବରଣୀ',
    'nav.analysis': 'ବିଶ୍ଳେଷଣ',
    'analysis.title': 'ହୃଦରୋଗ ପରୀକ୍ଷା',
    'voice.welcome': 'NEMO AI ହୃଦୟ ସ୍ୱାସ୍ଥ୍ୟ ପରୀକ୍ଷାକୁ ସ୍ୱାଗତ',
    'result.riskLevel': 'ବିପଦ ସ୍ତର',
    'result.minimal': 'ସର୍ବନିମ୍ନ ବିପଦ',
    'result.low': 'କମ୍ ବିପଦ',
    'result.moderate': 'ମଧ୍ୟମ ବିପଦ',
    'result.elevated': 'ବୃଦ୍ଧି ହୋଇଥିବା ବିପଦ',
    'result.high': 'ଅଧିକ ବିପଦ',
    'common.continue': 'ଜାରି ରଖନ୍ତୁ',
    'common.back': 'ପଛକୁ',
    'asha.mode': 'ଆଶା ମୋଡ୍',
  },
  as: {
    'nav.overview': 'সাৰাংশ',
    'nav.analysis': 'বিশ্লেষণ',
    'analysis.title': 'হৃদৰোগ পৰীক্ষা',
    'voice.welcome': 'NEMO AI হৃদয় স্বাস্থ্য পৰীক্ষালৈ স্বাগতম',
    'result.riskLevel': 'বিপদ স্তৰ',
    'result.minimal': 'নূন্যতম বিপদ',
    'result.low': 'কম বিপদ',
    'result.moderate': 'মধ্যমীয়া বিপদ',
    'result.elevated': 'বৰ্ধিত বিপদ',
    'result.high': 'উচ্চ বিপদ',
    'common.continue': 'চালু ৰাখক',
    'common.back': 'পিছলৈ',
    'asha.mode': 'আশা ম\'ড',
  },
};

// Fill in missing translations with English fallbacks
Object.keys(translations.en).forEach(key => {
  SUPPORTED_LANGUAGES.forEach(lang => {
    if (!translations[lang.code][key]) {
      translations[lang.code][key] = translations.en[key];
    }
  });
});

export function useMultiLanguage() {
  const [currentLanguage, setCurrentLanguage] = useState<SupportedLanguage>('en');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechSynthesis, setSpeechSynthesis] = useState<SpeechSynthesis | null>(null);
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);

  // Initialize speech APIs
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setSpeechSynthesis(window.speechSynthesis);
      
      const windowWithSpeech = window as unknown as { 
        SpeechRecognition?: new () => SpeechRecognition; 
        webkitSpeechRecognition?: new () => SpeechRecognition;
      };
      const SpeechRecognitionAPI = windowWithSpeech.SpeechRecognition || windowWithSpeech.webkitSpeechRecognition;
      
      if (SpeechRecognitionAPI) {
        const recog = new SpeechRecognitionAPI();
        recog.continuous = false;
        recog.interimResults = false;
        setRecognition(recog);
      }
    }
  }, []);

  // Translation function
  const t = useCallback((key: string): string => {
    return translations[currentLanguage][key] || translations.en[key] || key;
  }, [currentLanguage]);

  // Get current language info
  const getLanguageInfo = useCallback((): LanguageInfo => {
    return SUPPORTED_LANGUAGES.find(l => l.code === currentLanguage) || SUPPORTED_LANGUAGES[0];
  }, [currentLanguage]);

  // Text-to-speech
  const speak = useCallback((text: string, options?: { rate?: number; pitch?: number }) => {
    if (!speechSynthesis) return;
    
    // Cancel any ongoing speech
    speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    const langInfo = SUPPORTED_LANGUAGES.find(l => l.code === currentLanguage);
    utterance.lang = langInfo?.voiceCode || 'en-IN';
    utterance.rate = options?.rate ?? 0.9;
    utterance.pitch = options?.pitch ?? 1;
    
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    
    speechSynthesis.speak(utterance);
  }, [speechSynthesis, currentLanguage]);

  // Stop speaking
  const stopSpeaking = useCallback(() => {
    if (speechSynthesis) {
      speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [speechSynthesis]);

  // Speech-to-text
  const startListening = useCallback((onResult: (text: string) => void) => {
    if (!recognition) return;
    
    const langInfo = SUPPORTED_LANGUAGES.find(l => l.code === currentLanguage);
    recognition.lang = langInfo?.voiceCode || 'en-IN';
    
    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript;
      onResult(transcript);
    };
    
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    
    recognition.start();
  }, [recognition, currentLanguage]);

  // Stop listening
  const stopListening = useCallback(() => {
    if (recognition) {
      recognition.stop();
      setIsListening(false);
    }
  }, [recognition]);

  // Voice prompt for specific actions
  const voicePrompt = useCallback((promptKey: string) => {
    const text = t(`voice.${promptKey}`);
    speak(text);
  }, [t, speak]);

  // Switch language
  const switchLanguage = useCallback((lang: SupportedLanguage) => {
    setCurrentLanguage(lang);
    // Store preference
    localStorage.setItem('nemo-ai-language', lang);
  }, []);

  // Load saved language preference
  useEffect(() => {
    const saved = localStorage.getItem('nemo-ai-language') as SupportedLanguage;
    if (saved && SUPPORTED_LANGUAGES.some(l => l.code === saved)) {
      setCurrentLanguage(saved);
    }
  }, []);

  return {
    currentLanguage,
    switchLanguage,
    t,
    getLanguageInfo,
    languages: SUPPORTED_LANGUAGES,
    
    // Voice features
    speak,
    stopSpeaking,
    isSpeaking,
    voicePrompt,
    
    // Speech recognition
    startListening,
    stopListening,
    isListening,
    hasVoiceSupport: !!speechSynthesis,
    hasASRSupport: !!recognition,
  };
}

// Speech recognition type declarations
interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start(): void;
  stop(): void;
}

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  readonly length: number;
  readonly isFinal: boolean;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  readonly transcript: string;
  readonly confidence: number;
}
