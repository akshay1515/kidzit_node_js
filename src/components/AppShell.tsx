import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Calendar,
  Home,
  LayoutGrid,
  Pause,
  Play,
  Plus,
  TrendingUp,
  User,
} from 'lucide-react';
import type { AudioTrack, JourneyMode, RootTab, ScreenId } from '../app/types';
import { KidzItMark } from './KidzItMark';
import { MandalaBackdrop } from './MandalaBackdrop';
import { GooeyQuickMenu } from './GooeyQuickMenu';
import { IconSwap, TextSwap } from './Motion';
import { SectionInfoProvider } from './SectionInfo';
import {
  getPageTransitionClass,
  type NavTransitionDirection,
} from '../core/navigationTransition';

export type ModeTransitionPhase = 'idle' | 'exiting' | 'entering';

const MODE_WASH_COLORS: Record<JourneyMode, string> = {
  pregnancy: 'radial-gradient(ellipse 72% 58% at 50% 24%, rgba(106,126,64,0.22), rgba(238,242,226,0.08) 55%, transparent 80%)',
  cycle: 'radial-gradient(ellipse 72% 58% at 50% 24%, rgba(217,120,108,0.22), rgba(253,241,239,0.10) 55%, transparent 80%)',
  partner: 'radial-gradient(ellipse 72% 58% at 50% 24%, rgba(233,196,106,0.24), rgba(252,246,230,0.10) 55%, transparent 80%)',
  postpartum: 'radial-gradient(ellipse 72% 58% at 50% 24%, rgba(106,126,64,0.20), rgba(217,120,108,0.09) 55%, transparent 80%)',
};

interface AppShellProps {
  activeTab: RootTab;
  mode: JourneyMode;
  pendingMode?: JourneyMode | null;
  modeTransitionPhase?: ModeTransitionPhase;
  modeWashKey?: number;
  pageTransition?: NavTransitionDirection;
  pageTransitionKey?: string;
  screen: ScreenId;
  playingTrack: AudioTrack | null;
  isPlaying: boolean;
  onSelectTab: (tab: RootTab) => void;
  onChangeMode: (mode: JourneyMode) => void;
  onTogglePlay: () => void;
  onOpenAudio: () => void;
  onOpenQuickLog: () => void;
  onSelectScreen?: (screen: ScreenId) => void;
  onQuickWater?: () => void;
  onQuickDiary?: () => void;
  onQuickKick?: () => void;
  children: React.ReactNode;
}

const MODE_LABELS: { id: JourneyMode; label: string }[] = [
  { id: 'pregnancy', label: 'Pregnancy' },
  { id: 'cycle', label: 'Cycle' },
  { id: 'partner', label: 'Partner' },
  { id: 'postpartum', label: 'Postpartum' },
];

export function AppShell({
  activeTab,
  mode,
  pendingMode = null,
  modeTransitionPhase = 'idle',
  modeWashKey = 0,
  pageTransition = 'none',
  pageTransitionKey,
  screen,
  playingTrack,
  isPlaying,
  onSelectTab,
  onChangeMode,
  onTogglePlay,
  onOpenAudio,
  onOpenQuickLog,
  onSelectScreen,
  onQuickWater,
  onQuickDiary,
  onQuickKick,
  children,
}: AppShellProps) {
  const [gooeyOpen, setGooeyOpen] = useState(false);
  const mobileTabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const desktopTabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const modeBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [navPill, setNavPill] = useState<{
    left: number;
    width: number;
    ready: boolean;
    animate: boolean;
  }>({ left: 0, width: 0, ready: false, animate: false });
  const navPillMountedRef = useRef(false);
  const [desktopPill, setDesktopPill] = useState<{
    top: number;
    height: number;
    ready: boolean;
    animate: boolean;
  }>({ top: 0, height: 0, ready: false, animate: false });
  const desktopPillMountedRef = useRef(false);

  const visualMode = pendingMode ?? mode;
  const activeModeIndex = Math.max(0, MODE_LABELS.findIndex((m) => m.id === visualMode));
  const [modePill, setModePill] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
    ready: boolean;
    animate: boolean;
  }>({ left: 0, top: 0, width: 0, height: 0, ready: false, animate: false });
  const modePillMountedRef = useRef(false);

  const tabs: { id: RootTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-[19px] h-[19px]" strokeWidth={1.9} /> },
    {
      id: 'calendar',
      label: mode === 'postpartum' ? 'Growth' : 'Calendar',
      icon:
        mode === 'postpartum' ? (
          <TrendingUp className="w-[19px] h-[19px]" strokeWidth={1.9} />
        ) : (
          <Calendar className="w-[19px] h-[19px]" strokeWidth={1.9} />
        ),
    },
    {
      id: 'tools',
      label: 'Tools',
      icon: <LayoutGrid className="w-[19px] h-[19px]" strokeWidth={1.9} />,
    },
    { id: 'profile', label: 'Profile', icon: <User className="w-[19px] h-[19px]" strokeWidth={1.9} /> },
  ];

  const isRootScreen =
    screen === 'home' ||
    screen === 'calendar' ||
    screen === 'tools' ||
    screen === 'profile' ||
    screen === 'vaccines';

  const activeTabIndex = tabs.findIndex((t) => t.id === activeTab);

  useLayoutEffect(() => {
    if (!isRootScreen) {
      navPillMountedRef.current = false;
      return;
    }
    const el = mobileTabRefs.current[activeTabIndex];
    if (!el) return;
    const shouldAnimate = navPillMountedRef.current;
    setNavPill({
      left: el.offsetLeft,
      width: el.offsetWidth,
      ready: true,
      animate: shouldAnimate,
    });
    navPillMountedRef.current = true;
  }, [activeTabIndex, isRootScreen, mode]);

  useEffect(() => {
    if (!isRootScreen) return;
    const onResize = () => {
      const el = mobileTabRefs.current[activeTabIndex];
      if (!el) return;
      setNavPill({
        left: el.offsetLeft,
        width: el.offsetWidth,
        ready: true,
        animate: false,
      });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [activeTabIndex, isRootScreen]);

  useLayoutEffect(() => {
    const el = desktopTabRefs.current[activeTabIndex];
    if (!el) return;
    const shouldAnimate = desktopPillMountedRef.current;
    setDesktopPill({
      top: el.offsetTop,
      height: el.offsetHeight,
      ready: true,
      animate: shouldAnimate,
    });
    desktopPillMountedRef.current = true;
  }, [activeTabIndex, mode]);

  useEffect(() => {
    const onResize = () => {
      const el = desktopTabRefs.current[activeTabIndex];
      if (!el) return;
      setDesktopPill({
        top: el.offsetTop,
        height: el.offsetHeight,
        ready: true,
        animate: false,
      });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [activeTabIndex]);

  useLayoutEffect(() => {
    const el = modeBtnRefs.current[activeModeIndex];
    if (!el) return;
    const shouldAnimate = modePillMountedRef.current;
    setModePill({
      left: el.offsetLeft,
      top: el.offsetTop,
      width: el.offsetWidth,
      height: el.offsetHeight,
      ready: true,
      animate: shouldAnimate,
    });
    modePillMountedRef.current = true;
  }, [activeModeIndex]);

  useEffect(() => {
    const onResize = () => {
      const el = modeBtnRefs.current[activeModeIndex];
      if (!el) return;
      setModePill({
        left: el.offsetLeft,
        top: el.offsetTop,
        width: el.offsetWidth,
        height: el.offsetHeight,
        ready: true,
        animate: false,
      });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [activeModeIndex]);

  return (
    <SectionInfoProvider screen={screen} mode={mode}>
      <div className="relative min-h-screen text-[#1B1C17] flex flex-col lg:flex-row">
      <MandalaBackdrop />

      {/* Desktop Left Navigation Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[252px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-white/90 backdrop-blur-md border-r border-[#EAE8DE] px-4 py-6 justify-between z-20">
        <div>
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="px-3 flex items-center gap-2.5 text-left cursor-pointer"
          >
            <KidzItMark size={28} />
            <span className="font-display text-[22px] font-bold tracking-[-0.3px] text-[#1B1C17] whitespace-nowrap">
              The KidzIt
            </span>
          </button>

          <nav className="relative mt-8 space-y-1.5" aria-label="Main navigation">
            {/* Gliding botanical pill behind the active desktop navigation item */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute left-0 right-0 top-0 rounded-[14px] bg-[#EEF2E2] shadow-[inset_0_0_0_1px_rgba(59,77,20,0.06)] z-0 motion-reduce:transition-none ${
                desktopPill.animate
                  ? 'transition-[transform,height] duration-[320ms] ease-[cubic-bezier(0.22,1.12,0.36,1)]'
                  : ''
              } ${desktopPill.ready ? 'opacity-100' : 'opacity-0'}`}
              style={{
                height: `${desktopPill.height}px`,
                transform: `translateY(${desktopPill.top}px)`,
              }}
            />
            {tabs.map((tab, idx) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(node) => {
                    desktopTabRefs.current[idx] = node;
                  }}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onSelectTab(tab.id)}
                  className={`relative z-10 w-full min-h-[48px] px-3.5 rounded-[14px] flex items-center gap-3 text-[15px] font-medium whitespace-nowrap transition-colors duration-200 cursor-pointer ${
                    active
                      ? desktopPill.ready
                        ? 'text-[#3B4D14]'
                        : 'bg-[#EEF2E2] text-[#3B4D14]'
                      : 'text-[#596246] hover:bg-[#FBFAF1]/80 hover:text-[#1B1C17]'
                  }`}
                >
                  <span
                    className={`inline-flex items-center justify-center transition-transform duration-250 motion-reduce:transition-none ${
                      active ? 'scale-[1.06]' : 'scale-100'
                    }`}
                  >
                    {tab.id === 'calendar' ? (
                      <IconSwap swapKey={mode === 'postpartum'}>{tab.icon}</IconSwap>
                    ) : (
                      tab.icon
                    )}
                  </span>
                  <span>{tab.id === 'calendar' ? <TextSwap text={tab.label} /> : tab.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-8 px-2 pt-6 border-t border-[#EAE8DE]">
            <p className="text-[12px] font-medium text-[#596246] px-1 mb-2.5">Preview mode</p>
            <div className="relative grid grid-cols-2 gap-1 p-1 rounded-[12px] bg-[#FBFAF1] border border-[#EAE8DE]/80">
              {/* Gliding olive pill behind the selected mode button */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute top-0 left-0 rounded-[9px] bg-[#3B4D14] shadow-[0_4px_12px_rgba(59,77,20,0.22)] z-0 motion-reduce:transition-none ${
                  modePill.animate
                    ? 'transition-[transform,width,height] duration-[340ms] ease-[cubic-bezier(0.32,1.12,0.42,1)]'
                    : ''
                } ${modePill.ready ? 'opacity-100' : 'opacity-0'}`}
                style={{
                  width: `${modePill.width}px`,
                  height: `${modePill.height}px`,
                  transform: `translate(${modePill.left}px, ${modePill.top}px)`,
                }}
              />
              {MODE_LABELS.map((item, idx) => {
                const selected = visualMode === item.id;
                return (
                  <button
                    key={item.id}
                    ref={(node) => {
                      modeBtnRefs.current[idx] = node;
                    }}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onChangeMode(item.id)}
                    className={`relative z-10 min-h-[38px] px-2 rounded-[10px] text-[12px] font-medium whitespace-nowrap transition-colors duration-[250ms] cursor-pointer ${
                      selected
                        ? modePill.ready
                          ? 'text-white'
                          : 'bg-[#3B4D14] text-white'
                        : modePill.ready
                          ? 'text-[#596246] hover:text-[#1B1C17]'
                          : 'bg-[#FBFAF1] text-[#596246] hover:text-[#1B1C17] hover:bg-[#F1F5E8]/80'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenQuickLog}
          className="w-full min-h-[48px] px-4 rounded-[14px] bg-[#3B4D14] text-white text-[14px] font-medium flex items-center justify-center gap-2 hover:bg-[#2F3E0F] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <TextSwap
            text={
              visualMode === 'cycle'
                ? 'Cycle log'
                : visualMode === 'postpartum'
                  ? 'Baby log'
                  : visualMode === 'partner'
                    ? 'Partner check-in'
                    : 'Quick log'
            }
          />
        </button>
      </aside>

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 min-w-0 flex flex-col overflow-x-clip">
        {modeWashKey > 0 && (
          <div
            key={modeWashKey}
            aria-hidden="true"
            className="animate-mode-wash pointer-events-none fixed inset-0 lg:left-[252px] z-0"
            style={{ background: MODE_WASH_COLORS[visualMode] }}
          />
        )}
        <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 lg:px-10 pt-5 lg:pt-8 pb-32 lg:pb-16">
          <div
            className={
              modeTransitionPhase === 'exiting'
                ? 'animate-mode-exit'
                : modeTransitionPhase === 'entering'
                  ? 'animate-mode-enter'
                  : ''
            }
          >
            <div
              key={pageTransitionKey ?? screen}
              className={
                modeTransitionPhase === 'idle' ? getPageTransitionClass(pageTransition) : ''
              }
            >
              {children}
            </div>
          </div>
        </main>

        {/* Persistent Audio Mini-Player */}
        {playingTrack && isPlaying && screen !== 'audio_library' && (
          <div className="fixed bottom-[94px] lg:bottom-6 left-4 right-4 lg:left-auto lg:right-8 lg:w-[360px] z-30 bg-white/95 backdrop-blur border border-[#EAE8DE] rounded-[18px] p-3 flex items-center gap-3 shadow-float-sheet animate-fade-in">
            <button
              type="button"
              onClick={onOpenAudio}
              className="flex-1 min-w-0 text-left cursor-pointer"
            >
              <p className="text-[13px] font-semibold text-[#1B1C17] truncate">
                {playingTrack.title}
              </p>
              <p className="text-[12px] text-[#596246] truncate tabular-nums">
                Playing · {playingTrack.durationLabel}
              </p>
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
              className="min-h-[44px] min-w-[44px] rounded-full bg-[#EEF2E2] text-[#3B4D14] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <IconSwap swapKey={isPlaying}>
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              </IconSwap>
            </button>
          </div>
        )}
      </div>

      {/* Floating Pill Mobile Bottom Navigation with Center Olive Quick-Log FAB */}
      {isRootScreen && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 px-4 pb-safe pointer-events-none">
          <nav
            aria-label="Mobile navigation"
            className="relative pointer-events-auto mx-auto max-w-[420px] bg-white/96 backdrop-blur-md border border-[#EAE8DE] rounded-full h-[64px] px-2 shadow-float-nav grid grid-cols-5 items-center"
          >
            {/* Sliding Tab Pill indicator gliding smoothly behind the active tab & center FAB */}
            <span
              aria-hidden="true"
              className={`absolute top-[7px] bottom-[7px] left-0 rounded-full bg-[#EEF2E2] shadow-[inset_0_0_0_1px_rgba(59,77,20,0.06)] pointer-events-none z-0 motion-reduce:transition-none ${
                navPill.animate
                  ? 'transition-[transform,width] duration-[400ms] ease-[cubic-bezier(0.32,1.12,0.42,1)]'
                  : ''
              } ${navPill.ready ? 'opacity-100' : 'opacity-0'}`}
              style={{
                width: `${navPill.width}px`,
                transform: `translateX(${navPill.left}px)`,
              }}
            />

            {tabs.slice(0, 2).map((tab, idx) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(node) => {
                    mobileTabRefs.current[idx] = node;
                  }}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onSelectTab(tab.id)}
                  className={`relative z-10 h-[48px] rounded-full flex flex-col items-center justify-center gap-0.5 transition-colors duration-200 cursor-pointer ${
                    active ? 'text-[#3B4D14]' : 'text-[#596246] hover:text-[#1B1C17]'
                  }`}
                >
                  <span
                    className={`transition-transform duration-200 motion-reduce:transition-none ${
                      active ? 'scale-105' : 'scale-100'
                    }`}
                  >
                    {tab.icon}
                  </span>
                  <span className="text-[10.5px] leading-none font-semibold whitespace-nowrap">
                    {tab.label}
                  </span>
                </button>
              );
            })}

            {/* Center Gooey Quick Log Menu */}
            <div className="relative z-20 flex items-center justify-center">
              <GooeyQuickMenu
                mode={mode}
                open={gooeyOpen}
                onToggle={() => setGooeyOpen((v) => !v)}
                onClose={() => setGooeyOpen(false)}
                onSelectScreen={onSelectScreen}
                onQuickKick={() => (onQuickKick ? onQuickKick() : onOpenQuickLog())}
                onQuickWater={() => (onQuickWater ? onQuickWater() : onOpenQuickLog())}
                onQuickDiary={() => (onQuickDiary ? onQuickDiary() : onOpenQuickLog())}
                onOpenFullSheet={onOpenQuickLog}
              />
            </div>

            {tabs.slice(2, 4).map((tab, offset) => {
              const idx = offset + 2;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(node) => {
                    mobileTabRefs.current[idx] = node;
                  }}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onSelectTab(tab.id)}
                  className={`relative z-10 h-[48px] rounded-full flex flex-col items-center justify-center gap-0.5 transition-colors duration-200 cursor-pointer ${
                    active ? 'text-[#3B4D14]' : 'text-[#596246] hover:text-[#1B1C17]'
                  }`}
                >
                  <span
                    className={`transition-transform duration-200 motion-reduce:transition-none ${
                      active ? 'scale-105' : 'scale-100'
                    }`}
                  >
                    {tab.icon}
                  </span>
                  <span className="text-[10.5px] leading-none font-semibold whitespace-nowrap">
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      )}
      </div>
    </SectionInfoProvider>
  );
}
