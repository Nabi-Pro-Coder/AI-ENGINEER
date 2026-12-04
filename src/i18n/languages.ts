export type SupportedLanguageCode =
  | 'ta-IN'
  | 'en-US'
  | 'hi-IN'
  | 'te-IN'
  | 'ml-IN'
  | 'kn-IN'
  | 'bn-IN'
  | 'mr-IN'
  | 'fr-FR'
  | 'es-ES'
  | 'de-DE'
  | 'ja-JP'
  | 'zh-CN'
  | 'ko-KR'
  | 'ar-SA'
  | 'pt-BR';

export type LearningLanguageMode = 'english_only' | 'tamil_only' | 'bilingual';

export interface LanguageMetadata {
  code: SupportedLanguageCode;
  shortCode: string;
  nativeName: string;
  englishName: string;
  dir: 'ltr' | 'rtl';
  htmlLang: string;
  priorityTier: 'primary' | 'indian' | 'global';
  group?: string;
  fontHint: string;
  sampleGreeting: string;
}

export const SUPPORTED_LANGUAGES: LanguageMetadata[] = [
  {
    code: 'en-US',
    shortCode: 'EN',
    nativeName: 'English',
    englishName: 'English',
    dir: 'ltr',
    htmlLang: 'en',
    priorityTier: 'primary',
    fontHint: "'Plus Jakarta Sans', system-ui, sans-serif",
    sampleGreeting: 'Welcome back to your engineering workspace',
  },
  {
    code: 'ta-IN',
    shortCode: 'தமிழ்',
    nativeName: 'தமிழ்',
    englishName: 'Tamil',
    dir: 'ltr',
    htmlLang: 'ta',
    priorityTier: 'primary',
    fontHint: "'Noto Sans Tamil', 'Plus Jakarta Sans', sans-serif",
    sampleGreeting: 'உங்கள் பொறியியல் கற்றல் தளத்திற்கு வரவேற்கிறோம்',
  },
  {
    code: 'hi-IN',
    shortCode: 'हिन्दी',
    nativeName: 'हिन्दी',
    englishName: 'Hindi',
    dir: 'ltr',
    htmlLang: 'hi',
    priorityTier: 'indian',
    fontHint: "'Noto Sans Devanagari', 'Plus Jakarta Sans', sans-serif",
    sampleGreeting: 'आपके इंजीनियरिंग लर्निंग वर्कस्पेस में स्वागत है',
  },
  {
    code: 'te-IN',
    shortCode: 'తెలుగు',
    nativeName: 'తెలుగు',
    englishName: 'Telugu',
    dir: 'ltr',
    htmlLang: 'te',
    priorityTier: 'indian',
    fontHint: "'Noto Sans Telugu', 'Plus Jakarta Sans', sans-serif",
    sampleGreeting: 'మీ ఇంజనీరింగ్ లెర్నింగ్ వర్క్‌స్పేస్‌కు స్వాగతం',
  },
  {
    code: 'ml-IN',
    shortCode: 'മലയാളം',
    nativeName: 'മലയാളം',
    englishName: 'Malayalam',
    dir: 'ltr',
    htmlLang: 'ml',
    priorityTier: 'indian',
    fontHint: "'Noto Sans Malayalam', 'Plus Jakarta Sans', sans-serif",
    sampleGreeting: 'നിങ്ങളുടെ എഞ്ചിനീയറിംഗ് പഠന ഇടത്തിലേക്ക് സ്വാഗതം',
  },
  {
    code: 'kn-IN',
    shortCode: 'ಕನ್ನಡ',
    nativeName: 'ಕನ್ನಡ',
    englishName: 'Kannada',
    dir: 'ltr',
    htmlLang: 'kn',
    priorityTier: 'indian',
    fontHint: "'Noto Sans Kannada', 'Plus Jakarta Sans', sans-serif",
    sampleGreeting: 'ನಿಮ್ಮ ಎಂಜಿನಿಯರಿಂಗ್ ಕಲಿಕಾ ತಾಣಕ್ಕೆ ಸ್ವಾಗತ',
  },
  {
    code: 'bn-IN',
    shortCode: 'বাংলা',
    nativeName: 'বাংলা',
    englishName: 'Bengali',
    dir: 'ltr',
    htmlLang: 'bn',
    priorityTier: 'indian',
    fontHint: "'Noto Sans Bengali', 'Plus Jakarta Sans', sans-serif",
    sampleGreeting: 'আপনার ইঞ্জিনিয়ারিং লার্নিং ওয়ার্কস্পেসে স্বাগতম',
  },
  {
    code: 'mr-IN',
    shortCode: 'मराठी',
    nativeName: 'मराठी',
    englishName: 'Marathi',
    dir: 'ltr',
    htmlLang: 'mr',
    priorityTier: 'indian',
    fontHint: "'Noto Sans Devanagari', 'Plus Jakarta Sans', sans-serif",
    sampleGreeting: 'तुमच्या अभियांत्रिकी शिक्षण कार्यक्षेत्रात स्वागत आहे',
  },
  {
    code: 'fr-FR',
    shortCode: 'FR',
    nativeName: 'Français',
    englishName: 'French',
    dir: 'ltr',
    htmlLang: 'fr',
    priorityTier: 'global',
    fontHint: "'Plus Jakarta Sans', system-ui, sans-serif",
    sampleGreeting: 'Bienvenue dans votre espace d’ingénierie',
  },
  {
    code: 'es-ES',
    shortCode: 'ES',
    nativeName: 'Español',
    englishName: 'Spanish',
    dir: 'ltr',
    htmlLang: 'es',
    priorityTier: 'global',
    fontHint: "'Plus Jakarta Sans', system-ui, sans-serif",
    sampleGreeting: 'Bienvenido a tu espacio de aprendizaje técnico',
  },
  {
    code: 'de-DE',
    shortCode: 'DE',
    nativeName: 'Deutsch',
    englishName: 'German',
    dir: 'ltr',
    htmlLang: 'de',
    priorityTier: 'global',
    fontHint: "'Plus Jakarta Sans', system-ui, sans-serif",
    sampleGreeting: 'Willkommen in Ihrem Engineering-Arbeitsbereich',
  },
  {
    code: 'ja-JP',
    shortCode: '日本語',
    nativeName: '日本語',
    englishName: 'Japanese',
    dir: 'ltr',
    htmlLang: 'ja',
    priorityTier: 'global',
    fontHint: "'Noto Sans JP', 'Plus Jakarta Sans', sans-serif",
    sampleGreeting: 'エンジニアリング学習ワークスペースへようこそ',
  },
  {
    code: 'zh-CN',
    shortCode: '中文',
    nativeName: '简体中文',
    englishName: 'Chinese',
    dir: 'ltr',
    htmlLang: 'zh-CN',
    priorityTier: 'global',
    fontHint: "'Noto Sans SC', 'Plus Jakarta Sans', sans-serif",
    sampleGreeting: '欢迎来到您的工程学习工作区',
  },
  {
    code: 'ko-KR',
    shortCode: '한국어',
    nativeName: '한국어',
    englishName: 'Korean',
    dir: 'ltr',
    htmlLang: 'ko',
    priorityTier: 'global',
    fontHint: "'Noto Sans KR', 'Plus Jakarta Sans', sans-serif",
    sampleGreeting: '엔지니어링 학습 워크스페이스에 오신 것을 환영합니다',
  },
  {
    code: 'ar-SA',
    shortCode: 'العربية',
    nativeName: 'العربية',
    englishName: 'Arabic',
    dir: 'rtl',
    htmlLang: 'ar',
    priorityTier: 'global',
    fontHint: "'Noto Sans Arabic', 'Plus Jakarta Sans', sans-serif",
    sampleGreeting: 'مرحبًا بك في مساحة التعلم الهندسية الخاصة بك',
  },
  {
    code: 'pt-BR',
    shortCode: 'PT',
    nativeName: 'Português',
    englishName: 'Portuguese',
    dir: 'ltr',
    htmlLang: 'pt',
    priorityTier: 'global',
    fontHint: "'Plus Jakarta Sans', system-ui, sans-serif",
    sampleGreeting: 'Bem-vindo ao seu espaço de engenharia',
  },
];

export const LANGUAGE_MAP: Record<SupportedLanguageCode, LanguageMetadata> = SUPPORTED_LANGUAGES.reduce(
  (acc, item) => {
    acc[item.code] = item;
    return acc;
  },
  {} as Record<SupportedLanguageCode, LanguageMetadata>
);

export function isSupportedLanguageCode(code: unknown): code is SupportedLanguageCode {
  return typeof code === 'string' && code in LANGUAGE_MAP;
}

export function normalizeLanguageCode(code: unknown): SupportedLanguageCode {
  if (isSupportedLanguageCode(code)) return code;
  if (typeof code === 'string') {
    const lower = code.toLowerCase().trim();
    const matched = SUPPORTED_LANGUAGES.find(
      (l) =>
        l.code.toLowerCase() === lower ||
        l.htmlLang.toLowerCase() === lower ||
        l.englishName.toLowerCase() === lower ||
        l.nativeName.toLowerCase() === lower
    );
    if (matched) return matched.code;
  }
  return 'en-US';
}

export interface DetectedLanguageResult {
  code: SupportedLanguageCode;
  confidence: 'high' | 'low';
  scriptLabel: string;
  nativeName?: string;
}

export function detectInputLanguage(text: string): DetectedLanguageResult {
  const sample = (text || '').trim();
  if (!sample) {
    return { code: 'en-US', confidence: 'low', scriptLabel: 'English' };
  }

  if (/[\u0B80-\u0BFF]/.test(sample)) {
    return { code: 'ta-IN', confidence: 'high', scriptLabel: 'தமிழ் (Tamil)' };
  }
  if (/[\u0C00-\u0C7F]/.test(sample)) {
    return { code: 'te-IN', confidence: 'high', scriptLabel: 'తెలుగు (Telugu)' };
  }
  if (/[\u0D00-\u0D7F]/.test(sample)) {
    return { code: 'ml-IN', confidence: 'high', scriptLabel: 'മലയാളം (Malayalam)' };
  }
  if (/[\u0C80-\u0CFF]/.test(sample)) {
    return { code: 'kn-IN', confidence: 'high', scriptLabel: 'ಕನ್ನಡ (Kannada)' };
  }
  if (/[\u0980-\u09FF]/.test(sample)) {
    return { code: 'bn-IN', confidence: 'high', scriptLabel: 'বাংলা (Bengali)' };
  }
  if (/[\u0900-\u097F]/.test(sample)) {
    // Distinguish Marathi heuristics vs Hindi
    if (/(आहे|नाही|माझ्या|कसे|तुम्ही|करतो|म्हणजे)/.test(sample)) {
      return { code: 'mr-IN', confidence: 'high', scriptLabel: 'मराठी (Marathi)' };
    }
    return { code: 'hi-IN', confidence: 'high', scriptLabel: 'हिन्दी (Hindi)' };
  }
  if (/[\u0600-\u06FF]/.test(sample)) {
    return { code: 'ar-SA', confidence: 'high', scriptLabel: 'العربية (Arabic)' };
  }
  if (/[\u3040-\u30FF]/.test(sample)) {
    return { code: 'ja-JP', confidence: 'high', scriptLabel: '日本語 (Japanese)' };
  }
  if (/[\uAC00-\uD7AF]/.test(sample)) {
    return { code: 'ko-KR', confidence: 'high', scriptLabel: '한국어 (Korean)' };
  }
  if (/[\u4E00-\u9FFF]/.test(sample)) {
    return { code: 'zh-CN', confidence: 'high', scriptLabel: '中文 (Chinese)' };
  }

  return { code: 'en-US', confidence: 'low', scriptLabel: 'English' };
}
