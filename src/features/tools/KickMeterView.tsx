import { useEffect } from 'react';
import { CheckCircle2, Heart, RotateCcw } from 'lucide-react';
import type { KickSession } from '../../app/types';
import { formatTimer } from '../../core/calculations';
import { BabyFeetButton } from '../../components/BabyFeetButton';
import { Button, Card, ScreenHeader } from '../../components/ui';

interface KickMeterViewProps {
  kicks: number;
  elapsedSec: number;
  sessions: KickSession[];
  onBack: () => void;
  onTapKick: () => void;
  onUndoKick: () => void;
  onTick: () => void;
  onFinishSession: () => void;
}

const KICK_GOAL = 10;

export function KickMeterView({
  kicks,
  elapsedSec,
  sessions,
  onBack,
  onTapKick,
  onUndoKick,
  onTick,
  onFinishSession,
}: KickMeterViewProps) {

  useEffect(() => {
    const id = window.setInterval(() => {
      onTick();
    }, 1000);
    return () => window.clearInterval(id);
  }, [onTick]);

  const formattedClock = (() => {
    const hrs = Math.floor(elapsedSec / 3600);
    const mm = String(Math.floor((elapsedSec % 3600) / 60)).padStart(2, '0');
    const ss = String(elapsedSec % 60).padStart(2, '0');
    return `${String(hrs).padStart(2, '0')}:${mm}:${ss}`;
  })();

  const extraKicks = Math.max(0, kicks - KICK_GOAL);

  return (
    <div className="space-y-5 animate-fade-in">
      <ScreenHeader title="Kick Meter" onBack={onBack} centered />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <Card className="lg:col-span-7 rounded-[24px] p-6 sm:p-8 flex flex-col items-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF2E2] text-[#3B4D14] text-[12px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#6A7E40]" aria-hidden="true" />
            Session Active
          </span>
          <p className="text-[18px] font-semibold text-[#1B1C17] mt-3 tabular-nums">
            {formattedClock} elapsed
          </p>

          {/* Soft airy radial mist behind single sculpted baby foot button */}
          <div className="relative my-5 flex items-center justify-center w-full max-w-[280px] min-h-[256px]">
            <span
              className="absolute inset-x-10 top-4 bottom-12 rounded-full bg-[#F1F5E8]/85 blur-2xl pointer-events-none"
              aria-hidden="true"
            />
            <div className="relative z-10">
              <BabyFeetButton
                kicks={kicks}
                size="lg"
                onTap={onTapKick}
              />
            </div>
          </div>

          {/* Read-only 10-kick progress strip with smooth bottom-to-top fill */}
          <div className="w-full max-w-[360px] mb-5">
            <div className="flex items-center justify-between text-[11.5px] mb-2">
              <span className="font-medium text-[#596246]">Kick goal progress</span>
              <span className="font-semibold text-[#3B4D14] tabular-nums">
                {extraKicks > 0
                  ? `${KICK_GOAL} of ${KICK_GOAL} · +${extraKicks} extra`
                  : `${Math.min(kicks, KICK_GOAL)} of ${KICK_GOAL} kicks`}
              </span>
            </div>
            <div
              role="img"
              aria-label={
                extraKicks > 0
                  ? `${KICK_GOAL} of ${KICK_GOAL} kicks recorded, plus ${extraKicks} extra`
                  : `${Math.min(kicks, KICK_GOAL)} of ${KICK_GOAL} kicks recorded`
              }
              className="flex items-center gap-1.5"
            >
              {Array.from({ length: KICK_GOAL }, (_, i) => {
                const filled = i < kicks;
                return (
                  <div
                    key={i}
                    className={`relative overflow-hidden flex-1 h-2.5 rounded-full border select-none transition-colors duration-300 ${
                      filled ? 'bg-[#F5F8EC] border-[#6A7E40]' : 'bg-[#FBFAF1] border-[#EAE8DE]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="mini-tumbler-fill absolute inset-0 bg-[#6A7E40]"
                      style={{
                        transform: filled ? 'translateY(0%)' : 'translateY(105%)',
                        transition: 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    />
                  </div>
                );
              })}
              {extraKicks > 0 && (
                <span
                  key={`extra-k-${extraKicks}`}
                  className="shrink-0 px-2 h-5 rounded-full bg-[#3B4D14] text-white text-[11px] font-bold tabular-nums inline-flex items-center justify-center animate-pip-pop"
                >
                  +{extraKicks}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 w-full max-w-[360px]">
            <Button
              variant="ghost"
              className="bg-white border-[#EAE8DE] text-[#1B1C17] rounded-[14px]"
              onClick={onUndoKick}
              disabled={kicks <= 0}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Undo</span>
            </Button>
            <Button
              variant="secondary"
              className="rounded-[14px]"
              onClick={onFinishSession}
              disabled={kicks <= 0}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Finish Session</span>
            </Button>
          </div>
        </Card>

        <section className="lg:col-span-5">
          <h2 className="text-[18px] font-semibold text-[#1B1C17] mb-3">Recent Sessions</h2>
          <div className="space-y-3">
            {sessions.map((s) => (
              <Card
                key={s.id}
                className="rounded-[20px] p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-[#EEF2E2] text-[#3B4D14] flex items-center justify-center shrink-0">
                    <Heart className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-[#1B1C17] truncate">
                      {s.dateLabel}
                    </p>
                    <p className="text-[12.5px] text-[#596246] tabular-nums">
                      Duration {formatTimer(s.durationSec)}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#F1F5E8] text-[#3B4D14] text-[12.5px] font-semibold tabular-nums shrink-0">
                  {s.kicks} kicks
                </span>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
