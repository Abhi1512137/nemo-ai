// Simple medical terms for better understanding
export const medicalTerms = {
  en: {
    'coronary artery disease': 'heart blockage',
    'cardiac insufficiency': 'weak heart',
    'myocardial infarction': 'heart attack',
    'atherosclerosis': 'vessel hardening',
    'hypertension': 'high blood pressure',
    'arrhythmia': 'irregular heartbeat',
    'cardiovascular': 'heart and blood vessels',
    'sensitivity': 'finding disease when present',
    'specificity': 'ruling out disease when absent',
    'auc-roc': 'test accuracy score'
  },
  hi: {
    'coronary artery disease': 'दिल की नलियों में रुकावट',
    'cardiac insufficiency': 'दिल की कमजोरी',
    'myocardial infarction': 'दिल का दौरा',
    'atherosclerosis': 'नसों का सख्त होना',
    'hypertension': 'हाई ब्लड प्रेशर',
    'arrhythmia': 'दिल की अनियमित धड़कन',
    'cardiovascular': 'दिल और खून की नलियां',
    'sensitivity': 'बीमारी को पकड़ने की क्षमता',
    'specificity': 'सही निदान की क्षमता',
    'auc-roc': 'जांच की सटीकता'
  },
  ta: {
    'coronary artery disease': 'இதய குழாய்களில் அடைப்பு',
    'cardiac insufficiency': 'இதய பலவீனம்',
    'myocardial infarction': 'மாரடைப்பு',
    'atherosclerosis': 'குழாய்கள் கடினமாகுதல்',
    'hypertension': 'உயர் ரத்த அழுத்தம்',
    'arrhythmia': 'இதய துடிப்பு சீர்கேடு',
    'cardiovascular': 'இதயம் மற்றும் ரத்த குழாய்கள்',
    'sensitivity': 'நோயைக் கண்டறியும் திறன்',
    'specificity': 'சரியான நோய் கண்டறிதல்',
    'auc-roc': 'பரிசோதனை துல்லியம்'
  }
};

export const getSimpleTerm = (term: string, language: string = 'en'): string => {
  const terms = medicalTerms[language as keyof typeof medicalTerms] || medicalTerms.en;
  return terms[term as keyof typeof terms] || term;
};