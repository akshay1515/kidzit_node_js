import { useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Droplet,
  Plus,
  Sparkles,
  Stethoscope,
  Trash2,
} from 'lucide-react';
import type { CalendarEvent, FlowIntensity, JourneyMode, PeriodLogEntry } from '../../app/types';
import {
  computeCycleStatus,
  formatShortMonthDay,
} from '../../core/periodLogic';
import { TODAY_ISO } from '../../core/seedData';
import { LogPeriodSheet } from '../../components/LogPeriodSheet';
import { BottomSheet, Button, Card } from '../../components/ui';
import { SectionInfoButton } from '../../components/SectionInfo';

interface CalendarViewProps {
  mode?: JourneyMode;
  cycleLength?: number;
  periodLogs?: PeriodLogEntry[];
  events: CalendarEvent[];
  onAddEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  onLogPeriod?: (dateIso: string, flow: FlowIntensity) => void;
  onRemovePeriod?: (dateIso: string) => void;
  onEditDates: () => void;
  onToast: (msg: string) => void;
}

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function formatMonthYear(year: number, monthIndex: number): string {
  return new Date(Date.UTC(year, monthIndex, 1)).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function formatDayHeading(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1)).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

function buildIso(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function CalendarView({
  mode = 'pregnancy',
  cycleLength = 28,
  periodLogs = [],
  events,
  onAddEvent,
  onLogPeriod,
  onRemovePeriod,
  onEditDates,
  onToast,
}: CalendarViewProps) {
  const isCycleMode = mode === 'cycle';
  const [view, setView] = useState<'month' | 'upcoming'>('month');
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(11); // December (0-indexed)
  const [selectedIso, setSelectedIso] = useState(isCycleMode ? TODAY_ISO : '2026-12-28');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [periodSheetOpen, setPeriodSheetOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [date, setDate] = useState(isCycleMode ? TODAY_ISO : '2026-12-28');
  const [time, setTime] = useState('10:00 AM');
  const [category, setCategory] = useState<CalendarEvent['category']>('Appointment');
  const [notes, setNotes] = useState('');

  const cycleStatus = computeCycleStatus(periodLogs, TODAY_ISO, cycleLength);
  const selectedPeriodLog = periodLogs.find((entry) => entry.date === selectedIso);

  const firstDayOffset = new Date(Date.UTC(viewYear, viewMonth, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
  const monthDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const handleShiftMonth = (delta: number) => {
    const dt = new Date(Date.UTC(viewYear, viewMonth + delta, 1));
    setViewYear(dt.getUTCFullYear());
    setViewMonth(dt.getUTCMonth());
    const nextIso = buildIso(dt.getUTCFullYear(), dt.getUTCMonth(), 1);
    setSelectedIso(nextIso);
    setDate(nextIso);
  };

  const seededForDec28: CalendarEvent[] =
    !isCycleMode && selectedIso === '2026-12-28' && !events.some((e) => e.date === '2026-12-28')
      ? [
          {
            id: 'preview-e1',
            title: 'Anomaly Scan',
            date: '2026-12-28',
            time: '10:30 AM',
            category: 'Appointment',
            notes: 'Dr. Meera · City Care Clinic',
          },
          {
            id: 'preview-e2',
            title: 'Prenatal Yoga',
            date: '2026-12-28',
            time: '7:00 PM',
            category: 'Wellness',
            notes: '25 min gentle breathing session',
          },
        ]
      : [];

  const dayEvents = [...events.filter((e) => e.date === selectedIso), ...seededForDec28];
  const sortedEvents = [...events].sort((a, b) => a.date.localeCompare(b.date));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddEvent({
      title: title.trim(),
      date: date || TODAY_ISO,
      time,
      category,
      notes: notes.trim(),
    });
    setTitle('');
    setNotes('');
    setSheetOpen(false);
    onToast('Event added to calendar');
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Calendar view mode"
          className="inline-flex items-center bg-white border border-[#EAE8DE] rounded-full p-1"
        >
          {(
            [
              { value: 'month', label: 'Month' },
              { value: 'upcoming', label: 'Upcoming' },
            ] as const
          ).map((opt) => {
            const active = view === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setView(opt.value)}
                className={`min-h-[38px] px-5 rounded-full text-[14px] font-medium transition-colors cursor-pointer ${
                  active ? 'bg-[#EEF2E2] text-[#3B4D14]' : 'text-[#596246] hover:text-[#1B1C17]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onEditDates}
            className="min-h-[44px] px-2 text-[14px] font-semibold text-[#3B4D14] hover:underline whitespace-nowrap cursor-pointer"
          >
            Edit Dates
          </button>
          <SectionInfoButton size="sm" />
        </div>
      </div>

      {view === 'month' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Month Grid Card */}
          <Card className="lg:col-span-7 rounded-[24px] p-5">
            <div className="flex items-center justify-between mb-5">
              <button
                type="button"
                onClick={() => handleShiftMonth(-1)}
                aria-label="Previous month"
                className="w-10 h-10 rounded-full hover:bg-[#FBFAF1] flex items-center justify-center text-[#1B1C17] cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h1 className="font-display text-[24px] leading-[30px] font-bold text-[#1B1C17]">
                {formatMonthYear(viewYear, viewMonth)}
              </h1>
              <button
                type="button"
                onClick={() => handleShiftMonth(1)}
                aria-label="Next month"
                className="w-10 h-10 rounded-full hover:bg-[#FBFAF1] flex items-center justify-center text-[#1B1C17] cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-2 text-center">
              {WEEKDAYS.map((wd, i) => (
                <div key={`${wd}-${i}`} className="text-[12px] font-medium text-[#596246] py-1">
                  {wd}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-y-2 gap-x-1">
              {Array.from({ length: firstDayOffset }).map((_, i) => (
                <div key={`pad-${i}`} />
              ))}
              {monthDays.map((day) => {
                const iso = buildIso(viewYear, viewMonth, day);
                const isSelected = iso === selectedIso;
                const isToday = iso === TODAY_ISO;
                const isLoggedPeriod = cycleStatus.loggedDatesSet.has(iso);
                const isPredictedPeriod = cycleStatus.predictedPeriodDatesSet.has(iso);
                const isFertile = cycleStatus.fertileDatesSet.has(iso);
                const isOvulation = iso === cycleStatus.ovulationDateIso;
                const hasEvent = events.some((ev) => ev.date === iso);

                let cellBg = 'bg-transparent hover:bg-[#FBFAF1] text-[#1B1C17]';
                let dotColor = 'transparent';

                if (isSelected) {
                  cellBg = isLoggedPeriod
                    ? 'bg-[#B34B3F] text-white'
                    : 'bg-[#3B4D14] text-white';
                  dotColor = '#FFFFFF';
                } else if (isLoggedPeriod) {
                  cellBg = 'bg-[#FCE3DF] text-[#9C3B30] font-semibold';
                  dotColor = '#B34B3F';
                } else if (isPredictedPeriod && isCycleMode) {
                  cellBg = 'bg-[#FDF1EF]/80 border border-dashed border-[#D9786C] text-[#9C3B30]';
                  dotColor = '#D9786C';
                } else if (isOvulation) {
                  cellBg = 'bg-[#EEF2E2] text-[#1B1C17]';
                  dotColor = '#3B4D14';
                } else if (isFertile) {
                  cellBg = 'bg-[#F1F5E8] text-[#1B1C17]';
                  dotColor = '#6A7E40';
                } else if (hasEvent) {
                  dotColor = '#3B4D14';
                } else if (isToday) {
                  cellBg = 'bg-[#F4F6EC] border border-[#3B4D14]/35 text-[#1B1C17]';
                  dotColor = '#E9C46A';
                }

                return (
                  <button
                    key={iso}
                    type="button"
                    aria-label={`${formatDayHeading(iso)}${isLoggedPeriod ? ', period logged' : ''}`}
                    onClick={() => {
                      setSelectedIso(iso);
                      setDate(iso);
                    }}
                    className={`w-[42px] h-[42px] mx-auto rounded-full flex flex-col items-center justify-center gap-0.5 tabular-nums text-[14px] font-medium transition-colors cursor-pointer ${cellBg}`}
                  >
                    <span className="leading-none">{day}</span>
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: dotColor }}
                    />
                  </button>
                );
              })}
            </div>

            <div className="mt-5 pt-4 border-t border-[#EAE8DE] flex flex-wrap items-center justify-center gap-4 text-[12px] font-medium text-[#596246]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#B34B3F]" />
                Period
              </span>
              {isCycleMode && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full border border-dashed border-[#D9786C] bg-[#FDF1EF]" />
                  Predicted
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#6A7E40]" />
                Fertile
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#3B4D14]" />
                Ovulation / Appt
              </span>
            </div>
          </Card>

          {/* Bottom Sheet-Style Selected Day Card */}
          <Card className="lg:col-span-5 rounded-[26px] p-5 pt-3 space-y-4">
            <div>
              <div className="w-10 h-1 rounded-full bg-[#EAE8DE] mx-auto mb-4" aria-hidden="true" />
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-[19px] font-semibold text-[#1B1C17] tabular-nums">
                  {formatDayHeading(selectedIso)}
                </h2>
                <Button
                  size="sm"
                  className="rounded-[14px] px-3.5 shrink-0"
                  onClick={() => setSheetOpen(true)}
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Event</span>
                </Button>
              </div>
            </div>

            {/* Period Logging Card — prominent in Cycle mode */}
            {isCycleMode && onLogPeriod && (
              <div className="rounded-[18px] bg-[#FDF1EF] border border-[#F0D5D0] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[#9C3B30]">
                    <Droplet className="w-4 h-4" fill={selectedPeriodLog ? 'currentColor' : 'none'} />
                    <span className="text-[14px] font-semibold">
                      {selectedPeriodLog
                        ? `Period Logged · ${selectedPeriodLog.flow} Flow`
                        : 'Period Tracking'}
                    </span>
                  </div>
                  {selectedPeriodLog && onRemovePeriod && (
                    <button
                      type="button"
                      onClick={() => onRemovePeriod(selectedIso)}
                      aria-label={`Remove period log for ${formatShortMonthDay(selectedIso)}`}
                      className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#9C3B30] hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {(['Light', 'Medium', 'Heavy'] as const).map((flow) => {
                    const active = selectedPeriodLog?.flow === flow;
                    return (
                      <button
                        key={flow}
                        type="button"
                        onClick={() => onLogPeriod(selectedIso, flow)}
                        className={`flex-1 min-h-[38px] rounded-full text-[12.5px] font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#B34B3F] text-white border-[#B34B3F]'
                            : 'bg-white text-[#9C3B30] border-[#EBCBC6] hover:bg-[#FAE3DF]'
                        }`}
                      >
                        {flow}
                      </button>
                    );
                  })}
                </div>

                <p className="text-[12px] text-[#7D443D] tabular-nums">
                  Current cycle: Day {cycleStatus.cycleDay} · Next predicted period{' '}
                  {cycleStatus.nextPeriodLabel}
                </p>
              </div>
            )}

            {dayEvents.length === 0 ? (
              <div className="py-7 text-center rounded-[18px] bg-[#FBFAF1] border border-[#EAE8DE]">
                <CalendarIcon className="w-7 h-7 text-[#76786B] mx-auto mb-2" />
                <p className="text-[14px] text-[#596246]">No appointments scheduled this day.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {dayEvents.map((ev) => {
                  const isWellness = ev.category === 'Wellness';
                  return (
                    <div
                      key={ev.id}
                      className="rounded-[18px] bg-[#FBFAF1] border border-[#EAE8DE] p-3.5 flex items-center gap-3.5"
                    >
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                          isWellness
                            ? 'bg-[#F1F5E8] text-[#3B4D14]'
                            : 'bg-[#EEF2E2] text-[#3B4D14]'
                        }`}
                      >
                        {isWellness ? (
                          <Sparkles className="w-4 h-4" />
                        ) : (
                          <Stethoscope className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[15px] font-semibold text-[#1B1C17] tabular-nums">
                          {ev.time} · {ev.title}
                        </p>
                        <p className="text-[13px] text-[#596246] mt-0.5 truncate">
                          {ev.notes || ev.category}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {isCycleMode && onLogPeriod && (
              <button
                type="button"
                onClick={() => setPeriodSheetOpen(true)}
                className="w-full h-[44px] rounded-[14px] bg-white border border-[#EAE8DE] text-[#9C3B30] text-[13.5px] font-semibold flex items-center justify-center gap-2 hover:bg-[#FDF1EF] transition-colors cursor-pointer"
              >
                <Droplet className="w-4 h-4" />
                <span>Log Period for Another Date</span>
              </button>
            )}
          </Card>
        </div>
      ) : (
        <div className="space-y-3">
          {isCycleMode && periodLogs.length > 0 && (
            <Card className="rounded-[20px] bg-[#FDF1EF] border border-[#F0D5D0]">
              <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#9C3B30] mb-2">
                Recent Period Logs
              </p>
              <div className="flex flex-wrap gap-2">
                {[...periodLogs]
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .slice(0, 8)
                  .map((entry) => (
                    <button
                      key={entry.date}
                      type="button"
                      onClick={() => {
                        setSelectedIso(entry.date);
                        setPeriodSheetOpen(true);
                      }}
                      className="px-3 py-1.5 rounded-full bg-white border border-[#EBCBC6] text-[12.5px] font-semibold text-[#9C3B30] tabular-nums hover:bg-[#FAE3DF] cursor-pointer"
                    >
                      {formatShortMonthDay(entry.date)} · {entry.flow}
                    </button>
                  ))}
              </div>
            </Card>
          )}
          {sortedEvents.map((ev) => (
            <Card key={ev.id} className="rounded-[20px]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-[12px] font-medium text-[#3B4D14] tabular-nums">
                    {ev.date} · {ev.time} · {ev.category}
                  </p>
                  <p className="text-[16px] font-semibold text-[#1B1C17] mt-0.5">{ev.title}</p>
                  {ev.notes && <p className="text-[13px] text-[#596246] mt-1">{ev.notes}</p>}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <BottomSheet open={sheetOpen} title="Add calendar event" onClose={() => setSheetOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="ev-title" className="block text-[13px] font-medium text-[#1B1C17] mb-1.5">
              Title
            </label>
            <input
              id="ev-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Obstetrician check-up"
              className="w-full h-[46px] px-3.5 rounded-[12px] border border-[#EAE8DE] bg-[#FBFAF1] text-[15px] focus:outline-none focus:border-[#3B4D14]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ev-date" className="block text-[13px] font-medium text-[#1B1C17] mb-1.5">
                Date
              </label>
              <input
                id="ev-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-[46px] px-3 rounded-[12px] border border-[#EAE8DE] bg-[#FBFAF1] text-[14px] tabular-nums focus:outline-none focus:border-[#3B4D14]"
              />
            </div>
            <div>
              <label htmlFor="ev-time" className="block text-[13px] font-medium text-[#1B1C17] mb-1.5">
                Time
              </label>
              <input
                id="ev-time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full h-[46px] px-3 rounded-[12px] border border-[#EAE8DE] bg-[#FBFAF1] text-[14px] tabular-nums focus:outline-none focus:border-[#3B4D14]"
              />
            </div>
          </div>
          <div>
            <label htmlFor="ev-cat" className="block text-[13px] font-medium text-[#1B1C17] mb-1.5">
              Category
            </label>
            <select
              id="ev-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as CalendarEvent['category'])}
              className="w-full h-[46px] px-3 rounded-[12px] border border-[#EAE8DE] bg-[#FBFAF1] text-[14px] focus:outline-none focus:border-[#3B4D14]"
            >
              <option value="Appointment">Appointment</option>
              <option value="Wellness">Wellness</option>
              <option value="Reminder">Reminder</option>
              <option value="Milestone">Milestone</option>
            </select>
          </div>
          <div>
            <label htmlFor="ev-notes" className="block text-[13px] font-medium text-[#1B1C17] mb-1.5">
              Notes
            </label>
            <textarea
              id="ev-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional reminders for your visit"
              className="w-full p-3 rounded-[12px] border border-[#EAE8DE] bg-[#FBFAF1] text-[14px] focus:outline-none focus:border-[#3B4D14]"
            />
          </div>
          <Button type="submit" className="w-full">
            Save event
          </Button>
        </form>
      </BottomSheet>

      {isCycleMode && onLogPeriod && onRemovePeriod && (
        <LogPeriodSheet
          open={periodSheetOpen}
          defaultDate={selectedIso}
          periodLogs={periodLogs}
          onClose={() => setPeriodSheetOpen(false)}
          onSave={onLogPeriod}
          onRemove={onRemovePeriod}
        />
      )}
    </div>
  );
}
