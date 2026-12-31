import { type ReactNode, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Baby,
  Briefcase,
  Calendar,
  ChevronRight,
  Droplet,
  FilePenLine,
  FileText,
  FolderOpen,
  Footprints,
  MoreHorizontal,
  PartyPopper,
  Plus,
  Search,
  Smile,
  Sparkles,
  Syringe,
  Timer,
  Users,
  X,
} from 'lucide-react';
import type { AppState, JourneyMode, ScreenId } from '../../app/types';
import { AppAssets } from '../../core/assets';
import {
  calculateChecklistProgress,
  calculatePregnancyFromLmp,
  getCycleDay,
} from '../../core/calculations';
import { getPeriodStartDate } from '../../core/periodLogic';
import { getRoleCapabilities } from '../../core/roleCapabilities';
import { TODAY_ISO } from '../../core/seedData';
import {
  DropdownMorph,
  OriginAwareMenu,
  TextReveal,
  TiltCard,
} from '../../components/Motion';
import { Card, SafeImage } from '../../components/ui';
import { SectionInfoButton } from '../../components/SectionInfo';

interface ToolsHubProps {
  state: AppState;
  onNavigate: (screen: ScreenId) => void;
  onOpenQuickLog: () => void;
}

interface ToolEntry {
  id: ScreenId;
  title: string;
  badge: string;
  badgeStyle: 'plain' | 'pill';
  icon?: ReactNode;
  bg?: string;
  thumb?: string;
  heroIcon: ReactNode;
  heroSub: string;
}

const SHORTCUT_ICONS: Record<string, ReactNode> = {
  kick: <Footprints className="w-4 h-4 text-[#3B4D14]" />,
  water: <Droplet className="w-4 h-4 text-[#3B4D14]" />,
  checklist: <Briefcase className="w-4 h-4 text-[#3B4D14]" />,
  baby: <Baby className="w-4 h-4 text-[#3B4D14]" />,
  vaccines: <Syringe className="w-4 h-4 text-[#3B4D14]" />,
  mood: <Smile className="w-4 h-4 text-[#3B4D14]" />,
  diary: <FilePenLine className="w-4 h-4 text-[#3B4D14]" />,
  sync: <Users className="w-4 h-4 text-[#3B4D14]" />,
  announcements: <PartyPopper className="w-4 h-4 text-[#B34B3F]" />,
  quicklog: <Plus className="w-4 h-4 text-[#3B4D14]" />,
};

const ROLE_GUIDANCE: Record<
  JourneyMode,
  { trigger: string; subtitle: string; body: ReactNode }
> = {
  cycle: {
    trigger: 'How to read your cycle day & check-ins?',
    subtitle: 'Tap to expand cycle tracking guidance',
    body: (
      <div className="space-y-2 text-[13px] leading-[19px] text-[#596246]">
        <p>
          Log your <strong className="text-[#1B1C17]">period start</strong> in Calendar each month
          to keep fertile window and ovulation estimates tailored to your rhythm.
        </p>
        <p>
          Pairing <strong className="text-[#1B1C17]">Mood Check-ins</strong> with{' '}
          <strong className="text-[#1B1C17]">Daily Diary</strong> notes helps spot patterns across
          your cycle phases.
        </p>
      </div>
    ),
  },
  pregnancy: {
    trigger: 'When to use Kick Meter vs Contraction Timer?',
    subtitle: 'Tap to expand quick clinical guidance',
    body: (
      <div className="space-y-2 text-[13px] leading-[19px] text-[#596246]">
        <p>
          Use <strong className="text-[#1B1C17]">Kick Meter</strong> daily from Week 24 onward
          to count 10 gentle movements within 2 hours during baby&apos;s active window.
        </p>
        <p>
          Use <strong className="text-[#1B1C17]">Contraction Timer</strong> in late third
          trimester to track duration &amp; frequency for the 5-1-1 hospital readiness pattern.
        </p>
      </div>
    ),
  },
  postpartum: {
    trigger: 'What should I track in the first few months?',
    subtitle: 'Tap to expand newborn & recovery guidance',
    body: (
      <div className="space-y-2 text-[13px] leading-[19px] text-[#596246]">
        <p>
          Use <strong className="text-[#1B1C17]">Baby Log</strong> for feeds, diapers, and sleep
          windows so pediatrician visits have clear daily totals ready.
        </p>
        <p>
          Make time for <strong className="text-[#1B1C17]">Mood Check-ins</strong> and hydration—
          tracking your own recovery is just as vital as tracking baby&apos;s milestones.
        </p>
      </div>
    ),
  },
  partner: {
    trigger: 'How can I best support today?',
    subtitle: 'Tap to expand partner readiness guidance',
    body: (
      <div className="space-y-2 text-[13px] leading-[19px] text-[#596246]">
        <p>
          Keep the <strong className="text-[#1B1C17]">Hospital Bag Checklist</strong> updated and
          review the <strong className="text-[#1B1C17]">Doctor Summary PDF</strong> ahead of each
          prenatal visit.
        </p>
        <p>
          Use <strong className="text-[#1B1C17]">Partner Sync</strong> to stay aligned on shared
          permissions, milestones, and upcoming appointments.
        </p>
      </div>
    ),
  },
};

export function ToolsHub({ state, onNavigate, onOpenQuickLog }: ToolsHubProps) {
  const [query, setQuery] = useState('');
  const mode = state.profile.mode;
  const roleCfg = getRoleCapabilities(mode);
  const checklist = calculateChecklistProgress(state.checklist);
  const pregNow = calculatePregnancyFromLmp(state.profile.lmpDate, TODAY_ISO);
  const cycleDay = getCycleDay(
    getPeriodStartDate(state.periodLogs),
    TODAY_ISO,
    state.profile.cycleLength
  );
  const q = query.trim().toLowerCase();

  const latestWeight = state.vitals.filter((v) => v.type === 'weight').at(-1)?.valueLabel ?? '62.4 kg';
  const doneVaccines = state.vaccines.filter((v) => v.completed).length;

  const headerBadge =
    mode === 'cycle'
      ? `Cycle Day ${cycleDay}`
      : mode === 'pregnancy'
        ? `Week ${pregNow.week}`
        : mode === 'postpartum'
          ? '6 Weeks'
          : `Partner · W${pregNow.week}`;

  const searchPlaceholder =
    mode === 'cycle'
      ? 'Search water, mood, vitals, diary...'
      : mode === 'postpartum'
        ? 'Search baby log, vaccines, recovery...'
        : mode === 'partner'
          ? 'Search bag checklist, sync, vault...'
          : 'Search trackers, vault, consults...';

  const registry: Partial<Record<ScreenId, ToolEntry>> = {
    kick_meter: {
      id: 'kick_meter',
      title: 'Kick Meter',
      badge: state.activeKicks > 0 ? `${state.activeKicks} kicks` : '10 kicks · 18m',
      badgeStyle: 'plain',
      icon: <Footprints className="w-4 h-4 text-[#3B4D14]" />,
      bg: '#EEF2E2',
      heroIcon: <Footprints className="w-4 h-4" />,
      heroSub: state.activeKicks > 0 ? `${state.activeKicks} kicks active` : '10 kicks · 18m',
    },
    water_tracker: {
      id: 'water_tracker',
      title: 'Water Log',
      badge: `${state.waterGlasses} / ${state.waterGoal} glasses`,
      badgeStyle: 'plain',
      icon: <Droplet className="w-4 h-4 text-[#3B4D14]" />,
      bg: '#EEF2E2',
      heroIcon: <Droplet className="w-4 h-4" />,
      heroSub: `${state.waterGlasses} / ${state.waterGoal} glasses`,
    },
    mood_checkin: {
      id: 'mood_checkin',
      title: 'Mood Check-in',
      badge: state.lastMoodCheckin ? state.lastMoodCheckin.mood : 'Daily pulse',
      badgeStyle: state.lastMoodCheckin ? 'pill' : 'plain',
      icon: <Smile className="w-4 h-4 text-[#3B4D14]" />,
      bg: '#EEF2E2',
      heroIcon: <Smile className="w-4 h-4" />,
      heroSub: state.lastMoodCheckin ? `Logged: ${state.lastMoodCheckin.mood}` : 'Check in today',
    },
    baby_log: {
      id: 'baby_log',
      title: 'Baby Log',
      badge: `${state.babyLogs.length} entries`,
      badgeStyle: 'pill',
      icon: <Baby className="w-4 h-4 text-[#3B4D14]" />,
      bg: '#EEF2E2',
      heroIcon: <Baby className="w-4 h-4" />,
      heroSub: `${state.babyLogs.length} feeds & naps`,
    },
    vaccines: {
      id: 'vaccines',
      title: 'Vaccines & Growth',
      badge: `${doneVaccines} / ${state.vaccines.length} done`,
      badgeStyle: 'plain',
      icon: <Syringe className="w-4 h-4 text-[#3B4D14]" />,
      bg: '#EEF2E2',
      heroIcon: <Syringe className="w-4 h-4" />,
      heroSub: `${doneVaccines} / ${state.vaccines.length} completed`,
    },
    partner_sync: {
      id: 'partner_sync',
      title: 'Partner Sync',
      badge: 'Connected',
      badgeStyle: 'pill',
      icon: <Users className="w-4 h-4 text-[#3B4D14]" />,
      bg: '#EEF2E2',
      heroIcon: <Users className="w-4 h-4" />,
      heroSub: 'Live sharing on',
    },
    doctor_summary: {
      id: 'doctor_summary',
      title: 'Doctor Summary PDF',
      badge: 'Share ready',
      badgeStyle: 'plain',
      icon: <FileText className="w-4 h-4 text-[#3B4D14]" />,
      bg: '#F1F5E8',
      heroIcon: <FileText className="w-4 h-4" />,
      heroSub: 'Ready for visit',
    },
    vitals: {
      id: 'vitals',
      title: 'Health & Vitals',
      badge: latestWeight,
      badgeStyle: 'plain',
      icon: <Activity className="w-4 h-4 text-[#3B4D14]" />,
      bg: '#EEF2E2',
      heroIcon: <Activity className="w-4 h-4" />,
      heroSub: latestWeight,
    },
    report_vault: {
      id: 'report_vault',
      title: 'Medical Report Vault',
      badge: `${state.reports.length} files`,
      badgeStyle: 'pill',
      icon: <FolderOpen className="w-4 h-4 text-[#3B4D14]" />,
      bg: '#F1F5E8',
      heroIcon: <FolderOpen className="w-4 h-4" />,
      heroSub: `${state.reports.length} saved files`,
    },
    contraction_timer: {
      id: 'contraction_timer',
      title: 'Contraction Timer',
      badge: 'Labor ready',
      badgeStyle: 'plain',
      icon: <Timer className="w-4 h-4 text-[#B34B3F]" />,
      bg: '#FDF1EF',
      heroIcon: <Timer className="w-4 h-4" />,
      heroSub: '5-1-1 readiness',
    },
    teleconsults: {
      id: 'teleconsults',
      title: 'Expert Consults',
      badge: 'Today 4:30 PM',
      badgeStyle: 'pill',
      thumb: AppAssets.doctorAvatar,
      heroIcon: <Calendar className="w-4 h-4" />,
      heroSub: 'Today 4:30 PM',
    },
    checklist: {
      id: 'checklist',
      title: 'Hospital Bag Checklist',
      badge: `${checklist.packed} / ${checklist.total}`,
      badgeStyle: 'plain',
      icon: <Briefcase className="w-4 h-4 text-[#3B4D14]" />,
      bg: '#EEF2E2',
      heroIcon: <Briefcase className="w-4 h-4" />,
      heroSub: `${checklist.packed} / ${checklist.total} packed`,
    },
    audio_library: {
      id: 'audio_library',
      title: mode === 'pregnancy' ? 'Garbh Sanskar' : 'Calm Audio Library',
      badge: 'Offline ready',
      badgeStyle: 'plain',
      thumb: AppAssets.audioEvening,
      heroIcon: <Sparkles className="w-4 h-4" />,
      heroSub: 'Offline ready',
    },
    diary: {
      id: 'diary',
      title: 'Daily Diary',
      badge: `${state.diaryEntries.length} entries`,
      badgeStyle: 'plain',
      thumb: AppAssets.ultrasoundMoment,
      heroIcon: <FilePenLine className="w-4 h-4" />,
      heroSub: `${state.diaryEntries.length} entries`,
    },
    companion: {
      id: 'companion',
      title: 'KidzIt Companion',
      badge: mode === 'cycle' ? `Day ${cycleDay}` : `Week ${pregNow.week}`,
      badgeStyle: 'plain',
      icon: <Sparkles className="w-4 h-4 text-[#3B4D14]" />,
      bg: '#EEF2E2',
      heroIcon: <Sparkles className="w-4 h-4" />,
      heroSub: 'Guided care',
    },
    community: {
      id: 'community',
      title: mode === 'postpartum' ? 'New Moms Circle' : 'April 2027 Circle',
      badge: mode === 'partner' ? '342 families' : '342 moms',
      badgeStyle: 'plain',
      icon: <Users className="w-4 h-4 text-[#3B4D14]" />,
      bg: '#F1F5E8',
      heroIcon: <Users className="w-4 h-4" />,
      heroSub: '342 members',
    },
    announcements: {
      id: 'announcements',
      title: 'Announcements',
      badge: '3 cards',
      badgeStyle: 'plain',
      icon: <PartyPopper className="w-4 h-4 text-[#B34B3F]" />,
      bg: '#FDF1EF',
      heroIcon: <PartyPopper className="w-4 h-4" />,
      heroSub: '3 cards',
    },
    memory_book: {
      id: 'memory_book',
      title: 'Keepsake Memory Book',
      badge: mode === 'postpartum' ? 'First year' : '40 weeks',
      badgeStyle: 'plain',
      thumb: AppAssets.babyFeet,
      heroIcon: <Baby className="w-4 h-4" />,
      heroSub: 'Print ready',
    },
  };

  const resolveList = (ids: ReadonlyArray<ScreenId>) =>
    ids.map((id) => registry[id]).filter((entry): entry is ToolEntry => Boolean(entry));

  const featuredItems = resolveList(roleCfg.featuredTools);
  const bodyItems = resolveList(roleCfg.bodyTools).filter(
    (item) => !q || item.title.toLowerCase().includes(q)
  );
  const mindItems = resolveList(roleCfg.mindTools).filter(
    (item) => !q || item.title.toLowerCase().includes(q)
  );
  const searchFeaturedMatches = q
    ? featuredItems.filter((item) => item.title.toLowerCase().includes(q))
    : [];
  const hasAnyResults =
    !q || searchFeaturedMatches.length > 0 || bodyItems.length > 0 || mindItems.length > 0;

  const guidance = ROLE_GUIDANCE[mode];

  return (
    <div className="space-y-5 animate-fade-in">
      <header className="flex items-center justify-between gap-3">
        <h1 className="font-display text-[30px] leading-[36px] font-bold tracking-[-0.5px] text-[#1B1C17]">
          <TextReveal>{roleCfg.toolsTitle}</TextReveal>
        </h1>
        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full bg-white border border-[#EAE8DE] text-[12px] font-semibold text-[#596246] tabular-nums">
            {headerBadge}
          </span>
          <SectionInfoButton size="sm" />
          <OriginAwareMenu
            ariaLabel="Quick tools menu"
            trigger={<MoreHorizontal className="w-[18px] h-[18px]" />}
            items={roleCfg.menuShortcuts.map((shortcut) => ({
              id: shortcut.id,
              label: shortcut.label,
              icon: SHORTCUT_ICONS[shortcut.id] ?? <Plus className="w-4 h-4 text-[#3B4D14]" />,
              onSelect: () => {
                if (shortcut.isQuickLog) {
                  onOpenQuickLog();
                } else if (shortcut.screen) {
                  onNavigate(shortcut.screen);
                }
              },
            }))}
          />
        </div>
      </header>

      {/* Search with smooth expand shadow & clear button */}
      <label className="search-expand-shell w-full flex items-center gap-2.5 h-12 px-4 rounded-full bg-white border border-[#EAE8DE] focus-within:border-[#3B4D14] focus-within:shadow-[0_6px_20px_rgba(59,77,20,0.12)] focus-within:scale-[1.01] transition-all">
        <Search className="w-4 h-4 text-[#76786B] shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full bg-transparent text-[14px] text-[#1B1C17] placeholder:text-[#76786B] focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setQuery('');
            }}
            aria-label="Clear search"
            className="w-7 h-7 rounded-full bg-[#EEF2E2] text-[#3B4D14] flex items-center justify-center shrink-0 cursor-pointer animate-icon-swap"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </label>

      {/* Hero 2-col role-bound featured cards */}
      {!q && featuredItems.length > 0 && (
        <div className="grid grid-cols-2 gap-3 animate-clear-dissolve">
          {featuredItems.map((item) => (
            <TiltCard
              key={item.id}
              maxTilt={7}
              onClick={() => onNavigate(item.id)}
              className="arrow-nudge-group rounded-[22px] border border-[#EAE8DE] p-4 flex flex-col justify-between min-h-[132px] bg-[#F4F6EC]/90"
            >
              <div className="flex items-start justify-between">
                <div className="w-10 h-10 rounded-full bg-white border border-[#EAE8DE] flex items-center justify-center text-[#3B4D14]">
                  {item.heroIcon}
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#596246] arrow-nudge-diag" />
              </div>
              <div className="mt-4">
                <p className="text-[16px] font-semibold text-[#1B1C17]">{item.title}</p>
                <p className="text-[12.5px] font-medium text-[#596246] tabular-nums mt-0.5">
                  {item.heroSub}
                </p>
              </div>
            </TiltCard>
          ))}
        </div>
      )}

      {/* Matching featured items when searching */}
      {q && searchFeaturedMatches.length > 0 && (
        <section className="space-y-2.5 animate-clear-dissolve">
          <p className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[#596246] px-1">
            Featured
          </p>
          <Card className="rounded-[22px] p-0 overflow-hidden divide-y divide-[#EAE8DE] bg-white/95">
            {searchFeaturedMatches.map((item) => (
              <ToolRow key={item.id} item={item} onNavigate={onNavigate} />
            ))}
          </Card>
        </section>
      )}

      {/* Body / Primary Section */}
      {bodyItems.length > 0 && (
        <section key={`bc-${mode}-${q ? 'f' : 'all'}`} className="space-y-2.5 animate-clear-dissolve">
          <p className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[#596246] px-1">
            {roleCfg.bodySectionLabel}
          </p>
          <Card className="rounded-[22px] p-0 overflow-hidden divide-y divide-[#EAE8DE] bg-white/95">
            {bodyItems.map((item) => (
              <ToolRow key={item.id} item={item} onNavigate={onNavigate} />
            ))}
          </Card>
        </section>
      )}

      {/* Mind / Secondary Section */}
      {mindItems.length > 0 && (
        <section key={`mc-${mode}-${q ? 'f' : 'all'}`} className="space-y-2.5 animate-clear-dissolve">
          <p className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[#596246] px-1">
            {roleCfg.mindSectionLabel}
          </p>
          <Card className="rounded-[22px] p-0 overflow-hidden divide-y divide-[#EAE8DE] bg-white/95">
            {mindItems.map((item) => (
              <ToolRow key={item.id} item={item} onNavigate={onNavigate} />
            ))}
            <button
              type="button"
              onClick={onOpenQuickLog}
              className="arrow-nudge-group w-full min-h-[60px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FBFAF1] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#EEF2E2] text-[#3B4D14] flex items-center justify-center shrink-0">
                  <Plus className="w-4 h-4" />
                </div>
                <span className="text-[14.5px] font-semibold text-[#3B4D14]">
                  Open {roleCfg.quickLogTitle}
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-[#76786B] arrow-nudge" />
            </button>
          </Card>
        </section>
      )}

      {!hasAnyResults && (
        <Card className="rounded-[22px] p-6 text-center bg-white/90">
          <p className="text-[14px] font-semibold text-[#1B1C17]">No tools match &ldquo;{query}&rdquo;</p>
          <p className="text-[12.5px] text-[#596246] mt-1">
            Showing tools available for your current stage.
          </p>
        </Card>
      )}

      {/* Role-specific quick guidance dropdown */}
      {!q && (
        <DropdownMorph trigger={guidance.trigger} subtitle={guidance.subtitle}>
          {guidance.body}
        </DropdownMorph>
      )}
    </div>
  );
}

function ToolRow({
  item,
  onNavigate,
}: {
  item: ToolEntry;
  onNavigate: (screen: ScreenId) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onNavigate(item.id)}
      className="arrow-nudge-group w-full min-h-[60px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FBFAF1] transition-colors cursor-pointer"
    >
      <div className="flex items-center gap-3 min-w-0">
        {item.thumb ? (
          <div className="avatar-hover w-10 h-10 rounded-full overflow-hidden border border-[#EAE8DE] bg-[#EEF2E2] shrink-0">
            <SafeImage
              src={item.thumb}
              alt={item.title}
              fallbackTitle={item.title.charAt(0)}
              className="w-full h-full object-cover object-top"
            />
          </div>
        ) : (
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: item.bg ?? '#EEF2E2' }}
          >
            {item.icon}
          </div>
        )}
        <span className="text-[14.5px] font-semibold text-[#1B1C17] truncate">
          {item.title}
        </span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span
          className={
            item.badgeStyle === 'pill'
              ? 'px-2.5 py-0.5 rounded-full bg-[#EEF2E2] text-[#3B4D14] text-[11.5px] font-semibold tabular-nums'
              : 'text-[12.5px] text-[#596246] tabular-nums'
          }
        >
          {item.badge}
        </span>
        <ChevronRight className="w-4 h-4 text-[#76786B] arrow-nudge" />
      </div>
    </button>
  );
}
