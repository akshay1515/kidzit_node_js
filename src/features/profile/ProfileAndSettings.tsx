import { useState } from 'react';
import {
  Activity,
  ArrowLeftRight,
  Award,
  Bell,
  Calendar,
  Check,
  ChevronRight,
  Copy,
  Download,
  Droplet,
  EyeOff,
  Footprints,
  HeartPulse,
  HelpCircle,
  Languages,
  Lock,
  LogOut,
  Moon,
  Plus,
  Scale,
  Share2,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import type { AppState, JourneyMode, ReminderItem, ScreenId } from '../../app/types';
import { AppAssets } from '../../core/assets';
import { LANGUAGES } from '../../core/seedData';
import { getRoleCapabilities } from '../../core/roleCapabilities';
import { HoldToConfirmButton } from '../../components/Motion';
import { BottomSheet, Button, Card, SafeImage, ScreenHeader, ToggleSwitch } from '../../components/ui';
import { SectionInfoButton } from '../../components/SectionInfo';

export function ProfileView({
  state,
  onNavigate,
  onChangeMode,
  onUpdateProfile,
  onResetDemo,
  onToast,
}: {
  state: AppState;
  onNavigate: (screen: ScreenId) => void;
  onChangeMode: (mode: JourneyMode) => void;
  onUpdateProfile: (patch: { name: string; phone: string }) => void;
  onResetDemo: () => void;
  onToast: (msg: string) => void;
}) {
  const [modeOpen, setModeOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [nameDraft, setNameDraft] = useState(state.profile.name);
  const [phoneDraft, setPhoneDraft] = useState(state.profile.phone);

  const modeLabels: Record<JourneyMode, string> = {
    pregnancy: 'Pregnancy · Week 24',
    cycle: 'Cycle Tracking',
    partner: 'Partner Support',
    postpartum: 'Postpartum · 6 weeks',
  };
  const roleCfg = getRoleCapabilities(state.profile.mode);

  const rows: {
    group: string;
    items: {
      label: string;
      meta?: string;
      icon: React.ReactNode;
      wellBg: string;
      danger?: boolean;
      hideChevron?: boolean;
      onClick: () => void;
    }[];
  }[] = [
    {
      group: 'My Journey',
      items: [
        {
          label: roleCfg.profileDateLabel,
          meta:
            state.profile.mode === 'cycle'
              ? `Cycle length: ${state.profile.cycleLength} days`
              : state.profile.mode === 'postpartum'
              ? `Baby ${state.profile.babyName} · 6 weeks old`
              : `Due ${state.profile.dueDate}`,
          icon: <Calendar className="w-4 h-4 text-[#B34B3F]" />,
          wellBg: '#FDF1EF',
          onClick: () => onNavigate('setup_date'),
        },
        {
          label: 'Switch Mode (Role & Stage)',
          meta: `Currently in ${state.profile.mode.charAt(0).toUpperCase() + state.profile.mode.slice(1)} mode`,
          icon: <ArrowLeftRight className="w-4 h-4 text-[#3B4D14]" />,
          wellBg: '#EEF2E2',
          onClick: () => setModeOpen(true),
        },
        ...(state.profile.mode !== 'cycle'
          ? [
              {
                label: 'Partner Sharing',
                meta: `Synced with ${state.profile.partnerName}`,
                icon: <Users className="w-4 h-4 text-[#3B4D14]" />,
                wellBg: '#F1F5E8',
                onClick: () => onNavigate('partner_sync'),
              },
            ]
          : []),
      ],
    },
    {
      group: 'Membership',
      items: [
        {
          label: 'My Plan & Billing History',
          meta: `${state.profile.activePlan?.name ?? 'Complete Care'} · Valid until ${state.profile.activePlan?.validUntil ?? 'Sep 28, 2027'}`,
          icon: <Award className="w-4 h-4 text-[#3B4D14]" />,
          wellBg: '#EEF2E2',
          onClick: () => onNavigate('plans'),
        },
      ],
    },
    {
      group: 'Preferences',
      items: [
        {
          label: roleCfg.profileRemindersLabel,
          meta: 'Quiet hours 10:00 PM – 7:00 AM',
          icon: <Bell className="w-4 h-4 text-[#3B4D14]" />,
          wellBg: '#F1F5E8',
          onClick: () => onNavigate('reminders'),
        },
        {
          label: 'Language',
          meta: state.profile.language,
          icon: <Languages className="w-4 h-4 text-[#3B4D14]" />,
          wellBg: '#EEF2E2',
          onClick: () => onNavigate('language'),
        },
        {
          label: 'Connected Health',
          meta: state.profile.healthConnectEnabled ? 'Health Connect on' : 'Not linked',
          icon: <Activity className="w-4 h-4 text-[#3B4D14]" />,
          wellBg: '#F1F5E8',
          onClick: () => onNavigate('health_sync'),
        },
        {
          label: 'Privacy & Security',
          meta: state.profile.biometricLock ? 'Biometric lock on' : 'Standard',
          icon: <Lock className="w-4 h-4 text-[#B34B3F]" />,
          wellBg: '#FDF1EF',
          onClick: () => onNavigate('privacy'),
        },
      ],
    },
    {
      group: 'Support',
      items: [
        {
          label: 'Help & FAQ',
          icon: <HelpCircle className="w-4 h-4 text-[#596246]" />,
          wellBg: '#F6F2EE',
          onClick: () => onToast('Help center preview ready'),
        },
        {
          label: 'Terms & Privacy',
          icon: <ShieldCheck className="w-4 h-4 text-[#596246]" />,
          wellBg: '#F6F2EE',
          onClick: () => onNavigate('privacy'),
        },
        {
          label: 'Sign Out',
          icon: <LogOut className="w-4 h-4 text-[#BA1A1A]" />,
          wellBg: '#FDF1EF',
          danger: true,
          hideChevron: true,
          onClick: () => onNavigate('login'),
        },
      ],
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Profile Card */}
      <Card className="rounded-[24px] p-4 sm:p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-16 h-16 rounded-full border-2 border-[#EAE8DE] bg-[#FBFAF1] overflow-hidden shrink-0">
            <SafeImage
              src={AppAssets.profileMom}
              alt={state.profile.name}
              fallbackTitle={state.profile.name.charAt(0)}
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-[22px] leading-[27px] font-bold text-[#1B1C17] truncate">
              {state.profile.name}
            </h1>
            <p className="text-[13px] text-[#596246] tabular-nums mt-0.5">
              {state.profile.phone}
            </p>
            <span className="inline-flex items-center mt-1.5 px-2.5 py-0.5 rounded-full bg-[#EEF2E2] text-[#3B4D14] text-[12px] font-semibold tabular-nums">
              {modeLabels[state.profile.mode]}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <SectionInfoButton size="sm" />
          <button
            type="button"
            onClick={() => {
              setNameDraft(state.profile.name);
              setPhoneDraft(state.profile.phone);
              setEditOpen(true);
            }}
            className="min-h-[40px] px-4 rounded-full border border-[#EAE8DE] bg-white text-[13px] font-semibold text-[#1B1C17] hover:bg-[#FBFAF1] shrink-0 cursor-pointer"
          >
            Edit
          </button>
        </div>
      </Card>

      {rows.map((section) => (
        <section key={section.group}>
          <h2 className="text-[17px] font-semibold text-[#1B1C17] mb-2.5 px-0.5">
            {section.group}
          </h2>
          <Card className="rounded-[22px] p-0 overflow-hidden divide-y divide-[#EAE8DE]">
            {section.items.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className="w-full min-h-[60px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FBFAF1] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: item.wellBg }}
                  >
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <p
                      className={`text-[15px] font-medium leading-[20px] ${
                        item.danger ? 'text-[#BA1A1A]' : 'text-[#1B1C17]'
                      }`}
                    >
                      {item.label}
                    </p>
                    {item.meta && (
                      <p className="text-[12.5px] text-[#596246] mt-0.5 tabular-nums truncate">
                        {item.meta}
                      </p>
                    )}
                  </div>
                </div>
                {!item.hideChevron && <ChevronRight className="w-4 h-4 text-[#76786B] shrink-0" />}
              </button>
            ))}
          </Card>
        </section>
      ))}

      <div className="pt-1 flex flex-wrap items-center justify-between gap-3 px-1">
        <button
          type="button"
          onClick={() => onNavigate('splash')}
          className="text-[13px] font-medium text-[#3B4D14] hover:underline cursor-pointer"
        >
          View Splash &amp; Onboarding
        </button>
        <HoldToConfirmButton
          compact
          title="Reset preview data"
          holdHint="Hold to reset"
          holdMs={950}
          onConfirm={onResetDemo}
        />
      </div>

      <BottomSheet open={modeOpen} title="Switch preview mode" onClose={() => setModeOpen(false)}>
        <div className="space-y-2.5">
          {(
            [
              { id: 'pregnancy', label: 'Pregnancy Mode', desc: 'Week 24 · Daily updates & toolkit' },
              { id: 'cycle', label: 'Cycle Tracking Mode', desc: 'Fertile ring & ovulation tracking' },
              { id: 'partner', label: 'Father / Partner Mode', desc: 'Support prompts & shared tasks' },
              { id: 'postpartum', label: 'Postpartum / Baby Mode', desc: 'Feeding, sleep, vaccines & recovery' },
            ] as const
          ).map((m) => (
            <Card
              key={m.id}
              tone={state.profile.mode === m.id ? 'lavender' : 'white'}
              onClick={() => {
                onChangeMode(m.id);
                setModeOpen(false);
              }}
            >
              <p className="text-[15px] font-semibold text-[#1B1C17]">{m.label}</p>
              <p className="text-[13px] text-[#596246] mt-0.5">{m.desc}</p>
            </Card>
          ))}
        </div>
      </BottomSheet>

      <BottomSheet open={editOpen} title="Edit profile" onClose={() => setEditOpen(false)}>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!nameDraft.trim()) return;
            onUpdateProfile({ name: nameDraft.trim(), phone: phoneDraft.trim() });
            setEditOpen(false);
            onToast('Profile updated');
          }}
        >
          <div>
            <label htmlFor="prof-name" className="block text-[13px] font-medium text-[#1B1C17] mb-1.5">
              Full name
            </label>
            <input
              id="prof-name"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              className="w-full h-[46px] px-3.5 rounded-[12px] border border-[#EAE8DE] bg-[#FBFAF1] text-[15px] focus:outline-none focus:border-[#3B4D14]"
            />
          </div>
          <div>
            <label htmlFor="prof-phone" className="block text-[13px] font-medium text-[#1B1C17] mb-1.5">
              Mobile number
            </label>
            <input
              id="prof-phone"
              value={phoneDraft}
              onChange={(e) => setPhoneDraft(e.target.value)}
              className="w-full h-[46px] px-3.5 rounded-[12px] border border-[#EAE8DE] bg-[#FBFAF1] text-[15px] tabular-nums focus:outline-none focus:border-[#3B4D14]"
            />
          </div>
          <Button type="submit" className="w-full">
            Save changes
          </Button>
        </form>
      </BottomSheet>
    </div>
  );
}

export function PartnerSyncView({
  state,
  onBack,
  onTogglePermission,
  onToast,
}: {
  state: AppState;
  onBack: () => void;
  onTogglePermission: (key: keyof AppState['profile']['partnerPermissions']) => void;
  onToast: (msg: string) => void;
}) {
  const perms: { key: keyof AppState['profile']['partnerPermissions']; label: string; desc: string }[] = [
    { key: 'appointments', label: 'Shared doctor appointments', desc: 'Upcoming scans & reminders' },
    { key: 'checklist', label: 'Hospital bag checklist', desc: 'Pack and tick items together' },
    { key: 'dailyUpdates', label: 'Daily baby growth updates', desc: 'Weekly size & womb stories' },
    { key: 'moodCheckin', label: 'Mood check-in visibility', desc: 'Gentle support prompts' },
    { key: 'privateDiary', label: 'Private diary entries', desc: 'Personal journal notes' },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <ScreenHeader centered title="Partner Sync" onBack={onBack} />

      {/* Warm banner card with generated parents illustration */}
      <Card className="rounded-[24px] p-4 flex flex-col items-center text-center">
        <div className="w-full max-w-[240px] h-[164px] rounded-[18px] bg-[#FBFAF1] overflow-hidden flex items-center justify-center">
          <SafeImage
            src={AppAssets.onboardingParents}
            alt="Expectant parents together"
            fallbackTitle="Partner Sync"
            className="w-full h-full object-cover"
          />
        </div>
        <h2 className="font-display text-[22px] leading-[28px] font-bold text-[#1B1C17] mt-4">
          Share the journey together
        </h2>
        <p className="text-[13.5px] text-[#596246] mt-1 max-w-[300px]">
          Keep your partner softly in the loop with milestones, appointments &amp; checklist tasks.
        </p>
        <span className="inline-flex items-center gap-1.5 mt-3 px-3 py-1 rounded-full bg-[#F1F5E8] text-[#3B4D14] text-[12px] font-semibold">
          <span className="w-2 h-2 rounded-full bg-[#6A7E40]" aria-hidden="true" />
          Connected · {state.profile.partnerName}
        </span>
      </Card>

      {/* Invite code card */}
      <Card tone="lavender" className="rounded-[22px] p-4 space-y-3.5 text-center">
        <div>
          <p className="text-[12px] font-semibold text-[#3B4D14]">Partner Invite Code</p>
          <p className="font-display text-[30px] leading-[36px] font-bold text-[#1B1C17] tabular-nums tracking-[0.08em] mt-1">
            {state.profile.partnerCode}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <Button
            size="sm"
            variant="ghost"
            className="bg-white border-[#DCE3C7] h-[44px] rounded-[12px]"
            onClick={() => {
              navigator.clipboard?.writeText(state.profile.partnerCode).catch(() => {});
              onToast('Invite code copied');
            }}
          >
            <Copy className="w-4 h-4" />
            <span>Copy</span>
          </Button>
          <Button
            size="sm"
            className="h-[44px] rounded-[12px]"
            onClick={() => onToast(`WhatsApp invite ready for ${state.profile.partnerCode}`)}
          >
            <Share2 className="w-4 h-4" />
            <span>WhatsApp</span>
          </Button>
        </div>
      </Card>

      {/* Permissions list */}
      <section>
        <h3 className="text-[16px] font-semibold text-[#1B1C17] mb-2.5 px-0.5">
          What your partner can see
        </h3>
        <Card className="rounded-[22px] p-0 overflow-hidden divide-y divide-[#EAE8DE]">
          {perms.map((p) => (
            <div key={p.key} className="px-4 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[14.5px] font-medium text-[#1B1C17] leading-[20px]">{p.label}</p>
                <p className="text-[12px] text-[#596246] mt-0.5">{p.desc}</p>
              </div>
              <ToggleSwitch
                label={p.label}
                checked={state.profile.partnerPermissions[p.key]}
                onChange={() => onTogglePermission(p.key)}
              />
            </div>
          ))}
        </Card>
      </section>
    </div>
  );
}

export function RemindersView({
  state,
  onBack,
  onToggleReminder,
  onAddReminder,
  onToast,
}: {
  state: AppState;
  onBack: () => void;
  onToggleReminder: (id: string) => void;
  onAddReminder: (reminder: Omit<ReminderItem, 'id'>) => void;
  onToast: (msg: string) => void;
}) {
  const [addOpen, setAddOpen] = useState(false);
  const [label, setLabel] = useState('');
  const [schedule, setSchedule] = useState('7:30 PM');
  const [group, setGroup] = useState<ReminderItem['group']>('Daily Wellness');

  const daily = state.reminders.filter((r) => r.group === 'Daily Wellness');
  const appts = state.reminders.filter((r) => r.group === 'Appointments & Cycle');

  const renderGroup = (title: string, items: ReminderItem[]) => (
    <section>
      <h2 className="text-[17px] font-semibold text-[#1B1C17] mb-2.5 px-0.5">{title}</h2>
      <Card className="rounded-[22px] p-0 overflow-hidden divide-y divide-[#EAE8DE]">
        {items.map((r) => {
          const isPausedCycle =
            r.id === 'rm5' && state.profile.mode === 'pregnancy' && !r.enabled;
          return (
            <div key={r.id} className="px-4 py-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[15px] font-medium text-[#1B1C17] leading-[20px]">
                    {r.label}
                  </p>
                  {r.streak && (
                    <span className="px-2 py-0.5 rounded-full bg-[#F1F5E8] text-[#3B4D14] text-[11px] font-semibold tabular-nums">
                      {r.streak}
                    </span>
                  )}
                </div>
                {isPausedCycle ? (
                  <p className="text-[12.5px] text-[#596246] mt-1">Paused in Pregnancy mode</p>
                ) : (
                  <span className="inline-flex items-center mt-1.5 px-2.5 py-0.5 rounded-full bg-[#EEF2E2] text-[#3B4D14] text-[11.5px] font-semibold tabular-nums">
                    {r.schedule}
                  </span>
                )}
              </div>
              <ToggleSwitch
                label={r.label}
                checked={r.enabled}
                onChange={() => onToggleReminder(r.id)}
              />
            </div>
          );
        })}
      </Card>
    </section>
  );

  return (
    <div className="min-h-[calc(100dvh-140px)] flex flex-col justify-between gap-6 animate-fade-in">
      <div className="space-y-5">
        <ScreenHeader centered title="Reminders" onBack={onBack} />

        {renderGroup('Daily Wellness', daily)}
        {renderGroup('Appointments & Cycle', appts)}

        <Card
          onClick={() => onToast('Quiet hours set to 10:00 PM – 7:00 AM')}
          className="rounded-[20px] px-4 py-3.5 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#EEF2E2] text-[#3B4D14] flex items-center justify-center shrink-0">
              <Moon className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[15px] font-medium text-[#1B1C17]">Quiet hours</p>
              <p className="text-[12.5px] text-[#596246] tabular-nums">10:00 PM – 7:00 AM</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#76786B] shrink-0" />
        </Card>
      </div>

      <div className="pt-2">
        <Button
          className="w-full h-[52px] rounded-[16px] text-[15px]"
          onClick={() => setAddOpen(true)}
        >
          <Plus className="w-4 h-4" />
          <span>Add Custom Reminder</span>
        </Button>
      </div>

      <BottomSheet open={addOpen} title="New Reminder" onClose={() => setAddOpen(false)}>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!label.trim()) return;
            onAddReminder({
              label: label.trim(),
              schedule: schedule.trim() || '8:00 AM',
              group,
              enabled: true,
            });
            setLabel('');
            setSchedule('7:30 PM');
            setAddOpen(false);
            onToast('Custom reminder added');
          }}
        >
          <div>
            <label htmlFor="rem-label" className="block text-[13px] font-medium text-[#1B1C17] mb-1.5">
              Reminder title
            </label>
            <input
              id="rem-label"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Evening stretching"
              className="w-full h-[46px] px-3.5 rounded-[12px] border border-[#EAE8DE] bg-[#FBFAF1] text-[15px] focus:outline-none focus:border-[#3B4D14]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="rem-time" className="block text-[13px] font-medium text-[#1B1C17] mb-1.5">
                Schedule
              </label>
              <input
                id="rem-time"
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
                placeholder="7:30 PM"
                className="w-full h-[46px] px-3.5 rounded-[12px] border border-[#EAE8DE] bg-[#FBFAF1] text-[15px] tabular-nums focus:outline-none focus:border-[#3B4D14]"
              />
            </div>
            <div>
              <label htmlFor="rem-group" className="block text-[13px] font-medium text-[#1B1C17] mb-1.5">
                Group
              </label>
              <select
                id="rem-group"
                value={group}
                onChange={(e) => setGroup(e.target.value as ReminderItem['group'])}
                className="w-full h-[46px] px-3 rounded-[12px] border border-[#EAE8DE] bg-[#FBFAF1] text-[14px] focus:outline-none focus:border-[#3B4D14]"
              >
                <option value="Daily Wellness">Daily Wellness</option>
                <option value="Appointments & Cycle">Appointments &amp; Cycle</option>
              </select>
            </div>
          </div>
          <Button type="submit" className="w-full">
            Save Reminder
          </Button>
        </form>
      </BottomSheet>
    </div>
  );
}

export function LanguageView({
  selected,
  onBack,
  onSelect,
}: {
  selected: string;
  onBack: () => void;
  onSelect: (lang: string) => void;
}) {
  const [draft, setDraft] = useState(selected);

  return (
    <div className="min-h-[calc(100dvh-140px)] flex flex-col justify-between gap-6 animate-fade-in">
      <div className="space-y-4">
        <ScreenHeader centered title="Choose Language" onBack={onBack} />
        <p className="text-[14px] text-[#596246] -mt-2">
          App &amp; audio updates adapt to your language
        </p>

        <div className="space-y-3" role="radiogroup" aria-label="Choose Language">
          {LANGUAGES.map((lang) => {
            const active = draft === lang.label;
            return (
              <button
                key={lang.code}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setDraft(lang.label)}
                className={`w-full rounded-[20px] px-5 py-4 border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#EEF2E2]/85 border-[1.5px] border-[#3B4D14]'
                    : 'bg-white border-[#EAE8DE] hover:border-[#D5DBC3]'
                }`}
              >
                <div>
                  <p className="text-[16px] font-medium text-[#1B1C17] leading-[22px]">
                    {lang.native}
                  </p>
                  <p
                    className={`text-[12.5px] mt-0.5 ${
                      active ? 'text-[#3B4D14] font-medium' : 'text-[#596246]'
                    }`}
                  >
                    {lang.code === 'en' ? 'Default · Audio & insights' : lang.label}
                  </p>
                </div>
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                    active
                      ? 'bg-[#3B4D14] text-white'
                      : 'border-2 border-[#E4DDD6] bg-white'
                  }`}
                >
                  {active && <Check className="w-4 h-4" strokeWidth={2.5} />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-2">
        <Button
          className="w-full h-[52px] rounded-[16px] text-[15px]"
          onClick={() => onSelect(draft)}
        >
          Save Language
        </Button>
      </div>
    </div>
  );
}

export function HealthSyncView({
  state,
  onBack,
  onToggle,
}: {
  state: AppState;
  onBack: () => void;
  onToggle: (platform: 'healthConnect' | 'appleHealth') => void;
}) {
  const [metrics, setMetrics] = useState({
    weight: true,
    hydration: true,
    sleep: true,
    steps: false,
    rhr: true,
  });

  const metricRows = [
    {
      key: 'weight' as const,
      label: 'Weight',
      desc: 'Two-way sync with Vitals',
      bg: '#EEF2E2',
      color: '#3B4D14',
      icon: <Scale className="w-4 h-4" />,
    },
    {
      key: 'hydration' as const,
      label: 'Hydration',
      desc: 'Daily water intake glasses',
      bg: '#F1F5E8',
      color: '#3B4D14',
      icon: <Droplet className="w-4 h-4" />,
    },
    {
      key: 'sleep' as const,
      label: 'Sleep',
      desc: 'Rest duration & bedtime',
      bg: '#EEF2E2',
      color: '#3B4D14',
      icon: <Moon className="w-4 h-4" />,
    },
    {
      key: 'steps' as const,
      label: 'Steps',
      desc: 'Gentle daily movement',
      bg: '#FCF6E6',
      color: '#98682C',
      icon: <Footprints className="w-4 h-4" />,
    },
    {
      key: 'rhr' as const,
      label: 'Resting Heart Rate',
      desc: 'Weekly trend insights',
      bg: '#FDF1EF',
      color: '#B34B3F',
      icon: <HeartPulse className="w-4 h-4" />,
    },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <ScreenHeader centered title="Connected Health" onBack={onBack} />

      <div className="space-y-3">
        <Card className="rounded-[22px] p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-[14px] bg-[#F1F5E8] text-[#3B4D14] flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[15px] font-semibold text-[#1B1C17]">Google Health Connect</p>
              <p className="text-[12px] text-[#3B4D14] truncate">
                {state.profile.healthConnectEnabled ? 'Connected · Last synced 5m ago' : 'Not connected'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onToggle('healthConnect')}
            className={`h-[38px] px-4 rounded-full text-[13px] font-semibold shrink-0 cursor-pointer transition-colors ${
              state.profile.healthConnectEnabled
                ? 'bg-[#F1F5E8] text-[#3B4D14]'
                : 'bg-[#EEF2E2] text-[#3B4D14]'
            }`}
          >
            {state.profile.healthConnectEnabled ? 'Sync' : 'Connect'}
          </button>
        </Card>

        <Card className="rounded-[22px] p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-[14px] bg-[#FDF1EF] text-[#B34B3F] flex items-center justify-center shrink-0">
              <HeartPulse className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[15px] font-semibold text-[#1B1C17]">Apple Health</p>
              <p className="text-[12px] text-[#596246] truncate">
                {state.profile.appleHealthEnabled ? 'Connected · iOS preview' : 'Not connected'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onToggle('appleHealth')}
            className={`h-[38px] px-4 rounded-full text-[13px] font-semibold shrink-0 cursor-pointer transition-colors ${
              state.profile.appleHealthEnabled
                ? 'bg-[#F1F5E8] text-[#3B4D14]'
                : 'bg-[#EEF2E2] text-[#3B4D14]'
            }`}
          >
            {state.profile.appleHealthEnabled ? 'Sync' : 'Connect'}
          </button>
        </Card>
      </div>

      <section>
        <h2 className="text-[17px] font-semibold text-[#1B1C17] mb-2.5 px-0.5">
          Metrics to Sync
        </h2>
        <Card className="rounded-[22px] p-0 overflow-hidden divide-y divide-[#EAE8DE]">
          {metricRows.map((m) => (
            <div key={m.key} className="px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                  style={{ backgroundColor: m.bg, color: m.color }}
                >
                  {m.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-[14.5px] font-medium text-[#1B1C17]">{m.label}</p>
                  <p className="text-[12px] text-[#596246] truncate">{m.desc}</p>
                </div>
              </div>
              <ToggleSwitch
                label={m.label}
                checked={metrics[m.key]}
                onChange={() => setMetrics((prev) => ({ ...prev, [m.key]: !prev[m.key] }))}
              />
            </div>
          ))}
        </Card>
      </section>

      <Card tone="sage" className="rounded-[18px] p-4 flex items-start gap-3">
        <Lock className="w-4 h-4 text-[#3B4D14] shrink-0 mt-0.5" />
        <p className="text-[12.5px] leading-[18px] text-[#3B4D14]">
          Your health metrics stay encrypted on your device and are only used to personalize your
          pregnancy insights. You can pause or disconnect syncing anytime.
        </p>
      </Card>
    </div>
  );
}

export function PrivacyView({
  state,
  onBack,
  onToggle,
  onOpenPartnerSync,
  onToast,
  onResetDemo,
}: {
  state: AppState;
  onBack: () => void;
  onToggle: (key: 'biometricLock' | 'hideNotificationPreviews') => void;
  onOpenPartnerSync: () => void;
  onToast: (msg: string) => void;
  onResetDemo: () => void;
}) {
  return (
    <div className="space-y-5 animate-fade-in">
      <ScreenHeader centered title="Privacy & Security" onBack={onBack} />

      <Card className="rounded-[22px] p-0 overflow-hidden divide-y divide-[#EAE8DE]">
        <div className="px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#EEF2E2] text-[#3B4D14] flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[15px] font-medium text-[#1B1C17]">App Lock</p>
              <p className="text-[12px] text-[#596246] mt-0.5">
                Require Face ID or Fingerprint after 1 min
              </p>
            </div>
          </div>
          <ToggleSwitch
            label="Biometric app lock"
            checked={state.profile.biometricLock}
            onChange={() => onToggle('biometricLock')}
          />
        </div>

        <div className="px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#F1F5E8] text-[#3B4D14] flex items-center justify-center shrink-0">
              <EyeOff className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[15px] font-medium text-[#1B1C17]">Hide Notification Previews</p>
              <p className="text-[12px] text-[#596246] mt-0.5">
                Keep health alerts discreet on lock screen
              </p>
            </div>
          </div>
          <ToggleSwitch
            label="Hide notification previews"
            checked={state.profile.hideNotificationPreviews}
            onChange={() => onToggle('hideNotificationPreviews')}
          />
        </div>

        <button
          type="button"
          onClick={onOpenPartnerSync}
          className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FBFAF1] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#F1F5E8] text-[#3B4D14] flex items-center justify-center shrink-0">
              <Users className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[15px] font-medium text-[#1B1C17]">Partner Data Permissions</p>
              <p className="text-[12px] text-[#596246] mt-0.5">
                Control what {state.profile.partnerName} can see
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#76786B] shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => onToast('Data export JSON prepared')}
          className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FBFAF1] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#EEF2E2] text-[#3B4D14] flex items-center justify-center shrink-0">
              <Download className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[15px] font-medium text-[#1B1C17]">Download My Data</p>
              <p className="text-[12px] text-[#596246] mt-0.5">
                Export logs, diary &amp; reports as JSON
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#76786B] shrink-0" />
        </button>
      </Card>

      <HoldToConfirmButton
        title="Delete Account & Data"
        subtitle="Erase records & reset preview"
        holdHint="Hold"
        icon={<Trash2 className="w-4 h-4" />}
        holdMs={1100}
        onConfirm={onResetDemo}
      />
    </div>
  );
}
