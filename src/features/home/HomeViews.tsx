import { useState } from 'react';
import {
  ArrowRight,
  Baby,
  Bandage,
  Bell,
  Calendar,
  ChevronRight,
  Droplet,
  Flower2,
  HandHeart,
  Heart,
  Leaf,
  Pause,
  Play,
  Plus,
  Smile,
  Zap,
} from 'lucide-react';
import type { AppState, FlowIntensity, ScreenId } from '../../app/types';
import { AppAssets } from '../../core/assets';
import { getProfileAvatarUrl } from '../../core/avatarUtils';
import {
  calculatePregnancyFromLmp,
  clampPercentage,
  formatTimer,
} from '../../core/calculations';
import { computeCycleStatus, getDailyPhaseInsight } from '../../core/periodLogic';
import { TODAY_ISO } from '../../core/seedData';
import { CycleRing } from '../../components/CycleRing';
import { LogPeriodSheet } from '../../components/LogPeriodSheet';
import { SectionInfoButton } from '../../components/SectionInfo';
import {
  AnimatedNumber,
  IconSwap,
  LiquidFillGauge,
  TextReveal,
  TextSwap,
  TiltCard,
} from '../../components/Motion';
import { Button, Card, SafeImage } from '../../components/ui';

interface HomeViewsProps {
  state: AppState;
  onNavigate: (screen: ScreenId) => void;
  onIncrementWater: () => void;
  onTogglePlayTrack: (trackId: string) => void;
  onToggleSymptom: (symptom: string) => void;
  onLogPeriod: (dateIso: string, flow: FlowIntensity) => void;
  onRemovePeriod: (dateIso: string) => void;
  onToast: (msg: string) => void;
}

export function HomeViews({
  state,
  onNavigate,
  onIncrementWater,
  onTogglePlayTrack,
  onToggleSymptom,
  onLogPeriod,
  onRemovePeriod,
  onToast,
}: HomeViewsProps) {
  const [periodSheetOpen, setPeriodSheetOpen] = useState(false);
  const firstName = state.profile.name.split(' ')[0];
  const preg = calculatePregnancyFromLmp(state.profile.lmpDate, TODAY_ISO);
  const waterPct = clampPercentage(state.waterGlasses, state.waterGoal);
  const featuredTrack = state.tracks[0];
  const isFeaturedPlaying = state.isPlaying && state.playingTrackId === featuredTrack.id;
  const prayerTrack = state.tracks.find((t) => t.category === 'Prayers') ?? featuredTrack;
  const isPrayerPlaying = state.isPlaying && state.playingTrackId === prayerTrack.id;
  const nextEvent = state.events[0];

  if (state.profile.mode === 'cycle') {
    const cycleStatus = computeCycleStatus(state.periodLogs, TODAY_ISO, state.profile.cycleLength);
    const { lastStartIso, cycleDay, nextPeriodLabel, daysUntilNext, isLoggedToday, phase } = cycleStatus;
    const phaseInsight = getDailyPhaseInsight(phase);
    const todayLog = state.periodLogs.find((l) => l.date === TODAY_ISO);
    const checkIns = [
      { id: 'Energy', icon: <Zap className="w-4 h-4 text-[#3B4D14]" /> },
      { id: 'Mood', icon: <Smile className="w-4 h-4 text-[#3B4D14]" /> },
      { id: 'Symptoms', icon: <Bandage className="w-4 h-4 text-[#B34B3F]" /> },
    ];
    return (
      <div className="space-y-5 animate-fade-in">
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-[26px] leading-[32px] sm:text-[32px] sm:leading-[38px] font-bold tracking-[-0.5px] text-[#1B1C17] whitespace-nowrap">
              Good morning, {firstName}
            </h1>
            <span className="inline-flex items-center mt-2 px-3 py-1 rounded-full bg-[#EEF2E2] text-[#3B4D14] text-[12px] font-semibold tabular-nums">
              Cycle Day {cycleDay}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <SectionInfoButton size="sm" />
            <button
              type="button"
              onClick={() => onNavigate('reminders')}
              aria-label="Open reminders"
              className="min-h-[44px] min-w-[44px] rounded-full bg-white border border-[#EAE8DE] flex items-center justify-center text-[#1B1C17] hover:bg-[#EEF2E2] shrink-0 cursor-pointer"
            >
              <Bell className="w-5 h-5" strokeWidth={1.8} />
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <Card className="lg:col-span-7 flex flex-col items-center p-5 sm:p-7 rounded-[24px]">
            <CycleRing
              cycleDay={cycleDay}
              cycleLength={state.profile.cycleLength}
              lastStartIso={lastStartIso}
              todayIso={TODAY_ISO}
            />
            <div className="w-full border-t border-[#EAE8DE] mt-5 pt-4 text-center">
              <p className="text-[13px] font-medium text-[#596246] tabular-nums">
                {isLoggedToday && todayLog
                  ? `Period logged today · ${todayLog.flow} flow · Next in ${daysUntilNext}d (${nextPeriodLabel})`
                  : `Next period in ${daysUntilNext} days · ${nextPeriodLabel}`}
              </p>
              <Button
                variant="terracotta"
                className="w-full h-[52px] rounded-[16px] mt-3.5 text-[15px] font-semibold"
                onClick={() => setPeriodSheetOpen(true)}
              >
                <Droplet className="w-4 h-4" fill={isLoggedToday ? 'currentColor' : 'none'} />
                <span>{isLoggedToday ? 'Edit Today’s Period Log' : 'Log Period'}</span>
              </Button>
            </div>
          </Card>

          <div className="lg:col-span-5 space-y-5">
            <div>
              <h2 className="text-[18px] font-semibold text-[#1B1C17] mb-3">Quick Check-in</h2>
              <div className="flex flex-wrap items-center gap-2">
                {checkIns.map((item) => {
                  const active = state.selectedCycleSymptoms.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onToggleSymptom(item.id)}
                      className={`min-h-[44px] px-3 sm:px-4 rounded-full border text-[13px] sm:text-[13.5px] font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#EEF2E2] border-[#3B4D14] text-[#3B4D14]'
                          : 'bg-white border-[#EAE8DE] text-[#1B1C17] hover:border-[#D5DBC3]'
                      }`}
                    >
                      {item.icon}
                      <span>{item.id}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <Card className="rounded-[22px] p-5">
              <div className="flex items-center gap-3 mb-2.5">
                <div className="w-9 h-9 rounded-full bg-[#F1F5E8] text-[#3B4D14] flex items-center justify-center shrink-0">
                  <Leaf className="w-4 h-4" />
                </div>
                <h2 className="text-[16px] font-semibold text-[#1B1C17]">
                  {phaseInsight.title}
                </h2>
              </div>
              <p className="text-[14px] leading-[21px] text-[#596246]">
                {phaseInsight.body}
              </p>
            </Card>
          </div>
        </div>

        <LogPeriodSheet
          open={periodSheetOpen}
          defaultDate={TODAY_ISO}
          cycleLength={state.profile.cycleLength}
          periodLogs={state.periodLogs}
          onClose={() => setPeriodSheetOpen(false)}
          onSave={onLogPeriod}
          onRemove={onRemovePeriod}
        />
      </div>
    );
  }

  if (state.profile.mode === 'partner') {
    const weeksLeft = Math.max(1, Math.ceil(preg.daysRemaining / 7));
    const progressPct = Math.min(100, Math.max(10, Math.round(((40 - weeksLeft) / 40) * 100)));
    const remainingWater = Math.max(0, state.waterGoal - state.waterGlasses);
    return (
      <div className="space-y-5 animate-fade-in">
        <header className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-[28px] leading-[33px] sm:text-[32px] sm:leading-[38px] font-bold tracking-[-0.5px] text-[#1B1C17]">
              Hey {state.profile.partnerName} · Supporting {firstName}
            </h1>
            <span className="inline-flex items-center mt-2 px-3 py-1 rounded-full bg-[#EEF2E2] text-[#3B4D14] text-[12px] font-semibold tabular-nums">
              Week {preg.week} · Day {preg.day}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <SectionInfoButton size="sm" />
            <button
              type="button"
              onClick={() => onNavigate('partner_sync')}
              aria-label="Partner notifications and sync"
              className="min-h-[44px] min-w-[44px] rounded-full bg-white border border-[#EAE8DE] flex items-center justify-center text-[#1B1C17] hover:bg-[#EEF2E2] shrink-0 cursor-pointer"
            >
              <Bell className="w-5 h-5" strokeWidth={1.8} />
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Blush Support Action Card */}
          <Card tone="terracotta" className="lg:col-span-7 p-5 rounded-[24px] border-[#F3E1DD] space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-full bg-white text-[#B34B3F] flex items-center justify-center shrink-0">
                <HandHeart className="w-5 h-5" strokeWidth={1.8} />
              </div>
              <h2 className="font-display text-[24px] leading-[29px] font-bold text-[#1B1C17]">
                How to support {firstName} today
              </h2>
            </div>

            <div className="space-y-3">
              <div className="bg-white border border-[#F3E4E0] rounded-[18px] p-4 flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-[#EEF2E2] text-[#3B4D14] flex items-center justify-center shrink-0 mt-0.5">
                  <Flower2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold text-[#1B1C17]">
                    10-minute evening foot &amp; back rub
                  </p>
                  <p className="text-[13px] leading-[19px] text-[#596246] mt-1">
                    Week {preg.week} brings extra lower-back warmth—gentle upward strokes help her unwind before sleep.
                  </p>
                </div>
              </div>

              <div className="bg-white border border-[#F3E4E0] rounded-[18px] p-4 flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-full bg-[#F1F5E8] text-[#3B4D14] flex items-center justify-center shrink-0 mt-0.5">
                  <Droplet className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold text-[#1B1C17]">
                    Refill her water bottle tonight
                  </p>
                  <p className="text-[13px] leading-[19px] text-[#596246] mt-1 tabular-nums">
                    {firstName} is at {state.waterGlasses} of {state.waterGoal} glasses today
                    {remainingWater > 0
                      ? `—a fresh glass with a slice of cucumber makes the last ${remainingWater} easy.`
                      : '—hydration goal complete!'}
                  </p>
                </div>
              </div>
            </div>
          </Card>

          <div className="lg:col-span-5 space-y-4">
            {/* Shared Countdown Card */}
            <Card className="rounded-[24px] p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[12.5px] font-medium text-[#596246]">Shared Countdown</p>
                  <p className="font-display text-[28px] leading-[34px] font-bold text-[#1B1C17] mt-1 tabular-nums">
                    {weeksLeft} weeks to go
                  </p>
                </div>
                <div className="w-11 h-11 rounded-full bg-[#F1F5E8] text-[#3B4D14] flex items-center justify-center shrink-0">
                  <Baby className="w-5 h-5" />
                </div>
              </div>

              <div className="mt-4 h-2.5 w-full rounded-full bg-[#EEF2E2] overflow-hidden">
                <div
                  className="h-full bg-[#3B4D14] rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="mt-3 flex items-center justify-between text-[12.5px] text-[#596246] tabular-nums">
                <span>
                  {preg.trimester === 1
                    ? 'First'
                    : preg.trimester === 2
                    ? 'Second'
                    : 'Third'}{' '}
                  Trimester · {progressPct}%
                </span>
                <span>Due Apr 18, 2027</span>
              </div>
            </Card>

            {/* Next Appointment Card */}
            <Card onClick={() => onNavigate('calendar')} className="rounded-[22px] p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-[14px] bg-[#EEF2E2] text-[#3B4D14] flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[12px] font-medium text-[#596246]">Next Appointment</p>
                    <p className="text-[16px] font-semibold text-[#1B1C17] leading-[21px] mt-0.5 tabular-nums">
                      {nextEvent.title} · Thu {nextEvent.time}
                    </p>
                    <p className="text-[12.5px] text-[#596246] mt-0.5 truncate">
                      {nextEvent.notes || 'Dr. Meera · Lotus Maternity Clinic'}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#76786B] shrink-0" />
              </div>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (state.profile.mode === 'postpartum') {
    const diaperCount = Math.max(5, state.babyLogs.filter((l) => l.type === 'diaper').length + 4);
    return (
      <div className="space-y-5 animate-fade-in">
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-[28px] leading-[34px] sm:text-[32px] sm:leading-[38px] font-bold tracking-[-0.5px] text-[#1B1C17]">
              Hello, {firstName}
            </h1>
            <span className="inline-flex items-center mt-2 px-3 py-1 rounded-full bg-[#EEF2E2] text-[#3B4D14] text-[12px] font-semibold tabular-nums">
              Baby {state.profile.babyName} · 6 Weeks Old
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <SectionInfoButton size="sm" />
            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-[#EAE8DE] bg-[#FDF1EF] shrink-0">
              <SafeImage
                src={AppAssets.newbornSleeping}
                alt={`Baby ${state.profile.babyName}`}
                fallbackTitle={state.profile.babyName.charAt(0)}
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>
        </header>

        {/* Blush Week 6 Milestone Card */}
        <Card tone="terracotta" className="p-5 rounded-[24px] border-[#F3E1DD]">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-full bg-white text-[#B34B3F] flex items-center justify-center shrink-0 mt-0.5">
              <Smile className="w-5 h-5" strokeWidth={1.8} />
            </div>
            <div className="min-w-0">
              <p className="text-[12px] font-semibold text-[#B34B3F]">Week 6 Milestone</p>
              <h2 className="font-display text-[24px] leading-[29px] font-bold text-[#1B1C17] mt-0.5">
                Rolling practice &amp; first smiles
              </h2>
              <p className="text-[13.5px] leading-[20px] text-[#596246] mt-2">
                {state.profile.babyName} is beginning to track faces smoothly and respond to your
                voice with sweet social smiles.
              </p>
            </div>
          </div>
        </Card>

        {/* Today's Rhythm 2x2 grid */}
        <section>
          <h2 className="text-[18px] font-semibold text-[#1B1C17] mb-3">Today’s Rhythm</h2>
          <div className="grid grid-cols-2 gap-3">
            <Card className="rounded-[22px] p-4 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="w-9 h-9 rounded-full bg-[#FDF1EF] text-[#B34B3F] flex items-center justify-center">
                  <Baby className="w-4 h-4" />
                </div>
                <span className="text-[12px] font-medium text-[#596246]">Feeding</span>
              </div>
              <div>
                <p className="text-[16px] font-semibold text-[#1B1C17]">Last: Left</p>
                <p className="text-[12px] text-[#596246] tabular-nums mt-0.5">2h 10m ago</p>
              </div>
              <Button
                size="sm"
                className="w-full h-[40px] rounded-[12px] text-[13px]"
                onClick={() => onNavigate('baby_log')}
              >
                <Play className="w-3.5 h-3.5" />
                <span>Start Feed</span>
              </Button>
            </Card>

            <Card className="rounded-[22px] p-4 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="w-9 h-9 rounded-full bg-[#F1F5E8] text-[#3B4D14] flex items-center justify-center">
                  <Droplet className="w-4 h-4" />
                </div>
                <span className="text-[12px] font-medium text-[#596246]">Diapers</span>
              </div>
              <div>
                <p className="text-[16px] font-semibold text-[#1B1C17] tabular-nums">
                  {diaperCount} today
                </p>
                <p className="text-[12px] text-[#596246] tabular-nums mt-0.5">4 wet · 1 dirty</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('baby_log')}
                className="w-full h-[40px] rounded-[12px] bg-[#F1F5E8] text-[#3B4D14] text-[13px] font-semibold hover:bg-[#E2EFE8] transition-colors cursor-pointer"
              >
                + Log Diaper
              </button>
            </Card>

            <Card className="rounded-[22px] p-4 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="w-9 h-9 rounded-full bg-[#EEF2E2] text-[#3B4D14] flex items-center justify-center">
                  <Flower2 className="w-4 h-4" />
                </div>
                <span className="text-[12px] font-medium text-[#596246]">Sleep</span>
              </div>
              <div>
                <p className="text-[16px] font-semibold text-[#1B1C17] tabular-nums">1h 25m</p>
                <p className="text-[12px] text-[#596246] mt-0.5">Last nap duration</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('baby_log')}
                className="w-full h-[40px] rounded-[12px] bg-[#EEF2E2] text-[#3B4D14] text-[13px] font-semibold hover:bg-[#E6DAEE] transition-colors cursor-pointer"
              >
                ▷ Start Nap
              </button>
            </Card>

            <Card className="rounded-[22px] p-4 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="w-9 h-9 rounded-full bg-[#F1F5E8] text-[#3B4D14] flex items-center justify-center">
                  <Leaf className="w-4 h-4" />
                </div>
                <span className="text-[12px] font-medium text-[#596246]">Growth</span>
              </div>
              <div>
                <p className="text-[16px] font-semibold text-[#1B1C17] tabular-nums">4.8 kg</p>
                <p className="text-[12px] text-[#596246] tabular-nums mt-0.5">55 cm · 52nd %ile</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('vaccines')}
                className="w-full h-[40px] rounded-[12px] bg-[#FBFAF1] border border-[#EAE8DE] text-[#1B1C17] text-[13px] font-semibold hover:bg-[#EEF2E2] transition-colors cursor-pointer"
              >
                View Chart
              </button>
            </Card>
          </div>
        </section>

        {/* Mom Recovery Check-in row */}
        <Card
          onClick={() => onNavigate('mood_checkin')}
          className="rounded-[22px] px-4 py-3.5 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-full bg-[#EEF2E2] text-[#3B4D14] flex items-center justify-center shrink-0">
              <Heart className="w-5 h-5" strokeWidth={1.8} />
            </div>
            <div className="min-w-0">
              <p className="text-[15px] font-semibold text-[#1B1C17]">Mom Recovery Check-in</p>
              <p className="text-[12.5px] text-[#596246] truncate">
                {state.lastMoodCheckin
                  ? `Last felt ${state.lastMoodCheckin.mood} · Tap to update`
                  : 'How are you feeling today?'}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#76786B] shrink-0" />
        </Card>
      </div>
    );
  }

  // Default: Senior-craft Pregnancy Mode Home (Olive Moss + Cream Ivory)
  const mlDone = state.waterGlasses * 250;
  const daysLeft = Math.max(0, 280 - (preg.week * 7 + preg.day));
  const trimesterPct = Math.min(100, Math.round(((preg.week * 7 + preg.day) / 280) * 100));
  const kickCount = state.activeKicks > 0 ? state.activeKicks : 10;
  const kickSub =
    state.activeKicks > 0 ? `elapsed ${formatTimer(state.activeKickSeconds)}` : 'in 18 min';

  return (
    <div className="space-y-5 animate-fade-in">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[#596246] tabular-nums">
            Week {preg.week} · Day {preg.day} · Oct 18
          </p>
          <h1 className="font-display text-[26px] leading-[32px] sm:text-[32px] sm:leading-[38px] font-bold tracking-[-0.5px] text-[#1B1C17] mt-0.5 truncate">
            Good morning, {firstName}
          </h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <SectionInfoButton size="sm" />
          <button
            type="button"
            onClick={() => onNavigate('announcements')}
            aria-label="Open announcements"
            className="relative w-11 h-11 rounded-full bg-white border border-[#EAE8DE] flex items-center justify-center text-[#1B1C17] hover:bg-[#EEF2E2] cursor-pointer"
          >
            <Bell className="w-[18px] h-[18px]" strokeWidth={1.8} />
            <span
              aria-hidden="true"
              className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#D9786C] ring-2 ring-white"
            />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            aria-label="Open profile"
            className="avatar-hover w-11 h-11 rounded-full overflow-hidden border-2 border-white shadow-[0_2px_8px_rgba(27,28,23,0.08)] bg-[#EEF2E2] shrink-0 cursor-pointer"
          >
            <SafeImage
              src={getProfileAvatarUrl(state.profile.avatarUrl, AppAssets.profileMom)}
              alt={firstName}
              fallbackTitle={firstName.charAt(0)}
              className="w-full h-full object-cover object-top"
            />
          </button>
        </div>
      </header>

      {/* Trimester Progress Card */}
      <Card className="rounded-[20px] px-4 py-3.5 bg-white/95">
        <div className="flex items-center justify-between gap-2 text-[13px] mb-2">
          <span className="font-semibold shimmer-text">Second Trimester</span>
          <span className="text-[#596246] font-medium tabular-nums">{daysLeft} days to go</span>
        </div>
        <div className="h-[6px] w-full rounded-full bg-[#EEF2E2] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#3B4D14] transition-all duration-500"
            style={{ width: `${trimesterPct}%` }}
          />
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Senior-Craft Baby Size + Inline Womb Story Card with 3D Tilt */}
        <TiltCard
          maxTilt={5}
          className="lg:col-span-7 p-5 rounded-[24px] bg-white/95 border border-[#EAE8DE] space-y-5 overflow-hidden"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[#596246] tabular-nums">
                Baby Size · Week {preg.week}
              </p>
              <h2 className="font-display text-[30px] leading-[34px] font-bold text-[#1B1C17] mt-1">
                <TextReveal delayMs={80}>Ear of corn</TextReveal>
              </h2>
              <p className="text-[13.5px] leading-[19.5px] text-[#596246] mt-2">
                ~30 cm long · Practicing breathing &amp; listening to your voice.
              </p>
            </div>
            <div className="avatar-hover w-[96px] h-[96px] rounded-full bg-[#F5F7EC] border border-[#EAE8DE] overflow-hidden shrink-0 shadow-[0_6px_18px_rgba(59,77,20,0.06)]">
              <SafeImage
                src={AppAssets.babyCorn}
                alt="Ear of corn baby size illustration"
                fallbackTitle="Week 24"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Inline Womb Story Pill Player */}
          <div className="rounded-[20px] bg-[#FBFAF1] border border-[#EAE8DE] p-2 pr-3 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onTogglePlayTrack(featuredTrack.id)}
              aria-label={isFeaturedPlaying ? 'Pause daily womb story' : 'Play daily womb story'}
              className={`w-10 h-10 rounded-full bg-[#3B4D14] text-white flex items-center justify-center shrink-0 hover:bg-[#2F3E0F] transition-colors cursor-pointer ${
                isFeaturedPlaying ? 'soft-glow' : ''
              }`}
            >
              <IconSwap swapKey={isFeaturedPlaying}>
                {isFeaturedPlaying ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4 ml-0.5" />
                )}
              </IconSwap>
            </button>
            <div className="avatar-hover w-9 h-9 rounded-full overflow-hidden border border-[#EAE8DE] bg-[#EEF2E2] shrink-0">
              <SafeImage
                src={AppAssets.audioEvening}
                alt="Womb story cover"
                fallbackTitle="Audio"
                className="w-full h-full object-cover"
              />
            </div>
            <button
              type="button"
              onClick={() => onNavigate('companion')}
              className="flex-1 min-w-0 text-left cursor-pointer"
            >
              <p className={`text-[13px] font-semibold leading-tight whitespace-nowrap ${isFeaturedPlaying ? 'shimmer-text' : 'text-[#1B1C17]'}`}>
                <TextSwap text={isFeaturedPlaying ? 'Now Playing Story' : "Today's Womb Story"} />
              </p>
              <div className="flex items-center gap-1 mt-1" aria-hidden="true">
                {[8, 12, 6, 14, 9, 11, 7, 10, 6].map((h, i) => (
                  <span
                    key={i}
                    className={`w-[3px] rounded-full transition-all duration-300 ${
                      isFeaturedPlaying || i < 4 ? 'bg-[#3B4D14]' : 'bg-[#D5DBC3]'
                    } ${isFeaturedPlaying ? 'animate-pulse' : ''}`}
                    style={{ height: `${h}px`, animationDelay: `${i * 90}ms` }}
                  />
                ))}
              </div>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('audio_library')}
              className="arrow-nudge-group text-[12px] font-semibold text-[#596246] inline-flex items-center gap-0.5 shrink-0 tabular-nums cursor-pointer hover:text-[#3B4D14]"
            >
              <span>2:45</span>
              <ArrowRight className="w-3.5 h-3.5 arrow-nudge" />
            </button>
          </div>
        </TiltCard>

        {/* Right Column: Asymmetric Today Bento + Evening Reflection */}
        <div className="lg:col-span-5 space-y-4">
          <section>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="font-display text-[20px] font-bold text-[#1B1C17]">Today</h2>
              <button
                type="button"
                onClick={() => onNavigate('vitals')}
                className="text-[13px] font-semibold text-[#3B4D14] hover:underline cursor-pointer"
              >
                Quick Log
              </button>
            </div>

            <div className="grid grid-cols-12 gap-3">
              {/* Hydration Card (left larger) */}
              <div className="col-span-7 bg-white border border-[#EAE8DE] rounded-[22px] p-4 flex flex-col justify-between min-h-[168px]">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[12.5px] font-medium text-[#596246]">Hydration</p>
                    <p className="font-display text-[24px] leading-[28px] font-bold text-[#1B1C17] mt-1">
                      <AnimatedNumber value={`${mlDone.toLocaleString()} ml`} />
                    </p>
                    <p className="text-[12px] text-[#596246] mt-0.5 tabular-nums">
                      {state.waterGlasses} of {state.waterGoal} glasses
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('water_tracker')}
                    aria-label="Open water tracker"
                    className="cursor-pointer transition-transform hover:scale-105"
                  >
                    <LiquidFillGauge size={52} percent={waterPct}>
                      <span className="text-[10px] font-bold text-[#1B1C17] bg-white/80 rounded-full px-1 tabular-nums leading-tight">
                        {waterPct}%
                      </span>
                    </LiquidFillGauge>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3">
                  <button
                    type="button"
                    onClick={onIncrementWater}
                    className="min-h-[36px] px-3.5 rounded-full bg-[#EEF2E2] text-[#3B4D14] text-[12.5px] font-semibold inline-flex items-center gap-1 hover:bg-[#E1E8CD] active:scale-95 transition-transform cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>250 ml</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('water_tracker')}
                    aria-label="View hydration details"
                    className="arrow-nudge-group w-8 h-8 rounded-full flex items-center justify-center text-[#596246] hover:bg-[#EEF2E2] cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4 arrow-nudge" />
                  </button>
                </div>
              </div>

              {/* Right stacked Kicks + Next Appointment */}
              <div className="col-span-5 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('kick_meter')}
                  className="bg-white border border-[#EAE8DE] rounded-[20px] p-3.5 text-left hover:border-[#D5DBC3] transition-colors flex-1 cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] font-medium text-[#596246]">Kicks</span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#D9786C] animate-pulse" />
                  </div>
                  <p className="font-display text-[22px] leading-[26px] font-bold text-[#1B1C17] mt-1">
                    <AnimatedNumber value={kickCount} />
                  </p>
                  <p className="text-[11.5px] text-[#596246] tabular-nums">{kickSub}</p>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('calendar')}
                  className="bg-white border border-[#EAE8DE] rounded-[20px] p-3.5 text-left hover:border-[#D5DBC3] transition-colors flex-1 cursor-pointer"
                >
                  <p className="text-[11.5px] font-semibold text-[#3B4D14] tabular-nums">
                    Thu · 10:30 AM
                  </p>
                  <p className="text-[13.5px] font-semibold text-[#1B1C17] mt-0.5 truncate">
                    {nextEvent.title.length > 16 ? 'Anomaly Scan' : nextEvent.title}
                  </p>
                </button>
              </div>
            </div>
          </section>

          {/* Evening Reflection Horizontal Audio Pill */}
          <Card className="rounded-[22px] px-3.5 py-3 flex items-center gap-3 bg-white/95">
            <button
              type="button"
              onClick={() => onNavigate('audio_library')}
              className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
            >
              <div className="w-12 h-12 rounded-[14px] overflow-hidden bg-[#EEF2E2] shrink-0">
                <SafeImage
                  src={AppAssets.audioEvening}
                  alt="Evening reflection cover"
                  fallbackTitle="Audio"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="text-[11.5px] text-[#596246]">Evening Reflection · 6 min</p>
                <p className="text-[14.5px] font-semibold text-[#1B1C17] truncate mt-0.5">
                  Morning Gratitude for Little...
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => onTogglePlayTrack(prayerTrack.id)}
              aria-label={isPrayerPlaying ? 'Pause evening reflection' : 'Play evening reflection'}
              className="w-10 h-10 rounded-full bg-[#EEF2E2] text-[#3B4D14] flex items-center justify-center shrink-0 hover:bg-[#E1E8CD] transition-colors cursor-pointer"
            >
              {isPrayerPlaying ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4 ml-0.5" />
              )}
            </button>
          </Card>
        </div>
      </div>
    </div>
  );
}
