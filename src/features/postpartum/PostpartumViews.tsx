import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Baby,
  BadgeCheck,
  Calendar,
  Check,
  CheckCircle2,
  Droplet,
  Flower2,
  Frown,
  GlassWater,
  Meh,
  Moon,
  Plus,
  ShieldCheck,
  Smile,
  TrendingUp,
} from 'lucide-react';
import type { BabyLogEntry, VaccineItem } from '../../app/types';
import { formatTimer } from '../../core/calculations';
import { Button, Card, ScreenHeader, ToggleSwitch } from '../../components/ui';

export function BabyLogView({
  logs,
  onBack,
  onAddLog,
  onToast,
}: {
  logs: BabyLogEntry[];
  onBack: () => void;
  onAddLog: (entry: Omit<BabyLogEntry, 'id'>) => void;
  onToast: (msg: string) => void;
}) {
  const [tab, setTab] = useState<'feeding' | 'diaper' | 'sleep'>('feeding');
  const [side, setSide] = useState<'Left' | 'Right'>('Left');
  const [running, setRunning] = useState(false);
  const [sec, setSec] = useState(523);
  const [bottle, setBottle] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const timeNow = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const saveSession = () => {
    setRunning(false);
    const mins = Math.max(1, Math.round(sec / 60));
    onAddLog({
      type: 'feeding',
      time: timeNow(),
      detail: bottle ? 'Bottle / Formula · 90 ml' : `Nursing · ${side} Side`,
      note: note.trim() || `${mins} mins`,
    });
    setNote('');
    setSec(0);
    onToast('Feeding session saved');
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <ScreenHeader centered title="Baby Log" onBack={onBack} />

      {/* Pill segmented tabs */}
      <div className="grid grid-cols-3 p-1 rounded-full bg-white border border-[#EAE8DE]">
        {(
          [
            { id: 'feeding', label: 'Feeding' },
            { id: 'diaper', label: 'Diaper' },
            { id: 'sleep', label: 'Sleep' },
          ] as const
        ).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`min-h-[40px] rounded-full text-[13.5px] font-semibold transition-colors cursor-pointer ${
                active ? 'bg-[#3B4D14] text-white' : 'text-[#596246] hover:text-[#1B1C17]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Main action card */}
      <Card className="rounded-[24px] p-5 space-y-5">
        {tab === 'feeding' && (
          <>
            <div className="text-center">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#FDF1EF] text-[#B34B3F] text-[12px] font-semibold">
                {running ? 'Nursing Timer · Active' : 'Nursing Timer · Ready'}
              </span>
              <p className="font-display text-[36px] leading-[42px] font-bold text-[#D9786C] mt-2.5 tabular-nums">
                {formatTimer(sec)}
              </p>

              <div className="flex items-center justify-center gap-6 mt-5">
                {(['Left', 'Right'] as const).map((s) => {
                  const active = side === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setSide(s);
                        setRunning((r) => (active ? !r : true));
                      }}
                      className={`w-[104px] h-[104px] rounded-full flex flex-col items-center justify-center transition-all cursor-pointer active:scale-95 ${
                        active
                          ? 'bg-[#B34B3F] text-white shadow-float-plum'
                          : 'bg-[#FBFAF1] border border-[#EAE8DE] text-[#1B1C17] hover:border-[#D5DBC3]'
                      }`}
                    >
                      <span className="text-[16px] font-semibold">{s}</span>
                      <span
                        className={`text-[12px] tabular-nums mt-0.5 ${
                          active ? 'text-white/90' : 'text-[#596246]'
                        }`}
                      >
                        {active ? formatTimer(sec) : '00:00'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-[#EAE8DE] flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-[14px] font-medium text-[#1B1C17]">
                <GlassWater className="w-4 h-4 text-[#3B4D14]" />
                <span>Bottle / Formula (ml)</span>
              </span>
              <ToggleSwitch
                label="Bottle or formula"
                checked={bottle}
                onChange={setBottle}
              />
            </div>

            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note (e.g. good latch, burped)"
              className="w-full h-[46px] px-4 rounded-[14px] bg-[#FBFAF1] border border-[#EAE8DE] text-[14px] text-[#1B1C17] placeholder:text-[#76786B] focus:outline-none focus:border-[#3B4D14]"
            />

            <Button className="w-full h-[50px] rounded-[14px]" onClick={saveSession}>
              Save Session
            </Button>
          </>
        )}

        {tab === 'diaper' && (
          <div className="space-y-4 py-1">
            <p className="text-[16px] font-semibold text-[#1B1C17]">Quick log diaper change</p>
            <div className="grid grid-cols-3 gap-2.5">
              {['Wet', 'Dirty', 'Both'].map((kind) => (
                <Button
                  key={kind}
                  variant="secondary"
                  className="h-[52px] rounded-[14px]"
                  onClick={() => {
                    onAddLog({
                      type: 'diaper',
                      time: timeNow(),
                      detail: `${kind} Diaper`,
                      note: 'Normal',
                    });
                    onToast(`${kind} diaper logged`);
                  }}
                >
                  <Plus className="w-4 h-4" />
                  <span>{kind}</span>
                </Button>
              ))}
            </div>
          </div>
        )}

        {tab === 'sleep' && (
          <div className="space-y-4 py-1">
            <p className="text-[16px] font-semibold text-[#1B1C17]">Log recent nap</p>
            <div className="grid grid-cols-3 gap-2.5">
              {['30m', '1h', '1h 25m'].map((dur) => (
                <Button
                  key={dur}
                  variant="secondary"
                  className="h-[52px] rounded-[14px]"
                  onClick={() => {
                    onAddLog({
                      type: 'sleep',
                      time: timeNow(),
                      detail: 'Afternoon Nap',
                      note: dur,
                    });
                    onToast(`Nap (${dur}) logged`);
                  }}
                >
                  {dur}
                </Button>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Today's Timeline */}
      <section>
        <h2 className="text-[17px] font-semibold text-[#1B1C17] mb-2.5 px-0.5">
          Today’s Timeline
        </h2>
        <Card className="rounded-[22px] p-0 overflow-hidden divide-y divide-[#EAE8DE]">
          {logs.map((item) => {
            const style =
              item.type === 'feeding'
                ? { bg: '#FDF1EF', color: '#B34B3F', icon: <Baby className="w-4 h-4" /> }
                : item.type === 'diaper'
                ? { bg: '#F1F5E8', color: '#3B4D14', icon: <Droplet className="w-4 h-4" /> }
                : { bg: '#EEF2E2', color: '#3B4D14', icon: <Moon className="w-4 h-4" /> };
            return (
              <div key={item.id} className="px-4 py-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                    style={{ backgroundColor: style.bg, color: style.color }}
                  >
                    {style.icon}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[14.5px] font-medium text-[#1B1C17] truncate">
                      {item.detail}
                    </p>
                    <p className="text-[12px] text-[#596246] mt-0.5">{item.note}</p>
                  </div>
                </div>
                <span className="text-[12.5px] text-[#596246] tabular-nums shrink-0">
                  {item.time}
                </span>
              </div>
            );
          })}
        </Card>
      </section>
    </div>
  );
}

export function VaccinesView({
  vaccines,
  onToggleVaccine,
  onBack,
}: {
  vaccines: VaccineItem[];
  onToggleVaccine: (id: string) => void;
  onBack?: () => void;
}) {
  const [tab, setTab] = useState<'vaccines' | 'growth'>('vaccines');

  return (
    <div className="space-y-4 animate-fade-in">
      <ScreenHeader centered title="Vaccines & Growth" onBack={onBack} />

      <div className="grid grid-cols-2 p-1 rounded-full bg-white border border-[#EAE8DE]">
        {(
          [
            { id: 'vaccines', label: 'Vaccines' },
            { id: 'growth', label: 'Growth' },
          ] as const
        ).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`min-h-[40px] rounded-full text-[13.5px] font-semibold transition-colors cursor-pointer ${
                active ? 'bg-[#3B4D14] text-white' : 'text-[#596246] hover:text-[#1B1C17]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === 'vaccines' ? (
        <div className="space-y-3">
          {/* WHO Growth Banner */}
          <Card tone="sage" className="rounded-[20px] px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-white text-[#3B4D14] flex items-center justify-center shrink-0">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[14px] font-semibold text-[#1B1C17]">Weight: 52nd percentile</p>
                <p className="text-[12px] text-[#3B4D14] truncate">
                  WHO Child Growth Standard · On track
                </p>
              </div>
            </div>
            <BadgeCheck className="w-5 h-5 text-[#3B4D14] shrink-0" />
          </Card>

          {vaccines.map((v, idx) => {
            const isNextUpcoming =
              !v.completed && vaccines.slice(0, idx).every((prev) => prev.completed);
            return (
              <Card
                key={v.id}
                className={`rounded-[22px] p-4 ${
                  isNextUpcoming ? 'border-[1.5px] border-[#3B4D14]' : 'border-[#EAE8DE]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    {isNextUpcoming && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#EEF2E2] text-[#3B4D14] text-[11px] font-semibold mb-1.5">
                        Upcoming
                      </span>
                    )}
                    <h3 className="text-[17px] font-semibold text-[#1B1C17]">{v.ageGroup}</h3>
                  </div>

                  {v.completed ? (
                    <button
                      type="button"
                      onClick={() => onToggleVaccine(v.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F1F5E8] text-[#3B4D14] text-[12px] font-semibold cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Completed</span>
                    </button>
                  ) : isNextUpcoming ? (
                    <Button
                      size="sm"
                      className="h-[40px] px-4 rounded-full"
                      onClick={() => onToggleVaccine(v.id)}
                    >
                      Mark Done
                    </Button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onToggleVaccine(v.id)}
                      className="text-[12.5px] font-medium text-[#596246] hover:text-[#3B4D14] tabular-nums cursor-pointer"
                    >
                      {v.dueDate}
                    </button>
                  )}
                </div>

                <p className="text-[13.5px] text-[#1B1C17] mt-2">{v.name}</p>

                {isNextUpcoming && (
                  <p className="text-[12px] text-[#596246] mt-2 inline-flex items-center gap-1.5 tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-[#3B4D14]" />
                    <span>Due {v.dueDate} · Dr. Kavita (Pediatrician)</span>
                  </p>
                )}
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <Card tone="sage" className="rounded-[22px] p-5">
            <p className="text-[12.5px] font-medium text-[#3B4D14]">Weight</p>
            <p className="font-display text-[30px] font-bold text-[#1B1C17] mt-1 tabular-nums">
              4.8 kg
            </p>
            <p className="text-[13px] text-[#3B4D14] mt-1">52nd WHO percentile</p>
          </Card>
          <Card className="rounded-[22px] p-5">
            <p className="text-[12.5px] font-medium text-[#596246]">Length</p>
            <p className="font-display text-[30px] font-bold text-[#1B1C17] mt-1 tabular-nums">
              55 cm
            </p>
            <p className="text-[13px] text-[#596246] mt-1">Normal progression</p>
          </Card>
          <Card className="rounded-[22px] p-5">
            <p className="text-[12.5px] font-medium text-[#596246]">Head circumference</p>
            <p className="font-display text-[30px] font-bold text-[#1B1C17] mt-1 tabular-nums">
              38 cm
            </p>
            <p className="text-[13px] text-[#596246] mt-1">Healthy range</p>
          </Card>
        </div>
      )}
    </div>
  );
}

const MOOD_TILES = [
  { id: 'Heavy', icon: Frown },
  { id: 'Tired', icon: Moon },
  { id: 'Okay', icon: Meh },
  { id: 'Calm', icon: Flower2 },
  { id: 'Happy', icon: Smile },
] as const;

const CHECKIN_OPTIONS = [
  "Yes, I've had some help",
  'A little bit, still tired',
  'Not yet — feeling stretched thin',
];

export function MoodCheckinView({
  onBack,
  onSaveMood,
}: {
  onBack: () => void;
  onSaveMood: (mood: string, note: string) => void;
}) {
  const [mood, setMood] = useState('Calm');
  const [supportChoice, setSupportChoice] = useState(CHECKIN_OPTIONS[0]);

  return (
    <div className="min-h-[calc(100dvh-132px)] flex flex-col justify-between gap-6 animate-fade-in">
      <div className="space-y-5">
        <ScreenHeader centered title="How Are You Feeling?" onBack={onBack} />

        <div>
          <h2 className="font-display text-[30px] leading-[36px] font-bold text-[#1B1C17]">
            Checking in on Mom matters just as much
          </h2>
          <p className="text-[14px] leading-[20px] text-[#596246] mt-2">
            Take a quiet 30 seconds for yourself. There are no wrong answers.
          </p>
        </div>

        {/* 5 Mood Tiles */}
        <div className="grid grid-cols-5 gap-2">
          {MOOD_TILES.map((item) => {
            const Icon = item.icon;
            const active = mood === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMood(item.id)}
                className={`py-3 px-1 rounded-[16px] border flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#EEF2E2] border-[1.5px] border-[#3B4D14] text-[#3B4D14]'
                    : 'bg-white border-[#EAE8DE] text-[#596246] hover:border-[#D5DBC3]'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={1.8} />
                <span className="text-[11.5px] font-semibold">{item.id}</span>
              </button>
            );
          })}
        </div>

        {/* Check-in Question Card */}
        <Card className="rounded-[24px] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-0.5 rounded-full bg-[#F1F5E8] text-[#3B4D14] text-[11.5px] font-semibold tabular-nums">
              1 of 4
            </span>
            <span className="text-[12px] text-[#596246]">Postpartum check-in</span>
          </div>

          <p className="text-[16px] leading-[23px] font-semibold text-[#1B1C17]">
            Have you been able to rest or lean on someone for support today?
          </p>

          <div className="space-y-2.5">
            {CHECKIN_OPTIONS.map((opt) => {
              const selected = supportChoice === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSupportChoice(opt)}
                  className={`w-full px-4 py-3.5 rounded-[14px] border text-left text-[13.5px] flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#EEF2E2] border-[1.5px] border-[#3B4D14] text-[#1B1C17] font-medium'
                      : 'bg-[#FBFAF1] border-[#EAE8DE] text-[#1B1C17] hover:border-[#D5DBC3]'
                  }`}
                >
                  <span>{opt}</span>
                  {selected && <Check className="w-4 h-4 text-[#3B4D14] shrink-0" />}
                </button>
              );
            })}
          </div>
        </Card>

        <div className="flex items-start gap-2.5 px-1">
          <ShieldCheck className="w-4 h-4 text-[#3B4D14] shrink-0 mt-0.5" />
          <p className="text-[12.5px] leading-[18px] text-[#596246]">
            Your check-ins stay private to you. Confidential professional maternal support is always
            available whenever you need a listening ear.
          </p>
        </div>
      </div>

      <div className="pt-2">
        <Button
          className="w-full h-[52px] rounded-[16px]"
          onClick={() => onSaveMood(mood, supportChoice)}
        >
          <span>Continue</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
