import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Droplet, Trash2 } from 'lucide-react';
import type { FlowIntensity, PeriodLogEntry } from '../app/types';
import { addDaysIso } from '../core/calculations';
import { formatShortMonthDay, getPredictedNextPeriodIso } from '../core/periodLogic';
import { BottomSheet, Button } from './ui';

interface LogPeriodSheetProps {
  open: boolean;
  defaultDate: string;
  cycleLength?: number;
  periodLogs: PeriodLogEntry[];
  onClose: () => void;
  onSave: (dateIso: string, flow: FlowIntensity) => void;
  onRemove: (dateIso: string) => void;
}

const FLOW_OPTIONS: {
  value: FlowIntensity;
  label: string;
  hint: string;
  drops: number;
}[] = [
  { value: 'Light', label: 'Light', hint: 'Spotting or gentle', drops: 1 },
  { value: 'Medium', label: 'Medium', hint: 'Steady flow', drops: 2 },
  { value: 'Heavy', label: 'Heavy', hint: 'Full flow', drops: 3 },
];

export function LogPeriodSheet({
  open,
  defaultDate,
  cycleLength = 28,
  periodLogs,
  onClose,
  onSave,
  onRemove,
}: LogPeriodSheetProps) {
  const [date, setDate] = useState(defaultDate);
  const [flow, setFlow] = useState<FlowIntensity>('Medium');

  useEffect(() => {
    if (!open) return;
    setDate(defaultDate);
    const existing = periodLogs.find((entry) => entry.date === defaultDate);
    setFlow(existing?.flow ?? 'Medium');
  }, [open, defaultDate, periodLogs]);

  const existingEntry = periodLogs.find((entry) => entry.date === date);
  const quickDates = useMemo(
    () => [
      { label: 'Today', iso: defaultDate },
      { label: 'Yesterday', iso: addDaysIso(defaultDate, -1) },
      { label: '2 days ago', iso: addDaysIso(defaultDate, -2) },
    ],
    [defaultDate]
  );

  const predictedNextIso = useMemo(
    () => getPredictedNextPeriodIso(date, cycleLength),
    [date, cycleLength]
  );

  const selectDate = (nextDate: string) => {
    setDate(nextDate);
    const match = periodLogs.find((entry) => entry.date === nextDate);
    if (match) setFlow(match.flow);
  };

  return (
    <BottomSheet
      open={open}
      tone="terracotta"
      icon={<Droplet className="w-5 h-5" fill="currentColor" strokeWidth={1.6} />}
      title={existingEntry ? 'Update Period Log' : 'Log Period'}
      subtitle={`${formatShortMonthDay(date)} · ${cycleLength}-day cycle`}
      onClose={onClose}
    >
      <div className="space-y-5">
        {/* Date Picker with 1-tap quick chips */}
        <div className="animate-dialog-item space-y-2.5" style={{ animationDelay: '40ms' }}>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="period-date"
              className="text-[13px] font-semibold text-[#1B1C17] flex items-center gap-1.5"
            >
              <CalendarDays className="w-3.5 h-3.5 text-[#B34B3F]" />
              <span>Period Date</span>
            </label>
            <span className="text-[12px] font-medium text-[#76786B] tabular-nums">
              {formatShortMonthDay(date)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {quickDates.map((chip) => {
              const active = date === chip.iso;
              return (
                <button
                  key={chip.iso}
                  type="button"
                  onClick={() => selectDate(chip.iso)}
                  aria-pressed={active}
                  className={`flex-1 min-h-[36px] px-2.5 rounded-full text-[12px] font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer active:scale-[0.97] ${
                    active
                      ? 'bg-[#B34B3F] text-white shadow-[0_4px_10px_-3px_rgba(179,75,63,0.45)]'
                      : 'bg-[#FBFAF1] text-[#596246] border border-[#EAE8DE] hover:border-[#D9B6B1] hover:text-[#1B1C17]'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          <input
            id="period-date"
            type="date"
            value={date}
            onChange={(e) => selectDate(e.target.value)}
            className="w-full h-[48px] px-3.5 rounded-[14px] border border-[#EAE8DE] bg-white text-[14px] font-medium text-[#1B1C17] tabular-nums shadow-[inset_0_1px_2px_rgba(27,28,23,0.03)] transition-colors focus:outline-none focus:border-[#B34B3F] focus:ring-2 focus:ring-[#FDF1EF]"
          />
        </div>

        {/* Tactile Flow Intensity Cards */}
        <div className="animate-dialog-item space-y-2.5" style={{ animationDelay: '90ms' }}>
          <p className="text-[13px] font-semibold text-[#1B1C17]">Flow Intensity</p>
          <div className="grid grid-cols-3 gap-2.5">
            {FLOW_OPTIONS.map((opt) => {
              const active = flow === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFlow(opt.value)}
                  className={`min-h-[82px] px-2 py-2.5 rounded-[18px] border flex flex-col items-center justify-center gap-1.5 transition-all duration-250 ease-[cubic-bezier(0.22,1.2,0.36,1)] cursor-pointer active:scale-[0.96] ${
                    active
                      ? 'bg-gradient-to-b from-[#FDF1EF] to-[#FCE6E2] border-[#B34B3F] text-[#9C3B30] shadow-[0_8px_18px_-8px_rgba(179,75,63,0.38)] -translate-y-0.5'
                      : 'bg-white border-[#EAE8DE] text-[#596246] hover:border-[#E2C2BD] hover:bg-[#FFF9F8]'
                  }`}
                >
                  <span
                    className={`inline-flex items-center gap-0.5 transition-transform duration-200 ${
                      active ? 'scale-110' : 'scale-100'
                    }`}
                  >
                    {Array.from({ length: opt.drops }).map((_, i) => (
                      <Droplet
                        key={i}
                        className="w-4 h-4"
                        fill={active ? 'currentColor' : 'none'}
                        strokeWidth={1.9}
                      />
                    ))}
                  </span>
                  <span className="text-[13px] font-semibold leading-none">{opt.label}</span>
                  <span
                    className={`text-[10.5px] leading-tight text-center ${
                      active ? 'text-[#B34B3F]/85' : 'text-[#76786B]'
                    }`}
                  >
                    {opt.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Cycle Forecast Preview */}
        <div
          className="animate-dialog-item rounded-[16px] bg-gradient-to-r from-[#FDF1EF]/85 via-[#FBFAF1] to-[#F1F5E8]/80 border border-[#F0DDD9] px-4 py-3 flex items-center justify-between gap-3"
          style={{ animationDelay: '135ms' }}
        >
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#B34B3F]">
              {existingEntry ? 'Saved entry' : 'Cycle preview'}
            </p>
            <p className="text-[12.5px] leading-[18px] text-[#3F4535] mt-0.5">
              {existingEntry
                ? `Updating ${existingEntry.flow.toLowerCase()} flow logged on ${formatShortMonthDay(date)}.`
                : `Updates your ring & predictions from ${formatShortMonthDay(date)}.`}
            </p>
          </div>
          <div className="shrink-0 text-right pl-3 border-l border-[#EAE8DE]">
            <p className="text-[10.5px] font-medium text-[#76786B] uppercase tracking-[0.04em]">
              Next due
            </p>
            <p className="font-display text-[16px] font-bold text-[#1B1C17] tabular-nums whitespace-nowrap">
              {formatShortMonthDay(predictedNextIso)}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div
          className="animate-dialog-item flex flex-col gap-2.5 pt-0.5"
          style={{ animationDelay: '175ms' }}
        >
          <Button
            variant="terracotta"
            className="w-full h-[52px] rounded-[16px] text-[15px] font-semibold shadow-[0_10px_22px_-10px_rgba(179,75,63,0.55)]"
            onClick={() => {
              onSave(date, flow);
              onClose();
            }}
          >
            <Droplet className="w-4 h-4" fill="currentColor" />
            <span>{existingEntry ? 'Update Period Log' : 'Save Period Log'}</span>
          </Button>

          {existingEntry && (
            <button
              type="button"
              onClick={() => {
                onRemove(date);
                onClose();
              }}
              className="w-full h-[44px] rounded-[14px] border border-[#EAE8DE] bg-white text-[#9C3B30] text-[13.5px] font-semibold flex items-center justify-center gap-2 hover:bg-[#FDF1EF] hover:border-[#E8C5BF] active:scale-[0.98] transition-all cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Remove Period Log</span>
            </button>
          )}
        </div>
      </div>
    </BottomSheet>
  );
}
