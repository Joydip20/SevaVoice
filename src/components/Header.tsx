import { AlertTriangle, Mic } from 'lucide-react';
import { LANGUAGE_OPTIONS } from '../data/languages';
import type { LanguageCode } from '../types';

interface HeaderProps {
  selectedLanguage: LanguageCode;
  onSelectLanguage: (lang: LanguageCode) => void;
  onTriggerEmergency: () => void;
}

export function Header({
  selectedLanguage,
  onSelectLanguage,
  onTriggerEmergency,
}: HeaderProps) {
  return (
    <header className="bg-white border-b border-slate-200 md:sticky md:top-0 z-40">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-14 sm:h-16 md:min-h-[72px] flex items-center justify-between gap-3">
        {/* Brand Logo & Identity */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-teal-700 via-teal-600 to-emerald-500 flex items-center justify-center text-white shadow-sm shadow-teal-700/20 shrink-0">
            <Mic className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-lg sm:text-2xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap">
                Seva<span className="text-teal-600">Voice</span>
              </span>
              <span className="text-xs font-semibold text-teal-700 whitespace-nowrap hidden sm:inline">
                · AI Healthcare
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium hidden md:block whitespace-nowrap truncate">
              ভারতের জন্য বহুভাষিক ভয়েস স্বাস্থ্যসেবা · Voice-First for India
            </p>
          </div>
        </div>

        {/* Center Clinical Guardrail Notice */}
        <div className="hidden xl:flex items-center gap-2 text-xs font-medium text-emerald-800 whitespace-nowrap">
          <span>Demo Clinics</span>
          <span aria-hidden="true">·</span>
          <span>No Medical Diagnosis</span>
          <span aria-hidden="true">·</span>
          <span>Safe Guidance</span>
        </div>

        {/* Right Language Switcher (md+) & Emergency 112 Action */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <nav
            aria-label="Language selector"
            className="hidden md:inline-flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200"
          >
            {LANGUAGE_OPTIONS.map((lang) => {
              const active = selectedLanguage === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onSelectLanguage(lang.code)}
                  aria-pressed={active}
                  className={`px-2.5 py-1.5 rounded-lg text-xs whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                    active
                      ? 'bg-white text-teal-700 font-bold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 font-semibold'
                  }`}
                >
                  {lang.nativeLabel}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={onTriggerEmergency}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl border border-rose-200 text-xs font-bold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
            <span>Emergency 112</span>
          </button>
        </div>
      </div>
    </header>
  );
}
