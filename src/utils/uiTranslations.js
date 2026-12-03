const LANGUAGE_NAMES = {
  English: {
    English: 'English',
    Hindi: 'Hindi',
    Malayalam: 'Malayalam',
  },
  Hindi: {
    English: 'अंग्रेज़ी (English)',
    Hindi: 'हिंदी (Hindi)',
    Malayalam: 'मलयालम (Malayalam)',
  },
  Malayalam: {
    English: 'ഇംഗ്ലീഷ് (English)',
    Hindi: 'ഹിന്ദി (Hindi)',
    Malayalam: 'മലയാളം (Malayalam)',
  },
}

const UI_TRANSLATIONS = {
  English: {
    navHowItWorks: 'How it works',
    navStaySafe: 'Stay safe',
    navFaq: 'FAQ',
    tabMessage: 'Check a message',
    tabScreenshot: 'Check a screenshot',
    heroTitle: 'Is this message safe?',
    pasteLabel: 'Paste suspicious text or link',
    clear: 'Clear',
    uploadLabel: 'Upload a suspicious screenshot',
    checkNow: 'Check now',
    checking: 'Checking...',
    trySample: 'Try a sample:',
    analyzingTitle: 'Analyzing for scam signals...',
    riskScore: 'Risk Score',
    riskDisclaimer:
      'AI-assisted risk estimate. This score is an indicator, not a verified probability or a guarantee that a message is safe.',
    highlightedRedFlags: 'Highlighted Red Flags',
    noRedFlags: 'No major scam red flags were found in this message.',
    whatToDoNext: 'What To Do Next',
    warnYourFamily: 'Warn Your Family',
    readAloud: 'Read Aloud',
    stopReading: 'Stop Reading',
    copyWarning: 'Copy Warning',
    copied: 'Copied!',
    copyFailed: 'Copy failed',
    shareWhatsApp: 'Share on WhatsApp',
    checkAnother: 'Check Another Message',
    languageMismatchNotice: (originalLangName) =>
      `Interface language changed. This analysis remains in ${originalLangName}. Select your preferred language before starting a new analysis to receive results in that language.`,
  },
  Hindi: {
    navHowItWorks: 'यह कैसे काम करता है',
    navStaySafe: 'सुरक्षित रहें',
    navFaq: 'सवाल-जवाब',
    tabMessage: 'संदेश जाँचें',
    tabScreenshot: 'स्क्रीनशॉट जाँचें',
    heroTitle: 'क्या यह संदेश सुरक्षित है?',
    pasteLabel: 'संदिग्ध संदेश या लिंक पेस्ट करें',
    clear: 'साफ़ करें',
    uploadLabel: 'संदिग्ध स्क्रीनशॉट अपलोड करें',
    checkNow: 'अभी जाँचें',
    checking: 'जाँच हो रही है...',
    trySample: 'नमूना आज़माएँ:',
    analyzingTitle: 'धोखाधड़ी के संकेतों की जाँच हो रही है...',
    riskScore: 'जोखिम स्कोर',
    riskDisclaimer:
      'यह AI-आधारित जोखिम अनुमान है। यह केवल एक संकेतक है, संदेश के सुरक्षित होने की पक्की गारंटी नहीं है।',
    highlightedRedFlags: 'मुख्य चेतावनी संकेत',
    noRedFlags: 'इस संदेश में कोई बड़ा धोखाधड़ी संकेत नहीं मिला।',
    whatToDoNext: 'आगे क्या करें',
    warnYourFamily: 'परिवार को सावधान करें',
    readAloud: 'सुनें',
    stopReading: 'रोकें',
    copyWarning: 'चेतावनी कॉपी करें',
    copied: 'कॉपी हो गया!',
    copyFailed: 'कॉपी विफल',
    shareWhatsApp: 'WhatsApp पर भेजें',
    checkAnother: 'दूसरा संदेश जाँचें',
    languageMismatchNotice: (originalLangName) =>
      `इंटरफ़ेस भाषा बदल दी गई है। यह विश्लेषण ${originalLangName} में ही है। नई जाँच शुरू करने से पहले अपनी पसंदीदा भाषा चुनें ताकि परिणाम उस भाषा में मिलें।`,
  },
  Malayalam: {
    navHowItWorks: 'ഇത് എങ്ങനെ പ്രവർത്തിക്കുന്നു',
    navStaySafe: 'സുരക്ഷിതരായിരിക്കുക',
    navFaq: 'ചോദ്യോത്തരങ്ങൾ',
    tabMessage: 'സന്ദേശം പരിശോധിക്കുക',
    tabScreenshot: 'സ്ക്രീൻഷോട്ട് പരിശോധിക്കുക',
    heroTitle: 'ഈ സന്ദേശം സുരക്ഷിതമാണോ?',
    pasteLabel: 'സംശയാസ്പദമായ സന്ദേശമോ ലിങ്കോ ഒട്ടിക്കുക',
    clear: 'മായ്ക്കുക',
    uploadLabel: 'സംശയാസ്പദമായ സ്ക്രീൻഷോട്ട് അപ്‌ലോഡ് ചെയ്യുക',
    checkNow: 'ഇപ്പോൾ പരിശോധിക്കുക',
    checking: 'പരിശോധിക്കുന്നു...',
    trySample: 'ഉദാഹരണം പരീക്ഷിക്കുക:',
    analyzingTitle: 'തട്ടിപ്പ് സൂചനകൾ പരിശോധിക്കുന്നു...',
    riskScore: 'റിസ്ക് സ്കോർ',
    riskDisclaimer:
      'AI-അധിഷ്ഠിത അപകടസാധ്യതാ വിലയിരുത്തലാണിത്. ഇത് ഒരു സൂചന മാത്രമാണ്; സന്ദേശം പൂർണ്ണമായും സുരക്ഷിതമാണെന്ന ഉറപ്പല്ല.',
    highlightedRedFlags: 'പ്രധാന അപകട സൂചനകൾ',
    noRedFlags: 'ഈ സന്ദേശത്തിൽ വലിയ തട്ടിപ്പ് സൂചനകളൊന്നും കണ്ടെത്തിയില്ല.',
    whatToDoNext: 'അടുത്തതായി ചെയ്യേണ്ടത്',
    warnYourFamily: 'കുടുംബത്തിന് മുന്നറിയിപ്പ് നൽകുക',
    readAloud: 'വായിച്ചു കേൾപ്പിക്കുക',
    stopReading: 'നിർത്തുക',
    copyWarning: 'മുന്നറിയിപ്പ് പകർത്തുക',
    copied: 'പകർത്തി!',
    copyFailed: 'പകർത്തൽ പരാജയപ്പെട്ടു',
    shareWhatsApp: 'WhatsApp-ൽ പങ്കിടുക',
    checkAnother: 'മറ്റൊരു സന്ദേശം പരിശോധിക്കുക',
    languageMismatchNotice: (originalLangName) =>
      `ഇന്റർഫേസ് ഭാഷ മാറ്റി. ഈ വിശകലനം ${originalLangName} ഭാഷയിൽ തന്നെ തുടരുന്നു. ആ ഭാഷയിൽ ഫലം ലഭിക്കാൻ പുതിയ പരിശോധന ആരംഭിക്കുന്നതിന് മുമ്പ് ഇഷ്ടമുള്ള ഭാഷ തിരഞ്ഞെടുക്കുക.`,
  },
}

export function getUiCopy(uiLanguage) {
  return UI_TRANSLATIONS[uiLanguage] || UI_TRANSLATIONS.English
}

export function getLocalizedLanguageName(uiLanguage, targetLanguage) {
  const map = LANGUAGE_NAMES[uiLanguage] || LANGUAGE_NAMES.English
  return map[targetLanguage] || targetLanguage
}
