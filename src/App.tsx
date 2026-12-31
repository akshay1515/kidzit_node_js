/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Baby,
  Briefcase,
  Calendar,
  Check,
  Droplet,
  FilePenLine,
  FileText,
  Flower2,
  Moon,
  Smile,
  Sparkles,
  Syringe,
  Users,
  X,
  Zap,
} from 'lucide-react';
import type { AppState, FlowIntensity, JourneyMode, RootTab, ScreenId } from './app/types';
import {
  calculateChecklistProgress,
  calculatePregnancyFromLmp,
  formatTimer,
  getCycleDay,
} from './core/calculations';
import {
  formatShortMonthDay,
  getPeriodStartDate,
  removePeriodLog,
  upsertPeriodLog,
} from './core/periodLogic';
import { getRoleCapabilities } from './core/roleCapabilities';
import {
  getNavigateTransitionDirection,
  getTabTransitionDirection,
  type NavTransitionDirection,
} from './core/navigationTransition';
import { INITIAL_STATE, TODAY_ISO } from './core/seedData';
import { clearPersistedState, loadPersistedState, savePersistedState } from './core/storage';
import { AppShell, type ModeTransitionPhase } from './components/AppShell';
import { BabyFeetButton } from './components/BabyFeetButton';
import { SheetMandalaAccent } from './components/MandalaBackdrop';
import { ConfettiBurst } from './components/Motion';
import { Button, Toast, useAnimatedMount, useBodyScrollLock } from './components/ui';
import { OnboardingFlow } from './features/onboarding/OnboardingFlow';
import { HomeViews } from './features/home/HomeViews';
import { CalendarView } from './features/calendar/CalendarView';
import { ToolsHub } from './features/tools/ToolsHub';
import { WaterTrackerView } from './features/tools/WaterTrackerView';
import { KickMeterView } from './features/tools/KickMeterView';
import { ContractionTimerView } from './features/tools/ContractionTimerView';
import { DiaryView } from './features/tools/DiaryView';
import { ChecklistView } from './features/tools/ChecklistView';
import { AudioLibraryView } from './features/tools/AudioLibraryView';
import { AnnouncementsView } from './features/tools/AnnouncementsView';
import { DoctorSummaryView, ReportVaultView, VitalsView } from './features/care/VitalsAndVaultView';
import { CommunityView, TeleconsultsView } from './features/care/CommunityView';
import { CompanionView, MemoryBookView } from './features/care/CompanionAndBookView';
import { BabyLogView, MoodCheckinView, VaccinesView } from './features/postpartum/PostpartumViews';
import { CheckoutView, PaymentSuccessView, PlansView } from './features/subscription/SubscriptionFlow';
import {
  HealthSyncView,
  LanguageView,
  PartnerSyncView,
  PrivacyView,
  ProfileView,
  RemindersView,
} from './features/profile/ProfileAndSettings';

const ONBOARDING_SCREENS = new Set<ScreenId>([
  'splash',
  'onboarding',
  'login',
  'otp',
  'setup_role',
  'setup_mode',
  'setup_date',
]);

export default function App() {
  const [state, setState] = useState<AppState>(() => loadPersistedState());
  const [screen, setScreen] = useState<ScreenId>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return 'home';
    return 'home';
  });
  const [history, setHistory] = useState<ScreenId[]>([]);
  const [activeTab, setActiveTab] = useState<RootTab>('home');
  const [quickLogOpen, setQuickLogOpen] = useState(false);
  const { rendered: quickLogRendered, closing: quickLogClosing } = useAnimatedMount(
    quickLogOpen,
    210
  );
  useBodyScrollLock(quickLogRendered);
  const [toast, setToast] = useState<string | null>(null);
  const [confettiKey, setConfettiKey] = useState(0);
  const [modePhase, setModePhase] = useState<ModeTransitionPhase>('idle');
  const [pendingMode, setPendingMode] = useState<JourneyMode | null>(null);
  const [modeWashKey, setModeWashKey] = useState(0);
  const [navTransition, setNavTransition] = useState<{
    direction: NavTransitionDirection;
    seq: number;
  }>({ direction: 'none', seq: 0 });
  const exitTimerRef = useRef<number | null>(null);
  const enterTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!quickLogOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQuickLogOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quickLogOpen]);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
      if (enterTimerRef.current !== null) window.clearTimeout(enterTimerRef.current);
    };
  }, []);

  const celebrate = useCallback(() => {
    setConfettiKey((k) => k + 1);
  }, []);

  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const navigate = useCallback(
    (next: ScreenId) => {
      if (next === screen) return;
      const direction = getNavigateTransitionDirection(screen, next);
      setNavTransition((prev) => ({ direction, seq: prev.seq + 1 }));
      setHistory((prev) => [...prev.slice(-15), screen]);
      setScreen(next);
      if (next === 'home') setActiveTab('home');
      else if (next === 'calendar' || next === 'vaccines') setActiveTab('calendar');
      else if (next === 'tools') setActiveTab('tools');
      else if (next === 'profile') setActiveTab('profile');
      window.scrollTo({ top: 0 });
    },
    [screen]
  );

  const goBack = useCallback(() => {
    setNavTransition((prev) => ({ direction: 'pop', seq: prev.seq + 1 }));
    setHistory((prev) => {
      if (prev.length === 0) {
        setScreen('home');
        setActiveTab('home');
        return [];
      }
      const next = prev[prev.length - 1];
      setScreen(next);
      if (next === 'home') setActiveTab('home');
      else if (next === 'calendar' || next === 'vaccines') setActiveTab('calendar');
      else if (next === 'tools') setActiveTab('tools');
      else if (next === 'profile') setActiveTab('profile');
      window.scrollTo({ top: 0 });
      return prev.slice(0, -1);
    });
  }, []);

  const handleSelectTab = useCallback(
    (tab: RootTab) => {
      const targetScreen: ScreenId =
        tab === 'calendar' && state.profile.mode === 'postpartum' ? 'vaccines' : tab;
      if (screen === targetScreen) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const direction = getTabTransitionDirection(activeTab, tab, screen, state.profile.mode);
      setNavTransition((prev) => ({ direction, seq: prev.seq + 1 }));
      setActiveTab(tab);
      setHistory([]);
      setScreen(targetScreen);
      window.scrollTo({ top: 0 });
    },
    [activeTab, screen, state.profile.mode]
  );

  const handleChangeMode = useCallback(
    (mode: JourneyMode) => {
      const isAlreadyTarget =
        mode === state.profile.mode && pendingMode === null && screen === 'home';
      if (isAlreadyTarget || mode === pendingMode) return;

      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
      if (enterTimerRef.current !== null) window.clearTimeout(enterTimerRef.current);

      setPendingMode(mode);
      setModePhase('exiting');
      setModeWashKey((k) => k + 1);

      exitTimerRef.current = window.setTimeout(() => {
        setState((prev) => ({
          ...prev,
          profile: {
            ...prev.profile,
            mode,
            role: mode === 'partner' ? 'father' : 'mother',
          },
        }));
        setActiveTab('home');
        setScreen('home');
        setHistory([]);
        setNavTransition((prev) => ({ direction: 'none', seq: prev.seq + 1 }));
        setPendingMode(null);
        setModePhase('entering');
        window.scrollTo({ top: 0 });
        showToast(`Switched to ${mode} mode`);

        enterTimerRef.current = window.setTimeout(() => {
          setModePhase('idle');
          enterTimerRef.current = null;
        }, 440);
        exitTimerRef.current = null;
      }, 175);
    },
    [pendingMode, screen, showToast, state.profile.mode]
  );

  const handleResetDemo = useCallback(() => {
    clearPersistedState();
    setState(INITIAL_STATE);
    setActiveTab('home');
    setScreen('home');
    setHistory([]);
    setNavTransition((prev) => ({ direction: 'fade', seq: prev.seq + 1 }));
    showToast('Preview data reset to defaults');
  }, [showToast]);

  const handleTogglePlay = useCallback((trackId: string) => {
    setState((prev) => {
      if (prev.playingTrackId === trackId) {
        return { ...prev, isPlaying: !prev.isPlaying };
      }
      return { ...prev, playingTrackId: trackId, isPlaying: true };
    });
  }, []);

  const handleLogPeriod = useCallback(
    (dateIso: string, flow: FlowIntensity) => {
      setState((prev) => ({
        ...prev,
        periodLogs: upsertPeriodLog(prev.periodLogs, dateIso, flow),
      }));
      showToast(`Period logged for ${formatShortMonthDay(dateIso)} · ${flow} flow`);
    },
    [showToast]
  );

  const handleRemovePeriod = useCallback(
    (dateIso: string) => {
      setState((prev) => ({
        ...prev,
        periodLogs: removePeriodLog(prev.periodLogs, dateIso),
      }));
      showToast(`Removed period log for ${formatShortMonthDay(dateIso)}`);
    },
    [showToast]
  );

  const playingTrack = state.tracks.find((t) => t.id === state.playingTrackId) ?? null;

  if (ONBOARDING_SCREENS.has(screen)) {
    return (
      <>
        <OnboardingFlow
          screen={screen}
          initialPhone={state.profile.phone}
          initialRole={state.profile.role}
          initialMode={state.profile.mode}
          initialLmp={state.profile.lmpDate}
          initialDue={state.profile.dueDate}
          onNavigate={navigate}
          onToast={showToast}
          onCompleteSetup={({ phone, role, mode, lmpDate, dueDate }) => {
            setState((prev) => ({
              ...prev,
              onboardingComplete: true,
              profile: { ...prev.profile, phone, role, mode, lmpDate, dueDate },
            }));
            setActiveTab('home');
            setScreen('home');
            setHistory([]);
            showToast('Your personalized journey is ready');
          }}
        />
        <Toast message={toast} />
      </>
    );
  }

  return (
    <AppShell
      activeTab={activeTab}
      mode={state.profile.mode}
      pendingMode={pendingMode}
      modeTransitionPhase={modePhase}
      modeWashKey={modeWashKey}
      pageTransition={navTransition.direction}
      pageTransitionKey={screen === 'home' ? `home-${state.profile.mode}-${navTransition.seq}` : `${screen}-${navTransition.seq}`}
      screen={screen}
      playingTrack={playingTrack}
      isPlaying={state.isPlaying}
      onSelectTab={handleSelectTab}
      onChangeMode={handleChangeMode}
      onTogglePlay={() => playingTrack && handleTogglePlay(playingTrack.id)}
      onOpenAudio={() => navigate('audio_library')}
      onOpenQuickLog={() => setQuickLogOpen(true)}
      onSelectScreen={(next) => navigate(next)}
      onQuickKick={() => navigate('kick_meter')}
      onQuickDiary={() => navigate('diary')}
      onQuickWater={() => {
        const next = Math.min(20, state.waterGlasses + 1);
        setState((prev) => ({ ...prev, waterGlasses: Math.min(20, prev.waterGlasses + 1) }));
        if (next === state.waterGoal) {
          celebrate();
          showToast('Daily water goal reached!');
        } else {
          showToast(`Water logged · ${next}/${state.waterGoal} glasses`);
        }
      }}
    >
      <ConfettiBurst triggerKey={confettiKey} />
      {screen === 'home' && (
        <HomeViews
          key={state.profile.mode}
          state={state}
          onNavigate={navigate}
          onIncrementWater={() => {
            const next = Math.min(20, state.waterGlasses + 1);
            setState((prev) => ({ ...prev, waterGlasses: Math.min(20, prev.waterGlasses + 1) }));
            if (next === state.waterGoal) {
              celebrate();
              showToast('Daily water goal reached!');
            } else {
              showToast('Logged 1 glass of water');
            }
          }}
          onTogglePlayTrack={handleTogglePlay}
          onToggleSymptom={(sym) =>
            setState((prev) => {
              const exists = prev.selectedCycleSymptoms.includes(sym);
              return {
                ...prev,
                selectedCycleSymptoms: exists
                  ? prev.selectedCycleSymptoms.filter((s) => s !== sym)
                  : [...prev.selectedCycleSymptoms, sym],
              };
            })
          }
          onLogPeriod={handleLogPeriod}
          onRemovePeriod={handleRemovePeriod}
          onToast={showToast}
        />
      )}

      {screen === 'calendar' && (
        <CalendarView
          mode={state.profile.mode}
          cycleLength={state.profile.cycleLength}
          periodLogs={state.periodLogs}
          events={state.events}
          onAddEvent={(event) =>
            setState((prev) => ({
              ...prev,
              events: [...prev.events, { ...event, id: `e${Date.now()}` }],
            }))
          }
          onLogPeriod={handleLogPeriod}
          onRemovePeriod={handleRemovePeriod}
          onEditDates={() => navigate('setup_date')}
          onToast={showToast}
        />
      )}

      {screen === 'tools' && (
        <ToolsHub
          state={state}
          onNavigate={navigate}
          onOpenQuickLog={() => setQuickLogOpen(true)}
        />
      )}

      {screen === 'water_tracker' && (
        <WaterTrackerView
          glasses={state.waterGlasses}
          goal={state.waterGoal}
          history={state.waterHistory}
          onBack={goBack}
          onAdd={() => {
            const next = Math.min(20, state.waterGlasses + 1);
            setState((prev) => ({ ...prev, waterGlasses: Math.min(20, prev.waterGlasses + 1) }));
            if (next === state.waterGoal) celebrate();
          }}
          onRemove={() => {
            setState((prev) => ({ ...prev, waterGlasses: Math.max(0, prev.waterGlasses - 1) }));
          }}
        />
      )}

      {screen === 'kick_meter' && (
        <KickMeterView
          kicks={state.activeKicks}
          elapsedSec={state.activeKickSeconds}
          sessions={state.kickSessions}
          onBack={goBack}
          onTapKick={() => {
            const next = state.activeKicks + 1;
            setState((prev) => ({ ...prev, activeKicks: prev.activeKicks + 1 }));
            if (next === 10) {
              celebrate();
              showToast('10 kicks reached! Great movement');
            }
          }}
          onUndoKick={() =>
            setState((prev) => ({ ...prev, activeKicks: Math.max(0, prev.activeKicks - 1) }))
          }
          onTick={() =>
            setState((prev) => ({ ...prev, activeKickSeconds: prev.activeKickSeconds + 1 }))
          }
          onFinishSession={() => {
            setState((prev) => ({
              ...prev,
              kickSessions: [
                {
                  id: `k${Date.now()}`,
                  dateLabel: 'Just now',
                  kicks: prev.activeKicks,
                  durationSec: prev.activeKickSeconds,
                },
                ...prev.kickSessions,
              ],
              activeKicks: 0,
              activeKickSeconds: 0,
            }));
            celebrate();
            showToast('Kick session saved');
          }}
        />
      )}

      {screen === 'contraction_timer' && (
        <ContractionTimerView
          entries={state.contractions}
          onBack={goBack}
          onAddEntry={(entry) =>
            setState((prev) => ({
              ...prev,
              contractions: [{ ...entry, id: `c${Date.now()}` }, ...prev.contractions],
            }))
          }
          onToast={showToast}
        />
      )}

      {screen === 'diary' && (
        <DiaryView
          entries={state.diaryEntries}
          onBack={goBack}
          onAddEntry={(entry) =>
            setState((prev) => ({
              ...prev,
              diaryEntries: [{ ...entry, id: `d${Date.now()}` }, ...prev.diaryEntries],
            }))
          }
          onToast={showToast}
        />
      )}

      {screen === 'checklist' && (
        <ChecklistView
          items={state.checklist}
          onBack={goBack}
          onToggleItem={(id) =>
            setState((prev) => ({
              ...prev,
              checklist: prev.checklist.map((i) => (i.id === id ? { ...i, packed: !i.packed } : i)),
            }))
          }
          onAddItem={(item) =>
            setState((prev) => ({
              ...prev,
              checklist: [...prev.checklist, { ...item, id: `h${Date.now()}` }],
            }))
          }
        />
      )}

      {screen === 'audio_library' && (
        <AudioLibraryView
          tracks={state.tracks}
          playingTrackId={state.playingTrackId}
          isPlaying={state.isPlaying}
          onBack={goBack}
          onTogglePlay={handleTogglePlay}
          onToggleDownload={(id) =>
            setState((prev) => ({
              ...prev,
              tracks: prev.tracks.map((t) =>
                t.id === id ? { ...t, downloaded: !t.downloaded } : t
              ),
            }))
          }
        />
      )}

      {screen === 'announcements' && <AnnouncementsView onBack={goBack} onToast={showToast} />}

      {screen === 'vitals' && (
        <VitalsView
          readings={state.vitals}
          onBack={goBack}
          onAddReading={(r) =>
            setState((prev) => ({ ...prev, vitals: [...prev.vitals, { ...r, id: `v${Date.now()}` }] }))
          }
          onOpenSummary={() => navigate('doctor_summary')}
          onToast={showToast}
        />
      )}

      {screen === 'report_vault' && (
        <ReportVaultView
          reports={state.reports}
          onBack={goBack}
          onAddReport={(r) =>
            setState((prev) => ({ ...prev, reports: [{ ...r, id: `r${Date.now()}` }, ...prev.reports] }))
          }
          onOpenSummary={() => navigate('doctor_summary')}
          onToast={showToast}
        />
      )}

      {screen === 'doctor_summary' && (
        <DoctorSummaryView
          patientName={state.profile.name}
          dueDate={state.profile.dueDate}
          reports={state.reports}
          onBack={goBack}
          onToast={showToast}
        />
      )}

      {screen === 'companion' && <CompanionView onBack={goBack} />}

      {screen === 'memory_book' && (
        <MemoryBookView
          diaryCount={state.diaryEntries.length}
          babyName={state.profile.babyName}
          onBack={goBack}
          onOrderBook={() => {
            setState((prev) => ({
              ...prev,
              checkoutDraft: {
                planId: 'complete',
                months: 9,
                title: `${prev.profile.babyName}’s Keepsake Memory Book`,
                amount: 799,
                kind: 'memory_book',
                subtitle: 'Print-ready PDF keepsake',
              },
            }));
            navigate('checkout');
          }}
          onToast={showToast}
        />
      )}

      {screen === 'community' && (
        <CommunityView
          posts={state.communityPosts}
          onBack={goBack}
          onToggleLike={(id) =>
            setState((prev) => ({
              ...prev,
              communityPosts: prev.communityPosts.map((p) =>
                p.id === id
                  ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }
                  : p
              ),
            }))
          }
          onToggleSave={(id) =>
            setState((prev) => ({
              ...prev,
              communityPosts: prev.communityPosts.map((p) =>
                p.id === id ? { ...p, saved: !p.saved } : p
              ),
            }))
          }
          onAddPost={(post) =>
            setState((prev) => ({
              ...prev,
              communityPosts: [
                { ...post, id: `cp${Date.now()}`, timeAgo: 'Just now', likes: 0, comments: 0, liked: false, saved: false },
                ...prev.communityPosts,
              ],
            }))
          }
          onOpenConsults={() => navigate('teleconsults')}
          onToast={showToast}
        />
      )}

      {screen === 'teleconsults' && (
        <TeleconsultsView
          onBack={goBack}
          onOpenCompanion={() => navigate('companion')}
          onBook={(title, amount, subtitle) => {
            setState((prev) => ({
              ...prev,
              checkoutDraft: { planId: 'complete', months: 1, title, amount, kind: 'teleconsult', subtitle },
            }));
            navigate('checkout');
          }}
        />
      )}

      {screen === 'baby_log' && (
        <BabyLogView
          logs={state.babyLogs}
          onBack={goBack}
          onAddLog={(entry) =>
            setState((prev) => ({ ...prev, babyLogs: [{ ...entry, id: `b${Date.now()}` }, ...prev.babyLogs] }))
          }
          onToast={showToast}
        />
      )}

      {screen === 'vaccines' && (
        <VaccinesView
          vaccines={state.vaccines}
          onToggleVaccine={(id) =>
            setState((prev) => ({
              ...prev,
              vaccines: prev.vaccines.map((v) => (v.id === id ? { ...v, completed: !v.completed } : v)),
            }))
          }
        />
      )}

      {screen === 'mood_checkin' && (
        <MoodCheckinView
          onBack={goBack}
          onSaveMood={(mood, note) => {
            setState((prev) => ({
              ...prev,
              lastMoodCheckin: { mood, note, date: 'Today' },
            }));
            showToast('Check-in saved');
            goBack();
          }}
        />
      )}

      {screen === 'plans' && (
        <PlansView
          activePlan={state.profile.activePlan}
          onBack={goBack}
          onSelectCheckout={(planId, months, amount) => {
            setState((prev) => ({
              ...prev,
              checkoutDraft: {
                planId,
                months,
                title: planId === 'complete' ? 'Complete Care Plan' : 'Essential Plan',
                amount,
                kind: 'subscription',
                subtitle: `${months} Month${months > 1 ? 's' : ''} · Full access`,
              },
            }));
            navigate('checkout');
          }}
        />
      )}

      {screen === 'checkout' && (
        <CheckoutView
          draft={state.checkoutDraft}
          onBack={goBack}
          onConfirmPayment={() => {
            const tx = `KIDZ-${Math.floor(1000 + Math.random() * 9000)}-2026`;
            setState((prev) => ({
              ...prev,
              profile: {
                ...prev.profile,
                activePlan:
                  prev.checkoutDraft.kind === 'subscription'
                    ? { name: prev.checkoutDraft.title, validUntil: 'Sep 28, 2027', lastTransactionId: tx }
                    : prev.profile.activePlan,
              },
            }));
            navigate('payment_success');
            celebrate();
          }}
        />
      )}

      {screen === 'payment_success' && (
        <PaymentSuccessView
          title={state.checkoutDraft.title}
          subtitle={state.checkoutDraft.subtitle}
          transactionId={state.profile.activePlan?.lastTransactionId ?? 'KIDZ-9842-2026'}
          validUntil={state.profile.activePlan?.validUntil ?? 'Sep 28, 2027'}
          onDone={() => {
            setNavTransition((prev) => ({ direction: 'fade', seq: prev.seq + 1 }));
            setActiveTab('home');
            setScreen('home');
            setHistory([]);
          }}
        />
      )}

      {screen === 'profile' && (
        <ProfileView
          state={state}
          onNavigate={navigate}
          onChangeMode={handleChangeMode}
          onUpdateProfile={(patch) =>
            setState((prev) => ({
              ...prev,
              profile: {
                ...prev.profile,
                ...(patch.name !== undefined ? { name: patch.name } : {}),
                ...(patch.phone !== undefined ? { phone: patch.phone } : {}),
                ...('avatarUrl' in patch ? { avatarUrl: patch.avatarUrl } : {}),
              },
            }))
          }
          onResetDemo={handleResetDemo}
          onToast={showToast}
        />
      )}

      {screen === 'partner_sync' && (
        <PartnerSyncView
          state={state}
          onBack={goBack}
          onTogglePermission={(key) =>
            setState((prev) => ({
              ...prev,
              profile: {
                ...prev.profile,
                partnerPermissions: {
                  ...prev.profile.partnerPermissions,
                  [key]: !prev.profile.partnerPermissions[key],
                },
              },
            }))
          }
          onToast={showToast}
        />
      )}

      {screen === 'reminders' && (
        <RemindersView
          state={state}
          onBack={goBack}
          onToggleReminder={(id) =>
            setState((prev) => ({
              ...prev,
              reminders: prev.reminders.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)),
            }))
          }
          onAddReminder={(reminder) =>
            setState((prev) => ({
              ...prev,
              reminders: [...prev.reminders, { ...reminder, id: `rm${Date.now()}` }],
            }))
          }
          onToast={showToast}
        />
      )}

      {screen === 'language' && (
        <LanguageView
          selected={state.profile.language}
          onBack={goBack}
          onSelect={(lang) => {
            setState((prev) => ({ ...prev, profile: { ...prev.profile, language: lang } }));
            showToast(`Language updated to ${lang}`);
            goBack();
          }}
        />
      )}

      {screen === 'health_sync' && (
        <HealthSyncView
          state={state}
          onBack={goBack}
          onToggle={(platform) =>
            setState((prev) => ({
              ...prev,
              profile: {
                ...prev.profile,
                healthConnectEnabled:
                  platform === 'healthConnect'
                    ? !prev.profile.healthConnectEnabled
                    : prev.profile.healthConnectEnabled,
                appleHealthEnabled:
                  platform === 'appleHealth'
                    ? !prev.profile.appleHealthEnabled
                    : prev.profile.appleHealthEnabled,
              },
            }))
          }
        />
      )}

      {screen === 'privacy' && (
        <PrivacyView
          state={state}
          onBack={goBack}
          onToggle={(key) =>
            setState((prev) => ({
              ...prev,
              profile: { ...prev.profile, [key]: !prev.profile[key] },
            }))
          }
          onOpenPartnerSync={() => navigate('partner_sync')}
          onToast={showToast}
          onResetDemo={handleResetDemo}
        />
      )}

      {quickLogRendered && (() => {
        const mode = state.profile.mode;
        const roleCfg = getRoleCapabilities(mode);
        const pregNow = calculatePregnancyFromLmp(state.profile.lmpDate, TODAY_ISO);
        const cycleDay = getCycleDay(
          getPeriodStartDate(state.periodLogs),
          TODAY_ISO,
          state.profile.cycleLength
        );
        const checklist = calculateChecklistProgress(state.checklist);
        const firstName = state.profile.name.split(' ')[0];
        const nextEvent = state.events[0];
        const sheetSubtitle =
          mode === 'cycle'
            ? `Cycle Day ${cycleDay}`
            : mode === 'pregnancy'
              ? `Week ${pregNow.week} · Day ${pregNow.day}`
              : mode === 'postpartum'
                ? `Baby ${state.profile.babyName} · 6 weeks`
                : `Supporting ${firstName}`;

        const logBabyQuick = (kind: 'feeding' | 'diaper' | 'sleep', detail: string) => {
          setState((prev) => ({
            ...prev,
            babyLogs: [
              { id: `b${Date.now()}`, type: kind, time: 'Just now', detail, note: 'Logged via quick action' },
              ...prev.babyLogs,
            ],
          }));
          showToast(`Logged baby ${kind}`);
        };

        return createPortal(
          <div className="fixed inset-0 z-50 flex items-end lg:items-center justify-center p-0 lg:p-6 overscroll-none">
            <button
              type="button"
              aria-label="Close quick log"
              onClick={() => setQuickLogOpen(false)}
              className={`absolute inset-0 bg-[#1B1C17]/38 touch-none cursor-pointer ${
                quickLogClosing ? 'animate-backdrop-out' : 'animate-backdrop-in'
              }`}
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-label={roleCfg.quickLogTitle}
              className={`relative z-10 w-full max-w-md max-h-[88dvh] flex flex-col bg-gradient-to-b from-white via-[#FFFFFF] to-[#FBFAF1] rounded-t-[30px] lg:rounded-[30px] ring-1 ring-[#EAE8DE] border border-white/80 shadow-[0_28px_72px_-16px_rgba(27,28,23,0.3),0_8px_24px_-8px_rgba(59,77,20,0.12)] overflow-hidden ${
                quickLogClosing ? 'animate-dialog-out' : 'animate-dialog-in'
              }`}
            >
              <div
                aria-hidden="true"
                className={`relative z-10 h-[3px] w-full bg-gradient-to-r shrink-0 ${
                  mode === 'cycle'
                    ? 'from-[#D9786C] via-[#E9A59B] to-[#D9786C]/20'
                    : 'from-[#3B4D14] via-[#6A7E40] to-[#9BB05C]/30'
                }`}
              />
              <SheetMandalaAccent />
              <div className="relative z-10 p-5 sm:p-6 pb-7 overflow-y-auto overscroll-contain">
                <div className="w-11 h-1.5 rounded-full bg-[#DCDAC9]/90 mx-auto mb-4 lg:hidden" aria-hidden="true" />
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <h2 className="font-display text-[24px] leading-[30px] font-bold text-[#1B1C17]">
                      {roleCfg.quickLogTitle}
                    </h2>
                    <p className="text-[13px] text-[#596246] tabular-nums">
                      {sheetSubtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setQuickLogOpen(false)}
                    aria-label="Close quick log sheet"
                    className="w-10 h-10 rounded-full border border-[#EAE8DE] bg-white flex items-center justify-center text-[#596246] hover:bg-[#EEF2E2] hover:text-[#1B1C17] hover:rotate-90 active:scale-90 transition-all duration-250 cursor-pointer"
                  >
                    <X className="w-4 h-4" strokeWidth={2.2} />
                  </button>
                </div>

                {mode === 'pregnancy' && (
                  <>
                    <div className="rounded-[22px] bg-white/90 border border-[#DCE3C7] p-5 text-center">
                      <div className="flex items-center justify-between text-[13px] font-semibold mb-4">
                        <span className="text-[#3B4D14]">Kick Meter Session</span>
                        <span className="text-[#1B1C17] tabular-nums">
                          {formatTimer(state.activeKickSeconds)}
                        </span>
                      </div>
                      <div className="flex justify-center">
                        <BabyFeetButton
                          kicks={state.activeKicks}
                          size="compact"
                          showLabel={false}
                          onTap={() =>
                            setState((prev) => ({ ...prev, activeKicks: prev.activeKicks + 1 }))
                          }
                        />
                      </div>
                      <p className="text-[12.5px] text-[#596246] mt-3">
                        Tap the baby foot each time you feel a gentle flutter or kick
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setState((prev) => ({
                            ...prev,
                            waterGlasses: Math.min(20, prev.waterGlasses + 1),
                          }));
                          showToast('Logged 1 glass of water');
                        }}
                        className="rounded-[18px] bg-[#F1F5E8] border border-[#DCE3C7] p-3 flex items-center gap-2.5 text-left hover:bg-[#E1E8CD] transition-colors cursor-pointer"
                      >
                        <div className="w-9 h-9 rounded-full bg-white text-[#3B4D14] flex items-center justify-center shrink-0">
                          <Droplet className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-[#1B1C17] truncate">+ Log Water</p>
                          <p className="text-[11.5px] text-[#3B4D14] tabular-nums">
                            {state.waterGlasses} / {state.waterGoal} glasses
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setQuickLogOpen(false);
                          navigate('diary');
                        }}
                        className="rounded-[18px] bg-[#F1F5E8] border border-[#DCE3C7] p-3 flex items-center gap-2.5 text-left hover:bg-[#E1E8CD] transition-colors cursor-pointer"
                      >
                        <div className="w-9 h-9 rounded-full bg-white text-[#3B4D14] flex items-center justify-center shrink-0">
                          <FilePenLine className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-[#1B1C17] truncate">+ Diary Note</p>
                          <p className="text-[11.5px] text-[#3B4D14] tabular-nums">
                            {state.diaryEntries.length} memories
                          </p>
                        </div>
                      </button>
                    </div>

                    <Button
                      className="w-full h-[52px] rounded-[16px] text-[15px] mt-4"
                      onClick={() => {
                        if (state.activeKicks > 0) {
                          setState((prev) => ({
                            ...prev,
                            kickSessions: [
                              {
                                id: `k${Date.now()}`,
                                dateLabel: 'Just now',
                                kicks: prev.activeKicks,
                                durationSec: prev.activeKickSeconds,
                              },
                              ...prev.kickSessions,
                            ],
                            activeKicks: 0,
                            activeKickSeconds: 0,
                          }));
                          showToast('Kick session saved');
                        }
                        setQuickLogOpen(false);
                      }}
                    >
                      Save Session
                    </Button>
                  </>
                )}

                {mode === 'cycle' && (
                  <>
                    <div className="rounded-[22px] bg-white/95 border border-[#F0D5D0] p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#9C3B30]">
                          <Flower2 className="w-4 h-4" />
                          Period &amp; Cycle Check-in
                        </span>
                        <span className="text-[12px] font-medium text-[#596246] tabular-nums">
                          {state.profile.cycleLength}d cycle
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {[
                          { id: 'Energy', icon: <Zap className="w-3.5 h-3.5" /> },
                          { id: 'Mood', icon: <Smile className="w-3.5 h-3.5" /> },
                          { id: 'Symptoms', icon: <Sparkles className="w-3.5 h-3.5" /> },
                        ].map((item) => {
                          const active = state.selectedCycleSymptoms.includes(item.id);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() =>
                                setState((prev) => {
                                  const exists = prev.selectedCycleSymptoms.includes(item.id);
                                  return {
                                    ...prev,
                                    selectedCycleSymptoms: exists
                                      ? prev.selectedCycleSymptoms.filter((s) => s !== item.id)
                                      : [...prev.selectedCycleSymptoms, item.id],
                                  };
                                })
                              }
                              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[13px] font-semibold border transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#3B4D14] text-white border-[#3B4D14]'
                                  : 'bg-[#FBFAF1] text-[#1B1C17] border-[#EAE8DE] hover:bg-[#EEF2E2]'
                              }`}
                            >
                              {active ? <Check className="w-3.5 h-3.5" /> : item.icon}
                              <span>{item.id}</span>
                            </button>
                          );
                        })}
                      </div>
                      <div className="space-y-2">
                        <p className="text-[12px] font-medium text-[#7D443D]">
                          Log today&apos;s period flow ({formatShortMonthDay(TODAY_ISO)})
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                          {(['Light', 'Medium', 'Heavy'] as const).map((flow) => {
                            const todayEntry = state.periodLogs.find((l) => l.date === TODAY_ISO);
                            const active = todayEntry?.flow === flow;
                            return (
                              <button
                                key={flow}
                                type="button"
                                onClick={() =>
                                  active
                                    ? handleRemovePeriod(TODAY_ISO)
                                    : handleLogPeriod(TODAY_ISO, flow)
                                }
                                className={`h-9 rounded-full text-[12.5px] font-semibold border transition-colors cursor-pointer ${
                                  active
                                    ? 'bg-[#B34B3F] text-white border-[#B34B3F]'
                                    : 'bg-[#FDF1EF] text-[#9C3B30] border-[#F0D5D0] hover:bg-[#FAE3DF]'
                                }`}
                              >
                                {flow}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setQuickLogOpen(false);
                          navigate('calendar');
                        }}
                        className="w-full h-11 rounded-[14px] bg-[#FDF1EF] border border-[#F0D5D0] text-[#9C3B30] text-[13px] font-semibold flex items-center justify-center gap-2 hover:bg-[#FAE3DF] transition-colors cursor-pointer"
                      >
                        <Calendar className="w-4 h-4" />
                        <span>Open Period Calendar</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setState((prev) => ({
                            ...prev,
                            waterGlasses: Math.min(20, prev.waterGlasses + 1),
                          }));
                          showToast('Logged 1 glass of water');
                        }}
                        className="rounded-[18px] bg-[#F1F5E8] border border-[#DCE3C7] p-3 flex items-center gap-2.5 text-left hover:bg-[#E1E8CD] transition-colors cursor-pointer"
                      >
                        <div className="w-9 h-9 rounded-full bg-white text-[#3B4D14] flex items-center justify-center shrink-0">
                          <Droplet className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-[#1B1C17] truncate">+ Log Water</p>
                          <p className="text-[11.5px] text-[#3B4D14] tabular-nums">
                            {state.waterGlasses} / {state.waterGoal} glasses
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setQuickLogOpen(false);
                          navigate('diary');
                        }}
                        className="rounded-[18px] bg-[#F1F5E8] border border-[#DCE3C7] p-3 flex items-center gap-2.5 text-left hover:bg-[#E1E8CD] transition-colors cursor-pointer"
                      >
                        <div className="w-9 h-9 rounded-full bg-white text-[#3B4D14] flex items-center justify-center shrink-0">
                          <FilePenLine className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-[#1B1C17] truncate">+ Diary Note</p>
                          <p className="text-[11.5px] text-[#3B4D14] tabular-nums">
                            {state.diaryEntries.length} notes
                          </p>
                        </div>
                      </button>
                    </div>

                    <Button
                      className="w-full h-[52px] rounded-[16px] text-[15px] mt-4"
                      onClick={() => {
                        setQuickLogOpen(false);
                        showToast('Cycle check-in saved');
                      }}
                    >
                      Save Check-in
                    </Button>
                  </>
                )}

                {mode === 'postpartum' && (
                  <>
                    <div className="rounded-[22px] bg-white/95 border border-[#EFE2C2] p-4 space-y-3">
                      <div className="flex items-center justify-between text-[13px] font-semibold">
                        <span className="inline-flex items-center gap-2 text-[#7A5410]">
                          <Baby className="w-4 h-4" />
                          One-Tap Baby Log
                        </span>
                        <span className="text-[#596246] tabular-nums">
                          {state.babyLogs.length} today
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2.5">
                        <button
                          type="button"
                          onClick={() => logBabyQuick('feeding', 'Quick feed · 15 min')}
                          className="rounded-[16px] bg-[#FEF8E8] border border-[#EFE2C2] py-3.5 px-2 flex flex-col items-center gap-1.5 hover:bg-[#FCEEC9] transition-colors cursor-pointer"
                        >
                          <Droplet className="w-4 h-4 text-[#7A5410]" />
                          <span className="text-[12.5px] font-semibold text-[#1B1C17]">Feeding</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => logBabyQuick('diaper', 'Wet diaper change')}
                          className="rounded-[16px] bg-[#F1F5E8] border border-[#DCE3C7] py-3.5 px-2 flex flex-col items-center gap-1.5 hover:bg-[#E1E8CD] transition-colors cursor-pointer"
                        >
                          <Baby className="w-4 h-4 text-[#3B4D14]" />
                          <span className="text-[12.5px] font-semibold text-[#1B1C17]">Diaper</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => logBabyQuick('sleep', 'Nap started')}
                          className="rounded-[16px] bg-[#F4F6EC] border border-[#EAE8DE] py-3.5 px-2 flex flex-col items-center gap-1.5 hover:bg-[#E7EBDA] transition-colors cursor-pointer"
                        >
                          <Moon className="w-4 h-4 text-[#3B4D14]" />
                          <span className="text-[12.5px] font-semibold text-[#1B1C17]">Sleep</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setQuickLogOpen(false);
                          navigate('mood_checkin');
                        }}
                        className="rounded-[18px] bg-[#F1F5E8] border border-[#DCE3C7] p-3 flex items-center gap-2.5 text-left hover:bg-[#E1E8CD] transition-colors cursor-pointer"
                      >
                        <div className="w-9 h-9 rounded-full bg-white text-[#3B4D14] flex items-center justify-center shrink-0">
                          <Smile className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-[#1B1C17] truncate">Mood Check-in</p>
                          <p className="text-[11.5px] text-[#3B4D14] truncate">
                            {state.lastMoodCheckin ? state.lastMoodCheckin.mood : 'How are you?'}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setQuickLogOpen(false);
                          navigate('vaccines');
                        }}
                        className="rounded-[18px] bg-[#F1F5E8] border border-[#DCE3C7] p-3 flex items-center gap-2.5 text-left hover:bg-[#E1E8CD] transition-colors cursor-pointer"
                      >
                        <div className="w-9 h-9 rounded-full bg-white text-[#3B4D14] flex items-center justify-center shrink-0">
                          <Syringe className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-[#1B1C17] truncate">Vaccines</p>
                          <p className="text-[11.5px] text-[#3B4D14] tabular-nums">
                            {state.vaccines.filter((v) => v.completed).length}/{state.vaccines.length} done
                          </p>
                        </div>
                      </button>
                    </div>

                    <Button
                      className="w-full h-[52px] rounded-[16px] text-[15px] mt-4"
                      onClick={() => {
                        setQuickLogOpen(false);
                        navigate('baby_log');
                      }}
                    >
                      Open Full Baby Log
                    </Button>
                  </>
                )}

                {mode === 'partner' && (
                  <>
                    <div className="rounded-[22px] bg-white/95 border border-[#DCE3C7] p-4 space-y-3">
                      <div className="flex items-center justify-between text-[13px] font-semibold">
                        <span className="inline-flex items-center gap-2 text-[#3B4D14]">
                          <Users className="w-4 h-4" />
                          Readiness Snapshot
                        </span>
                        <span className="text-[#596246] tabular-nums">
                          {checklist.percent}% ready
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#EEF2E2] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#3B4D14] transition-all duration-500"
                          style={{ width: `${checklist.percent}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[12.5px] text-[#596246]">
                        <span>Hospital bag: {checklist.packed}/{checklist.total} packed</span>
                        <span className="font-semibold text-[#3B4D14]">
                          {nextEvent ? nextEvent.title : 'On track'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setQuickLogOpen(false);
                          navigate('partner_sync');
                        }}
                        className="w-full h-11 rounded-[14px] bg-[#EEF2E2] text-[#3B4D14] text-[13px] font-semibold flex items-center justify-center gap-2 hover:bg-[#E1E8CD] transition-colors cursor-pointer"
                      >
                        <Users className="w-4 h-4" />
                        <span>Manage Partner Sync</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setQuickLogOpen(false);
                          navigate('checklist');
                        }}
                        className="rounded-[18px] bg-[#F1F5E8] border border-[#DCE3C7] p-3 flex items-center gap-2.5 text-left hover:bg-[#E1E8CD] transition-colors cursor-pointer"
                      >
                        <div className="w-9 h-9 rounded-full bg-white text-[#3B4D14] flex items-center justify-center shrink-0">
                          <Briefcase className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-[#1B1C17] truncate">Hospital Bag</p>
                          <p className="text-[11.5px] text-[#3B4D14] tabular-nums">
                            {checklist.packed}/{checklist.total} packed
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setQuickLogOpen(false);
                          navigate('doctor_summary');
                        }}
                        className="rounded-[18px] bg-[#F1F5E8] border border-[#DCE3C7] p-3 flex items-center gap-2.5 text-left hover:bg-[#E1E8CD] transition-colors cursor-pointer"
                      >
                        <div className="w-9 h-9 rounded-full bg-white text-[#3B4D14] flex items-center justify-center shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-[#1B1C17] truncate">Doctor PDF</p>
                          <p className="text-[11.5px] text-[#3B4D14] truncate">Visit summary</p>
                        </div>
                      </button>
                    </div>

                    <Button
                      className="w-full h-[52px] rounded-[16px] text-[15px] mt-4"
                      onClick={() => {
                        setQuickLogOpen(false);
                        navigate('checklist');
                      }}
                    >
                      Check Off Tasks
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>,
          document.body
        );
      })()}

      <Toast message={toast} />
    </AppShell>
  );
}
