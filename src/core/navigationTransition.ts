import type { JourneyMode, RootTab, ScreenId } from '../app/types';

export type NavTransitionDirection =
  | 'none'
  | 'fade'
  | 'tab-forward'
  | 'tab-back'
  | 'push'
  | 'pop';

const TAB_ORDER: readonly RootTab[] = ['home', 'calendar', 'tools', 'profile'];

/**
 * Returns the root tab index for a given screen, or -1 if it is a sub-screen.
 */
export function getRootTabForScreen(screen: ScreenId): RootTab | null {
  if (screen === 'home') return 'home';
  if (screen === 'calendar' || screen === 'vaccines') return 'calendar';
  if (screen === 'tools') return 'tools';
  if (screen === 'profile') return 'profile';
  return null;
}

/**
 * Resolves the transition direction when switching via root navigation tabs.
 */
export function getTabTransitionDirection(
  fromTab: RootTab,
  toTab: RootTab,
  fromScreen: ScreenId,
  mode: JourneyMode
): NavTransitionDirection {
  const targetScreen: ScreenId =
    toTab === 'calendar' && mode === 'postpartum' ? 'vaccines' : toTab;

  if (fromScreen === targetScreen) return 'none';

  // If currently inside a sub-screen and clicking its parent tab, gently pull back.
  if (fromTab === toTab) return 'pop';

  const fromIdx = TAB_ORDER.indexOf(fromTab);
  const toIdx = TAB_ORDER.indexOf(toTab);
  if (fromIdx === -1 || toIdx === -1) return 'fade';
  return toIdx > fromIdx ? 'tab-forward' : 'tab-back';
}

/**
 * Resolves the transition direction when navigating directly to a screen.
 */
export function getNavigateTransitionDirection(
  fromScreen: ScreenId,
  toScreen: ScreenId
): NavTransitionDirection {
  if (fromScreen === toScreen) return 'none';
  const fromTab = getRootTabForScreen(fromScreen);
  const toTab = getRootTabForScreen(toScreen);
  if (fromTab && toTab) {
    const fromIdx = TAB_ORDER.indexOf(fromTab);
    const toIdx = TAB_ORDER.indexOf(toTab);
    return toIdx > fromIdx ? 'tab-forward' : 'tab-back';
  }
  if (!toTab) return 'push';
  return 'pop';
}

/**
 * Maps a transition direction to its CSS animation utility class.
 */
export function getPageTransitionClass(direction: NavTransitionDirection): string {
  switch (direction) {
    case 'tab-forward':
      return 'animate-page-tab-forward';
    case 'tab-back':
      return 'animate-page-tab-back';
    case 'push':
      return 'animate-page-push';
    case 'pop':
      return 'animate-page-pop';
    case 'fade':
      return 'animate-page-fade';
    default:
      return '';
  }
}
