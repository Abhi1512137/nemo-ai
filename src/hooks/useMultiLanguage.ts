/**
 * NEMO-AI Multi-Language Support Hook
 * 
 * Supports 11 Indian languages with:
 * - Complete UI translations
 * - Voice guidance (TTS) in selected language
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

// Complete translation dictionary for all 11 languages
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
    'analysis.frontalView': 'Frontal View',
    'analysis.frontalDesc': 'Look directly at the camera',
    'analysis.leftProfile': 'Left Profile (60°)',
    'analysis.leftProfileDesc': 'Turn head 60° to the left',
    'analysis.rightProfile': 'Right Profile (60°)',
    'analysis.rightProfileDesc': 'Turn head 60° to the right',
    'analysis.topView': 'Head Top View',
    'analysis.topViewDesc': 'Tilt head forward to show top',
    'analysis.startAnalysis': 'Start Analysis',
    'analysis.analyzing': 'Analyzing...',
    'analysis.capturePhoto': 'Capture Photo',
    'analysis.uploadPhoto': 'Upload Photo',
    'analysis.retake': 'Retake',
    'analysis.useCamera': 'Use Camera',
    'analysis.uploadFile': 'Upload File',
    
    // Angle guidance
    'angle.frontal': 'Face the camera directly',
    'angle.left60': 'Turn your head 60 degrees to the left. Your ear should be visible.',
    'angle.right60': 'Turn your head 60 degrees to the right. Your ear should be visible.',
    'angle.top': 'Tilt your head forward about 30 degrees to show the top of your head.',
    'angle.guide': 'Angle Guide',
    'angle.degrees': 'degrees',
    
    // Voice prompts
    'voice.welcome': 'Welcome to NEMO AI heart health screening',
    'voice.takeFrontalPhoto': 'Please take a clear photo of your face looking directly at the camera',
    'voice.takeLeftProfile': 'Now please turn your head 60 degrees to the left and take a photo',
    'voice.takeRightProfile': 'Now please turn your head 60 degrees to the right and take a photo',
    'voice.takeTopView': 'Finally, please tilt your head forward and take a photo from above',
    'voice.analyzing': 'Analyzing your photos. Please wait.',
    'voice.resultsReady': 'Your results are ready',
    'voice.photoCapturing': 'Taking photo now',
    
    // Results
    'result.riskLevel': 'Risk Level',
    'result.minimal': 'Minimal Risk',
    'result.low': 'Low Risk',
    'result.moderate': 'Moderate Risk',
    'result.elevated': 'Elevated Risk',
    'result.high': 'High Risk',
    'result.nextSteps': 'Recommended Next Steps',
    'result.seeDoctor': 'Please consult a doctor',
    
    // Common
    'common.continue': 'Continue',
    'common.back': 'Back',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.retry': 'Retry',
    'common.help': 'Help',
    'common.processing': 'Processing...',
    'common.complete': 'Complete',
    'common.photos': 'Photos',
    'common.of': 'of',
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
    'analysis.frontalView': 'सामने का दृश्य',
    'analysis.frontalDesc': 'सीधे कैमरे की ओर देखें',
    'analysis.leftProfile': 'बाईं प्रोफ़ाइल (60°)',
    'analysis.leftProfileDesc': 'सिर को बाईं ओर 60° घुमाएं',
    'analysis.rightProfile': 'दाईं प्रोफ़ाइल (60°)',
    'analysis.rightProfileDesc': 'सिर को दाईं ओर 60° घुमाएं',
    'analysis.topView': 'सिर का ऊपरी दृश्य',
    'analysis.topViewDesc': 'ऊपर दिखाने के लिए सिर आगे झुकाएं',
    'analysis.startAnalysis': 'विश्लेषण शुरू करें',
    'analysis.analyzing': 'विश्लेषण हो रहा है...',
    'analysis.capturePhoto': 'फोटो लें',
    'analysis.uploadPhoto': 'फोटो अपलोड करें',
    'analysis.retake': 'दोबारा लें',
    'analysis.useCamera': 'कैमरा उपयोग करें',
    'analysis.uploadFile': 'फ़ाइल अपलोड करें',
    
    // Angle guidance
    'angle.frontal': 'सीधे कैमरे की ओर देखें',
    'angle.left60': 'अपना सिर बाईं ओर 60 डिग्री घुमाएं। आपका कान दिखना चाहिए।',
    'angle.right60': 'अपना सिर दाईं ओर 60 डिग्री घुमाएं। आपका कान दिखना चाहिए।',
    'angle.top': 'सिर के ऊपर दिखाने के लिए लगभग 30 डिग्री आगे झुकें।',
    'angle.guide': 'कोण मार्गदर्शिका',
    'angle.degrees': 'डिग्री',
    
    // Voice prompts
    'voice.welcome': 'नेमो एआई हृदय स्वास्थ्य जांच में आपका स्वागत है',
    'voice.takeFrontalPhoto': 'कृपया सीधे कैमरे की ओर देखकर अपने चेहरे की स्पष्ट तस्वीर लें',
    'voice.takeLeftProfile': 'अब कृपया अपना सिर बाईं ओर 60 डिग्री घुमाएं और फोटो लें',
    'voice.takeRightProfile': 'अब कृपया अपना सिर दाईं ओर 60 डिग्री घुमाएं और फोटो लें',
    'voice.takeTopView': 'अंत में, कृपया अपना सिर आगे झुकाएं और ऊपर से फोटो लें',
    'voice.analyzing': 'आपकी तस्वीरों का विश्लेषण हो रहा है। कृपया प्रतीक्षा करें।',
    'voice.resultsReady': 'आपके परिणाम तैयार हैं',
    'voice.photoCapturing': 'अभी फोटो ले रहे हैं',
    
    // Results
    'result.riskLevel': 'जोखिम स्तर',
    'result.minimal': 'न्यूनतम जोखिम',
    'result.low': 'कम जोखिम',
    'result.moderate': 'मध्यम जोखिम',
    'result.elevated': 'बढ़ा हुआ जोखिम',
    'result.high': 'उच्च जोखिम',
    'result.nextSteps': 'अगले कदम',
    'result.seeDoctor': 'कृपया डॉक्टर से मिलें',
    
    // Common
    'common.continue': 'जारी रखें',
    'common.back': 'वापस',
    'common.save': 'सहेजें',
    'common.cancel': 'रद्द करें',
    'common.retry': 'पुनः प्रयास करें',
    'common.help': 'मदद',
    'common.processing': 'प्रोसेसिंग...',
    'common.complete': 'पूर्ण',
    'common.photos': 'फोटो',
    'common.of': 'का',
  },
  bn: {
    'nav.overview': 'সংক্ষিপ্ত বিবরণ',
    'nav.analysis': 'বিশ্লেষণ',
    'nav.research': 'গবেষণা',
    'nav.evidence': 'প্রমাণ',
    'nav.ethics': 'নৈতিকতা',
    'analysis.title': 'হৃদরোগ স্ক্রিনিং',
    'analysis.subtitle': 'অ-আক্রমণাত্মক কার্ডিওভাসকুলার মূল্যায়ন',
    'analysis.uploadFace': 'মুখের ছবি আপলোড করুন',
    'analysis.frontalView': 'সামনের দৃশ্য',
    'analysis.frontalDesc': 'সরাসরি ক্যামেরার দিকে তাকান',
    'analysis.leftProfile': 'বাম প্রোফাইল (60°)',
    'analysis.leftProfileDesc': 'মাথা বাম দিকে 60° ঘোরান',
    'analysis.rightProfile': 'ডান প্রোফাইল (60°)',
    'analysis.rightProfileDesc': 'মাথা ডান দিকে 60° ঘোরান',
    'analysis.topView': 'মাথার উপরের দৃশ্য',
    'analysis.topViewDesc': 'উপর দেখাতে মাথা সামনে ঝুঁকান',
    'analysis.startAnalysis': 'বিশ্লেষণ শুরু করুন',
    'analysis.analyzing': 'বিশ্লেষণ করা হচ্ছে...',
    'analysis.capturePhoto': 'ছবি তুলুন',
    'analysis.uploadPhoto': 'ছবি আপলোড করুন',
    'analysis.retake': 'আবার তুলুন',
    'analysis.useCamera': 'ক্যামেরা ব্যবহার করুন',
    'analysis.uploadFile': 'ফাইল আপলোড করুন',
    'angle.frontal': 'সরাসরি ক্যামেরার দিকে মুখ করুন',
    'angle.left60': 'আপনার মাথা বাম দিকে 60 ডিগ্রি ঘোরান। আপনার কান দৃশ্যমান হওয়া উচিত।',
    'angle.right60': 'আপনার মাথা ডান দিকে 60 ডিগ্রি ঘোরান। আপনার কান দৃশ্যমান হওয়া উচিত।',
    'angle.top': 'মাথার উপর দেখাতে প্রায় 30 ডিগ্রি সামনে ঝুঁকুন।',
    'angle.guide': 'কোণ গাইড',
    'angle.degrees': 'ডিগ্রি',
    'voice.welcome': 'NEMO AI হার্ট হেলথ স্ক্রিনিংয়ে স্বাগতম',
    'voice.takeFrontalPhoto': 'দয়া করে সরাসরি ক্যামেরার দিকে তাকিয়ে আপনার মুখের একটি স্পষ্ট ছবি তুলুন',
    'voice.takeLeftProfile': 'এখন দয়া করে আপনার মাথা বাম দিকে 60 ডিগ্রি ঘোরান এবং ছবি তুলুন',
    'voice.takeRightProfile': 'এখন দয়া করে আপনার মাথা ডান দিকে 60 ডিগ্রি ঘোরান এবং ছবি তুলুন',
    'voice.takeTopView': 'শেষে, দয়া করে আপনার মাথা সামনে ঝুঁকান এবং উপর থেকে ছবি তুলুন',
    'voice.analyzing': 'আপনার ছবি বিশ্লেষণ করা হচ্ছে। অনুগ্রহ করে অপেক্ষা করুন।',
    'voice.resultsReady': 'আপনার ফলাফল প্রস্তুত',
    'voice.photoCapturing': 'এখন ছবি তোলা হচ্ছে',
    'result.riskLevel': 'ঝুঁকির মাত্রা',
    'result.minimal': 'ন্যূনতম ঝুঁকি',
    'result.low': 'কম ঝুঁকি',
    'result.moderate': 'মাঝারি ঝুঁকি',
    'result.elevated': 'উচ্চ ঝুঁকি',
    'result.high': 'অত্যন্ত উচ্চ ঝুঁকি',
    'result.nextSteps': 'পরবর্তী পদক্ষেপ',
    'result.seeDoctor': 'অনুগ্রহ করে ডাক্তারের সাথে পরামর্শ করুন',
    'common.continue': 'চালিয়ে যান',
    'common.back': 'পিছনে',
    'common.save': 'সংরক্ষণ করুন',
    'common.cancel': 'বাতিল করুন',
    'common.retry': 'আবার চেষ্টা করুন',
    'common.help': 'সাহায্য',
    'common.processing': 'প্রক্রিয়াকরণ হচ্ছে...',
    'common.complete': 'সম্পূর্ণ',
    'common.photos': 'ছবি',
    'common.of': 'এর',
  },
  te: {
    'nav.overview': 'అవలోకనం',
    'nav.analysis': 'విశ్లేషణ',
    'nav.research': 'పరిశోధన',
    'nav.evidence': 'సాక్ష్యం',
    'nav.ethics': 'నీతి',
    'analysis.title': 'గుండె వ్యాధి తనిఖీ',
    'analysis.subtitle': 'నాన్-ఇన్వేసివ్ కార్డియోవాస్కులర్ అసెస్మెంట్',
    'analysis.uploadFace': 'ముఖ ఫోటో అప్‌లోడ్ చేయండి',
    'analysis.frontalView': 'ముందు వీక్షణ',
    'analysis.frontalDesc': 'నేరుగా కెమెరా వైపు చూడండి',
    'analysis.leftProfile': 'ఎడమ ప్రొఫైల్ (60°)',
    'analysis.leftProfileDesc': 'తలను ఎడమవైపు 60° తిప్పండి',
    'analysis.rightProfile': 'కుడి ప్రొఫైల్ (60°)',
    'analysis.rightProfileDesc': 'తలను కుడివైపు 60° తిప్పండి',
    'analysis.topView': 'తల పై వీక్షణ',
    'analysis.topViewDesc': 'పైభాగం చూపించడానికి తలను ముందుకు వంచండి',
    'analysis.startAnalysis': 'విశ్లేషణ ప్రారంభించండి',
    'analysis.analyzing': 'విశ్లేషణ జరుగుతోంది...',
    'analysis.capturePhoto': 'ఫోటో తీయండి',
    'analysis.uploadPhoto': 'ఫోటో అప్‌లోడ్ చేయండి',
    'analysis.retake': 'మళ్ళీ తీయండి',
    'analysis.useCamera': 'కెమెరా వాడండి',
    'analysis.uploadFile': 'ఫైల్ అప్‌లోడ్ చేయండి',
    'angle.frontal': 'నేరుగా కెమెరా వైపు ముఖం చేయండి',
    'angle.left60': 'మీ తలను ఎడమవైపు 60 డిగ్రీలు తిప్పండి. మీ చెవి కనిపించాలి.',
    'angle.right60': 'మీ తలను కుడివైపు 60 డిగ్రీలు తిప్పండి. మీ చెవి కనిపించాలి.',
    'angle.top': 'తల పైభాగం చూపించడానికి దాదాపు 30 డిగ్రీలు ముందుకు వంచండి.',
    'angle.guide': 'కోణ మార్గదర్శి',
    'angle.degrees': 'డిగ్రీలు',
    'voice.welcome': 'NEMO AI హార్ట్ హెల్త్ స్క్రీనింగ్‌కు స్వాగతం',
    'voice.takeFrontalPhoto': 'దయచేసి నేరుగా కెమెరా వైపు చూస్తూ మీ ముఖం యొక్క స్పష్టమైన ఫోటో తీయండి',
    'voice.takeLeftProfile': 'ఇప్పుడు దయచేసి మీ తలను ఎడమవైపు 60 డిగ్రీలు తిప్పి ఫోటో తీయండి',
    'voice.takeRightProfile': 'ఇప్పుడు దయచేసి మీ తలను కుడివైపు 60 డిగ్రీలు తిప్పి ఫోటో తీయండి',
    'voice.takeTopView': 'చివరగా, దయచేసి మీ తలను ముందుకు వంచి పై నుండి ఫోటో తీయండి',
    'voice.analyzing': 'మీ ఫోటోలను విశ్లేషిస్తోంది. దయచేసి వేచి ఉండండి.',
    'voice.resultsReady': 'మీ ఫలితాలు సిద్ధంగా ఉన్నాయి',
    'voice.photoCapturing': 'ఇప్పుడు ఫోటో తీస్తోంది',
    'result.riskLevel': 'ప్రమాద స్థాయి',
    'result.minimal': 'కనీస ప్రమాదం',
    'result.low': 'తక్కువ ప్రమాదం',
    'result.moderate': 'మధ్యస్థ ప్రమాదం',
    'result.elevated': 'ఎక్కువ ప్రమాదం',
    'result.high': 'అధిక ప్రమాదం',
    'result.nextSteps': 'తదుపరి దశలు',
    'result.seeDoctor': 'దయచేసి వైద్యుడిని సంప్రదించండి',
    'common.continue': 'కొనసాగించు',
    'common.back': 'వెనుకకు',
    'common.save': 'సేవ్ చేయి',
    'common.cancel': 'రద్దు చేయి',
    'common.retry': 'మళ్ళీ ప్రయత్నించు',
    'common.help': 'సహాయం',
    'common.processing': 'ప్రాసెసింగ్...',
    'common.complete': 'పూర్తి',
    'common.photos': 'ఫోటోలు',
    'common.of': 'యొక్క',
  },
  mr: {
    'nav.overview': 'विहंगावलोकन',
    'nav.analysis': 'विश्लेषण',
    'nav.research': 'संशोधन',
    'nav.evidence': 'पुरावा',
    'nav.ethics': 'नीतिशास्त्र',
    'analysis.title': 'हृदय रोग तपासणी',
    'analysis.subtitle': 'गैर-आक्रामक हृदय मूल्यांकन',
    'analysis.uploadFace': 'चेहऱ्याचा फोटो अपलोड करा',
    'analysis.frontalView': 'समोरचा दृश्य',
    'analysis.frontalDesc': 'थेट कॅमेऱ्याकडे पाहा',
    'analysis.leftProfile': 'डावी प्रोफाइल (60°)',
    'analysis.leftProfileDesc': 'डोके डावीकडे 60° वळवा',
    'analysis.rightProfile': 'उजवी प्रोफाइल (60°)',
    'analysis.rightProfileDesc': 'डोके उजवीकडे 60° वळवा',
    'analysis.topView': 'डोक्याचा वरचा दृश्य',
    'analysis.topViewDesc': 'वर दाखवण्यासाठी डोके पुढे झुकवा',
    'analysis.startAnalysis': 'विश्लेषण सुरू करा',
    'analysis.analyzing': 'विश्लेषण करत आहे...',
    'analysis.capturePhoto': 'फोटो काढा',
    'analysis.uploadPhoto': 'फोटो अपलोड करा',
    'analysis.retake': 'पुन्हा काढा',
    'analysis.useCamera': 'कॅमेरा वापरा',
    'analysis.uploadFile': 'फाइल अपलोड करा',
    'angle.frontal': 'थेट कॅमेऱ्याकडे तोंड करा',
    'angle.left60': 'आपले डोके डावीकडे 60 अंश वळवा. तुमचे कान दिसले पाहिजे.',
    'angle.right60': 'आपले डोके उजवीकडे 60 अंश वळवा. तुमचे कान दिसले पाहिजे.',
    'angle.top': 'डोक्याचा वरचा भाग दाखवण्यासाठी सुमारे 30 अंश पुढे झुका.',
    'angle.guide': 'कोन मार्गदर्शक',
    'angle.degrees': 'अंश',
    'voice.welcome': 'NEMO AI हृदय आरोग्य तपासणीत आपले स्वागत',
    'voice.takeFrontalPhoto': 'कृपया थेट कॅमेऱ्याकडे पाहून आपल्या चेहऱ्याचा स्पष्ट फोटो काढा',
    'voice.takeLeftProfile': 'आता कृपया आपले डोके डावीकडे 60 अंश वळवा आणि फोटो काढा',
    'voice.takeRightProfile': 'आता कृपया आपले डोके उजवीकडे 60 अंश वळवा आणि फोटो काढा',
    'voice.takeTopView': 'शेवटी, कृपया आपले डोके पुढे झुकवा आणि वरून फोटो काढा',
    'voice.analyzing': 'तुमच्या फोटोंचे विश्लेषण होत आहे. कृपया प्रतीक्षा करा.',
    'voice.resultsReady': 'तुमचे निकाल तयार आहेत',
    'voice.photoCapturing': 'आता फोटो काढत आहोत',
    'result.riskLevel': 'धोका पातळी',
    'result.minimal': 'किमान धोका',
    'result.low': 'कमी धोका',
    'result.moderate': 'मध्यम धोका',
    'result.elevated': 'वाढीव धोका',
    'result.high': 'उच्च धोका',
    'result.nextSteps': 'पुढील पावले',
    'result.seeDoctor': 'कृपया डॉक्टरांचा सल्ला घ्या',
    'common.continue': 'पुढे चालू ठेवा',
    'common.back': 'मागे',
    'common.save': 'जतन करा',
    'common.cancel': 'रद्द करा',
    'common.retry': 'पुन्हा प्रयत्न करा',
    'common.help': 'मदत',
    'common.processing': 'प्रक्रिया होत आहे...',
    'common.complete': 'पूर्ण',
    'common.photos': 'फोटो',
    'common.of': 'पैकी',
  },
  ta: {
    'nav.overview': 'மேலோட்டம்',
    'nav.analysis': 'பகுப்பாய்வு',
    'nav.research': 'ஆராய்ச்சி',
    'nav.evidence': 'சான்று',
    'nav.ethics': 'நெறிமுறைகள்',
    'analysis.title': 'இதய நோய் பரிசோதனை',
    'analysis.subtitle': 'ஊடுருவாத இருதய மதிப்பீடு',
    'analysis.uploadFace': 'முக புகைப்படம் பதிவேற்றவும்',
    'analysis.frontalView': 'முன் காட்சி',
    'analysis.frontalDesc': 'நேரடியாக கேமராவை பாருங்கள்',
    'analysis.leftProfile': 'இடது சுயவிவரம் (60°)',
    'analysis.leftProfileDesc': 'தலையை இடதுபுறம் 60° திருப்புங்கள்',
    'analysis.rightProfile': 'வலது சுயவிவரம் (60°)',
    'analysis.rightProfileDesc': 'தலையை வலதுபுறம் 60° திருப்புங்கள்',
    'analysis.topView': 'தலை மேல் காட்சி',
    'analysis.topViewDesc': 'மேலே காட்ட தலையை முன்னோக்கி சாய்க்கவும்',
    'analysis.startAnalysis': 'பகுப்பாய்வைத் தொடங்கு',
    'analysis.analyzing': 'பகுப்பாய்வு செய்யப்படுகிறது...',
    'analysis.capturePhoto': 'புகைப்படம் எடுக்கவும்',
    'analysis.uploadPhoto': 'புகைப்படம் பதிவேற்றவும்',
    'analysis.retake': 'மீண்டும் எடுக்கவும்',
    'analysis.useCamera': 'கேமரா பயன்படுத்து',
    'analysis.uploadFile': 'கோப்பு பதிவேற்று',
    'angle.frontal': 'நேரடியாக கேமராவை நோக்கவும்',
    'angle.left60': 'உங்கள் தலையை இடதுபுறம் 60 டிகிரி திருப்புங்கள். உங்கள் காது தெரிய வேண்டும்.',
    'angle.right60': 'உங்கள் தலையை வலதுபுறம் 60 டிகிரி திருப்புங்கள். உங்கள் காது தெரிய வேண்டும்.',
    'angle.top': 'தலையின் மேற்பகுதியைக் காட்ட சுமார் 30 டிகிரி முன்னோக்கி சாய்க்கவும்.',
    'angle.guide': 'கோண வழிகாட்டி',
    'angle.degrees': 'டிகிரி',
    'voice.welcome': 'NEMO AI இதய ஆரோக்கிய பரிசோதனைக்கு வரவேற்கிறோம்',
    'voice.takeFrontalPhoto': 'தயவுசெய்து நேரடியாக கேமராவைப் பார்த்து உங்கள் முகத்தின் தெளிவான புகைப்படத்தை எடுக்கவும்',
    'voice.takeLeftProfile': 'இப்போது தயவுசெய்து உங்கள் தலையை இடதுபுறம் 60 டிகிரி திருப்பி புகைப்படம் எடுக்கவும்',
    'voice.takeRightProfile': 'இப்போது தயவுசெய்து உங்கள் தலையை வலதுபுறம் 60 டிகிரி திருப்பி புகைப்படம் எடுக்கவும்',
    'voice.takeTopView': 'இறுதியாக, தயவுசெய்து உங்கள் தலையை முன்னோக்கி சாய்த்து மேலிருந்து புகைப்படம் எடுக்கவும்',
    'voice.analyzing': 'உங்கள் புகைப்படங்கள் பகுப்பாய்வு செய்யப்படுகின்றன. தயவுசெய்து காத்திருங்கள்.',
    'voice.resultsReady': 'உங்கள் முடிவுகள் தயாராக உள்ளன',
    'voice.photoCapturing': 'இப்போது புகைப்படம் எடுக்கப்படுகிறது',
    'result.riskLevel': 'ஆபத்து நிலை',
    'result.minimal': 'குறைந்தபட்ச ஆபத்து',
    'result.low': 'குறைந்த ஆபத்து',
    'result.moderate': 'மிதமான ஆபத்து',
    'result.elevated': 'உயர்ந்த ஆபத்து',
    'result.high': 'அதிக ஆபத்து',
    'result.nextSteps': 'அடுத்த படிகள்',
    'result.seeDoctor': 'தயவுசெய்து மருத்துவரை அணுகவும்',
    'common.continue': 'தொடரவும்',
    'common.back': 'பின்செல்',
    'common.save': 'சேமி',
    'common.cancel': 'ரத்து செய்',
    'common.retry': 'மீண்டும் முயற்சி செய்',
    'common.help': 'உதவி',
    'common.processing': 'செயலாக்கம்...',
    'common.complete': 'முழுமை',
    'common.photos': 'புகைப்படங்கள்',
    'common.of': 'இல்',
  },
  kn: {
    'nav.overview': 'ಅವಲೋಕನ',
    'nav.analysis': 'ವಿಶ್ಲೇಷಣೆ',
    'nav.research': 'ಸಂಶೋಧನೆ',
    'nav.evidence': 'ಸಾಕ್ಷ್ಯ',
    'nav.ethics': 'ನೈತಿಕತೆ',
    'analysis.title': 'ಹೃದಯ ರೋಗ ಪರೀಕ್ಷೆ',
    'analysis.subtitle': 'ನಾನ್-ಇನ್ವೇಸಿವ್ ಕಾರ್ಡಿಯೋವ್ಯಾಸ್ಕುಲರ್ ಮೌಲ್ಯಮಾಪನ',
    'analysis.uploadFace': 'ಮುಖದ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
    'analysis.frontalView': 'ಮುಂಭಾಗದ ನೋಟ',
    'analysis.frontalDesc': 'ನೇರವಾಗಿ ಕ್ಯಾಮೆರಾ ನೋಡಿ',
    'analysis.leftProfile': 'ಎಡ ಪ್ರೊಫೈಲ್ (60°)',
    'analysis.leftProfileDesc': 'ತಲೆಯನ್ನು ಎಡಕ್ಕೆ 60° ತಿರುಗಿಸಿ',
    'analysis.rightProfile': 'ಬಲ ಪ್ರೊಫೈಲ್ (60°)',
    'analysis.rightProfileDesc': 'ತಲೆಯನ್ನು ಬಲಕ್ಕೆ 60° ತಿರುಗಿಸಿ',
    'analysis.topView': 'ತಲೆಯ ಮೇಲ್ಭಾಗದ ನೋಟ',
    'analysis.topViewDesc': 'ಮೇಲ್ಭಾಗ ತೋರಿಸಲು ತಲೆಯನ್ನು ಮುಂದಕ್ಕೆ ಬಾಗಿಸಿ',
    'analysis.startAnalysis': 'ವಿಶ್ಲೇಷಣೆ ಪ್ರಾರಂಭಿಸಿ',
    'analysis.analyzing': 'ವಿಶ್ಲೇಷಣೆ ನಡೆಯುತ್ತಿದೆ...',
    'analysis.capturePhoto': 'ಫೋಟೋ ತೆಗೆಯಿರಿ',
    'analysis.uploadPhoto': 'ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
    'analysis.retake': 'ಮತ್ತೆ ತೆಗೆಯಿರಿ',
    'analysis.useCamera': 'ಕ್ಯಾಮೆರಾ ಬಳಸಿ',
    'analysis.uploadFile': 'ಫೈಲ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
    'angle.frontal': 'ನೇರವಾಗಿ ಕ್ಯಾಮೆರಾ ಎದುರು ಮುಖ ಮಾಡಿ',
    'angle.left60': 'ನಿಮ್ಮ ತಲೆಯನ್ನು ಎಡಕ್ಕೆ 60 ಡಿಗ್ರಿ ತಿರುಗಿಸಿ. ನಿಮ್ಮ ಕಿವಿ ಕಾಣಬೇಕು.',
    'angle.right60': 'ನಿಮ್ಮ ತಲೆಯನ್ನು ಬಲಕ್ಕೆ 60 ಡಿಗ್ರಿ ತಿರುಗಿಸಿ. ನಿಮ್ಮ ಕಿವಿ ಕಾಣಬೇಕು.',
    'angle.top': 'ತಲೆಯ ಮೇಲ್ಭಾಗ ತೋರಿಸಲು ಸುಮಾರು 30 ಡಿಗ್ರಿ ಮುಂದಕ್ಕೆ ಬಾಗಿ.',
    'angle.guide': 'ಕೋನ ಮಾರ್ಗದರ್ಶಿ',
    'angle.degrees': 'ಡಿಗ್ರಿ',
    'voice.welcome': 'NEMO AI ಹೃದಯ ಆರೋಗ್ಯ ಪರೀಕ್ಷೆಗೆ ಸ್ವಾಗತ',
    'voice.takeFrontalPhoto': 'ದಯವಿಟ್ಟು ನೇರವಾಗಿ ಕ್ಯಾಮೆರಾ ನೋಡಿ ನಿಮ್ಮ ಮುಖದ ಸ್ಪಷ್ಟ ಫೋಟೋ ತೆಗೆಯಿರಿ',
    'voice.takeLeftProfile': 'ಈಗ ದಯವಿಟ್ಟು ನಿಮ್ಮ ತಲೆಯನ್ನು ಎಡಕ್ಕೆ 60 ಡಿಗ್ರಿ ತಿರುಗಿಸಿ ಫೋಟೋ ತೆಗೆಯಿರಿ',
    'voice.takeRightProfile': 'ಈಗ ದಯವಿಟ್ಟು ನಿಮ್ಮ ತಲೆಯನ್ನು ಬಲಕ್ಕೆ 60 ಡಿಗ್ರಿ ತಿರುಗಿಸಿ ಫೋಟೋ ತೆಗೆಯಿರಿ',
    'voice.takeTopView': 'ಕೊನೆಯದಾಗಿ, ದಯವಿಟ್ಟು ನಿಮ್ಮ ತಲೆಯನ್ನು ಮುಂದಕ್ಕೆ ಬಾಗಿಸಿ ಮೇಲಿನಿಂದ ಫೋಟೋ ತೆಗೆಯಿರಿ',
    'voice.analyzing': 'ನಿಮ್ಮ ಫೋಟೋಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ. ದಯವಿಟ್ಟು ನಿರೀಕ್ಷಿಸಿ.',
    'voice.resultsReady': 'ನಿಮ್ಮ ಫಲಿತಾಂಶಗಳು ಸಿದ್ಧವಾಗಿವೆ',
    'voice.photoCapturing': 'ಈಗ ಫೋಟೋ ತೆಗೆಯಲಾಗುತ್ತಿದೆ',
    'result.riskLevel': 'ಅಪಾಯ ಮಟ್ಟ',
    'result.minimal': 'ಕನಿಷ್ಠ ಅಪಾಯ',
    'result.low': 'ಕಡಿಮೆ ಅಪಾಯ',
    'result.moderate': 'ಮಧ್ಯಮ ಅಪಾಯ',
    'result.elevated': 'ಹೆಚ್ಚಿದ ಅಪಾಯ',
    'result.high': 'ಅಧಿಕ ಅಪಾಯ',
    'result.nextSteps': 'ಮುಂದಿನ ಹಂತಗಳು',
    'result.seeDoctor': 'ದಯವಿಟ್ಟು ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ',
    'common.continue': 'ಮುಂದುವರಿಸಿ',
    'common.back': 'ಹಿಂದೆ',
    'common.save': 'ಉಳಿಸಿ',
    'common.cancel': 'ರದ್ದುಮಾಡಿ',
    'common.retry': 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
    'common.help': 'ಸಹಾಯ',
    'common.processing': 'ಪ್ರಕ್ರಿಯೆಯಲ್ಲಿದೆ...',
    'common.complete': 'ಪೂರ್ಣ',
    'common.photos': 'ಫೋಟೋಗಳು',
    'common.of': 'ರಲ್ಲಿ',
  },
  ml: {
    'nav.overview': 'അവലോകനം',
    'nav.analysis': 'വിശകലനം',
    'nav.research': 'ഗവേഷണം',
    'nav.evidence': 'തെളിവ്',
    'nav.ethics': 'നൈതികത',
    'analysis.title': 'ഹൃദ്രോഗ പരിശോധന',
    'analysis.subtitle': 'നോൺ-ഇൻവേസീവ് കാർഡിയോവാസ്കുലർ മൂല്യനിർണ്ണയം',
    'analysis.uploadFace': 'മുഖ ഫോട്ടോ അപ്‌ലോഡ് ചെയ്യുക',
    'analysis.frontalView': 'മുന്നിൽ നിന്നുള്ള കാഴ്ച',
    'analysis.frontalDesc': 'നേരിട്ട് ക്യാമറയിലേക്ക് നോക്കുക',
    'analysis.leftProfile': 'ഇടത് പ്രൊഫൈൽ (60°)',
    'analysis.leftProfileDesc': 'തല ഇടത്തേക്ക് 60° തിരിക്കുക',
    'analysis.rightProfile': 'വലത് പ്രൊഫൈൽ (60°)',
    'analysis.rightProfileDesc': 'തല വലത്തേക്ക് 60° തിരിക്കുക',
    'analysis.topView': 'തലയുടെ മുകളിൽ നിന്നുള്ള കാഴ്ച',
    'analysis.topViewDesc': 'മുകളിൽ കാണിക്കാൻ തല മുന്നോട്ട് ചായ്ക്കുക',
    'analysis.startAnalysis': 'വിശകലനം ആരംഭിക്കുക',
    'analysis.analyzing': 'വിശകലനം നടക്കുന്നു...',
    'analysis.capturePhoto': 'ഫോട്ടോ എടുക്കുക',
    'analysis.uploadPhoto': 'ഫോട്ടോ അപ്‌ലോഡ് ചെയ്യുക',
    'analysis.retake': 'വീണ്ടും എടുക്കുക',
    'analysis.useCamera': 'ക്യാമറ ഉപയോഗിക്കുക',
    'analysis.uploadFile': 'ഫയൽ അപ്‌ലോഡ് ചെയ്യുക',
    'angle.frontal': 'നേരിട്ട് ക്യാമറയിലേക്ക് മുഖം തിരിക്കുക',
    'angle.left60': 'നിങ്ങളുടെ തല ഇടത്തേക്ക് 60 ഡിഗ്രി തിരിക്കുക. നിങ്ങളുടെ ചെവി കാണാം.',
    'angle.right60': 'നിങ്ങളുടെ തല വലത്തേക്ക് 60 ഡിഗ്രി തിരിക്കുക. നിങ്ങളുടെ ചെവി കാണാം.',
    'angle.top': 'തലയുടെ മുകൾഭാഗം കാണിക്കാൻ ഏകദേശം 30 ഡിഗ്രി മുന്നോട്ട് ചായുക.',
    'angle.guide': 'കോൺ ഗൈഡ്',
    'angle.degrees': 'ഡിഗ്രി',
    'voice.welcome': 'NEMO AI ഹൃദയാരോഗ്യ പരിശോധനയിലേക്ക് സ്വാഗതം',
    'voice.takeFrontalPhoto': 'ദയവായി നേരിട്ട് ക്യാമറയിലേക്ക് നോക്കി നിങ്ങളുടെ മുഖത്തിന്റെ വ്യക്തമായ ഫോട്ടോ എടുക്കുക',
    'voice.takeLeftProfile': 'ഇപ്പോൾ ദയവായി നിങ്ങളുടെ തല ഇടത്തേക്ക് 60 ഡിഗ്രി തിരിച്ച് ഫോട്ടോ എടുക്കുക',
    'voice.takeRightProfile': 'ഇപ്പോൾ ദയവായി നിങ്ങളുടെ തല വലത്തേക്ക് 60 ഡിഗ്രി തിരിച്ച് ഫോട്ടോ എടുക്കുക',
    'voice.takeTopView': 'അവസാനമായി, ദയവായി നിങ്ങളുടെ തല മുന്നോട്ട് ചായ്ച്ച് മുകളിൽ നിന്ന് ഫോട്ടോ എടുക്കുക',
    'voice.analyzing': 'നിങ്ങളുടെ ഫോട്ടോകൾ വിശകലനം ചെയ്യുന്നു. ദയവായി കാത്തിരിക്കുക.',
    'voice.resultsReady': 'നിങ്ങളുടെ ഫലങ്ങൾ തയ്യാറാണ്',
    'voice.photoCapturing': 'ഇപ്പോൾ ഫോട്ടോ എടുക്കുന്നു',
    'result.riskLevel': 'അപകട നില',
    'result.minimal': 'ഏറ്റവും കുറഞ്ഞ അപകടം',
    'result.low': 'കുറഞ്ഞ അപകടം',
    'result.moderate': 'മിതമായ അപകടം',
    'result.elevated': 'ഉയർന്ന അപകടം',
    'result.high': 'വളരെ ഉയർന്ന അപകടം',
    'result.nextSteps': 'അടുത്ത ഘട്ടങ്ങൾ',
    'result.seeDoctor': 'ദയവായി ഡോക്ടറെ സമീപിക്കുക',
    'common.continue': 'തുടരുക',
    'common.back': 'പിന്നോട്ട്',
    'common.save': 'സേവ് ചെയ്യുക',
    'common.cancel': 'റദ്ദാക്കുക',
    'common.retry': 'വീണ്ടും ശ്രമിക്കുക',
    'common.help': 'സഹായം',
    'common.processing': 'പ്രോസസ്സ് ചെയ്യുന്നു...',
    'common.complete': 'പൂർത്തിയായി',
    'common.photos': 'ഫോട്ടോകൾ',
    'common.of': 'ൽ',
  },
  gu: {
    'nav.overview': 'ઝાંખી',
    'nav.analysis': 'વિશ્લેષણ',
    'nav.research': 'સંશોધન',
    'nav.evidence': 'પુરાવા',
    'nav.ethics': 'નીતિશાસ્ત્ર',
    'analysis.title': 'હૃદય રોગ તપાસ',
    'analysis.subtitle': 'બિન-આક્રમક કાર્ડિયોવેસ્ક્યુલર મૂલ્યાંકન',
    'analysis.uploadFace': 'ચહેરાનો ફોટો અપલોડ કરો',
    'analysis.frontalView': 'આગળનો દૃશ્ય',
    'analysis.frontalDesc': 'સીધા કેમેરા તરફ જુઓ',
    'analysis.leftProfile': 'ડાબી પ્રોફાઈલ (60°)',
    'analysis.leftProfileDesc': 'માથું ડાબી તરફ 60° ફેરવો',
    'analysis.rightProfile': 'જમણી પ્રોફાઈલ (60°)',
    'analysis.rightProfileDesc': 'માથું જમણી તરફ 60° ફેરવો',
    'analysis.topView': 'માથાનો ઉપરનો દૃશ્ય',
    'analysis.topViewDesc': 'ઉપર બતાવવા માથું આગળ ઝુકાવો',
    'analysis.startAnalysis': 'વિશ્લેષણ શરૂ કરો',
    'analysis.analyzing': 'વિશ્લેષણ થઈ રહ્યું છે...',
    'analysis.capturePhoto': 'ફોટો લો',
    'analysis.uploadPhoto': 'ફોટો અપલોડ કરો',
    'analysis.retake': 'ફરીથી લો',
    'analysis.useCamera': 'કેમેરા વાપરો',
    'analysis.uploadFile': 'ફાઈલ અપલોડ કરો',
    'angle.frontal': 'સીધા કેમેરા તરફ મોં કરો',
    'angle.left60': 'તમારું માથું ડાબી તરફ 60 ડિગ્રી ફેરવો. તમારો કાન દેખાવો જોઈએ.',
    'angle.right60': 'તમારું માથું જમણી તરફ 60 ડિગ્રી ફેરવો. તમારો કાન દેખાવો જોઈએ.',
    'angle.top': 'માથાનો ઉપરનો ભાગ બતાવવા લગભગ 30 ડિગ્રી આગળ ઝુકો.',
    'angle.guide': 'કોણ માર્ગદર્શિકા',
    'angle.degrees': 'ડિગ્રી',
    'voice.welcome': 'NEMO AI હાર્ટ હેલ્થ સ્ક્રીનિંગમાં આપનું સ્વાગત છે',
    'voice.takeFrontalPhoto': 'કૃપા કરીને સીધા કેમેરા તરફ જોઈને તમારા ચહેરાનો સ્પષ્ટ ફોટો લો',
    'voice.takeLeftProfile': 'હવે કૃપા કરીને તમારું માથું ડાબી તરફ 60 ડિગ્રી ફેરવો અને ફોટો લો',
    'voice.takeRightProfile': 'હવે કૃપા કરીને તમારું માથું જમણી તરફ 60 ડિગ્રી ફેરવો અને ફોટો લો',
    'voice.takeTopView': 'છેલ્લે, કૃપા કરીને તમારું માથું આગળ ઝુકાવો અને ઉપરથી ફોટો લો',
    'voice.analyzing': 'તમારા ફોટાનું વિશ્લેષણ થઈ રહ્યું છે. કૃપા કરીને રાહ જુઓ.',
    'voice.resultsReady': 'તમારા પરિણામો તૈયાર છે',
    'voice.photoCapturing': 'હવે ફોટો લેવામાં આવી રહ્યો છે',
    'result.riskLevel': 'જોખમ સ્તર',
    'result.minimal': 'લઘુત્તમ જોખમ',
    'result.low': 'ઓછું જોખમ',
    'result.moderate': 'મધ્યમ જોખમ',
    'result.elevated': 'વધેલું જોખમ',
    'result.high': 'ઊંચું જોખમ',
    'result.nextSteps': 'આગળના પગલાં',
    'result.seeDoctor': 'કૃપા કરીને ડૉક્ટરનો સંપર્ક કરો',
    'common.continue': 'ચાલુ રાખો',
    'common.back': 'પાછળ',
    'common.save': 'સાચવો',
    'common.cancel': 'રદ કરો',
    'common.retry': 'ફરીથી પ્રયાસ કરો',
    'common.help': 'મદદ',
    'common.processing': 'પ્રોસેસિંગ...',
    'common.complete': 'પૂર્ણ',
    'common.photos': 'ફોટા',
    'common.of': 'માંથી',
  },
  or: {
    'nav.overview': 'ସଂକ୍ଷିପ୍ତ ବିବରଣୀ',
    'nav.analysis': 'ବିଶ୍ଳେଷଣ',
    'nav.research': 'ଗବେଷଣା',
    'nav.evidence': 'ପ୍ରମାଣ',
    'nav.ethics': 'ନୈତିକତା',
    'analysis.title': 'ହୃଦରୋଗ ପରୀକ୍ଷା',
    'analysis.subtitle': 'ନନ-ଇନଭେସିଭ୍ କାର୍ଡିଓଭାସ୍କୁଲାର୍ ମୂଲ୍ୟାୟନ',
    'analysis.uploadFace': 'ମୁହଁ ଫଟୋ ଅପଲୋଡ୍ କରନ୍ତୁ',
    'analysis.frontalView': 'ସାମ୍ନା ଦୃଶ୍ୟ',
    'analysis.frontalDesc': 'ସିଧାସଳଖ କ୍ୟାମେରାକୁ ଦେଖନ୍ତୁ',
    'analysis.leftProfile': 'ବାମ ପ୍ରୋଫାଇଲ୍ (60°)',
    'analysis.leftProfileDesc': 'ମୁଣ୍ଡ ବାମକୁ 60° ଘୁରାନ୍ତୁ',
    'analysis.rightProfile': 'ଡାହାଣ ପ୍ରୋଫାଇଲ୍ (60°)',
    'analysis.rightProfileDesc': 'ମୁଣ୍ଡ ଡାହାଣକୁ 60° ଘୁରାନ୍ତୁ',
    'analysis.topView': 'ମୁଣ୍ଡର ଉପର ଦୃଶ୍ୟ',
    'analysis.topViewDesc': 'ଉପର ଦେଖାଇବାକୁ ମୁଣ୍ଡ ଆଗକୁ ଝୁକାନ୍ତୁ',
    'analysis.startAnalysis': 'ବିଶ୍ଳେଷଣ ଆରମ୍ଭ କରନ୍ତୁ',
    'analysis.analyzing': 'ବିଶ୍ଳେଷଣ ହେଉଛି...',
    'analysis.capturePhoto': 'ଫଟୋ ନିଅନ୍ତୁ',
    'analysis.uploadPhoto': 'ଫଟୋ ଅପଲୋଡ୍ କରନ୍ତୁ',
    'analysis.retake': 'ପୁନଃ ନିଅନ୍ତୁ',
    'analysis.useCamera': 'କ୍ୟାମେରା ବ୍ୟବହାର କରନ୍ତୁ',
    'analysis.uploadFile': 'ଫାଇଲ୍ ଅପଲୋଡ୍ କରନ୍ତୁ',
    'angle.frontal': 'ସିଧାସଳଖ କ୍ୟାମେରା ଆଡକୁ ମୁହଁ କରନ୍ତୁ',
    'angle.left60': 'ଆପଣଙ୍କ ମୁଣ୍ଡ ବାମକୁ 60 ଡିଗ୍ରୀ ଘୁରାନ୍ତୁ। ଆପଣଙ୍କ କାନ ଦେଖାଯିବା ଉଚିତ୍।',
    'angle.right60': 'ଆପଣଙ୍କ ମୁଣ୍ଡ ଡାହାଣକୁ 60 ଡିଗ୍ରୀ ଘୁରାନ୍ତୁ। ଆପଣଙ୍କ କାନ ଦେଖାଯିବା ଉଚିତ୍।',
    'angle.top': 'ମୁଣ୍ଡର ଉପର ଭାଗ ଦେଖାଇବାକୁ ପ୍ରାୟ 30 ଡିଗ୍ରୀ ଆଗକୁ ଝୁକନ୍ତୁ।',
    'angle.guide': 'କୋଣ ଗାଇଡ୍',
    'angle.degrees': 'ଡିଗ୍ରୀ',
    'voice.welcome': 'NEMO AI ହୃଦୟ ସ୍ୱାସ୍ଥ୍ୟ ପରୀକ୍ଷାକୁ ସ୍ୱାଗତ',
    'voice.takeFrontalPhoto': 'ଦୟାକରି ସିଧାସଳଖ କ୍ୟାମେରାକୁ ଦେଖି ଆପଣଙ୍କ ମୁହଁର ଏକ ସ୍ପଷ୍ଟ ଫଟୋ ନିଅନ୍ତୁ',
    'voice.takeLeftProfile': 'ବର୍ତ୍ତମାନ ଦୟାକରି ଆପଣଙ୍କ ମୁଣ୍ଡ ବାମକୁ 60 ଡିଗ୍ରୀ ଘୁରାନ୍ତୁ ଏବଂ ଫଟୋ ନିଅନ୍ତୁ',
    'voice.takeRightProfile': 'ବର୍ତ୍ତମାନ ଦୟାକରି ଆପଣଙ୍କ ମୁଣ୍ଡ ଡାହାଣକୁ 60 ଡିଗ୍ରୀ ଘୁରାନ୍ତୁ ଏବଂ ଫଟୋ ନିଅନ୍ତୁ',
    'voice.takeTopView': 'ଶେଷରେ, ଦୟାକରି ଆପଣଙ୍କ ମୁଣ୍ଡ ଆଗକୁ ଝୁକାନ୍ତୁ ଏବଂ ଉପରୁ ଫଟୋ ନିଅନ୍ତୁ',
    'voice.analyzing': 'ଆପଣଙ୍କ ଫଟୋ ବିଶ୍ଳେଷଣ ହେଉଛି। ଦୟାକରି ଅପେକ୍ଷା କରନ୍ତୁ।',
    'voice.resultsReady': 'ଆପଣଙ୍କ ଫଳାଫଳ ପ୍ରସ୍ତୁତ',
    'voice.photoCapturing': 'ବର୍ତ୍ତମାନ ଫଟୋ ନିଆଯାଉଛି',
    'result.riskLevel': 'ବିପଦ ସ୍ତର',
    'result.minimal': 'ସର୍ବନିମ୍ନ ବିପଦ',
    'result.low': 'କମ୍ ବିପଦ',
    'result.moderate': 'ମଧ୍ୟମ ବିପଦ',
    'result.elevated': 'ବୃଦ୍ଧି ହୋଇଥିବା ବିପଦ',
    'result.high': 'ଅଧିକ ବିପଦ',
    'result.nextSteps': 'ପରବର୍ତ୍ତୀ ପଦକ୍ଷେପ',
    'result.seeDoctor': 'ଦୟାକରି ଡାକ୍ତରଙ୍କ ସହ ପରାମର୍ଶ କରନ୍ତୁ',
    'common.continue': 'ଜାରି ରଖନ୍ତୁ',
    'common.back': 'ପଛକୁ',
    'common.save': 'ସେଭ୍ କରନ୍ତୁ',
    'common.cancel': 'ବାତିଲ୍ କରନ୍ତୁ',
    'common.retry': 'ପୁନଃ ଚେଷ୍ଟା କରନ୍ତୁ',
    'common.help': 'ସାହାଯ୍ୟ',
    'common.processing': 'ପ୍ରକ୍ରିୟାକରଣ...',
    'common.complete': 'ସମ୍ପୂର୍ଣ୍ଣ',
    'common.photos': 'ଫଟୋ',
    'common.of': 'ର',
  },
  as: {
    'nav.overview': 'সাৰাংশ',
    'nav.analysis': 'বিশ্লেষণ',
    'nav.research': 'গৱেষণা',
    'nav.evidence': 'প্ৰমাণ',
    'nav.ethics': 'নৈতিকতা',
    'analysis.title': 'হৃদৰোগ পৰীক্ষা',
    'analysis.subtitle': 'অ-আক্ৰমণাত্মক কাৰ্ডিঅ\'ভাস্কুলাৰ মূল্যায়ন',
    'analysis.uploadFace': 'মুখৰ ফটো আপল\'ড কৰক',
    'analysis.frontalView': 'সন্মুখৰ দৃশ্য',
    'analysis.frontalDesc': 'পোনপটীয়াকৈ কেমেৰালৈ চাওক',
    'analysis.leftProfile': 'বাওঁ প্ৰ\'ফাইল (60°)',
    'analysis.leftProfileDesc': 'মূৰটো বাওঁফালে 60° ঘূৰাওক',
    'analysis.rightProfile': 'সোঁ প্ৰ\'ফাইল (60°)',
    'analysis.rightProfileDesc': 'মূৰটো সোঁফালে 60° ঘূৰাওক',
    'analysis.topView': 'মূৰৰ ওপৰৰ দৃশ্য',
    'analysis.topViewDesc': 'ওপৰ দেখুৱাবলৈ মূৰ আগলৈ হেলাওক',
    'analysis.startAnalysis': 'বিশ্লেষণ আৰম্ভ কৰক',
    'analysis.analyzing': 'বিশ্লেষণ হৈ আছে...',
    'analysis.capturePhoto': 'ফটো তোলক',
    'analysis.uploadPhoto': 'ফটো আপল\'ড কৰক',
    'analysis.retake': 'পুনৰ তোলক',
    'analysis.useCamera': 'কেমেৰা ব্যৱহাৰ কৰক',
    'analysis.uploadFile': 'ফাইল আপল\'ড কৰক',
    'angle.frontal': 'পোনপটীয়াকৈ কেমেৰালৈ মুখ কৰক',
    'angle.left60': 'আপোনাৰ মূৰটো বাওঁফালে 60 ডিগ্ৰী ঘূৰাওক। আপোনাৰ কাণ দেখা যাব লাগে।',
    'angle.right60': 'আপোনাৰ মূৰটো সোঁফালে 60 ডিগ্ৰী ঘূৰাওক। আপোনাৰ কাণ দেখা যাব লাগে।',
    'angle.top': 'মূৰৰ ওপৰ অংশ দেখুৱাবলৈ প্ৰায় 30 ডিগ্ৰী আগলৈ হেলাওক।',
    'angle.guide': 'কোণ গাইড',
    'angle.degrees': 'ডিগ্ৰী',
    'voice.welcome': 'NEMO AI হৃদয় স্বাস্থ্য পৰীক্ষালৈ স্বাগতম',
    'voice.takeFrontalPhoto': 'অনুগ্ৰহ কৰি পোনপটীয়াকৈ কেমেৰালৈ চাই আপোনাৰ মুখৰ এখন স্পষ্ট ফটো তোলক',
    'voice.takeLeftProfile': 'এতিয়া অনুগ্ৰহ কৰি আপোনাৰ মূৰটো বাওঁফালে 60 ডিগ্ৰী ঘূৰাওক আৰু ফটো তোলক',
    'voice.takeRightProfile': 'এতিয়া অনুগ্ৰহ কৰি আপোনাৰ মূৰটো সোঁফালে 60 ডিগ্ৰী ঘূৰাওক আৰু ফটো তোলক',
    'voice.takeTopView': 'শেষত, অনুগ্ৰহ কৰি আপোনাৰ মূৰ আগলৈ হেলাওক আৰু ওপৰৰ পৰা ফটো তোলক',
    'voice.analyzing': 'আপোনাৰ ফটো বিশ্লেষণ হৈ আছে। অনুগ্ৰহ কৰি অপেক্ষা কৰক।',
    'voice.resultsReady': 'আপোনাৰ ফলাফল সাজু',
    'voice.photoCapturing': 'এতিয়া ফটো তোলা হৈছে',
    'result.riskLevel': 'বিপদ স্তৰ',
    'result.minimal': 'নূন্যতম বিপদ',
    'result.low': 'কম বিপদ',
    'result.moderate': 'মধ্যমীয়া বিপদ',
    'result.elevated': 'বৰ্ধিত বিপদ',
    'result.high': 'উচ্চ বিপদ',
    'result.nextSteps': 'পৰৱৰ্তী পদক্ষেপ',
    'result.seeDoctor': 'অনুগ্ৰহ কৰি চিকিৎসকৰ সৈতে পৰামৰ্শ কৰক',
    'common.continue': 'চালু ৰাখক',
    'common.back': 'পিছলৈ',
    'common.save': 'সংৰক্ষণ কৰক',
    'common.cancel': 'বাতিল কৰক',
    'common.retry': 'পুনৰ চেষ্টা কৰক',
    'common.help': 'সহায়',
    'common.processing': 'প্ৰক্ৰিয়াকৰণ হৈ আছে...',
    'common.complete': 'সম্পূৰ্ণ',
    'common.photos': 'ফটো',
    'common.of': 'ৰ',
  },
};

// Fill in any missing translations with English fallbacks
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
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);

  // Initialize speech APIs and preload voices
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const synth = window.speechSynthesis;
      setSpeechSynthesis(synth);
      
      // Voices load asynchronously — must listen for voiceschanged
      const loadVoices = () => {
        const voices = synth.getVoices();
        if (voices.length > 0) {
          setAvailableVoices(voices);
          console.log(`[NEMO-AI TTS] Loaded ${voices.length} voices. Indian voices:`,
            voices.filter(v => v.lang.includes('IN') || v.lang.includes('hi') || v.lang.includes('bn') || v.lang.includes('te') || v.lang.includes('ta') || v.lang.includes('mr') || v.lang.includes('kn') || v.lang.includes('ml') || v.lang.includes('gu')).map(v => `${v.name} (${v.lang})`));
        }
      };
      
      // Load immediately (works in Firefox)
      loadVoices();
      // Listen for async load (works in Chrome/Edge)
      synth.addEventListener('voiceschanged', loadVoices);
      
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

      return () => {
        synth.removeEventListener('voiceschanged', loadVoices);
      };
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

  // Text-to-speech in the selected language with robust voice matching
  const speak = useCallback((text: string, options?: { rate?: number; pitch?: number }) => {
    if (!speechSynthesis) return;
    
    // Cancel any ongoing speech
    speechSynthesis.cancel();
    
    // Delay speak slightly after cancel to avoid Chrome race condition
    // where cancel() fires onerror on the new utterance
    setTimeout(() => {
      const utterance = new SpeechSynthesisUtterance(text);
      const langInfo = SUPPORTED_LANGUAGES.find(l => l.code === currentLanguage);
      const voiceCode = langInfo?.voiceCode || 'en-IN';
      const langPrefix = voiceCode.split('-')[0]; // e.g. 'hi', 'bn', 'te'
      
      utterance.lang = voiceCode;
      utterance.rate = options?.rate ?? 0.9;
      utterance.pitch = options?.pitch ?? 1;
      
      // Multi-strategy voice matching using preloaded voices
      const voices = availableVoices.length > 0 ? availableVoices : speechSynthesis.getVoices();
      
      // Strategy 1: Exact match (e.g. 'hi-IN')
      let matchingVoice = voices.find(v => v.lang === voiceCode);
      
      // Strategy 2: Language prefix match (e.g. 'hi')
      if (!matchingVoice) {
        matchingVoice = voices.find(v => v.lang.startsWith(langPrefix + '-') || v.lang === langPrefix);
      }
      
      // Strategy 3: Partial match in voice name (some voices have language name in name field)
      if (!matchingVoice && langInfo) {
        matchingVoice = voices.find(v => 
          v.name.toLowerCase().includes(langInfo.name.toLowerCase())
        );
      }
      
      // Strategy 4: For Indian languages, try Google voices specifically
      if (!matchingVoice) {
        matchingVoice = voices.find(v => 
          v.name.toLowerCase().includes('google') && v.lang.startsWith(langPrefix)
        );
      }
      
      if (matchingVoice) {
        utterance.voice = matchingVoice;
        console.log(`[NEMO-AI TTS] Using voice: ${matchingVoice.name} (${matchingVoice.lang}) for language: ${langInfo?.name}`);
      } else {
        console.warn(`[NEMO-AI TTS] No voice found for ${langInfo?.name} (${voiceCode}). Available: ${voices.length} voices. Setting lang=${voiceCode} — browser will use its default.`);
      }
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = (e) => {
        // Ignore 'interrupted' errors (caused by cancel before new speech)
        const errorEvent = e as SpeechSynthesisErrorEvent;
        if (errorEvent.error !== 'interrupted' && errorEvent.error !== 'canceled') {
          console.warn('[NEMO-AI TTS] Speech error:', errorEvent.error);
        }
        setIsSpeaking(false);
      };
      
      speechSynthesis.speak(utterance);
    }, 100);
  }, [speechSynthesis, currentLanguage, availableVoices]);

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

  // Voice prompt for specific actions (uses translated text)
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
