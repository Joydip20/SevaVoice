import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, Hospital, Mic, PhoneCall, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { ClinicPanel } from './components/ClinicPanel';
import { EmergencyModal } from './components/EmergencyModal';
import { Header } from './components/Header';
import { VoiceConsole, type VoiceEngineState } from './components/VoiceConsole';
import { emergencyText, reminderSpeech, reminderPreference, type Pending } from './core/dialogue';
import { getLanguageMeta, LANGUAGE_OPTIONS } from './data/languages';
import type {
  Appointment,
  ChatTurn,
  Clinic,
  LanguageCode,
  VoiceAssistResponse,
  VoiceReminder,
} from './types';

type MobileTab = 'voice' | 'clinics' | 'reminders';

function formatTimeNow(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function createWelcomeTurn(lang: LanguageCode): ChatTurn {
  const meta = getLanguageMeta(lang);
  return {
    id: `turn-welcome-${Date.now()}`,
    sender: 'AI',
    text: meta.welcomeChat,
    meta: `Voice playback · ${meta.modeTag}`,
    timestamp: formatTimeNow(),
    language: lang,
  };
}

async function safeJsonFetch<T>(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<{ ok: boolean; status: number; data: T & { error?: string } }> {
  let session = localStorage.getItem('sevavoice.demo.session');
  if (!session || !/^[a-f0-9]{64}$/.test(session)) {
    session = Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, '0')).join('');
    localStorage.setItem('sevavoice.demo.session', session);
  }
  const headers = new Headers(init?.headers);
  headers.set('X-Demo-Session', session);
  const res = await fetch(input, {...init, headers, signal: AbortSignal.timeout(35000)});
  const rawText = await res.text();
  try {
    const parsed = (rawText ? JSON.parse(rawText) : {}) as T & { error?: string };
    return { ok: res.ok, status: res.status, data: parsed };
  } catch {
    const isHtml = rawText.trim().toLowerCase().startsWith('<!doctype') || rawText.trim().startsWith('<');
    return {
      ok: false,
      status: res.status,
      data: {
        error: isHtml
          ? 'The API server returned an unexpected HTML page instead of JSON. Please ensure the app server is running.'
          : 'Received an invalid non-JSON response from the server.',
      } as T & { error?: string },
    };
  }
}

const SCENARIO_INPUTS: Record<
  string,
  { utterance: string; meta: string; targetLang?: LanguageCode; isNoisy?: boolean }
> = {
  bn_fever: {
    utterance: 'আমার জ্বর হয়েছে, and I need a doctor.',
    meta: 'Recognized: Bengali + English (Code-Switching)',
    targetLang: 'bn',
  },
  hi_appointment: {
    utterance: 'मुझे कल सुबह डॉक्टर से अपॉइंटमेंट चाहिए',
    meta: 'Recognized: Hindi',
    targetLang: 'hi',
  },
  mixed_clinic: {
    utterance: 'আমাকে nearest health clinic খুঁজে দাও',
    meta: 'Recognized: Bengali-English Code Switch',
  },
  ta_doctor: {
    utterance: 'எனக்கு காய்ச்சல் இருக்கு, doctor பார்க்கணும்',
    meta: 'Recognized: Tamil + English (Code-Switching)',
    targetLang: 'ta',
  },
  te_doctor: {
    utterance: 'నాకు జ్వరం వచ్చింది, nearest clinic చెప్పండి',
    meta: 'Recognized: Telugu + English (Code-Switching)',
    targetLang: 'te',
  },
  mr_doctor: {
    utterance: 'मला ताप आला आहे, उद्याची appointment हवी आहे',
    meta: 'Recognized: Marathi + English (Code-Switching)',
    targetLang: 'mr',
  },
  en_clinic: {
    utterance: 'I have a mild fever since morning, find a free clinic.',
    meta: 'Recognized: Indian English',
    targetLang: 'en',
  },
  noisy_retry: {
    utterance: '[Heavy street traffic horn and unclear background speech near bus stand]',
    meta: 'Simulated unclear audio (not a live measurement)',
    isNoisy: true,
  },
};

export default function App() {
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageCode>('bn');
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [audioEnabled, setAudioEnabled] = useState<boolean>(true);
  const [voiceState, setVoiceState] = useState<VoiceEngineState>('idle');
  const [mobileTab, setMobileTab] = useState<MobileTab>('voice');

  const initialMeta = getLanguageMeta('bn');
  const [headline, setHeadline] = useState<string>(initialMeta.welcomeHeadline);
  const [subtext, setSubtext] = useState<string>(initialMeta.welcomeSubtext);
  const [turns, setTurns] = useState<ChatTurn[]>(() => [createWelcomeTurn('bn')]);

  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [recommendedClinicId, setRecommendedClinicId] = useState<string | null>(null);
  const [activeAppointment, setActiveAppointment] = useState<Appointment | null>(null);
  const [reminders, setReminders] = useState<VoiceReminder[]>([]);
  const [bookingPending,setBookingPending] = useState(false);
  const [geminiAvailable,setGeminiAvailable] = useState(false);
  const [cloudConsent,setCloudConsent] = useState(false);
  const [online,setOnline] = useState(navigator.onLine);
  const [appointmentDate,setAppointmentDate] = useState('');
  const recognitionRef = useRef<any>(null);
  const captureTimer = useRef<ReturnType<typeof setTimeout>|null>(null);
  const micConsent = useRef(false);
  const busyRef = useRef(false);
  useEffect(()=>{const update=()=>setOnline(navigator.onLine); window.addEventListener('online',update);window.addEventListener('offline',update);return()=>{window.removeEventListener('online',update);window.removeEventListener('offline',update);};},[]);

  const [clarificationPrompt, setClarificationPrompt] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [emergencyOpen, setEmergencyOpen] = useState<boolean>(false);
  const [emergencyReason, setEmergencyReason] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);

  const speechRun = useRef(0);
  const stopAllAudio = useCallback(() => {
    speechRun.current++;
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current.removeAttribute('src');
      activeAudioRef.current.load();
      activeAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const speakText = useCallback(async (text: string, lang: LanguageCode) => {
    if (!audioEnabled || !text.trim()) return;
    stopAllAudio();
    const run = speechRun.current;
    setVoiceState('speaking');
    const finish = () => { if (speechRun.current === run) setVoiceState(prev=>prev==='speaking'?'idle':prev); };
    const warn = () => { if (speechRun.current === run) { setApiError('Voice playback unavailable. Read the response or tap Listen to retry.'); finish(); } };
    try {
      const {ok,data} = await safeJsonFetch<{audioBase64:string}>('/api/tts', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,language:lang})});
      if (speechRun.current !== run) return;
      if(!ok || !data.audioBase64) throw Error('Offline voice unavailable');
      const audio = new Audio('data:audio/wav;base64,'+data.audioBase64);
      activeAudioRef.current = audio;
      audio.onended = () => { if(activeAudioRef.current===audio)activeAudioRef.current=null; finish(); };
      audio.onerror = warn;
      await audio.play();
    } catch {
      if (speechRun.current !== run) return;
      // Only use a matching browser voice. Never silently use an English voice for Bengali text.
      if (!('speechSynthesis' in window)) {warn();return;}
      const locale=getLanguageMeta(lang).bcp47;
      const voices=window.speechSynthesis.getVoices();
      const voice=voices.find(v=>v.lang.toLowerCase()===locale.toLowerCase())||voices.find(v=>v.lang.toLowerCase().split('-')[0]===lang);
      if(!voice) {warn();return;}
      const utterance=new SpeechSynthesisUtterance(text);
      utterance.voice=voice;utterance.lang=voice.lang;utterance.rate=0.92;
      utterance.onend=finish;utterance.onerror=warn;
      window.speechSynthesis.speak(utterance);
    }
  }, [audioEnabled,stopAllAudio]);

  useEffect(() => {
    let mounted = true;
    async function loadInitialData() {
      try {
        const [clinicsRes, apptRes, healthRes] = await Promise.all([
          safeJsonFetch<{ clinics: Clinic[]; date:string }>('/api/clinics'),
          safeJsonFetch<{ appointments: Appointment[]; reminders: VoiceReminder[]; pending:Pending|null }>(
            '/api/appointments'
          ),
          safeJsonFetch<{geminiAvailable:boolean}>('/api/health'),
        ]);
        if (clinicsRes.ok && mounted && clinicsRes.data.clinics) {
          setClinics(clinicsRes.data.clinics);
          setAppointmentDate(clinicsRes.data.date);
        }
        if (healthRes.ok && mounted) setGeminiAvailable(healthRes.data.geminiAvailable);
        if (apptRes.ok && mounted && apptRes.data.reminders) {
          setReminders(apptRes.data.reminders);
          if (apptRes.data.appointments && apptRes.data.appointments.length > 0) {
            setActiveAppointment(apptRes.data.appointments[0]);
          }
          if(apptRes.data.pending){const pending=apptRes.data.pending; const clinic=clinicsRes.data.clinics?.find(c=>c.id===pending.clinicId);setBookingPending(true);setRecommendedClinicId(pending.clinicId);setCurrentStep(5);setHeadline(`Review demo appointment: ${clinic?.name||pending.clinicId}, ${clinic?.doctorName||''}, ${pending.date}, ${pending.slotTime} IST. Say yes to confirm or no to cancel.`);setSubtext('No real appointment will be booked.');}
        }
      } catch {
        if(mounted)setApiError('Could not load demo data. Refresh or reconnect and retry.');
      }
    }
    loadInitialData();
    return () => {
      mounted = false;
      stopAllAudio();
      recognitionRef.current?.abort();
      streamRef.current?.getTracks().forEach(t=>t.stop());
    };
  }, [stopAllAudio]);

  const appendTurn = useCallback(
    (sender: ChatTurn['sender'], text: string, meta: string | undefined, language: LanguageCode) => {
      const nextTurn: ChatTurn = {
        id: `turn-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        sender,
        text,
        meta,
        timestamp: formatTimeNow(),
        language,
      };
      setTurns((prev) => [...prev, nextTurn]);
      return nextTurn;
    },
    []
  );

  const handleSelectLanguage = (lang: LanguageCode) => {
    if(busyRef.current || voiceState==='listening') return;
    setSelectedLanguage(lang);
    const meta = getLanguageMeta(lang);
    if(!bookingPending){setHeadline(meta.welcomeHeadline);setSubtext(meta.welcomeSubtext);}
    setClarificationPrompt(null);
    setApiError(null);
    appendTurn(
      'AI',
      `Language switched to ${meta.englishName} (${meta.nativeLabel}). ${meta.welcomeChat}`,
      meta.modeTag,
      lang
    );
    void speakText(bookingPending?headline:meta.welcomeAudio, lang);
  };

  const handleToggleAudio = () => {
    setAudioEnabled((prev) => {
      const next = !prev;
      if (!next) {
        stopAllAudio();
        setVoiceState(prev=>prev==='speaking'?'idle':prev);
      }
      return next;
    });
  };

  const processUtterance = useCallback(async (utterance: string, options?: {langOverride?:LanguageCode;userMeta?:string;isNoisySample?:boolean;selection?:{clinicId:string;slotTime:string}}) => {
    if(busyRef.current) return;
    busyRef.current=true;
    const lang=options?.langOverride||selectedLanguage;
    stopAllAudio();setApiError(null);setMicError(null);setClarificationPrompt(null);setVoiceState('processing');
    if(utterance) appendTurn('User',utterance,options?.userMeta||'Typed input',lang);
    else appendTurn('System',options?.selection?'Slot selected on screen':'No clear speech detected',options?.selection?'Screen selection (not spoken)':'Speech retry',lang);
    try {
      const {ok,data}=await safeJsonFetch<VoiceAssistResponse & {date:string}>('/api/assist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({utterance,language:lang,isNoisySample:!!options?.isNoisySample,selection:options?.selection})});
      if(!ok)throw Error(data.error||'Request failed. Please retry.');
      setHeadline(data.replyHeadline);setSubtext(data.replySubtext);setCurrentStep(data.nextStep);
      setRecommendedClinicId(data.recommendedClinicId);setBookingPending(!!data.bookingPending);
      if(data.clinics)setClinics(data.clinics);if(data.reminders)setReminders(data.reminders);if(data.date)setAppointmentDate(data.date);
      if(data.appointment)setActiveAppointment(data.appointment);
      if(data.needsClarification)setClarificationPrompt(data.clarificationPrompt);
      appendTurn('AI',data.transcriptReply,data.intentLabel,lang);
      if(data.isEmergency){setEmergencyReason(data.transcriptReply);setEmergencyOpen(true);}
      setVoiceState('idle');void speakText(data.spokenText,lang);
    } catch(err){setApiError(err instanceof Error?err.message:'Connection interrupted. Please retry; your saved progress is kept.');setVoiceState('idle');}
    finally{busyRef.current=false;}
  },[appendTurn,selectedLanguage,speakText,stopAllAudio]);

  const handleSimulateScenario = (scenarioId: string) => {
    if(busyRef.current||voiceState==='listening')return;
    const scenario = SCENARIO_INPUTS[scenarioId];
    if (!scenario) return;

    const targetLang = scenario.targetLang || selectedLanguage;
    if (scenario.targetLang && scenario.targetLang !== selectedLanguage) {
      setSelectedLanguage(scenario.targetLang);
    }

    void processUtterance(scenario.utterance, {
      langOverride: targetLang,
      userMeta: 'Simulated text scenario · '+scenario.meta,
      isNoisySample: scenario.isNoisy,
    });
  };

  const handleConfirmClarification = (_confirmed:boolean) => {
    setClarificationPrompt(null);
    setMicError('Please repeat the request or type the corrected words. No booking has been made.');
  };

  const handleMicToggle = async () => {
    setMicError(null);setApiError(null);
    if(voiceState==='listening'){
      if(recognitionRef.current) recognitionRef.current.stop();
      else if(mediaRecorderRef.current?.state==='recording') mediaRecorderRef.current.stop();
      return;
    }
    if(busyRef.current)return;
    if(!micConsent.current){
      if(!window.confirm('Allow microphone use for this demo? Browser speech recognition may send audio to your browser provider. Use fictional information only. You can type instead.'))return;
      micConsent.current=true;
    }
    stopAllAudio();
    const SpeechRecognition=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition;
    if(!cloudConsent || !geminiAvailable){
      if(!SpeechRecognition){setMicError('Speech recognition is unavailable in this browser. Try Chrome or Edge on localhost/HTTPS, or use typed input.');return;}
      try{
        const recognition=new SpeechRecognition();recognitionRef.current=recognition;
        recognition.lang=getLanguageMeta(selectedLanguage).bcp47;recognition.continuous=false;recognition.interimResults=false;recognition.maxAlternatives=1;
        let submitted=false;
        recognition.onresult=(event:any)=>{submitted=true;const result=event.results[event.resultIndex||0][0];const text=String(result.transcript||'').trim();if(!text){setMicError('No speech detected. Try again.');setVoiceState('idle');return;}void processUtterance(text,{userMeta:'Live browser speech transcript',isNoisySample:result.confidence>0&&result.confidence<0.35});};
        recognition.onerror=(event:any)=>{setMicError('Speech recognition: '+event.error+'. Please retry or type.');setVoiceState('idle');};
        recognition.onend=()=>{recognitionRef.current=null;if(!submitted)setVoiceState('idle');};
        recognition.start();setVoiceState('listening');
      }catch{recognitionRef.current=null;setMicError('Could not start speech recognition. Try again.');setVoiceState('idle');}
      return;
    }
    try{
      const stream=await navigator.mediaDevices.getUserMedia({audio:{noiseSuppression:true,echoCancellation:true,autoGainControl:true}});streamRef.current=stream;
      const recorder=new MediaRecorder(stream);mediaRecorderRef.current=recorder;audioChunksRef.current=[];
      recorder.ondataavailable=e=>{if(e.data.size)audioChunksRef.current.push(e.data);};
      recorder.onstop=async()=>{
        if(captureTimer.current)clearTimeout(captureTimer.current);stream.getTracks().forEach(t=>t.stop());streamRef.current=null;setVoiceState('processing');
        try{
          const blob=new Blob(audioChunksRef.current,{type:recorder.mimeType||'audio/webm'});audioChunksRef.current=[];
          if(blob.size<400)throw Error('No speech detected. Please retry.');
          const audioBase64=await new Promise<string>((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result).split(',')[1]);r.onerror=reject;r.readAsDataURL(blob);});
          const {ok,data}=await safeJsonFetch<{transcript:string;isUnclear:boolean}>('/api/transcribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({audioBase64,mimeType:blob.type,language:selectedLanguage,consent:true})});
          if(!ok)throw Error(data.error||'Gemini transcription failed.');
          if(data.isUnclear||!data.transcript){setVoiceState('idle');void processUtterance('',{isNoisySample:true});return;}
          void processUtterance(data.transcript,{userMeta:'Live Gemini speech transcript'});
        }catch(err){setMicError((err instanceof Error?err.message:'Audio error')+' Browser speech is available by disabling Gemini.');setCloudConsent(false);setVoiceState('idle');}
      };
      recorder.start();setVoiceState('listening');captureTimer.current=setTimeout(()=>{if(recorder.state==='recording')recorder.stop();},20000);
    }catch{streamRef.current?.getTracks().forEach(t=>t.stop());setMicError('Microphone unavailable. Please retry or use text.');setVoiceState('idle');}
  };

  const handleSelectSlot=(clinic:Clinic,slotTime:string)=>{if(voiceState==='listening')return;setMobileTab('voice');void processUtterance('',{selection:{clinicId:clinic.id,slotTime}});};

  const handleToggleReminder = async (rem:VoiceReminder) => {
    if(busyRef.current||voiceState==='listening')return;
    try{const {ok,data}=await safeJsonFetch<{reminders:VoiceReminder[]}>('/api/reminders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:rem.id,active:!rem.active})});if(!ok)throw Error(data.error||'Reminder update failed');setReminders(data.reminders);void speakText(reminderPreference(selectedLanguage,!rem.active),selectedLanguage);}catch(err){setApiError(err instanceof Error?err.message:'Reminder update failed');setMobileTab('voice');}
  };
  useEffect(()=>{
    if(!audioEnabled||voiceState!=='idle')return;
    const check=()=>{
      const now=Date.now();const due=reminders.find(rem=>rem.active&&rem.dueAt&&rem.expiresAt&&Date.parse(rem.dueAt)<=now&&now<Date.parse(rem.expiresAt)&&!localStorage.getItem('sevavoice.reminded.'+rem.id));
      if(due){localStorage.setItem('sevavoice.reminded.'+due.id,'1');appendTurn('System',due.spokenScript,'In-app reminder (demo)',due.language);void speakText(due.spokenScript,due.language);}
    };
    check();const timer=setInterval(check,15000);return()=>clearInterval(timer);
  },[reminders,audioEnabled,voiceState,appendTurn,speakText]);

  const handlePlayBookingSummary = () => {
    if (!activeAppointment) return;
    const summary = reminderSpeech(selectedLanguage,activeAppointment.clinicName,activeAppointment.doctorName,activeAppointment.date||'',activeAppointment.slotTime);
    void speakText(summary, selectedLanguage);
  };

  const handleResetConversation = async () => {
    if(busyRef.current||voiceState==='listening')return;
    if(!window.confirm('Reset this demo and delete its saved appointments?'))return;
    stopAllAudio();
    setBookingPending(false);
    setVoiceState('idle');
    setApiError(null);
    setMicError(null);
    setClarificationPrompt(null);
    setRecommendedClinicId(null);
    setActiveAppointment(null);
    setCurrentStep(1);

    const meta = getLanguageMeta(selectedLanguage);
    setHeadline(meta.welcomeHeadline);
    setSubtext(meta.welcomeSubtext);
    setTurns([createWelcomeTurn(selectedLanguage)]);

    try {
      const { ok, data } = await safeJsonFetch<{
        clinics: Clinic[];
        reminders: VoiceReminder[]; date:string;
      }>('/api/reset', { method: 'POST' });
      if (ok && data.clinics) {
        setClinics(data.clinics);
        setReminders(data.reminders);
        setAppointmentDate(data.date);
      } else {setApiError(data.error||'Reset failed. Please retry.');}
    } catch {
      setApiError('Reset failed. Please reconnect and retry.');
    }
  };

  const handleTriggerEmergency = () => {
    setEmergencyReason(null);
    setEmergencyOpen(true);
    const meta = getLanguageMeta(selectedLanguage);
    void speakText(emergencyText(selectedLanguage), selectedLanguage);
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F8FAFC] text-slate-800 overflow-x-hidden">
      <Header
        selectedLanguage={selectedLanguage}
        onSelectLanguage={handleSelectLanguage}
        onTriggerEmergency={handleTriggerEmergency}
      />

      <main className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 w-full flex-1">
        <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900" role="status">
          <strong>Hackathon simulation — no real clinic or appointment.</strong> Sample locations, fees and availability. Use fictional information only. No medical advice. {!online && 'Connection interrupted. Reconnect and retry; saved progress is retained.'}
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs"><span>{cloudConsent && geminiAvailable ? 'Gemini transcription · offline TTS' : 'Offline voice synthesis • browser recognition • no API key needed'}</span>
          {geminiAvailable && <label className="flex items-center gap-2"><input type="checkbox" checked={cloudConsent} disabled={voiceState==='listening'||voiceState==='processing'} onChange={e=>setCloudConsent(e.target.checked)}/> Allow sending recorded demo audio to Google Gemini</label>}
          <button className="underline" onClick={()=>void speakText(getLanguageMeta(selectedLanguage).welcomeAudio,selectedLanguage)}>Play welcome</button></div>
        </div>
        {/* Mobile Language Switcher Strip (< md) */}
        <nav
          aria-label="Mobile language selector"
          className="md:hidden mb-4 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
        >
          {LANGUAGE_OPTIONS.map((lang) => {
            const active = selectedLanguage === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => handleSelectLanguage(lang.code)}
                aria-pressed={active}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs whitespace-nowrap shrink-0 border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                  active
                    ? 'bg-teal-600 text-white border-teal-600 font-bold shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-teal-300 font-semibold'
                }`}
              >
                {lang.nativeLabel}
              </button>
            );
          })}
        </nav>

        {/* Top Interactive Session Bar */}
        <div className="mb-5 sm:mb-6 p-3.5 sm:p-4 bg-gradient-to-r from-teal-50 via-cyan-50 to-amber-50 rounded-2xl border border-teal-200/80 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 font-black text-sm shadow-xs">
              SV
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <h2 className="font-bold text-slate-900 text-sm sm:text-base">
                  Multilingual Voice-First Care Navigator
                </h2>
                <span className="text-xs font-semibold text-emerald-700 tabular-nums">
                  · Step {currentStep} of 6
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                Tap the microphone, type in any Indian language, or test a voice scenario.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleResetConversation}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={handleToggleAudio}
              aria-pressed={audioEnabled}
              className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[38px] px-3 py-2 text-xs font-bold rounded-xl border whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                audioEnabled
                  ? 'text-teal-800 bg-teal-100 hover:bg-teal-200 border-teal-300'
                  : 'text-slate-700 bg-slate-100 hover:bg-slate-200 border-slate-300'
              }`}
            >
              {audioEnabled ? (
                <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>Audio: {audioEnabled ? 'ON' : 'MUTED'}</span>
            </button>
          </div>
        </div>

        {/* Responsive Workspace Layout: Tabbed on Mobile (< lg), 2-Column Split on Desktop (lg+) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className={`${mobileTab === 'voice' ? 'block' : 'hidden'} lg:block lg:col-span-7`}>
            {bookingPending && <div className="mb-3 bg-teal-50 border border-teal-300 rounded-xl p-3 text-sm" role="status">Review the clinic, doctor, date and time below. Speak your confirmation or use these accessible controls. <div className="flex gap-2 mt-2"><button disabled={voiceState==='processing'||voiceState==='listening'} className="bg-teal-700 text-white rounded-lg px-4 py-3" onClick={()=>void processUtterance('yes',{userMeta:'Explicit screen confirmation'})}>Confirm demo booking</button><button disabled={voiceState==='processing'||voiceState==='listening'} className="border rounded-lg px-4 py-3" onClick={()=>void processUtterance('no',{userMeta:'Screen cancellation'})}>Cancel</button></div></div>}
            <VoiceConsole
              selectedLanguage={selectedLanguage}
              currentStep={currentStep}
              headline={headline}
              subtext={subtext}
              voiceState={voiceState}
              micError={micError}
              apiError={apiError}
              turns={turns}
              clarificationPrompt={clarificationPrompt}
              hasRecommendedClinic={Boolean(recommendedClinicId)}
              isBooked={Boolean(activeAppointment)}
              onMicToggle={handleMicToggle}
              onSendText={(text) => {if(voiceState!=='listening')void processUtterance(text);}}
              onSimulateScenario={handleSimulateScenario}
              onSpeakTurn={(text, lang) => void speakText(text, lang)}
              onConfirmClarification={handleConfirmClarification}
              onJumpToClinicsMobile={() => setMobileTab('clinics')}
            />
          </div>

          <div
            className={`${
              mobileTab === 'clinics' || mobileTab === 'reminders' ? 'block' : 'hidden'
            } lg:block lg:col-span-5`}
          >
            <ClinicPanel
              clinics={clinics}
              recommendedClinicId={recommendedClinicId}
              activeAppointment={activeAppointment}
              reminders={reminders}
              appointmentDate={appointmentDate}
              busy={voiceState==='processing'||voiceState==='listening'}
              mobileSection={mobileTab === 'reminders' ? 'reminders' : mobileTab === 'clinics' ? 'clinics' : 'all'}
              onSelectSlot={(clinic, slotTime) => void handleSelectSlot(clinic, slotTime)}
              onPlayBookingSummary={handlePlayBookingSummary}
              onToggleReminder={handleToggleReminder}
              onPreviewReminder={(rem) => void speakText(rem.spokenScript, rem.language)}
            />
          </div>
        </div>
      </main>

      {/* Bottom Accessibility Controls (padded above mobile bottom tab bar) */}
      <footer className="bg-white border-t border-slate-200 pt-3.5 pb-20 lg:pb-3.5 px-4 sm:px-6 z-20">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 text-slate-600">
            <span className="font-semibold text-slate-800">Offline TTS · browser recognition</span>
            <span aria-hidden="true" className="hidden sm:inline text-slate-300">
              ·
            </span>
            <span>Low-Bandwidth Friendly</span>
            <span aria-hidden="true" className="hidden sm:inline text-slate-300">
              ·
            </span>
            <span>Voice-First Accessible UI</span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="text-slate-500 font-medium">Need immediate assistance?</span>
            <button
              type="button"
              onClick={handleTriggerEmergency}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-[32px] px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
              <span>112 Emergency</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Thumb-Zone Bottom Navigation Bar (< lg) */}
      <nav
        aria-label="Mobile workspace sections"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
      >
        <div className="grid grid-cols-3 h-16 max-w-md mx-auto">
          <button
            type="button"
            onClick={() => setMobileTab('voice')}
            aria-current={mobileTab === 'voice' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-500 ${
              mobileTab === 'voice' ? 'text-teal-700 font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Mic className="w-5 h-5" aria-hidden="true" />
            <span>Voice</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileTab('clinics')}
            aria-current={mobileTab === 'clinics' ? 'page' : undefined}
            className={`relative flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-500 ${
              mobileTab === 'clinics' ? 'text-teal-700 font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <div className="relative">
              <Hospital className="w-5 h-5" aria-hidden="true" />
              {(recommendedClinicId || activeAppointment) && (
                <span className="absolute -top-1 -right-2 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
              )}
            </div>
            <span>Clinics</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileTab('reminders')}
            aria-current={mobileTab === 'reminders' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-500 ${
              mobileTab === 'reminders'
                ? 'text-teal-700 font-bold'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <div className="relative">
              <Bell className="w-5 h-5" aria-hidden="true" />
              {reminders.length > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {reminders.length}
                </span>
              )}
            </div>
            <span>Reminders</span>
          </button>
        </div>
      </nav>

      <EmergencyModal
        isOpen={emergencyOpen}
        reason={emergencyReason}
        onClose={() => setEmergencyOpen(false)}
        onReplayAudio={() =>
          void speakText(emergencyText(selectedLanguage), selectedLanguage)
        }
      />
    </div>
  );
}
