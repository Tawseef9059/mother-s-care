import { LanguageCode } from '../types';

export interface LanguageOption {
  code: LanguageCode;
  nativeLabel: string;
  englishName: string;
  speechLocale: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeLabel: 'English', englishName: 'English', speechLocale: 'en-IN' },
  { code: 'hi', nativeLabel: 'हिन्दी', englishName: 'Hindi', speechLocale: 'hi-IN' },
  { code: 'ta', nativeLabel: 'தமிழ்', englishName: 'Tamil', speechLocale: 'ta-IN' },
  { code: 'te', nativeLabel: 'తెలుగు', englishName: 'Telugu', speechLocale: 'te-IN' },
  { code: 'bn', nativeLabel: 'বাংলা', englishName: 'Bengali', speechLocale: 'bn-IN' },
  { code: 'mr', nativeLabel: 'मराठी', englishName: 'Marathi', speechLocale: 'mr-IN' },
];

export interface LocaleStrings {
  brandName: string;
  chooseDuty: string;
  motherRole: string;
  ashaRole: string;
  weekLabel: string;
  switchDuty: string;
  healthcareCardTitle: string;
  healthcareCardSubtitle: string;
  reportsTab: string;
  recordsTab: string;
  uploadDoc: string;
  listenSummary: string;
  appointmentsTitle: string;
  appointmentsSubtitle: string;
  tapToSpeak: string;
  voiceGreeting: string;
  voiceListening: string;
  voiceConfirmPrompt: string;
  voiceEditPlaceholder: string;
  confirmSend: string;
  speakAgain: string;
  voiceProcessing: string;
  voiceReplyLabel: string;
  readAloud: string;
  stopSpeaking: string;
  requestAshaHelp: string;
  ashaHelpRequested: string;
  close: string;
  samplePromptsLabel: string;
  samplePrompts: string[];
  ashaHeaderTitle: string;
  ashaHeaderSubtitle: string;
  ashaTabs: {
    requests: string;
    mothers: string;
    visits: string;
    followups: string;
  };
}

export const LOCALES: Record<LanguageCode, LocaleStrings> = {
  en: {
    brandName: 'MotherCare Voice',
    chooseDuty: 'Choose your duty',
    motherRole: 'Mother',
    ashaRole: 'ASHA Worker',
    weekLabel: 'Week',
    switchDuty: 'Switch',
    healthcareCardTitle: 'Health Records & Reports',
    healthcareCardSubtitle: 'Medical documents, blood reports & pregnancy summary',
    reportsTab: 'Reports & Scans',
    recordsTab: 'Pregnancy Record',
    uploadDoc: 'Add Report',
    listenSummary: 'Listen',
    appointmentsTitle: 'Appointments & Care',
    appointmentsSubtitle: 'Check-ups, reminders & daily care',
    tapToSpeak: 'Tap mic to talk with MotherCare Voice',
    voiceGreeting: 'Namaste Priya. How can MotherCare Voice help you today?',
    voiceListening: 'Listening carefully in English… please speak',
    voiceConfirmPrompt: 'Did I hear you right? Confirm or edit below.',
    voiceEditPlaceholder: 'Type or adjust what you said…',
    confirmSend: 'Yes, Confirm',
    speakAgain: 'Speak Again',
    voiceProcessing: 'Understanding your question…',
    voiceReplyLabel: 'MotherCare Voice',
    readAloud: 'Listen Again',
    stopSpeaking: 'Stop Audio',
    requestAshaHelp: 'Request ASHA Worker Assistance',
    ashaHelpRequested: 'ASHA Worker Sunita Devi has been notified.',
    close: 'Done',
    samplePromptsLabel: 'Or tap a common question:',
    samplePrompts: [
      'When is my next antenatal check-up?',
      'I am feeling mild dizziness today, what should I do?',
      'Please send my ASHA worker for a home visit',
      'What should I eat to improve my hemoglobin?',
    ],
    ashaHeaderTitle: 'ASHA Care Desk',
    ashaHeaderSubtitle: 'Sunita Devi • Ward 4, Rampur PHC',
    ashaTabs: {
      requests: 'Requests',
      mothers: 'Mothers',
      visits: 'Visits',
      followups: 'Records',
    },
  },
  hi: {
    brandName: 'MotherCare Voice',
    chooseDuty: 'अपनी भूमिका चुनें',
    motherRole: 'माँ (गर्भवती)',
    ashaRole: 'आशा कार्यकर्ता',
    weekLabel: 'सप्ताह',
    switchDuty: 'बदलें',
    healthcareCardTitle: 'स्वास्थ्य रिकॉर्ड और रिपोर्ट',
    healthcareCardSubtitle: 'मेडिकल दस्तावेज़, जाँच रिपोर्ट और गर्भावस्था विवरण',
    reportsTab: 'रिपोर्ट और स्कैन',
    recordsTab: 'गर्भावस्था रिकॉर्ड',
    uploadDoc: 'रिपोर्ट जोड़ें',
    listenSummary: 'सुनें',
    appointmentsTitle: 'अपॉइंटमेंट और देखभाल',
    appointmentsSubtitle: 'आगामी जाँच, रिमाइंडर और दैनिक देखभाल',
    tapToSpeak: 'बात करने के लिए माइक दबाएँ',
    voiceGreeting: 'नमस्ते प्रिया। आज MotherCare Voice आपकी क्या मदद कर सकता है?',
    voiceListening: 'हिन्दी में सुन रहे हैं… कृपया बोलें',
    voiceConfirmPrompt: 'क्या मैंने सही समझा? नीचे पुष्टि करें या सुधारें।',
    voiceEditPlaceholder: 'अपना वाक्य यहाँ सुधारें…',
    confirmSend: 'हाँ, सही है',
    speakAgain: 'फिर बोलें',
    voiceProcessing: 'आपकी बात समझ रहे हैं…',
    voiceReplyLabel: 'MotherCare Voice',
    readAloud: 'फिर से सुनें',
    stopSpeaking: 'आवाज़ रोकें',
    requestAshaHelp: 'आशा दीदी की मदद मांगें',
    ashaHelpRequested: 'आशा दीदी सुनीता देवी को सूचना भेज दी गई है।',
    close: 'बंद करें',
    samplePromptsLabel: 'या कोई आम सवाल चुनें:',
    samplePrompts: [
      'मेरी अगली प्रसव पूर्व जाँच कब है?',
      'आज मुझे हल्का चक्कर आ रहा है, क्या करूँ?',
      'कृपया घर पर जाँच के लिए आशा दीदी को बुलाएँ',
      'हीमोग्लोबिन बढ़ाने के लिए मुझे क्या खाना चाहिए?',
    ],
    ashaHeaderTitle: 'आशा सेवा केंद्र',
    ashaHeaderSubtitle: 'सुनीता देवी • वार्ड 4, रामपुर PHC',
    ashaTabs: {
      requests: 'अनुरोध',
      mothers: 'माताएँ',
      visits: 'गृह भेंट',
      followups: 'रिकॉर्ड',
    },
  },
  ta: {
    brandName: 'MotherCare Voice',
    chooseDuty: 'உங்கள் பணியைத் தேர்ந்தெடுக்கவும்',
    motherRole: 'தாய்',
    ashaRole: 'ஆஷா பணியாளர்',
    weekLabel: 'வாரம்',
    switchDuty: 'மாற்று',
    healthcareCardTitle: 'சுகாதார பதிவுகள் & அறிக்கைகள்',
    healthcareCardSubtitle: 'மருத்துவ ஆவணங்கள் மற்றும் கர்ப்பகால விவரம்',
    reportsTab: 'அறிக்கைகள்',
    recordsTab: 'கர்ப்ப பதிவு',
    uploadDoc: 'அறிக்கை சேர்க்க',
    listenSummary: 'கேட்க',
    appointmentsTitle: 'சந்திப்புகள் & பராமரிப்பு',
    appointmentsSubtitle: 'வரும் பரிசோதனைகள் மற்றும் நினைவூட்டல்கள்',
    tapToSpeak: 'பேச மைக்கைத் தட்டவும்',
    voiceGreeting: 'வணக்கம் பிரியா. இன்று MotherCare Voice உங்களுக்கு எப்படி உதவலாம்?',
    voiceListening: 'தமிழில் கேட்கிறது… தயவுசெய்து பேசவும்',
    voiceConfirmPrompt: 'நான் சரியாகக் கேட்டேனா? கீழே உறுதிப்படுத்தவும்.',
    voiceEditPlaceholder: 'உங்கள் வாக்கியத்தை திருத்தவும்…',
    confirmSend: 'ஆம், உறுதி',
    speakAgain: 'மீண்டும் பேசு',
    voiceProcessing: 'உங்கள் கேள்வியை புரிந்துகொள்கிறது…',
    voiceReplyLabel: 'MotherCare Voice',
    readAloud: 'மீண்டும் கேட்க',
    stopSpeaking: 'நிறுத்து',
    requestAshaHelp: 'ஆஷா உதவியாளரை அழைக்கவும்',
    ashaHelpRequested: 'ஆஷா பணியாளர் சுனிதா தேவிக்கு தகவல் அனுப்பப்பட்டது.',
    close: 'முடிந்தது',
    samplePromptsLabel: 'அல்லது ஒரு கேள்வியைத் தேர்ந்தெடுக்கவும்:',
    samplePrompts: [
      'என் அடுத்த மருத்துவ பரிசோதனை எப்போது?',
      'இன்று எனக்கு லேசான தலைசுற்றல் உள்ளது, என்ன செய்ய வேண்டும்?',
      'வீட்டிற்கு ஆஷா பணியாளர் வர உதவி தேவை',
      'ஹீமோகுளோபின் அதிகரிக்க என்ன உணவு சாப்பிட வேண்டும்?',
    ],
    ashaHeaderTitle: 'ஆஷா சேவை மையம்',
    ashaHeaderSubtitle: 'சுனிதா தேவி • வார்டு 4, ராம்பூர் PHC',
    ashaTabs: {
      requests: 'கோரிக்கைகள்',
      mothers: 'தாய்மார்கள்',
      visits: 'வருகைகள்',
      followups: 'பதிவுகள்',
    },
  },
  te: {
    brandName: 'MotherCare Voice',
    chooseDuty: 'మీ బాధ్యతను ఎంచుకోండి',
    motherRole: 'తల్లి',
    ashaRole: 'ఆశా కార్యకర్త',
    weekLabel: 'వారం',
    switchDuty: 'మార్చు',
    healthcareCardTitle: 'ఆరోగ్య రికార్డులు & నివేదికలు',
    healthcareCardSubtitle: 'వైద్య పత్రాలు మరియు గర్భధారణ వివరాలు',
    reportsTab: 'నివేదికలు',
    recordsTab: 'గర్భధారణ రికార్డు',
    uploadDoc: 'నివేదిక చేర్చు',
    listenSummary: 'వినండి',
    appointmentsTitle: 'అపాయింట్‌మెంట్లు & సంరక్షణ',
    appointmentsSubtitle: 'రాబోయే పరీక్షలు మరియు రోజువారీ జాగ్రత్తలు',
    tapToSpeak: 'మాట్లాడటానికి మైక్ నొక్కండి',
    voiceGreeting: 'నమస్తే ప్రియా. ఈరోజు MotherCare Voice మీకు ఎలా సహాయం చేయగలదు?',
    voiceListening: 'తెలుగులో వింటున్నాము… దయచేసి మాట్లాడండి',
    voiceConfirmPrompt: 'నేను సరిగ్గా విన్నానా? క్రింద నిర్ధారించండి లేదా సరిచేయండి.',
    voiceEditPlaceholder: 'మీ వాక్యాన్ని ఇక్కడ సరిచేయండి…',
    confirmSend: 'అవును, నిర్ధారించు',
    speakAgain: 'మళ్ళీ మాట్లాడు',
    voiceProcessing: 'మీ ప్రశ్నను అర్థం చేసుకుంటోంది…',
    voiceReplyLabel: 'MotherCare Voice',
    readAloud: 'మళ్ళీ వినండి',
    stopSpeaking: 'ఆపండి',
    requestAshaHelp: 'ఆశా కార్యకర్త సహాయం కోరండి',
    ashaHelpRequested: 'ఆశా కార్యకర్త సునీతా దేవికి సమాచారం పంపబడింది.',
    close: 'పూర్తయింది',
    samplePromptsLabel: 'లేదా ఒక ప్రశ్నను ఎంచుకోండి:',
    samplePrompts: [
      'నా తదుపరి వైద్య పరీక్ష ఎప్పుడు?',
      'ఈరోజు కొంచెం తలతిరుగుతోంది, ఏమి చేయాలి?',
      'దయచేసి ఇంటి సందర్శనకు ఆశా అక్కను పంపండి',
      'రక్తహీనత తగ్గడానికి ఏ ఆహారం తీసుకోవాలి?',
    ],
    ashaHeaderTitle: 'ఆశా సహాయ కేంద్రం',
    ashaHeaderSubtitle: 'సునీతా దేవి • వార్డు 4, రాంపూర్ PHC',
    ashaTabs: {
      requests: 'అభ్యర్థనలు',
      mothers: 'తల్లులు',
      visits: 'సందర్శనలు',
      followups: 'రికార్డులు',
    },
  },
  bn: {
    brandName: 'MotherCare Voice',
    chooseDuty: 'আপনার ভূমিকা বেছে নিন',
    motherRole: 'মা',
    ashaRole: 'আশা কর্মী',
    weekLabel: 'সপ্তাহ',
    switchDuty: 'পরিবর্তন',
    healthcareCardTitle: 'স্বাস্থ্য রেকর্ড ও রিপোর্ট',
    healthcareCardSubtitle: 'চিকিৎসার নথি ও গর্ভাবস্থার তথ্য',
    reportsTab: 'রিপোর্ট ও স্ক্যান',
    recordsTab: 'গর্ভাবস্থার রেকর্ড',
    uploadDoc: 'রিপোর্ট যোগ করুন',
    listenSummary: 'শুনুন',
    appointmentsTitle: 'অ্যাপয়েন্টমেন্ট ও যত্ন',
    appointmentsSubtitle: 'আসন্ন পরীক্ষা, রিমাইন্ডার ও দৈনিক যত্ন',
    tapToSpeak: 'কথা বলতে মাইক চাপুন',
    voiceGreeting: 'নমস্কার প্রিয়া। আজ MotherCare Voice আপনাকে কীভাবে সাহায্য করতে পারে?',
    voiceListening: 'বাংলায় শুনছি… অনুগ্রহ করে বলুন',
    voiceConfirmPrompt: 'আমি কি ঠিক শুনেছি? নিচে নিশ্চিত করুন বা ঠিক করুন।',
    voiceEditPlaceholder: 'আপনার কথা এখানে ঠিক করুন…',
    confirmSend: 'হ্যাঁ, ঠিক আছে',
    speakAgain: 'আবার বলুন',
    voiceProcessing: 'আপনার প্রশ্ন বুঝতে পারছি…',
    voiceReplyLabel: 'MotherCare Voice',
    readAloud: 'আবার শুনুন',
    stopSpeaking: 'থামান',
    requestAshaHelp: 'আশা কর্মীর সাহায্য চান',
    ashaHelpRequested: 'আশা কর্মী সুনীতা দেবীকে জানানো হয়েছে।',
    close: 'সম্পন্ন',
    samplePromptsLabel: 'অথবা একটি প্রশ্ন বেছে নিন:',
    samplePrompts: [
      'আমার পরবর্তী চেক-আপ কবে?',
      'আজ একটু মাথা ঘুরছে, কী করব?',
      'অনুগ্রহ করে বাড়িতে আশা দিদিকে পাঠান',
      'হিমোগ্লোবিন বাড়াতে কী খাওয়া উচিত?',
    ],
    ashaHeaderTitle: 'আশা সেবা ডেস্ক',
    ashaHeaderSubtitle: 'সুনীতা দেবী • ওয়ার্ড ৪, রামপুর PHC',
    ashaTabs: {
      requests: 'অনুরোধ',
      mothers: 'মায়েদের তালিকা',
      visits: 'বাড়ি পরিদর্শন',
      followups: 'রেকর্ড',
    },
  },
  mr: {
    brandName: 'MotherCare Voice',
    chooseDuty: 'तुमची भूमिका निवडा',
    motherRole: 'माता',
    ashaRole: 'आशा कार्यकर्ती',
    weekLabel: 'आठवडा',
    switchDuty: 'बदला',
    healthcareCardTitle: 'आरोग्य नोंदी आणि अहवाल',
    healthcareCardSubtitle: 'वैद्यकीय कागदपत्रे व गर्भधारणेची माहिती',
    reportsTab: 'अहवाल व स्कॅन',
    recordsTab: 'गर्भधारणा नोंद',
    uploadDoc: 'अहवाल जोडा',
    listenSummary: 'ऐका',
    appointmentsTitle: 'तपासणी आणि काळजी',
    appointmentsSubtitle: 'पुढील तपासण्या व दैनंदिन काळजी',
    tapToSpeak: 'बोलण्यासाठी माइक दाबा',
    voiceGreeting: 'नमस्कार प्रिया. आज MotherCare Voice तुम्हाला कशी मदत करू शकते?',
    voiceListening: 'मराठीत ऐकत आहोत… कृपया बोला',
    voiceConfirmPrompt: 'मी बरोबर ऐकले का? खाली खात्री करा किंवा दुरुस्त करा.',
    voiceEditPlaceholder: 'तुमचे वाक्य येथे दुरुस्त करा…',
    confirmSend: 'होय, बरोबर आहे',
    speakAgain: 'पुन्हा बोला',
    voiceProcessing: 'तुमचा प्रश्न समजून घेत आहोत…',
    voiceReplyLabel: 'MotherCare Voice',
    readAloud: 'पुन्हा ऐका',
    stopSpeaking: 'थांबवा',
    requestAshaHelp: 'आशा ताईंची मदत मागा',
    ashaHelpRequested: 'आशा कार्यकर्ती सुनीता देवी यांना कळवले आहे.',
    close: 'पूर्ण',
    samplePromptsLabel: 'किंवा एक प्रश्न निवडा:',
    samplePrompts: [
      'माझी पुढची तपासणी कधी आहे?',
      'आज मला थोडी चक्कर येत आहे, मी काय करू?',
      'कृपया घरभेटीसाठी आशा ताईंना पाठवा',
      'हिमोग्लोबिन वाढवण्यासाठी मी काय खावे?',
    ],
    ashaHeaderTitle: 'आशा सेवा कक्ष',
    ashaHeaderSubtitle: 'सुनीता देवी • प्रभाग ४, रामपूर PHC',
    ashaTabs: {
      requests: 'विनंत्या',
      mothers: 'माता',
      visits: 'गृहभेटी',
      followups: 'नोंदी',
    },
  },
};
