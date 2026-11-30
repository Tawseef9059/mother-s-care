export type DutyRole = 'entry' | 'mother' | 'asha';

export type LanguageCode = 'en' | 'hi' | 'ta' | 'te' | 'bn' | 'mr';

export type VoicePhase =
  | 'idle'
  | 'greeting'
  | 'listening'
  | 'confirming'
  | 'processing'
  | 'responding';

export type DocumentCategory = 'report' | 'scan' | 'prescription' | 'record';

export interface MedicalDocument {
  id: string;
  title: string;
  category: DocumentCategory;
  date: string;
  summary: string;
  highlight?: string;
  uploadedBy: string;
  fileName?: string;
}

export interface AppointmentItem {
  id: string;
  title: string;
  dateLabel: string;
  timeLabel: string;
  location: string;
  kind: 'checkup' | 'asha_visit' | 'reminder' | 'care';
  completed: boolean;
  notes: string;
}

export interface FollowUpRecord {
  id: string;
  motherId: string;
  motherName: string;
  date: string;
  bp: string;
  hemoglobin: string;
  weightKg: string;
  ironTabletsGiven: number;
  notes: string;
  nextFollowUpDate: string;
}

export interface MotherProfile {
  id: string;
  name: string;
  age: number;
  village: string;
  phone: string;
  pregnancyWeek: number;
  expectedDeliveryDate: string;
  bloodGroup: string;
  hemoglobin: string;
  bloodPressure: string;
  weightKg: string;
  riskLevel: 'normal' | 'attention' | 'high';
  assignedAsha: string;
  lastVisitDate: string;
  nextVisitDate: string;
  consentGranted: boolean;
  documents: MedicalDocument[];
  appointments: AppointmentItem[];
}

export interface AssistanceRequest {
  id: string;
  motherId: string;
  motherName: string;
  village: string;
  pregnancyWeek: number;
  message: string;
  language: LanguageCode;
  urgency: 'routine' | 'priority' | 'urgent';
  status: 'new' | 'accepted' | 'visited';
  createdAt: string;
  source: 'voice' | 'button';
}

export interface HomeVisit {
  id: string;
  motherId: string;
  motherName: string;
  village: string;
  scheduledDate: string;
  scheduledTime: string;
  purpose: string;
  status: 'upcoming' | 'completed';
}
