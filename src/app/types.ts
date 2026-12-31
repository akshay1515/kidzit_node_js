export type JourneyMode = 'pregnancy' | 'cycle' | 'partner' | 'postpartum';
export type UserRole = 'mother' | 'father';
export type RootTab = 'home' | 'calendar' | 'tools' | 'profile';
export type FlowIntensity = 'Light' | 'Medium' | 'Heavy';

export interface PeriodLogEntry {
  date: string; // YYYY-MM-DD
  flow: FlowIntensity;
}

export type ScreenId =
  | 'splash'
  | 'onboarding'
  | 'login'
  | 'otp'
  | 'setup_role'
  | 'setup_mode'
  | 'setup_date'
  | 'home'
  | 'calendar'
  | 'tools'
  | 'profile'
  | 'water_tracker'
  | 'kick_meter'
  | 'contraction_timer'
  | 'diary'
  | 'checklist'
  | 'audio_library'
  | 'announcements'
  | 'vitals'
  | 'report_vault'
  | 'doctor_summary'
  | 'companion'
  | 'memory_book'
  | 'community'
  | 'teleconsults'
  | 'baby_log'
  | 'vaccines'
  | 'mood_checkin'
  | 'plans'
  | 'checkout'
  | 'payment_success'
  | 'partner_sync'
  | 'reminders'
  | 'language'
  | 'health_sync'
  | 'privacy';

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string;
  category: 'Appointment' | 'Wellness' | 'Reminder' | 'Milestone';
  notes: string;
}

export interface KickSession {
  id: string;
  dateLabel: string;
  kicks: number;
  durationSec: number;
}

export interface ContractionEntry {
  id: string;
  startTime: string;
  durationSec: number;
  intervalMin: number;
  intensity: 'Mild' | 'Moderate' | 'Strong';
}

export interface DiaryEntry {
  id: string;
  date: string;
  title: string;
  body: string;
  mood: 'Grateful' | 'Excited' | 'Calm' | 'Tired';
}

export interface ChecklistItem {
  id: string;
  category: 'Mom' | 'Baby' | 'Partner' | 'Documents';
  label: string;
  qty: string;
  packed: boolean;
}

export interface AudioTrack {
  id: string;
  title: string;
  category: 'Prayers' | 'Trimester 2' | 'Breathing' | 'Sleep' | 'Yoga';
  durationLabel: string;
  durationSec: number;
  subtitle: string;
  downloaded: boolean;
}

export interface VitalReading {
  id: string;
  type: 'weight' | 'bp' | 'sugar';
  date: string;
  week: number;
  valueLabel: string;
  numericValue: number;
  status: 'Normal' | 'Monitor';
}

export interface MedicalReport {
  id: string;
  title: string;
  category: 'Ultrasounds' | 'Lab Reports' | 'Prescriptions';
  date: string;
  provider: string;
  summary: string;
}

export interface BabyLogEntry {
  id: string;
  type: 'feeding' | 'diaper' | 'sleep';
  time: string;
  detail: string;
  note: string;
}

export interface VaccineItem {
  id: string;
  ageGroup: 'At Birth' | '6 Weeks' | '10 Weeks' | '14 Weeks';
  name: string;
  dueDate: string;
  completed: boolean;
}

export interface ReminderItem {
  id: string;
  group: 'Daily Wellness' | 'Appointments & Cycle';
  label: string;
  schedule: string;
  enabled: boolean;
  streak?: string;
}

export interface CommunityPost {
  id: string;
  author: string;
  anonymous: boolean;
  tag: 'Week 24' | 'Nutrition' | 'Ask an Expert' | 'Sleep';
  timeAgo: string;
  content: string;
  likes: number;
  comments: number;
  liked: boolean;
  saved: boolean;
}

export interface PlanOption {
  id: 'essential' | 'complete';
  name: string;
  tagline: string;
  monthlyPrice: Record<1 | 3 | 9, number>;
  features: string[];
  popular?: boolean;
}

export interface UserProfile {
  name: string;
  avatarUrl?: string;
  partnerName: string;
  babyName: string;
  phone: string;
  email: string;
  role: UserRole;
  mode: JourneyMode;
  lmpDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  cycleLength: number;
  language: string;
  partnerCode: string;
  partnerPermissions: {
    appointments: boolean;
    checklist: boolean;
    dailyUpdates: boolean;
    privateDiary: boolean;
    moodCheckin: boolean;
  };
  biometricLock: boolean;
  hideNotificationPreviews: boolean;
  healthConnectEnabled: boolean;
  appleHealthEnabled: boolean;
  activePlan: {
    name: string;
    validUntil: string;
    lastTransactionId: string;
  } | null;
}

export interface AppState {
  profile: UserProfile;
  waterGlasses: number;
  waterGoal: number;
  waterHistory: { day: string; glasses: number }[];
  kickSessions: KickSession[];
  activeKicks: number;
  activeKickSeconds: number;
  contractions: ContractionEntry[];
  diaryEntries: DiaryEntry[];
  checklist: ChecklistItem[];
  tracks: AudioTrack[];
  playingTrackId: string | null;
  isPlaying: boolean;
  events: CalendarEvent[];
  vitals: VitalReading[];
  reports: MedicalReport[];
  babyLogs: BabyLogEntry[];
  vaccines: VaccineItem[];
  reminders: ReminderItem[];
  communityPosts: CommunityPost[];
  selectedCycleSymptoms: string[];
  periodLogs: PeriodLogEntry[];
  lastMoodCheckin: { mood: string; note: string; date: string } | null;
  onboardingComplete: boolean;
  checkoutDraft: {
    planId: 'essential' | 'complete';
    months: 1 | 3 | 9;
    title: string;
    amount: number;
    kind: 'subscription' | 'teleconsult' | 'memory_book';
    subtitle: string;
  };
}
