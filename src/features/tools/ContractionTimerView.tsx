import { useEffect, useState } from 'react';
import { BellRing, Info, Phone, Share2 } from 'lucide-react';
import type { ContractionEntry } from '../../app/types';
import { evaluateContractionRule511, formatTimer } from '../../core/calculations';
import { AnimatedNumber, TextSwap } from '../../components/Motion';
import { BottomSheet, Button, Card, ScreenHeader } from '../../components/ui';

interface ContractionTimerViewProps {
  entries: ContractionEntry[];
  onBack: () => void;
  onAddEntry: (entry: Omit<ContractionEntry, 'id'>) => void;
  onToast: (msg: string) => void;
}

const INTENSITY_DOT: Record<ContractionEntry['intensity'], string> = {
  Strong: 'bg-[#D9786C]',
  Moderate: 'bg-[#E9C46A]',
  Mild: 'bg-[#3B4D14]',
};

export function ContractionTimerView({
  entries,
  onBack,
  onAddEntry,
  onToast,
}: ContractionTimerViewProps) {
  const [running, setRunning] = useState(false);
  const [sec, setSec] = useState(0);
  const [infoOpen, setInfoOpen] = useState(false);
  const alert = evaluateContractionRule511(entries);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const handleToggle = () => {
    if (!running) {
      setSec(0);
      setRunning(true);
    } else {
      setRunning(false);
      onAddEntry({
        startTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        durationSec: Math.max(20, sec),
        intervalMin: 4.5,
        intensity: sec >= 55 ? 'Strong' : sec >= 35 ? 'Moderate' : 'Mild',
      });
      setSec(0);
      onToast('Contraction recorded');
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <ScreenHeader
        centered
        title="Contraction Timer"
        onBack={onBack}
        right={
          <button
            type="button"
            onClick={() => setInfoOpen(true)}
            aria-label="About the 5-1-1 rule"
            className="w-11 h-11 rounded-full bg-white border border-[#EAE8DE] flex items-center justify-center text-[#1B1C17] hover:bg-[#EEF2E2] transition-colors cursor-pointer"
          >
            <Info className="w-5 h-5" strokeWidth={1.8} />
          </button>
        }
      />

      {alert.triggered && (
        <Card className="rounded-[22px] bg-[#FCF6E6] border-[#EFE1B8] p-4 space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-white text-[#9A6B1A] flex items-center justify-center shrink-0">
              <BellRing className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-[17px] leading-[22px] font-bold text-[#1B1C17]">
                5-1-1 Pattern Detected
              </p>
              <p className="text-[13px] leading-[19px] text-[#596246] mt-0.5 tabular-nums">
                {alert.count} recent contractions averaging {alert.avgDurationSec}s long and{' '}
                {alert.avgIntervalMin}m apart. Consider calling your doctor.
              </p>
            </div>
          </div>
          <Button
            className="w-full h-[46px] rounded-[14px]"
            onClick={() => onToast('Opening hospital emergency contact')}
          >
            <Phone className="w-4 h-4" />
            <span>Call Hospital</span>
          </Button>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-6 space-y-5">
          {/* Concentric pulse timer button */}
          <div className="flex flex-col items-center justify-center py-4">
            <div className="relative flex items-center justify-center">
              <div
                aria-hidden="true"
                className={`w-[248px] h-[248px] rounded-full flex items-center justify-center transition-all duration-300 ${
                  running ? 'bg-[#EEF2E2] animate-pulse' : 'bg-[#F1F5E8]/85'
                }`}
              >
                <div
                  aria-hidden="true"
                  className="w-[214px] h-[214px] rounded-full border border-[#DCE3C7] bg-[#F7F9EE] flex items-center justify-center"
                >
                  <button
                    type="button"
                    onClick={handleToggle}
                    className={`w-[180px] h-[180px] rounded-full bg-[#3B4D14] hover:bg-[#2F3E10] text-white flex flex-col items-center justify-center transition-transform active:scale-[0.96] cursor-pointer ${
                      running ? 'soft-glow' : 'shadow-[0_14px_30px_rgba(59,77,20,0.22)]'
                    }`}
                  >
                    <span className="font-display text-[36px] leading-none font-bold tabular-nums">
                      {formatTimer(sec)}
                    </span>
                    <span className="text-[13px] font-medium mt-2 opacity-95 px-4 text-center leading-tight">
                      <TextSwap text={running ? 'Tap when contraction stops' : 'Tap to Start'} />
                    </span>
                  </button>
                </div>
              </div>
            </div>
            <p className="text-[13px] text-[#596246] mt-2 text-center">
              <TextSwap
                text={
                  running
                    ? 'Timing active — tap again when the wave eases'
                    : 'Tap as soon as a contraction begins'
                }
              />
            </p>
          </div>

          {/* 3 metric cards */}
          <div className="grid grid-cols-3 gap-2.5">
            <Card className="rounded-[18px] p-3 text-center">
              <p className="text-[11.5px] font-medium text-[#596246]">Avg Duration</p>
              <p className="font-display text-[20px] font-bold text-[#1B1C17] mt-0.5">
                <AnimatedNumber value={`${alert.avgDurationSec}s`} />
              </p>
            </Card>
            <Card className="rounded-[18px] p-3 text-center">
              <p className="text-[11.5px] font-medium text-[#596246]">Frequency</p>
              <p className="font-display text-[20px] font-bold text-[#1B1C17] mt-0.5">
                <AnimatedNumber value={`${alert.avgIntervalMin}m`} />
              </p>
            </Card>
            <Card className="rounded-[18px] p-3 text-center">
              <p className="text-[11.5px] font-medium text-[#596246]">Last Hour</p>
              <p className="font-display text-[20px] font-bold text-[#1B1C17] mt-0.5">
                <AnimatedNumber value={alert.count} />
              </p>
            </Card>
          </div>
        </div>

        {/* Recent contractions table */}
        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <h2 className="text-[17px] font-semibold text-[#1B1C17]">Recent Contractions</h2>
            <button
              type="button"
              onClick={() => onToast('Contraction log copied to share')}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#3B4D14] hover:underline cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share Log</span>
            </button>
          </div>

          <Card className="rounded-[22px] p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13.5px]">
                <thead>
                  <tr className="border-b border-[#EAE8DE] bg-[#FBFAF1]/70 text-[11.5px] font-semibold text-[#596246]">
                    <th className="py-3 pl-4 pr-2">Start</th>
                    <th className="py-3 px-2">Duration</th>
                    <th className="py-3 px-2">Interval</th>
                    <th className="py-3 pl-2 pr-4">Intensity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE8DE] tabular-nums">
                  {entries.map((item) => (
                    <tr key={item.id} className="hover:bg-[#FBFAF1]/60">
                      <td className="py-3.5 pl-4 pr-2 font-medium text-[#1B1C17] whitespace-nowrap">
                        {item.startTime}
                      </td>
                      <td className="py-3.5 px-2 text-[#596246]">{item.durationSec}s</td>
                      <td className="py-3.5 px-2 text-[#596246]">{item.intervalMin}m</td>
                      <td className="py-3.5 pl-2 pr-4">
                        <span className="inline-flex items-center gap-1.5 text-[#1B1C17] font-medium">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${INTENSITY_DOT[item.intensity]}`}
                            aria-hidden="true"
                          />
                          {item.intensity}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>

      <BottomSheet open={infoOpen} title="Understanding the 5-1-1 Rule" onClose={() => setInfoOpen(false)}>
        <div className="space-y-3 text-[14px] leading-[21px] text-[#596246]">
          <p>
            Many care teams suggest calling your maternity ward when contractions follow the{' '}
            <strong className="text-[#1B1C17]">5-1-1 pattern</strong>:
          </p>
          <ul className="space-y-2 list-disc pl-5">
            <li>
              <strong className="text-[#1B1C17]">5 minutes apart</strong> from the start of one to
              the start of the next
            </li>
            <li>
              <strong className="text-[#1B1C17]">1 minute long</strong> on average
            </li>
            <li>
              <strong className="text-[#1B1C17]">1 hour steady</strong> without easing when you rest
            </li>
          </ul>
          <p className="pt-1 text-[13px] text-[#B34B3F]">
            Always call your doctor right away if your water breaks, bleeding occurs, or baby moves
            less than usual.
          </p>
        </div>
      </BottomSheet>
    </div>
  );
}
