import { useState, useRef, useEffect } from 'react';
import {
  Mic,
  Square,
  Volume2,
  AlertTriangle,
  Send,
  MessageSquare,
  ArrowRight,
} from 'lucide-react';
import { getLanguageMeta } from '../data/languages';
import type { ChatTurn, LanguageCode } from '../types';

export type VoiceEngineState = 'idle' | 'listening' | 'processing' | 'speaking';

interface VoiceConsoleProps {
  selectedLanguage: LanguageCode;
  currentStep: number;
  headline: string;
  subtext: string;
  voiceState: VoiceEngineState;
  micError: string | null;
  apiError: string | null;
  turns: ChatTurn[];
  clarificationPrompt: string | null;
  hasRecommendedClinic: boolean;
  isBooked: boolean;
  onMicToggle: () => void;
  onSendText: (text: string) => void;
  onSimulateScenario: (scenarioId: string) => void;
  onSpeakTurn: (text: string, lang: LanguageCode) => void;
  onConfirmClarification: (confirmed: boolean) => void;
  onJumpToClinicsMobile: () => void;
}

export function VoiceConsole({
  selectedLanguage,
  currentStep,
  headline,
  subtext,
  voiceState,
  micError,
  apiError,
  turns,
  clarificationPrompt,
  hasRecommendedClinic,
  isBooked,
  onMicToggle,
  onSendText,
  onSimulateScenario,
  onSpeakTurn,
  onConfirmClarification,
  onJumpToClinicsMobile,
}: VoiceConsoleProps) {
  const [typedQuery, setTypedQuery] = useState('');
  const streamRef = useRef<HTMLDivElement | null>(null);
  const langMeta = getLanguageMeta(selectedLanguage);
  const stepLabel = langMeta.stepLabels[currentStep] || `Step ${currentStep}`;

  useEffect(() => {
    if (streamRef.current) {
      streamRef.current.scrollTop = streamRef.current.scrollHeight;
    }
  }, [turns, clarificationPrompt]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = typedQuery.trim();
    if (!trimmed || voiceState === 'processing' || voiceState === 'listening') return;
    setTypedQuery('');
    onSendText(trimmed);
  };

  const isListening = voiceState === 'listening';
  const isProcessing = voiceState === 'processing';
  const isSpeaking = voiceState === 'speaking';

  const statusMessage = isListening
    ? 'Microphone Open · Tap again when done'
    : isProcessing
      ? 'Transcribing & Understanding...'
      : isSpeaking
        ? 'Speaking Response...'
        : 'Ready to speak · recognition depends on device';

  const primaryScenario =
    selectedLanguage === 'bn'
      ? {
          id: 'bn_fever',
          quote: '"আমার জ্বর হয়েছে, and I need a doctor."',
          subtitle: 'Bengali + English (Fever & consultation request)',
        }
      : langMeta.samplePrompt;

  return (
    <section className="space-y-5 sm:space-y-6">
      {/* VOICE HERO INTERACTION BOX */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-slate-200 shadow-sm relative overflow-hidden text-center">
        {/* Background Subtle Glow Geometry */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-teal-50 rounded-full blur-2xl pointer-events-none opacity-60" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-amber-50 rounded-full blur-2xl pointer-events-none opacity-60" />

        {/* Step Progression Indicator */}
        <div className="relative z-10 flex flex-col items-center gap-2 mb-4 sm:mb-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 max-w-full">
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                currentStep === 6 ? 'bg-emerald-500' : 'bg-teal-600'
              }`}
            />
            <span className="truncate">{stepLabel}</span>
          </div>

          <div
            className="flex items-center gap-1.5"
            aria-label={`Progress: step ${currentStep} of 6`}
          >
            {[1, 2, 3, 4, 5, 6].map((step) => (
              <span
                key={step}
                className={`h-1.5 rounded-full transition-all duration-200 ${
                  step <= currentStep
                    ? step === currentStep
                      ? 'w-7 bg-teal-600'
                      : 'w-4 bg-teal-300'
                    : 'w-4 bg-slate-200'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Main Dynamic Spoken Heading */}
        <h1
          className={`relative z-10 text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug mb-2 text-balance max-w-2xl mx-auto break-words ${langMeta.fontClass}`}
        >
          {headline}
        </h1>
        <p
          className={`relative z-10 text-xs sm:text-sm text-slate-600 max-w-lg mx-auto mb-5 sm:mb-6 leading-relaxed ${langMeta.fontClass}`}
        >
          {subtext}
        </p>

        {/* Live Audio Soundwave */}
        <div
          aria-hidden="true"
          className="relative z-10 h-10 sm:h-12 flex items-center justify-center gap-1.5 mb-4 sm:mb-5"
        >
          {[0, 1, 2, 3, 4, 5].map((idx) => (
            <div
              key={idx}
              className={`wave-bar w-1.5 rounded-full ${
                idx === 3 ? 'bg-amber-500' : idx === 2 ? 'bg-teal-400' : 'bg-teal-600'
              } ${isListening || isSpeaking ? 'wave-bar-active opacity-100' : 'opacity-65'}`}
            />
          ))}
        </div>

        {/* Big Accessible Microphone Button */}
        <div className="relative z-10 inline-flex items-center justify-center my-1 sm:my-2">
          {isListening && (
            <>
              <div className="pulse-ring-effect" />
              <div className="pulse-ring-secondary" />
            </>
          )}

          <button
            type="button"
            onClick={onMicToggle}
            disabled={isProcessing}
            aria-label={isListening ? 'Stop recording voice' : 'Tap to speak in your language'}
            className={`relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-full text-white shadow-xl transition-transform duration-150 flex flex-col items-center justify-center group focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-400 ${
              isListening
                ? 'bg-gradient-to-tr from-rose-600 via-rose-500 to-amber-500 shadow-rose-600/30 scale-105'
                : isProcessing
                  ? 'bg-slate-700 shadow-slate-700/20 cursor-wait opacity-90'
                  : 'bg-gradient-to-tr from-teal-700 via-teal-600 to-emerald-500 shadow-teal-700/30 hover:scale-105 active:scale-95'
            }`}
          >
            {isListening ? (
              <Square className="w-8 h-8 sm:w-9 sm:h-9 fill-current" aria-hidden="true" />
            ) : (
              <Mic
                className="w-10 h-10 sm:w-11 sm:h-11 transition-transform group-hover:scale-110"
                aria-hidden="true"
              />
            )}
            <span className="text-xs font-bold tracking-wide mt-1.5 uppercase">
              {isListening ? 'Stop' : isProcessing ? 'Thinking...' : 'Tap to Speak'}
            </span>
          </button>
        </div>

        <div className="relative z-10 mt-4">
          <span
            className={`inline-flex items-center justify-center text-xs font-semibold px-3.5 py-1.5 rounded-full border max-w-full ${
              isListening
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : isProcessing
                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                  : 'bg-teal-50 text-teal-700 border-teal-200'
            }`}
          >
            <span className="truncate">{statusMessage}</span>
          </span>
        </div>

        {/* Direct Multilingual Input Fallback / Accessibility Bar */}
        <form
          onSubmit={handleFormSubmit}
          className="relative z-10 mt-5 max-w-xl mx-auto flex items-center gap-2"
        >
          <input
            type="text"
            value={typedQuery}
            onChange={(e) => setTypedQuery(e.target.value)}
            placeholder={`Type in ${langMeta.nativeLabel} / Hinglish / English...`}
            aria-label="Type or dictate health navigation query"
            className="min-w-0 flex-1 min-h-[44px] px-3.5 sm:px-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-colors"
          />
          <button
            type="submit"
            disabled={!typedQuery.trim() || isProcessing || isListening}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 text-white rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
          >
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ask</span>
          </button>
        </form>

        {/* Mobile Quick-Jump Banner when Clinic Match or Booking is Ready */}
        {(hasRecommendedClinic || isBooked) && (
          <div className="relative z-10 mt-4 lg:hidden">
            <button
              type="button"
              onClick={onJumpToClinicsMobile}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 border border-teal-300 text-teal-900 text-xs font-bold flex items-center justify-between transition-colors"
            >
              <span>
                {isBooked
                  ? 'Appointment Confirmed — View Token & Details'
                  : 'Sample Clinics Ready — Select a Doctor & Slot'}
              </span>
              <ArrowRight className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Mic or API Error Display */}
        {(micError || apiError) && (
          <div
            role="alert"
            className="relative z-10 mt-4 max-w-xl mx-auto p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 text-left flex items-start gap-2.5"
          >
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="min-w-0 break-words leading-relaxed">{micError || apiError}</span>
          </div>
        )}

        {/* Pre-recorded Real-World Voice Scenarios */}
        <div className="relative z-10 mt-6 sm:mt-7 pt-5 sm:pt-6 border-t border-slate-100 text-left">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Or try a simulated text scenario (no microphone)
            </span>
            <span className="text-xs text-teal-700 font-semibold">
              Sample mixed-language and retry flows
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={isProcessing || isListening}
              onClick={() => onSimulateScenario(primaryScenario.id)}
              className="text-left min-h-[56px] p-3.5 rounded-xl bg-slate-50 hover:bg-teal-50/70 active:bg-teal-50 border border-slate-200 hover:border-teal-300 transition-colors text-xs group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 disabled:opacity-60"
            >
              <div className="font-bold text-slate-800 flex items-start justify-between gap-2">
                <span className={`${langMeta.fontClass} min-w-0 break-words`}>
                  {primaryScenario.quote}
                </span>
                <span className="text-teal-700 font-semibold shrink-0 opacity-80 group-hover:opacity-100 transition-opacity">
                  Try →
                </span>
              </div>
              <div className="text-slate-500 mt-1">{primaryScenario.subtitle}</div>
            </button>

            <button
              type="button"
              disabled={isProcessing || isListening}
              onClick={() => onSimulateScenario('hi_appointment')}
              className="text-left min-h-[56px] p-3.5 rounded-xl bg-slate-50 hover:bg-teal-50/70 active:bg-teal-50 border border-slate-200 hover:border-teal-300 transition-colors text-xs group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 disabled:opacity-60"
            >
              <div className="font-bold text-slate-800 flex items-start justify-between gap-2">
                <span className="font-devanagari min-w-0 break-words">
                  &ldquo;मुझे कल सुबह डॉक्टर से अपॉइंटमेंट चाहिए&rdquo;
                </span>
                <span className="text-teal-700 font-semibold shrink-0 opacity-80 group-hover:opacity-100 transition-opacity">
                  Try →
                </span>
              </div>
              <div className="text-slate-500 mt-1">Hindi (Tomorrow morning clinic appointment)</div>
            </button>

            <button
              type="button"
              disabled={isProcessing || isListening}
              onClick={() => onSimulateScenario('mixed_clinic')}
              className="text-left min-h-[56px] p-3.5 rounded-xl bg-slate-50 hover:bg-teal-50/70 active:bg-teal-50 border border-slate-200 hover:border-teal-300 transition-colors text-xs group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 disabled:opacity-60"
            >
              <div className="font-bold text-slate-800 flex items-start justify-between gap-2">
                <span className="font-bengali min-w-0 break-words">
                  &ldquo;আমাকে nearest health clinic খুঁজে দাও&rdquo;
                </span>
                <span className="text-teal-700 font-semibold shrink-0 opacity-80 group-hover:opacity-100 transition-opacity">
                  Try →
                </span>
              </div>
              <div className="text-slate-500 mt-1">Code-Switching (Find nearest government clinic)</div>
            </button>

            <button
              type="button"
              disabled={isProcessing || isListening}
              onClick={() => onSimulateScenario('noisy_retry')}
              className="text-left min-h-[56px] p-3.5 rounded-xl bg-amber-50/70 hover:bg-amber-100/70 active:bg-amber-100 border border-amber-200 hover:border-amber-300 transition-colors text-xs group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 disabled:opacity-60"
            >
              <div className="font-bold text-amber-900 flex items-start justify-between gap-2">
                <span>[Street Traffic / Unclear Speech]</span>
                <span className="text-amber-800 font-semibold shrink-0">Test Noise →</span>
              </div>
              <div className="text-amber-800/80 mt-1">Test noise handling &amp; clarification flow</div>
            </button>
          </div>
        </div>
      </div>

      {/* CONVERSATION HISTORY & AUDIT LOG */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 min-w-0">
            <MessageSquare className="w-4 h-4 text-teal-600 shrink-0" aria-hidden="true" />
            <h2 className="font-bold text-slate-900 text-sm sm:text-base truncate">
              Live Multilingual Transcript &amp; AI Intent
            </h2>
          </div>
          <span className="text-xs text-slate-500 font-medium tabular-nums whitespace-nowrap shrink-0">
            {turns.length} {turns.length === 1 ? 'turn' : 'turns'}
          </span>
        </div>

        <div ref={streamRef} className="space-y-3.5 max-h-72 overflow-y-auto pr-1">
          {turns.map((turn) => {
            const isAI = turn.sender === 'AI' || turn.sender === 'System';
            return (
              <div key={turn.id} className="flex items-start gap-2.5 sm:gap-3">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                    isAI ? 'bg-teal-600 text-white' : 'bg-slate-800 text-amber-300'
                  }`}
                >
                  {turn.sender === 'AI' ? 'AI' : turn.sender === 'System' ? 'SYS' : 'YOU'}
                </div>
                <div
                  className={`rounded-2xl rounded-tl-xs p-3 sm:p-3.5 text-xs text-slate-800 flex-1 min-w-0 border ${
                    isAI ? 'bg-teal-50/80 border-teal-200' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <span className="font-bold text-slate-900">
                      {turn.sender === 'AI'
                        ? 'SevaVoice Assistant'
                        : turn.sender === 'System'
                          ? 'SevaVoice System'
                          : 'User (Spoken)'}
                    </span>
                    <div className="flex items-center gap-2">
                      {turn.sender === 'AI' && (
                        <button
                          type="button"
                          onClick={() => onSpeakTurn(turn.text, turn.language)}
                          className="text-teal-700 hover:text-teal-900 text-xs font-semibold inline-flex items-center gap-1 py-1 px-1.5 rounded-md hover:bg-teal-100/60 focus-visible:outline-none focus-visible:underline"
                        >
                          <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Listen</span>
                        </button>
                      )}
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {turn.timestamp}
                      </span>
                    </div>
                  </div>
                  <p className="leading-relaxed text-slate-800 break-words">{turn.text}</p>
                  {turn.meta && (
                    <div className="mt-2 text-[11px] text-teal-700 font-medium break-words">
                      {turn.meta}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Misheard Words Confirmation Box (Real-World Noise Challenge) */}
        {clarificationPrompt && (
          <div className="mt-4 p-4 bg-amber-50 rounded-2xl border border-amber-200">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs flex-1 min-w-0">
                <p className="font-bold text-amber-900">Speech unclear — please repeat</p>
                <p className="text-amber-800 mt-1 leading-relaxed break-words">
                  {clarificationPrompt}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onConfirmClarification(true)}
                    className="min-h-[44px] px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-xl font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                  >
                    Retry request
                  </button>
                  <button
                    type="button"
                    onClick={() => onConfirmClarification(false)}
                    className="min-h-[44px] px-4 py-2 bg-white hover:bg-amber-50 text-amber-900 border border-amber-300 rounded-xl font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                  >
                    Close and type
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
