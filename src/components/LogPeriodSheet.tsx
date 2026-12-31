import { useEffect, useState } from 'react';
import { Droplet, Trash2 } from 'lucide-react';
import type { FlowIntensity, PeriodLogEntry } from '../app/types';
import { formatShortMonthDay } from '../core/periodLogic';
import { BottomSheet, Button } from './ui';

interface LogPeriodSheetProps {
  open: boolean;
  defaultDate: string;
  periodLogs: PeriodLogEntry[];
  onClose: () => void;
  onSave: (dateIso: string, flow: FlowIntensity) => void;
  onRemove: (dateIso: string) => void;
}

const FLOW_OPTIONS: { value: FlowIntensity; label: string; drops: number }[] = [
  { value: 'Light', label: 'Light', drops: 1 },
  { value: 'Medium', label: 'Medium', drops: 2 },
  { value: 'Heavy', label: 'Heavy', drops: 3 },
];

export function LogPeriodSheet({
  open,
  defaultDate,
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

  return (
    <BottomSheet
      open={open}
      title={existingEntry ? 'Update Period Log' : 'Log Period'}
      onClose={onClose}
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="period-date" className="block text-[13px] font-medium text-[#1B1C17] mb-1.5">
            Period Date
          </label>
          <input
            id="period-date"
            type="date"
            value={date}
            onChange={(e) => {
              const nextDate = e.target.value;
              setDate(nextDate);
              const match = periodLogs.find((entry) => entry.date === nextDate);
              if (match) setFlow(match.flow);
            }}
            className="w-full h-[46px] px-3.5 rounded-[12px] border border-[#EAE8DE] bg-[#FBFAF1] text-[14px] tabular-nums focus:outline-none focus:border-[#9C3B30]"
          />
        </div>

        <div>
          <p className="text-[13px] font-medium text-[#1B1C17] mb-2">Flow Intensity</p>
          <div className="grid grid-cols-3 gap-2.5">
            {FLOW_OPTIONS.map((opt) => {
              const active = flow === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setFlow(opt.value)}
                  className={`min-h-[60px] rounded-[16px] border flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#FDF1EF] border-[#B34B3F] text-[#9C3B30]'
                      : 'bg-white border-[#EAE8DE] text-[#596246] hover:border-[#D9B6B1]'
                  }`}
                >
                  <span className="inline-flex items-center gap-0.5">
                    {Array.from({ length: opt.drops }).map((_, i) => (
                      <Droplet
                        key={i}
                        className="w-3.5 h-3.5"
                        fill={active ? 'currentColor' : 'none'}
                      />
                    ))}
                  </span>
                  <span className="text-[13px] font-semibold">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <p className="text-[12.5px] leading-[18px] text-[#596246] rounded-[14px] bg-[#FBFAF1] border border-[#EAE8DE] px-3.5 py-2.5">
          {existingEntry
            ? `Editing your logged ${existingEntry.flow.toLowerCase()} flow for ${formatShortMonthDay(date)}.`
            : `Logging ${formatShortMonthDay(date)} updates your cycle day, phase ring, and next predicted period immediately.`}
        </p>

        <div className="flex flex-col gap-2.5 pt-1">
          <Button
            variant="terracotta"
            className="w-full h-[50px] rounded-[16px] text-[15px]"
            onClick={() => {
              onSave(date, flow);
              onClose();
            }}
          >
            <Droplet className="w-4 h-4" />
            <span>{existingEntry ? 'Update Period Log' : 'Save Period Log'}</span>
          </Button>

          {existingEntry && (
            <button
              type="button"
              onClick={() => {
                onRemove(date);
                onClose();
              }}
              className="w-full h-[44px] rounded-[14px] border border-[#EAE8DE] bg-white text-[#9C3B30] text-[13.5px] font-semibold flex items-center justify-center gap-2 hover:bg-[#FDF1EF] transition-colors cursor-pointer"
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
