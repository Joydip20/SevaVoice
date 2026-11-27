import { useState } from 'react';
import { Bell, CheckCircle2, MapPin, ShieldCheck, Volume2 } from 'lucide-react';
import type { Appointment, Clinic, ClinicCategory, VoiceReminder } from '../types';

interface ClinicPanelProps {
  clinics: Clinic[];
  recommendedClinicId: string | null;
  activeAppointment: Appointment | null;
  reminders: VoiceReminder[];
  appointmentDate: string;
  busy: boolean;
  mobileSection?: 'clinics' | 'reminders' | 'all';
  onSelectSlot: (clinic: Clinic, slotTime: string) => void;
  onPlayBookingSummary: () => void;
  onPreviewReminder: (reminder: VoiceReminder) => void;
  onToggleReminder: (reminder: VoiceReminder) => void;
}

export function ClinicPanel({
  clinics,
  recommendedClinicId,
  activeAppointment,
  reminders,
  appointmentDate,
  busy,
  mobileSection = 'all',
  onSelectSlot,
  onPlayBookingSummary,
  onPreviewReminder,
  onToggleReminder,
}: ClinicPanelProps) {
  const [filter, setFilter] = useState<ClinicCategory>('all');
  const [selectedSlots, setSelectedSlots] = useState<Record<string, string>>({});

  const filteredClinics = clinics.filter((c) => {
    if (filter === 'all') return true;
    return c.category === filter;
  });

  const clinicsVisibilityClass =
    mobileSection === 'reminders' ? 'hidden lg:block' : 'block';
  const remindersVisibilityClass =
    mobileSection === 'clinics' ? 'hidden lg:block' : 'block';

  return (
    <section className="space-y-5 sm:space-y-6">
      {/* ACTIVE FLOW CARD: Sample Healthcare Facilities & Booking */}
      <div className={`${clinicsVisibilityClass} bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-slate-200 shadow-sm`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-bold text-slate-900 text-sm sm:text-base">
                Sample Healthcare Facilities
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Fictional clinics, doctors, fees and distances
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter clinics"
              className="grid grid-cols-3 sm:inline-flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200"
            >
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'free_phc', label: 'PHC & Trust' },
                  { id: 'specialist', label: 'Hospital' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={filter === tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`min-h-[36px] px-2.5 py-1.5 text-xs rounded-lg whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                    filter === tab.id
                      ? 'bg-white text-teal-700 font-bold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 font-medium'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Clinics List */}
          <div className="mt-4 space-y-3">
            {filteredClinics.map((clinic, idx) => {
              const isRecommended =
                recommendedClinicId === clinic.id;
              const activeSlot =
                (clinic.bookedSlots.includes(selectedSlots[clinic.id]) ? undefined : selectedSlots[clinic.id]) ||
                clinic.slots.find((s) => !clinic.bookedSlots.includes(s)) ||
                clinic.slots[0];

              return (
                <div
                  key={clinic.id}
                  className={`p-4 rounded-2xl border transition-shadow ${
                    isRecommended
                      ? 'border-teal-300 bg-teal-50/40 hover:shadow-md'
                      : 'border-slate-200 bg-white hover:border-teal-200 hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-teal-800">
                        <span>{clinic.facilityType}</span>
                        {isRecommended && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-emerald-700">Selected for booking</span>
                          </>
                        )}
                      </div>
                      <h3 className="font-bold text-slate-900 text-sm mt-1 break-words">
                        {clinic.name}
                      </h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 tabular-nums">
                        <MapPin className="w-3.5 h-3.5 text-teal-600 shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          Example distance: {clinic.distanceKm} km · {clinic.address}
                        </span>
                      </p>
                    </div>
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-lg whitespace-nowrap shrink-0 border ${
                        clinic.isFree
                          ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                          : 'text-slate-700 bg-slate-100 border-slate-200'
                      }`}
                    >
                      {clinic.feeLabel}
                    </span>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-200/60 text-xs">
                    <span className="text-slate-500">Doctor: </span>
                    <span className="font-semibold text-slate-800">
                      {clinic.doctorName} ({clinic.doctorQualification})
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-medium text-slate-500 w-full sm:w-auto">
                      Slots for {appointmentDate || "tomorrow"}:
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {clinic.slots.map((slot) => {
                        const isBooked = clinic.bookedSlots.includes(slot);
                        const isChosen = activeSlot === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={isBooked}
                            onClick={() =>
                              setSelectedSlots((prev) => ({ ...prev, [clinic.id]: slot }))
                            }
                            className={`min-h-[40px] sm:min-h-[32px] text-xs font-bold px-3 py-1.5 sm:py-1 rounded-lg border tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                              isBooked
                                ? 'bg-slate-100 text-slate-400 border-slate-200 line-through cursor-not-allowed'
                                : isChosen
                                  ? 'bg-teal-600 text-white border-teal-600'
                                  : 'bg-white text-teal-700 border-teal-200 hover:border-teal-400'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      disabled={busy || !activeSlot || clinic.bookedSlots.includes(activeSlot)}
                      onClick={() => onSelectSlot(clinic, activeSlot)}
                      className={`w-full sm:w-auto sm:ml-auto min-h-[44px] sm:min-h-[34px] px-3.5 py-2 sm:py-1.5 rounded-xl sm:rounded-lg text-xs font-bold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                        isRecommended
                          ? 'bg-teal-600 hover:bg-teal-700 text-white'
                          : 'bg-slate-800 hover:bg-slate-900 text-white'
                      }`}
                    >
                      Review slot
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* BOOKING CONFIRMATION SUMMARY (Step 5 & 6) */}
          {activeAppointment && (
            <div className="mt-5 p-4 sm:p-5 bg-gradient-to-br from-teal-50 to-emerald-50 rounded-2xl border-2 border-teal-400">
              <div className="flex items-center gap-2.5 mb-3 text-teal-800">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <h3 className="font-extrabold text-sm text-slate-900">
                    Demo Appointment Confirmed
                  </h3>
                  <p className="text-[11px] text-teal-800 font-medium tabular-nums truncate">
                    Token ID: {activeAppointment.tokenId} · Saved in this demo session
                  </p>
                </div>
              </div>

              <div className="bg-white p-3.5 rounded-xl border border-teal-200 text-xs space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500">Patient:</span><span className="font-bold">Demo patient</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 shrink-0">Clinic:</span>
                  <span className="font-semibold text-slate-800 text-right break-words">
                    {activeAppointment.clinicName}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 shrink-0">Doctor:</span>
                  <span className="font-semibold text-slate-800 text-right break-words">
                    {activeAppointment.doctorName} ({activeAppointment.doctorQualification})
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 shrink-0">Scheduled Time:</span>
                  <span className="font-bold text-teal-700 tabular-nums text-right">
                    {activeAppointment.date} · {activeAppointment.slotTime} IST
                  </span>
                </div>
                <div className="flex justify-between gap-2 border-t border-slate-100 pt-2 text-[11px] text-slate-500">
                  <span>Fee / Charges:</span>
                  <span className="font-bold text-emerald-700 text-right">
                    {activeAppointment.feeLabel}
                  </span>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-teal-900">Spoken Voice Reminder:</span>
                  <span className="text-emerald-800 font-bold text-[11px]">
                    Opt in below (page open only)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onPlayBookingSummary}
                  className="w-full min-h-[44px] py-2.5 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  <span>Listen to Spoken Booking Summary</span>
                </button>
              </div>
            </div>
          )}
      </div>

      {/* UPCOMING APPOINTMENTS & AUDIO REMINDER DRAWER */}
      <div className={`${remindersVisibilityClass} bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-slate-200 shadow-sm`}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-slate-900 text-sm sm:text-base">
              Upcoming Demo Voice Reminders
            </h2>
            <span className="text-xs text-teal-700 font-semibold tabular-nums">
              {reminders.filter(r=>r.active).length} enabled
            </span>
          </div>

          <p className="text-xs text-slate-600 mb-3">Optional reminder plays about 2 hours before the simulated appointment if this page stays open and audio is enabled. No push or background notification.</p>
          <div className="space-y-2.5">
            {!reminders.length && <p className="text-xs text-slate-500">No saved demo reminders yet.</p>}
            {reminders.map((rem) => (
              <div
                key={rem.id}
                className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-start gap-3"
              >
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <Bell className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="flex-1 text-xs min-w-0">
                  <p className="font-bold text-slate-900 break-words">{rem.title}</p>
                  <p className="text-slate-500 mt-0.5 tabular-nums">{rem.scheduleLabel}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2.5">
                    <span className="text-[11px] text-slate-600 font-medium">
                      {rem.languageLabel}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <button
                      type="button"
                      onClick={() => onPreviewReminder(rem)}
                      className="min-h-[36px] text-teal-700 hover:text-teal-900 text-xs font-bold inline-flex items-center gap-1 py-1 px-2 -ml-1 rounded-lg hover:bg-teal-50 focus-visible:outline-none focus-visible:underline"
                    >
                      <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Preview Audio</span>
                    </button>
                    <button type="button" disabled={busy} aria-pressed={rem.active} onClick={()=>onToggleReminder(rem)} className="min-h-[44px] rounded-lg px-3 bg-teal-50 text-teal-800 border border-teal-300 font-semibold">{rem.active?"Disable reminder":"Enable reminder"}</button>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* ACCESSIBLE TRUST & SAFETY NOTICE */}
      <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-xs text-slate-600 space-y-1.5">
        <div className="flex items-center gap-1.5 font-bold text-slate-800">
          <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" aria-hidden="true" />
          <span>Patient Privacy &amp; Clinical Guardrails</span>
        </div>
        <p className="leading-relaxed">
          <strong className="text-slate-800">Navigation only:</strong> SevaVoice never
          prescribes medicine or diagnoses illness. It helps you navigate clinics and doctor
          appointments.
        </p>
        <p className="leading-relaxed">
          <strong className="text-slate-800">Privacy First:</strong> Use fictional data only. Browser or optional Gemini speech processing may use external services. Demo bookings are saved by session; Reset deletes them.
        </p>
      </div>
    </section>
  );
}
