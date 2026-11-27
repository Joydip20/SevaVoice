import { AlertTriangle, PhoneCall, Volume2, X } from 'lucide-react';

interface EmergencyModalProps {
  isOpen: boolean;
  reason?: string | null;
  onClose: () => void;
  onReplayAudio: () => void;
}

export function EmergencyModal({
  isOpen,
  reason,
  onClose,
  onReplayAudio,
}: EmergencyModalProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="emergency-modal-title"
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-3xl max-w-md w-full border-2 border-rose-500 shadow-2xl overflow-hidden">
        <div className="bg-rose-600 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-6 h-6 shrink-0" aria-hidden="true" />
            <h2 id="emergency-modal-title" className="font-extrabold text-base">
              112 National Emergency Protocol
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close emergency dialog"
            className="p-1 rounded-lg hover:bg-rose-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm text-slate-700">
          <p className="font-semibold text-slate-900 leading-relaxed">
            Do not rely on SevaVoice for emergency medical care. If you or someone nearby has severe chest
            pain, breathing difficulty, heavy bleeding, or unconsciousness, call 112 immediately.
          </p>

          {reason && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900">
              {reason}
            </div>
          )}

          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
            <p className="font-bold text-slate-900">No live emergency facility search</p>
            <p className="text-slate-600">
              This prototype cannot locate or contact real emergency units. Tap to open your phone dialer.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <a
              href="tel:112"
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              <PhoneCall className="w-4 h-4" aria-hidden="true" />
              <span>Call 112 Now</span>
            </a>
            <button
              type="button"
              onClick={onReplayAudio}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-semibold text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>Speak Alert</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
