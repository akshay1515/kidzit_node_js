import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, Droplet, Plus, RotateCcw } from 'lucide-react';
import { clampPercentage } from '../../core/calculations';
import {
  AnimatedNumber,
  ConfettiBurst,
  LiquidFillGauge,
  TextSwap,
} from '../../components/Motion';
import { Card, ScreenHeader } from '../../components/ui';

interface WaterTrackerViewProps {
  glasses: number;
  goal: number;
  history: { day: string; glasses: number }[];
  onBack: () => void;
  onAdd: () => void;
  onRemove: () => void;
}

/**
 * Pure helper computing the exact Y coordinate where the stream hits the water
 * inside our locked 320×216 stage (LiquidFillGauge size=192 at left:4, bottom:8).
 */
function getStreamImpactY(pct: number): number {
  const clamped = Math.max(0, Math.min(100, pct));
  const fillTopPct = 100 - clamped * 0.92 - (clamped > 0 ? 4 : -4);
  const innerSize = Math.round(192 * 0.84); // 161
  const vesselBottom = 208 - (192 - innerSize) / 2; // 192.5
  const waveDivHeight = innerSize * 1.15; // 185.15
  const surfaceY = vesselBottom - waveDivHeight + (fillTopPct / 100) * waveDivHeight;
  // Clamp neatly to the visible right shoulder of the circular vessel
  return Math.round(Math.max(66, Math.min(164, surfaceY + 6)));
}

function PourGlassSvg({
  pouring,
  pourKey,
}: {
  pouring: boolean;
  pourKey: number;
}) {
  return (
    <svg width="68" height="82" viewBox="0 0 68 82" fill="none" aria-hidden="true">
      <defs>
        <clipPath id="kidzit-pour-glass-clip">
          <path d="M11 10H57L51.5 68C51 73 47 76 42 76H26C21 76 17 73 16.5 68L11 10Z" />
        </clipPath>
        <linearGradient id="kidzit-pour-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B8CB7F" stopOpacity="0.92" />
          <stop offset="45%" stopColor="#6A7E40" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#3B4D14" stopOpacity="0.98" />
        </linearGradient>
        <linearGradient id="kidzit-glass-body" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="55%" stopColor="#FAFBF4" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#EEF2E2" stopOpacity="0.92" />
        </linearGradient>
      </defs>

      {/* Soft translucent glass silhouette */}
      <path
        d="M9.5 9H58.5L52.6 69C52 74.5 47.6 78 42.1 78H25.9C20.4 78 16 74.5 15.4 69L9.5 9Z"
        fill="url(#kidzit-glass-body)"
        stroke="#6A7E40"
        strokeOpacity="0.48"
        strokeWidth="1.9"
      />

      {/* Heavy glass base cushion */}
      <path
        d="M17 69.5H51L50.4 72.5C50 75 47 76.5 42 76.5H26C21 76.5 18 75 17.6 72.5L17 69.5Z"
        fill="#DCE3C7"
        fillOpacity="0.58"
      />

      {/* Water clipped inside glass with gravity counter-rotation & meniscus slosh */}
      <g clipPath="url(#kidzit-pour-glass-clip)">
        <g
          key={`gwater-${pourKey}`}
          className={pouring ? 'animate-glass-gravity' : ''}
        >
          <g className={pouring ? 'animate-glass-meniscus' : ''}>
            <path
              d="M-42 22 Q -14 15, 14 22 T 70 22 T 126 22 V 126 H -42 Z"
              fill="url(#kidzit-pour-water)"
            />
            <path
              d="M-42 22 Q -14 16, 14 22 T 70 22 T 126 22"
              stroke="#F7FAF0"
              strokeOpacity="0.88"
              strokeWidth="2.4"
              fill="none"
            />
            {/* Tiny internal glass bubbles */}
            <circle cx="24" cy="40" r="2.2" fill="#FFFFFF" fillOpacity="0.5" />
            <circle cx="42" cy="52" r="1.7" fill="#FFFFFF" fillOpacity="0.4" />
            <circle cx="31" cy="60" r="1.4" fill="#FFFFFF" fillOpacity="0.34" />
            <circle cx="46" cy="36" r="1.2" fill="#FFFFFF" fillOpacity="0.42" />
          </g>
        </g>
      </g>

      {/* Glass rim ellipse */}
      <ellipse
        cx="34"
        cy="9"
        rx="24.5"
        ry="3.6"
        fill="#FBFAF1"
        stroke="#3B4D14"
        strokeOpacity="0.5"
        strokeWidth="1.8"
      />
      <ellipse
        cx="34"
        cy="9"
        rx="20.5"
        ry="1.8"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.85"
        strokeWidth="1"
      />

      {/* Specular vertical glass gleam */}
      <path
        d="M17.5 18L21.2 62"
        stroke="#FFFFFF"
        strokeOpacity="0.78"
        strokeWidth="2.9"
        strokeLinecap="round"
      />
      <path
        d="M49.5 22L47 52"
        stroke="#FFFFFF"
        strokeOpacity="0.42"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Tiny sculpted tumbler icon for the 8-glass daily progress strip.
 */
function MiniTumbler({
  filled,
  isNext,
}: {
  filled: boolean;
  isNext: boolean;
}) {
  const clipId = useId().replace(/:/g, '');
  return (
    <svg width="18" height="22" viewBox="0 0 18 22" fill="none" aria-hidden="true">
      <defs>
        <clipPath id={`mt-clip-${clipId}`}>
          <path d="M3.2 4.3H14.8L13.4 18C13.3 18.9 12.4 19.6 11.4 19.6H6.6C5.6 19.6 4.7 18.9 4.6 18L3.2 4.3Z" />
        </clipPath>
      </defs>

      {/* Clipped liquid inside tumbler rising smoothly from bottom to top */}
      <g clipPath={`url(#mt-clip-${clipId})`}>
        <g
          className="mini-tumbler-fill"
          style={{
            transform: filled ? 'translateY(0px)' : 'translateY(14px)',
            transition: 'transform 760ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <path
            d="M1 8.4 Q 5 6.8, 9 8.4 T 17 8.4 V 22 H 1 Z"
            fill="#FFFFFF"
            fillOpacity="0.9"
          />
          <path
            d="M1 8.4 Q 5 6.8, 9 8.4 T 17 8.4"
            stroke="#EEF2E2"
            strokeOpacity="0.95"
            strokeWidth="1"
            fill="none"
          />
          <path
            d="M5.6 10.2L6.3 16.8"
            stroke="#6A7E40"
            strokeOpacity="0.28"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </g>
      </g>

      {/* Tumbler glass outline */}
      <path
        d="M2.5 3.5H15.5L14 18.2C13.85 19.6 12.7 20.5 11.3 20.5H6.7C5.3 20.5 4.15 19.6 4 18.2L2.5 3.5Z"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinejoin="round"
        fill="none"
      />
      {isNext && !filled && (
        <circle cx="9" cy="13" r="1.4" fill="currentColor" fillOpacity="0.72" />
      )}
    </svg>
  );
}

export function WaterTrackerView({
  glasses,
  goal,
  history,
  onBack,
  onAdd,
  onRemove,
}: WaterTrackerViewProps) {
  const pct = clampPercentage(glasses, goal);
  const ml = glasses * 250;
  const goalMl = goal * 250;
  const remaining = Math.max(0, goal - glasses);
  const goalReached = glasses >= goal;

  const [pourKey, setPourKey] = useState(0);
  const [pouring, setPouring] = useState(false);
  const [impactKey, setImpactKey] = useState(0);
  const [goalPulseKey, setGoalPulseKey] = useState(0);
  const [confettiKey, setConfettiKey] = useState(0);
  const [streamTargetY, setStreamTargetY] = useState(() => getStreamImpactY(pct));
  const [activeDayIdx, setActiveDayIdx] = useState<number | null>(null);

  const timersRef = useRef<number[]>([]);
  const isPouringRef = useRef(false);
  const prevGlassesRef = useRef(glasses);

  useEffect(() => {
    if (glasses >= goal && prevGlassesRef.current < goal) {
      setGoalPulseKey((k) => k + 1);
      setConfettiKey((k) => k + 1);
    }
    prevGlassesRef.current = glasses;
  }, [glasses, goal]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      isPouringRef.current = false;
    };
  }, []);

  const handleDrinkGlass = () => {
    if (isPouringRef.current || pouring) return;
    isPouringRef.current = true;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    // Lock stream landing height to current waterline right before pour starts
    setStreamTargetY(getStreamImpactY(pct));
    setPourKey((k) => k + 1);
    setPouring(true);

    // Sync the vessel liquid surge, ripple & slosh right as stream strikes the surface
    const tImpact = window.setTimeout(() => {
      setImpactKey((k) => k + 1);
      onAdd();
    }, 390);

    const tDone = window.setTimeout(() => {
      isPouringRef.current = false;
      setPouring(false);
    }, 1390);

    timersRef.current = [tImpact, tDone];
  };

  const liveStats = useMemo(() => {
    const values = history.map((item, idx) =>
      idx === history.length - 1 ? glasses : item.glasses
    );
    const total = values.reduce((sum, v) => sum + v, 0);
    const avg = (total / Math.max(1, values.length)).toFixed(1);
    const goalDays = values.filter((v) => v >= goal).length;
    const best = Math.max(0, ...values);
    const totalLiters = (total * 0.25).toFixed(1);
    return { values, avg, goalDays, best, totalLiters };
  }, [history, glasses, goal]);

  // Geometrically locked stream endpoints in 320×216 stage coordinates
  // Matches glass at left:220 top:98 (+p-2.5 => img at 230,108, center 264,149)
  // rotated -58deg, scale 1.06, translated (-64, -118) => lip at (158, 35)
  const lipX = 158;
  const lipY = 35;
  const landX = 151;
  const landY = Math.max(70, streamTargetY);
  const midY = Math.round(lipY + (landY - lipY) * 0.46);

  // Tapered parabolic filled ribbon polygon for organic gravity-thinned water stream
  const streamPolygon = `
    M ${lipX - 4.4} ${lipY}
    C ${lipX - 7.5} ${lipY + 12}, ${landX - 3.6} ${midY}, ${landX - 2.6} ${landY}
    Q ${landX} ${landY + 3.6}, ${landX + 2.6} ${landY}
    C ${landX + 3.0} ${midY}, ${lipX + 1.8} ${lipY + 12}, ${lipX + 4.4} ${lipY}
    Z
  `;
  const streamCenterPath = `M ${lipX} ${lipY + 2} C ${lipX - 2.8} ${lipY + 12}, ${landX - 0.6} ${midY}, ${landX} ${landY}`;
  const dripDropDistance = Math.max(28, landY - lipY - 4);

  const selectedDay = activeDayIdx !== null ? history[activeDayIdx] : null;
  const selectedDayGlasses =
    activeDayIdx !== null
      ? activeDayIdx === history.length - 1
        ? glasses
        : history[activeDayIdx].glasses
      : null;

  return (
    <div className="space-y-4 animate-fade-in">
      <ConfettiBurst triggerKey={confettiKey} originY="34%" />
      <ScreenHeader title="Water Tracker" onBack={onBack} centered />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Unified Pour & Drink Hydration Stage */}
        <Card className="lg:col-span-6 rounded-[26px] p-5 sm:p-6 flex flex-col justify-between overflow-hidden">
          {/* Status Header */}
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.08em] uppercase text-[#596246]">
                Daily Hydration
              </p>
              <p className="font-display text-[22px] leading-[26px] font-bold text-[#1B1C17] mt-0.5 tabular-nums inline-flex items-baseline gap-1.5 flex-wrap">
                <AnimatedNumber value={`${ml.toLocaleString()} ml`} />
                <span className="font-sans text-[13px] font-medium text-[#596246]">
                  / {goalMl.toLocaleString()} ml
                </span>
              </p>
              <p className="text-[12px] text-[#596246] mt-0.5">
                {goalReached
                  ? 'Daily goal reached — keep sipping comfortably'
                  : `${remaining} ${remaining === 1 ? 'glass' : 'glasses'} left · ${(remaining * 0.25).toFixed(2).replace(/\.00$/, '')} L to go`}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[12px] font-semibold tabular-nums shrink-0 transition-colors duration-300 ${
                goalReached
                  ? 'bg-[#3B4D14] text-white shadow-[0_4px_12px_rgba(59,77,20,0.22)]'
                  : 'bg-[#EEF2E2] text-[#3B4D14]'
              }`}
            >
              {goalReached && <Check className="w-3.5 h-3.5 animate-icon-swap" strokeWidth={2.6} />}
              <span>{goalReached ? 'Goal met' : `${pct}%`}</span>
            </span>
          </div>

          {/* Locked 320×216 Unified Pour Composition */}
          <div className="relative my-3 mx-auto w-[320px] max-w-full h-[216px] overflow-visible select-none">
            {/* Soft ambient glow beneath the vessel & glass */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[12px] bottom-[2px] w-[178px] h-[28px] rounded-full bg-[#6A7E40]/14 blur-xl"
            />

            {/* Floating +250 ml toast rising above the vessel */}
            {pouring && (
              <span
                key={`badge-${pourKey}`}
                aria-hidden="true"
                className="animate-float-badge pointer-events-none absolute left-[100px] top-[2px] z-30 px-2.5 py-0.5 rounded-full bg-[#3B4D14] text-white text-[11.5px] font-semibold tabular-nums shadow-[0_6px_16px_rgba(59,77,20,0.25)] whitespace-nowrap"
              >
                +250 ml
              </span>
            )}

            {/* Left Hero Liquid Fill Vessel (exact left:4, bottom:8) */}
            <div className="absolute left-[4px] bottom-[8px] z-10">
              <LiquidFillGauge
                percent={pct}
                size={192}
                impactKey={impactKey}
                goalPulseKey={goalPulseKey}
                showSpecular
                showTicks
              >
                <div className="text-center px-3 py-1.5 rounded-[18px] bg-white/78 backdrop-blur-[2px] shadow-[0_2px_10px_rgba(59,77,20,0.06)]">
                  <div className="w-6 h-6 rounded-full bg-[#EEF2E2] text-[#3B4D14] flex items-center justify-center mx-auto mb-0.5">
                    <Droplet className="w-3.5 h-3.5" fill={goalReached ? 'currentColor' : 'none'} />
                  </div>
                  <p className="font-display text-[22px] leading-[24px] font-bold text-[#1B1C17] tabular-nums whitespace-nowrap">
                    <AnimatedNumber value={glasses} />
                    <span className="font-sans text-[13.5px] font-semibold text-[#596246]">
                      {' '}
                      / {goal}
                    </span>
                  </p>
                  <p className="text-[10.5px] font-semibold tracking-[0.02em] text-[#3B4D14] whitespace-nowrap">
                    glasses
                  </p>
                </div>
              </LiquidFillGauge>
            </div>

            {/* Unified Pour Stream, Concentric Surface Ripples, Splash & Tail Drips */}
            {pouring && (
              <div
                key={`fx-${pourKey}`}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20"
              >
                <svg viewBox="0 0 320 216" className="w-full h-full overflow-visible">
                  <defs>
                    <linearGradient id="kidzit-taper-stream" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#BFD088" stopOpacity="0.96" />
                      <stop offset="55%" stopColor="#6A7E40" stopOpacity="0.92" />
                      <stop offset="100%" stopColor="#3B4D14" stopOpacity="0.86" />
                    </linearGradient>
                  </defs>
                  {/* Tapered pouring stream */}
                  <g className="animate-pour-stream-reveal">
                    <path d={streamPolygon} fill="url(#kidzit-taper-stream)" />
                    <path
                      d={streamCenterPath}
                      stroke="#F6FAF0"
                      strokeOpacity="0.65"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      fill="none"
                      className="animate-pour-stream-flow"
                    />
                  </g>
                </svg>

                {/* Two tiny tail droplets falling as the glass tips upright */}
                <span
                  className="animate-tail-drip absolute w-[5px] h-[7px] rounded-full bg-[#6A7E40]/90"
                  style={
                    {
                      left: `${lipX - 3}px`,
                      top: `${lipY + 2}px`,
                      '--drip-y': `${dripDropDistance}px`,
                    } as React.CSSProperties
                  }
                />
                <span
                  className="animate-tail-drip absolute w-[3.5px] h-[5px] rounded-full bg-[#9BB05C]/90"
                  style={
                    {
                      left: `${lipX}px`,
                      top: `${lipY + 4}px`,
                      animationDelay: '75ms',
                      '--drip-y': `${dripDropDistance}px`,
                    } as React.CSSProperties
                  }
                />

                {/* Expanding concentric elliptical surface ripple rings */}
                <span
                  className="animate-surface-ripple absolute w-[18px] h-[7px] rounded-full border-[1.6px] border-white/85"
                  style={{ left: `${landX}px`, top: `${landY}px` }}
                />
                <span
                  className="animate-surface-ripple absolute w-[14px] h-[5px] rounded-full border border-[#F4F8E8]/75"
                  style={{
                    left: `${landX}px`,
                    top: `${landY}px`,
                    animationDelay: '150ms',
                  }}
                />

                {/* Splash crown droplets springing up from impact */}
                <span
                  className="animate-splash-drop absolute w-2 h-2 rounded-full bg-[#6A7E40]"
                  style={
                    {
                      left: `${landX - 4}px`,
                      top: `${landY - 3}px`,
                      '--sx': '-11px',
                      '--sy': '-15px',
                      '--sx2': '-18px',
                    } as React.CSSProperties
                  }
                />
                <span
                  className="animate-splash-drop absolute w-1.5 h-1.5 rounded-full bg-[#9BB05C]"
                  style={
                    {
                      left: `${landX + 2}px`,
                      top: `${landY - 2}px`,
                      animationDelay: '55ms',
                      '--sx': '9px',
                      '--sy': '-12px',
                      '--sx2': '14px',
                    } as React.CSSProperties
                  }
                />

                {/* Effervescent bubbles rising inside the vessel body */}
                <span
                  className="animate-vessel-bubble absolute w-2.5 h-2.5 rounded-full bg-white/75"
                  style={{
                    left: `${landX - 18}px`,
                    top: `${Math.min(168, landY + 26)}px`,
                    animationDelay: '360ms',
                  }}
                />
                <span
                  className="animate-vessel-bubble absolute w-2 h-2 rounded-full bg-white/65"
                  style={{
                    left: `${landX - 6}px`,
                    top: `${Math.min(172, landY + 32)}px`,
                    animationDelay: '470ms',
                  }}
                />
                <span
                  className="animate-vessel-bubble absolute w-1.5 h-1.5 rounded-full bg-white/55"
                  style={{
                    left: `${landX - 30}px`,
                    top: `${Math.min(170, landY + 28)}px`,
                    animationDelay: '550ms',
                  }}
                />
              </div>
            )}

            {/* Right Interactive Tappable Drinking Glass (exact left:232, top:108) */}
            <button
              type="button"
              onClick={handleDrinkGlass}
              disabled={pouring}
              aria-label={
                pouring
                  ? 'Pouring glass of water'
                  : 'Tap glass to pour and log 1 glass of water'
              }
              className={`group absolute left-[220px] top-[98px] z-30 flex flex-col items-center p-2.5 rounded-[22px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B4D14] ${
                pouring ? 'cursor-not-allowed' : 'cursor-pointer'
              }`}
            >
              <div
                key={`glass-wrap-${pourKey}`}
                className={
                  pouring
                    ? 'animate-pour-glass-arc'
                    : 'animate-idle-float transition-transform duration-200 group-hover:scale-[1.06] group-active:scale-95'
                }
              >
                <PourGlassSvg pouring={pouring} pourKey={pourKey} />
              </div>
            </button>

            {/* Grounded shadow pad + subtle tap cue right beneath the resting glass */}
            <div className="pointer-events-none absolute left-[226px] top-[191px] w-[78px] flex flex-col items-center z-10">
              <span
                aria-hidden="true"
                className={`w-12 h-2 rounded-full bg-[#3B4D14]/24 blur-[2.5px] ${
                  pouring ? 'opacity-10 scale-75 transition-all duration-300' : 'animate-shadow-breath'
                }`}
              />
              <span className="mt-1 px-2.5 py-0.5 rounded-full bg-[#EEF2E2] border border-[#DCE3C7] text-[#3B4D14] text-[10.5px] font-semibold whitespace-nowrap">
                <TextSwap text={pouring ? 'Pouring…' : 'Tap to pour'} />
              </span>
            </div>
          </div>

          {/* Primary Action Bar: Drink CTA + Undo Button */}
          <div className="flex items-center gap-2.5 mt-3">
            <button
              type="button"
              onClick={handleDrinkGlass}
              disabled={pouring}
              aria-busy={pouring}
              className={`relative overflow-hidden flex-1 h-[50px] rounded-[16px] text-white text-[14.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors duration-200 shadow-[0_8px_20px_rgba(59,77,20,0.18)] ${
                pouring
                  ? 'bg-[#2C3A0E] cursor-not-allowed'
                  : 'bg-[#3B4D14] hover:bg-[#2F3E0F] active:scale-[0.98] cursor-pointer'
              }`}
            >
              {pouring && (
                <span
                  key={`cta-fill-${pourKey}`}
                  aria-hidden="true"
                  className="animate-drink-btn-fill pointer-events-none absolute inset-0 bg-gradient-to-r from-[#5A6E33] via-[#6A7E40] to-[#748B44]"
                >
                  <span className="absolute inset-y-0 right-0 w-[3px] bg-[#C6D696]/85 shadow-[0_0_12px_rgba(198,214,150,0.7)]" />
                </span>
              )}
              <span className="relative z-10 inline-flex items-center gap-2">
                {pouring ? (
                  <Droplet className="w-4 h-4 animate-icon-swap" fill="currentColor" strokeWidth={2} />
                ) : (
                  <Plus className="w-4 h-4 animate-icon-swap" strokeWidth={2.4} />
                )}
                <TextSwap text={pouring ? 'Pouring +250 ml…' : 'Drink 1 Glass · 250 ml'} />
              </span>
            </button>
            <button
              type="button"
              onClick={onRemove}
              disabled={glasses <= 0 || pouring}
              aria-label="Undo last glass"
              title="Undo last glass"
              className="w-[50px] h-[50px] rounded-[16px] bg-[#F7F9F0] border border-[#EAE8DE] text-[#596246] flex items-center justify-center hover:bg-[#EEF2E2] hover:text-[#3B4D14] active:scale-95 disabled:opacity-35 disabled:cursor-not-allowed transition-all shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Sculpted 8-Glass Mini Tumbler Strip (read-only progress display) */}
          <div className="mt-4 pt-3.5 border-t border-[#EAE8DE]/80">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-[11.5px] font-medium text-[#596246]">Today’s glasses</span>
              <span className="text-[11.5px] font-semibold text-[#3B4D14] tabular-nums">
                {glasses > goal
                  ? `${goal} of ${goal} filled · +${glasses - goal} extra`
                  : `${Math.min(glasses, goal)} of ${goal} filled`}
              </span>
            </div>
            <div
              role="img"
              aria-label={
                glasses > goal
                  ? `${goal} of ${goal} daily glasses filled, plus ${glasses - goal} extra`
                  : `${Math.min(glasses, goal)} of ${goal} daily glasses filled`
              }
              className={`flex items-center ${glasses > goal ? 'gap-1 sm:gap-1.5' : 'gap-1.5'}`}
            >
              {Array.from({ length: goal }, (_, i) => {
                const filled = i < glasses;
                const isNext = i === glasses;
                return (
                  <div
                    key={i}
                    className={`relative overflow-hidden flex-1 min-w-0 h-10 rounded-[11px] border flex items-center justify-center select-none mini-tumbler-fill transition-[border-color,box-shadow] duration-500 ${
                      filled
                        ? 'bg-[#F5F8EC] border-[#6A7E40] shadow-[0_4px_10px_rgba(106,126,64,0.22)]'
                        : isNext
                        ? 'bg-[#F5F8EC] border-[#B7C593] border-dashed animate-next-pip'
                        : 'bg-[#FBFAF1] border-[#EAE8DE]'
                    }`}
                  >
                    {/* Bottom-to-top liquid fill background inside tile */}
                    <span
                      aria-hidden="true"
                      className="mini-tumbler-fill pointer-events-none absolute inset-0 bg-gradient-to-t from-[#5A6E33] to-[#6A7E40]"
                      style={{
                        transform: filled ? 'translateY(0%)' : 'translateY(102%)',
                        transition: 'transform 760ms cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    >
                      <span className="absolute inset-x-0 top-0 h-[3px] bg-[#A9BD6E]/75" />
                    </span>

                    <span
                      className={`relative z-10 mini-tumbler-fill transition-colors duration-500 ${
                        filled
                          ? 'text-white'
                          : isNext
                          ? 'text-[#6A7E40]'
                          : 'text-[#B8BCA8]'
                      }`}
                    >
                      <MiniTumbler filled={filled} isNext={isNext} />
                    </span>
                  </div>
                );
              })}
              {glasses > goal && (
                <div
                  key={`extra-${glasses - goal}`}
                  className="shrink-0 min-w-[36px] sm:min-w-[40px] h-10 px-2 rounded-[11px] bg-[#3B4D14] border border-[#3B4D14] text-white text-[13px] font-bold tabular-nums inline-flex items-center justify-center shadow-[0_4px_10px_rgba(59,77,20,0.28)] select-none animate-pip-pop"
                >
                  +{glasses - goal}
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Enriched Last 7 Days Card */}
        <Card className="lg:col-span-6 rounded-[26px] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-[20px] leading-[24px] font-bold text-[#1B1C17]">
                  Last 7 Days
                </h2>
                <p className="text-[12px] text-[#596246] mt-0.5">
                  {selectedDay && selectedDayGlasses !== null
                    ? `${selectedDay.day} · ${selectedDayGlasses} glasses (${(selectedDayGlasses * 0.25).toFixed(2).replace(/\.00$/, '')} L)`
                    : 'Consistent sips support energy'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#F1F5E8] text-[12.5px] font-semibold text-[#3B4D14] tabular-nums shrink-0">
                <span>Avg</span>
                <AnimatedNumber value={liveStats.avg} />
              </span>
            </div>

            {/* Quiet Weekly Summary Strip */}
            <div className="grid grid-cols-3 gap-2 mt-4">
              <div className="rounded-[14px] bg-[#FAFBF4] border border-[#EAE8DE]/80 px-3 py-2.5">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#76786B]">
                  Weekly
                </p>
                <p className="font-display text-[17px] leading-[21px] font-bold text-[#1B1C17] tabular-nums mt-0.5">
                  <AnimatedNumber value={`${liveStats.totalLiters} L`} />
                </p>
              </div>
              <div className="rounded-[14px] bg-[#FAFBF4] border border-[#EAE8DE]/80 px-3 py-2.5">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#76786B]">
                  Goal met
                </p>
                <p className="font-display text-[17px] leading-[21px] font-bold text-[#3B4D14] tabular-nums mt-0.5 inline-flex items-baseline gap-1">
                  <AnimatedNumber value={`${liveStats.goalDays}/7`} />
                  <span className="font-sans text-[11px] font-medium text-[#596246]">days</span>
                </p>
              </div>
              <div className="rounded-[14px] bg-[#FAFBF4] border border-[#EAE8DE]/80 px-3 py-2.5">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#76786B]">
                  Best day
                </p>
                <p className="font-display text-[17px] leading-[21px] font-bold text-[#1B1C17] tabular-nums mt-0.5 inline-flex items-baseline gap-1">
                  <AnimatedNumber value={liveStats.best} />
                  <span className="font-sans text-[11px] font-medium text-[#596246]">gl</span>
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 lg:mt-auto lg:pt-6">
            <div className="flex items-center justify-end mb-2">
              <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#76786B]">
                <span className="w-4 border-t border-dashed border-[#BFC7AC]" aria-hidden="true" />
                Goal · {goal} glasses
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2 items-end">
              {history.map((item, idx) => {
                const isToday = idx === history.length - 1;
                const displayGlasses = isToday ? glasses : item.glasses;
                const barPct = Math.max(16, Math.min(100, Math.round((displayGlasses / goal) * 100)));
                const metGoal = displayGlasses >= goal;
                const isHovered = activeDayIdx === idx;
                const barColor = isToday
                  ? '#3B4D14'
                  : metGoal
                  ? '#6A7E40'
                  : '#B9C7B0';

                return (
                  <button
                    key={`${item.day}-${idx}`}
                    type="button"
                    onPointerEnter={() => setActiveDayIdx(idx)}
                    onPointerLeave={() => setActiveDayIdx(null)}
                    onFocus={() => setActiveDayIdx(idx)}
                    onBlur={() => setActiveDayIdx(null)}
                    aria-label={`${item.day}: ${displayGlasses} glasses`}
                    className="group flex flex-col items-center justify-end gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B4D14] rounded-[12px] py-1 cursor-default"
                  >
                    <span
                      className={`text-[12px] leading-none tabular-nums inline-flex items-center gap-0.5 ${
                        isToday || isHovered
                          ? 'font-bold text-[#3B4D14]'
                          : 'font-medium text-[#596246]'
                      }`}
                    >
                      {isToday ? <AnimatedNumber value={displayGlasses} /> : displayGlasses}
                    </span>

                    <div
                      className={`relative w-full max-w-[34px] h-[142px] lg:h-[212px] rounded-t-full bg-[#F5F6EE] flex items-end justify-center overflow-hidden transition-shadow ${
                        isHovered ? 'ring-2 ring-[#DCE3C7]' : ''
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 border-t border-dashed border-[#C8D0B6] pointer-events-none"
                      />
                      <div
                        className="animate-bar-grow relative z-10 w-full rounded-t-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        style={{
                          height: `${barPct}%`,
                          backgroundColor: barColor,
                          animationDelay: `${idx * 45}ms`,
                        }}
                      />
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      <span
                        className={`text-[12px] transition-colors ${
                          isToday
                            ? 'px-2 py-0.5 -my-0.5 rounded-full bg-[#EEF2E2] font-bold text-[#3B4D14]'
                            : isHovered
                            ? 'font-semibold text-[#1B1C17]'
                            : 'font-medium text-[#596246]'
                        }`}
                      >
                        {item.day.charAt(0)}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`w-1.5 h-1.5 rounded-full transition-colors ${
                          metGoal ? 'bg-[#6A7E40] animate-pip-pop' : 'bg-transparent'
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
