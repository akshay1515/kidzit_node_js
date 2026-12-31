import type { AppState } from '../app/types';
import { INITIAL_STATE } from './seedData';

const STORAGE_KEY = 'thekidzit_preview_state_v1';

export function loadPersistedState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...INITIAL_STATE,
      ...parsed,
      profile: {
        ...INITIAL_STATE.profile,
        ...(parsed.profile ?? {}),
        partnerPermissions: {
          ...INITIAL_STATE.profile.partnerPermissions,
          ...(parsed.profile?.partnerPermissions ?? {}),
        },
      },
      periodLogs: Array.isArray(parsed.periodLogs) ? parsed.periodLogs : INITIAL_STATE.periodLogs,
      checkoutDraft: {
        ...INITIAL_STATE.checkoutDraft,
        ...(parsed.checkoutDraft ?? {}),
      },
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function savePersistedState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors in restricted preview browsers
  }
}

export function clearPersistedState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
