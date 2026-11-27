export type LanguageCode = 'bn' | 'hi' | 'ta' | 'te' | 'mr' | 'en';

export type ClinicCategory = 'all' | 'free_phc' | 'specialist';

export interface Clinic {
  id: string;
  facilityType: string;
  category: 'free_phc' | 'specialist';
  name: string;
  distanceKm: number;
  address: string;
  feeLabel: string;
  isFree: boolean;
  doctorName: string;
  doctorQualification: string;
  specialtyTags: string[];
  slots: string[];
  bookedSlots: string[];
}

export interface ChatTurn {
  id: string;
  sender: 'AI' | 'User' | 'System';
  text: string;
  meta?: string;
  timestamp: string;
  language: LanguageCode;
}

export interface Appointment {
  tokenId: string;
  patientName: string;
  clinicId: string;
  clinicName: string;
  doctorName: string;
  doctorQualification: string;
  slotTime: string;
  feeLabel: string;
  createdAt: string;
  date?: string;
  language: LanguageCode;
}

export interface VoiceReminder {
  id: string;
  title: string;
  scheduleLabel: string;
  languageLabel: string;
  language: LanguageCode;
  spokenScript: string;
  active: boolean;
  dueAt?: string;
  expiresAt?: string;
}

export interface VoiceAssistResponse {
  replyHeadline: string;
  replySubtext: string;
  transcriptReply: string;
  spokenText: string;
  intentLabel: string;
  nextStep: number;
  needsClarification: boolean;
  clarificationPrompt: string | null;
  recommendedClinicId: string | null;
  suggestedSlot: string | null;
  isEmergency: boolean;
  detectedLanguage?: LanguageCode;
  bookingPending?: boolean;
  appointment?: Appointment;
  clinics?: Clinic[];
  reminders?: VoiceReminder[];
}
