import type { LanguageCode } from '../types';

export interface LanguageMeta {
  code: LanguageCode;
  nativeLabel: string;
  englishName: string;
  bcp47: string;
  fontClass: string;
  modeTag: string;
  welcomeHeadline: string;
  welcomeSubtext: string;
  welcomeChat: string;
  welcomeAudio: string;
  stepLabels: Record<number, string>;
  samplePrompt: {
    id: string;
    quote: string;
    subtitle: string;
  };
}

export const LANGUAGE_OPTIONS: LanguageMeta[] = [
  {
    code: 'bn',
    nativeLabel: 'বাংলা',
    englishName: 'Bengali',
    bcp47: 'bn-IN',
    fontClass: 'font-bengali',
    modeTag: 'Bengali / English Bilingual Mode',
    welcomeHeadline: '"নমস্কার, welcome to SevaVoice. How can I help you today?"',
    welcomeSubtext: 'মাইক্রোফোনে চাপ দিন এবং বাংলায়, হিন্দিতে বা ইংরেজিতে আপনার সমস্যার কথা বলুন।',
    welcomeChat:
      '"নমস্কার! Welcome to SevaVoice. How can I help you today? You can speak in your mother tongue to book a doctor, find a clinic, or ask for health reminders."',
    welcomeAudio:
      'নমস্কার, সেভাভয়েসে স্বাগতম। আজ আমি আপনাকে কীভাবে সাহায্য করতে পারি? ডাক্তার দেখাতে চান নাকি কাছাকাছি ক্লিনিক খুঁজতে চান?',
    stepLabels: {
      1: 'Step 1: Welcome & Prompt',
      2: 'Step 2: Understanding Voice Input',
      3: 'Step 3: Intent Follow-up',
      4: 'Step 4: Clinic Selection',
      5: 'Step 5: Voice Confirmation',
      6: 'Step 6: Demo booked & optional reminder',
    },
    samplePrompt: {
      id: 'bn_fever',
      quote: '"আমার জ্বর হয়েছে, and I need a doctor."',
      subtitle: 'Bengali + English (Fever & consultation request)',
    },
  },
  {
    code: 'hi',
    nativeLabel: 'हिंदी',
    englishName: 'Hindi',
    bcp47: 'hi-IN',
    fontClass: 'font-devanagari',
    modeTag: 'Hindi / Hinglish Bilingual Mode',
    welcomeHeadline: '"नमस्ते, SevaVoice में आपका स्वागत है। मैं आपकी क्या मदद करूँ?"',
    welcomeSubtext: 'माइक दबाएँ और हिंदी, हिंग्लिश या अपनी मातृभाषा में सहजता से बोलें।',
    welcomeChat:
      '"नमस्ते! SevaVoice में आपका स्वागत है। आज मैं आपकी क्या सहायता कर सकता हूँ? आप डॉक्टर की अपॉइंटमेंट बुक करने या नजदीकी क्लिनिक खोजने के लिए बोल सकते हैं।"',
    welcomeAudio:
      'नमस्ते, सेवाहवॉयस में आपका स्वागत है। मैं आपकी क्या सहायता कर सकता हूँ? क्या आप डॉक्टर से अपॉइंटमेंट चाहते हैं?',
    stepLabels: {
      1: 'Step 1: Welcome & Prompt',
      2: 'Step 2: Voice Input Recognized',
      3: 'Step 3: Intent Follow-up',
      4: 'Step 4: Clinic Discovery',
      5: 'Step 5: Voice Confirmation',
      6: 'Step 6: Demo booked & optional reminder',
    },
    samplePrompt: {
      id: 'hi_appointment',
      quote: '"मुझे कल सुबह डॉक्टर से अपॉइंटमेंट चाहिए"',
      subtitle: 'Hindi (Tomorrow morning clinic appointment)',
    },
  },
  {
    code: 'ta',
    nativeLabel: 'தமிழ்',
    englishName: 'Tamil',
    bcp47: 'ta-IN',
    fontClass: 'font-tamil',
    modeTag: 'Tamil / English Bilingual Mode',
    welcomeHeadline: '"வணக்கம், welcome to SevaVoice. How can I help you?"',
    welcomeSubtext: 'மைக் பட்டனை அழுத்தி தமிழில் அல்லது ஆங்கிலத்தில் பேசுங்கள்.',
    welcomeChat:
      '"வணக்கம்! SevaVoice-க்கு வரவேற்கிறோம். அருகிலுள்ள கிளினிக் கண்டறிய அல்லது மருத்துவர் சந்திப்பை பதிவு செய்ய உங்கள் தாய்மொழியில் பேசுங்கள்."',
    welcomeAudio: 'வணக்கம், செவாவாய்ஸுக்கு வரவேற்கிறோம். நான் உங்களுக்கு எவ்வாறு உதவ முடியும்?',
    stepLabels: {
      1: 'Step 1: Welcome & Prompt',
      2: 'Step 2: Voice Input Recognized',
      3: 'Step 3: Intent Follow-up',
      4: 'Step 4: Clinic Discovery',
      5: 'Step 5: Voice Confirmation',
      6: 'Step 6: Demo booked & optional reminder',
    },
    samplePrompt: {
      id: 'ta_doctor',
      quote: '"எனக்கு காய்ச்சல் இருக்கு, doctor பார்க்கணும்"',
      subtitle: 'Tamil + English (Fever & clinic consultation)',
    },
  },
  {
    code: 'te',
    nativeLabel: 'తెలుగు',
    englishName: 'Telugu',
    bcp47: 'te-IN',
    fontClass: 'font-telugu',
    modeTag: 'Telugu / English Bilingual Mode',
    welcomeHeadline: '"నమస్కారం, welcome to SevaVoice. How can I help?"',
    welcomeSubtext: 'మైక్రోఫోన్ బటన్ నొక్కి తెలుగులో లేదా ఇంగ్లీష్‌లో మాట్లాడండి.',
    welcomeChat:
      '"నమస్కారం! SevaVoice-కు స్వాగతం. సమీపంలోని క్లినిక్ కనుగొనడానికి లేదా డాక్టర్ అపాయింట్‌మెంట్ బుక్ చేయడానికి మాట్లాడండి."',
    welcomeAudio: 'నమస్కారం, సేవావాయిస్‌కు స్వాగతం. నేను మీకు ఎలా సహాయపడగలను?',
    stepLabels: {
      1: 'Step 1: Welcome & Prompt',
      2: 'Step 2: Voice Input Recognized',
      3: 'Step 3: Intent Follow-up',
      4: 'Step 4: Clinic Discovery',
      5: 'Step 5: Voice Confirmation',
      6: 'Step 6: Demo booked & optional reminder',
    },
    samplePrompt: {
      id: 'te_doctor',
      quote: '"నాకు జ్వరం వచ్చింది, nearest clinic చెప్పండి"',
      subtitle: 'Telugu + English (Fever & nearest clinic finder)',
    },
  },
  {
    code: 'mr',
    nativeLabel: 'मराठी',
    englishName: 'Marathi',
    bcp47: 'mr-IN',
    fontClass: 'font-devanagari',
    modeTag: 'Marathi / English Bilingual Mode',
    welcomeHeadline: '"नमस्कार, SevaVoice मध्ये आपले स्वागत आहे. मी काय मदत करू?"',
    welcomeSubtext: 'माइक बटण दाबा आणि मराठीत किंवा इंग्रजीत सहज बोला.',
    welcomeChat:
      '"नमस्कार! SevaVoice मध्ये आपले स्वागत आहे. जवळचे दवाखाने शोधण्यासाठी किंवा डॉक्टरांची भेट घेण्यासाठी तुमच्या भाषेत बोला."',
    welcomeAudio: 'नमस्कार, सेवाव्हॉइस मध्ये आपले स्वागत आहे. मी तुम्हाला कशी मदत करू शकतो?',
    stepLabels: {
      1: 'Step 1: Welcome & Prompt',
      2: 'Step 2: Voice Input Recognized',
      3: 'Step 3: Intent Follow-up',
      4: 'Step 4: Clinic Discovery',
      5: 'Step 5: Voice Confirmation',
      6: 'Step 6: Demo booked & optional reminder',
    },
    samplePrompt: {
      id: 'mr_doctor',
      quote: '"मला ताप आला आहे, उद्याची appointment हवी आहे"',
      subtitle: 'Marathi + English (Fever & clinic appointment)',
    },
  },
  {
    code: 'en',
    nativeLabel: 'EN',
    englishName: 'English',
    bcp47: 'en-IN',
    fontClass: '',
    modeTag: 'Indian English & Regional Code-Switch',
    welcomeHeadline: '"Hello, welcome to SevaVoice. How can I help you today?"',
    welcomeSubtext: 'Tap the microphone and speak naturally in your mother tongue or English.',
    welcomeChat:
      '"Hello! Welcome to SevaVoice. How can I help you today? You can speak in your mother tongue to book a doctor, find a sample clinic, or set health reminders."',
    welcomeAudio:
      'Hello, welcome to SevaVoice. Would you like to find a nearby clinic or book an appointment with a doctor?',
    stepLabels: {
      1: 'Step 1: Welcome & Prompt',
      2: 'Step 2: Understanding Voice Input',
      3: 'Step 3: Intent Follow-up',
      4: 'Step 4: Clinic Selection',
      5: 'Step 5: Voice Confirmation',
      6: 'Step 6: Demo booked & optional reminder',
    },
    samplePrompt: {
      id: 'en_clinic',
      quote: '"I have a mild fever since morning, find a free clinic."',
      subtitle: 'English (Fever & free PHC clinic search)',
    },
  },
];

export function getLanguageMeta(code: LanguageCode): LanguageMeta {
  return LANGUAGE_OPTIONS.find((item) => item.code === code) ?? LANGUAGE_OPTIONS[0];
}
