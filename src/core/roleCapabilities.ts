import type { JourneyMode, ScreenId } from '../app/types';

export interface RoleToolEntry {
  id: ScreenId;
  section: 'featured' | 'body' | 'mind';
  titleOverride?: string;
}

export interface RoleQuickAction {
  id: 'kick' | 'water' | 'diary' | 'period' | 'baby' | 'mood' | 'checklist' | 'sync' | 'sheet';
  label: string;
  targetScreen?: ScreenId;
}

export interface RoleCapabilityConfig {
  mode: JourneyMode;
  toolsTitle: string;
  toolsSubtitle: string;
  bodySectionLabel: string;
  mindSectionLabel: string;
  allowedTools: ReadonlyArray<ScreenId>;
  featuredTools: ReadonlyArray<ScreenId>;
  bodyTools: ReadonlyArray<ScreenId>;
  mindTools: ReadonlyArray<ScreenId>;
  menuShortcuts: ReadonlyArray<{ id: string; label: string; screen?: ScreenId; isQuickLog?: boolean }>;
  gooeyActions: ReadonlyArray<RoleQuickAction>;
  quickLogTitle: string;
  profileDateLabel: string;
  profileRemindersLabel: string;
}

const ROLE_CONFIG_MAP: Record<JourneyMode, RoleCapabilityConfig> = {
  cycle: {
    mode: 'cycle',
    toolsTitle: 'Cycle & Wellness',
    toolsSubtitle: 'Cycle Day',
    bodySectionLabel: 'Cycle & Clinical',
    mindSectionLabel: 'Wellness & Care',
    allowedTools: [
      'water_tracker',
      'vitals',
      'report_vault',
      'diary',
      'audio_library',
      'teleconsults',
      'companion',
      'mood_checkin',
    ],
    featuredTools: ['water_tracker', 'mood_checkin'],
    bodyTools: ['vitals', 'report_vault'],
    mindTools: ['teleconsults', 'diary', 'audio_library', 'companion'],
    menuShortcuts: [
      { id: 'water', label: 'Log Water Intake', screen: 'water_tracker' },
      { id: 'mood', label: 'Daily Mood Check-in', screen: 'mood_checkin' },
      { id: 'diary', label: 'Open Daily Diary', screen: 'diary' },
      { id: 'quicklog', label: 'Open Quick Log', isQuickLog: true },
    ],
    gooeyActions: [
      { id: 'period', label: 'Period', targetScreen: 'calendar' },
      { id: 'water', label: 'Water', targetScreen: 'water_tracker' },
      { id: 'diary', label: 'Diary', targetScreen: 'diary' },
      { id: 'sheet', label: 'Quick' },
    ],
    quickLogTitle: 'Cycle Quick Log',
    profileDateLabel: 'Update Last Period Date',
    profileRemindersLabel: 'Reminders (Cycle, Water, Check-ins)',
  },

  pregnancy: {
    mode: 'pregnancy',
    toolsTitle: 'Care & Tools',
    toolsSubtitle: 'Week',
    bodySectionLabel: 'Body & Clinical',
    mindSectionLabel: 'Mind, Preparation & Care',
    allowedTools: [
      'kick_meter',
      'water_tracker',
      'vitals',
      'report_vault',
      'contraction_timer',
      'teleconsults',
      'checklist',
      'audio_library',
      'diary',
      'companion',
      'community',
      'announcements',
      'memory_book',
    ],
    featuredTools: ['kick_meter', 'water_tracker'],
    bodyTools: ['vitals', 'report_vault', 'contraction_timer'],
    mindTools: [
      'teleconsults',
      'checklist',
      'audio_library',
      'diary',
      'companion',
      'community',
      'announcements',
      'memory_book',
    ],
    menuShortcuts: [
      { id: 'kick', label: 'Open Kick Meter', screen: 'kick_meter' },
      { id: 'water', label: 'Log Water Intake', screen: 'water_tracker' },
      { id: 'checklist', label: 'Hospital Bag Checklist', screen: 'checklist' },
      { id: 'quicklog', label: 'Open Quick Log', isQuickLog: true },
    ],
    gooeyActions: [
      { id: 'kick', label: 'Kick', targetScreen: 'kick_meter' },
      { id: 'water', label: 'Water', targetScreen: 'water_tracker' },
      { id: 'diary', label: 'Diary', targetScreen: 'diary' },
      { id: 'sheet', label: 'Quick' },
    ],
    quickLogTitle: 'Quick Log',
    profileDateLabel: 'Update Due Date / Last Period',
    profileRemindersLabel: 'Reminders (Water, Kicks, Appointments)',
  },

  postpartum: {
    mode: 'postpartum',
    toolsTitle: 'Baby & Recovery',
    toolsSubtitle: 'Postpartum',
    bodySectionLabel: 'Baby & Recovery',
    mindSectionLabel: 'Support & Keepsakes',
    allowedTools: [
      'baby_log',
      'vaccines',
      'mood_checkin',
      'water_tracker',
      'vitals',
      'report_vault',
      'teleconsults',
      'diary',
      'audio_library',
      'community',
      'announcements',
      'memory_book',
    ],
    featuredTools: ['baby_log', 'vaccines'],
    bodyTools: ['mood_checkin', 'vitals', 'report_vault'],
    mindTools: [
      'water_tracker',
      'teleconsults',
      'diary',
      'audio_library',
      'community',
      'announcements',
      'memory_book',
    ],
    menuShortcuts: [
      { id: 'baby', label: 'Open Baby Log', screen: 'baby_log' },
      { id: 'vaccines', label: 'Vaccines & Growth', screen: 'vaccines' },
      { id: 'mood', label: 'Mood Check-in', screen: 'mood_checkin' },
      { id: 'quicklog', label: 'Open Quick Log', isQuickLog: true },
    ],
    gooeyActions: [
      { id: 'baby', label: 'Baby', targetScreen: 'baby_log' },
      { id: 'mood', label: 'Mood', targetScreen: 'mood_checkin' },
      { id: 'diary', label: 'Diary', targetScreen: 'diary' },
      { id: 'sheet', label: 'Quick' },
    ],
    quickLogTitle: 'Baby Quick Log',
    profileDateLabel: 'Baby Arrival & Checkup Dates',
    profileRemindersLabel: 'Reminders (Feeds, Vaccines, Recovery)',
  },

  partner: {
    mode: 'partner',
    toolsTitle: 'Partner Hub',
    toolsSubtitle: 'Partner',
    bodySectionLabel: 'Shared Readiness',
    mindSectionLabel: 'Family & Care',
    allowedTools: [
      'checklist',
      'partner_sync',
      'report_vault',
      'doctor_summary',
      'teleconsults',
      'community',
      'announcements',
      'memory_book',
    ],
    featuredTools: ['checklist', 'partner_sync'],
    bodyTools: ['report_vault', 'doctor_summary'],
    mindTools: ['teleconsults', 'community', 'announcements', 'memory_book'],
    menuShortcuts: [
      { id: 'checklist', label: 'Hospital Bag Checklist', screen: 'checklist' },
      { id: 'sync', label: 'Partner Sync Settings', screen: 'partner_sync' },
      { id: 'announcements', label: 'Share Announcements', screen: 'announcements' },
      { id: 'quicklog', label: 'Open Partner Check-in', isQuickLog: true },
    ],
    gooeyActions: [
      { id: 'checklist', label: 'Bag', targetScreen: 'checklist' },
      { id: 'sync', label: 'Sync', targetScreen: 'partner_sync' },
      { id: 'diary', label: 'Share', targetScreen: 'announcements' },
      { id: 'sheet', label: 'Quick' },
    ],
    quickLogTitle: 'Partner Check-in',
    profileDateLabel: 'Update Shared Due Date',
    profileRemindersLabel: 'Reminders (Appointments, Milestones, Care)',
  },
};

export function getRoleCapabilities(mode: JourneyMode): RoleCapabilityConfig {
  return ROLE_CONFIG_MAP[mode];
}

export function isToolAllowedForMode(mode: JourneyMode, screen: ScreenId): boolean {
  return ROLE_CONFIG_MAP[mode].allowedTools.includes(screen);
}
