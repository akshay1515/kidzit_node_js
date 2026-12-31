import { useEffect, useId, useRef, useState } from 'react';
import { AnimatedNumber } from './Motion';

/**
 * Shared sculpted baby foot silhouette path geometry (viewBox 0 0 88 134).
 * Reused for both the main tactile button and the expanding foot-shaped ripples.
 */
function FootShapeGeometry({
  fill,
  fillOpacity = 1,
  stroke,
  strokeWidth = 0,
  strokeOpacity = 1,
  showHighlights = false,
}: {
  fill: string;
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
  strokeOpacity?: number;
  showHighlights?: boolean;
}) {
  return (
    <>
      {/* Five graduated baby toes nestled softly across the forefoot arc */}
      <ellipse
        cx="22"
        cy="24"
        rx="11.5"
        ry="13.5"
        transform="rotate(-10 22 24)"
        fill={fill}
        fillOpacity={fillOpacity}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeOpacity={strokeOpacity}
      />
      <ellipse
        cx="42.5"
        cy="18"
        rx="8.2"
        ry="10.2"
        transform="rotate(-3 42.5 18)"
        fill={fill}
        fillOpacity={fillOpacity}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeOpacity={strokeOpacity}
      />
      <ellipse
        cx="58.5"
        cy="22.5"
        rx="7"
        ry="8.8"
        transform="rotate(6 58.5 22.5)"
        fill={fill}
        fillOpacity={fillOpacity}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeOpacity={strokeOpacity}
      />
      <ellipse
        cx="71"
        cy="31"
        rx="6"
        ry="7.4"
        transform="rotate(14 71 31)"
        fill={fill}
        fillOpacity={fillOpacity}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeOpacity={strokeOpacity}
      />
      <ellipse
        cx="78.5"
        cy="43.5"
        rx="5.2"
        ry="6.2"
        transform="rotate(24 78.5 43.5)"
        fill={fill}
        fillOpacity={fillOpacity}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeOpacity={strokeOpacity}
      />
      {/* Sculpted plump sole with gentle inward arch and rounded heel */}
      <path
        d="M17.5 47C29 37 59 38.5 70.5 51.5C78.5 60.5 74.5 74.5 68.5 84.5C63.5 92.8 66.5 103.5 64 114C61 126 49.5 131.5 39 130.5C27.5 129.5 20.5 121.5 20 110.5C19.5 99.5 26 91.5 24 81C21.5 68.5 7.5 55.5 17.5 47Z"
        fill={fill}
        fillOpacity={fillOpacity}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeOpacity={strokeOpacity}
      />

      {showHighlights && (
        <>
          <ellipse
            cx="19"
            cy="19.5"
            rx="4"
            ry="5.5"
            transform="rotate(-14 19 19.5)"
            fill="#FFFFFF"
            fillOpacity="0.22"
          />
          <ellipse cx="40.5" cy="14.5" rx="2.6" ry="3.8" fill="#FFFFFF" fillOpacity="0.18" />
          <ellipse
            cx="57"
            cy="19.5"
            rx="2.1"
            ry="3.2"
            transform="rotate(6 57 19.5)"
            fill="#FFFFFF"
            fillOpacity="0.16"
          />
          <path
            d="M27 52C34 46.5 49 46.5 56 51.5"
            stroke="#FFFFFF"
            strokeOpacity="0.24"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
          <ellipse cx="38" cy="112" rx="9" ry="7.5" fill="#FFFFFF" fillOpacity="0.1" />
        </>
      )}
    </>
  );
}

interface BabyFeetButtonProps {
  kicks: number;
  goal?: number;
  onTap: () => void;
  size?: 'lg' | 'compact';
  showLabel?: boolean;
}

/**
 * Interactive single sculpted baby foot button for recording kicks.
 * Emits dual foot-shaped silhouette ripples outward on every tap with a clean `xx` counter.
 */
export function BabyFeetButton({
  kicks,
  onTap,
  size = 'lg',
  showLabel = true,
}: BabyFeetButtonProps) {
  const uid = useId().replace(/:/g, '');
  const [kickSeq, setKickSeq] = useState(0);
  const [isKicking, setIsKicking] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handlePress = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setKickSeq((n) => n + 1);
    setIsKicking(true);
    onTap();

    timerRef.current = window.setTimeout(() => {
      setIsKicking(false);
    }, 740);
  };

  const isCompact = size === 'compact';
  const footWClass = isCompact ? 'w-[70px]' : 'w-[108px] sm:w-[116px]';

  return (
    <button
      type="button"
      onClick={handlePress}
      aria-label="Tap baby foot to record a kick"
      className={`group relative flex flex-col items-center justify-center rounded-[40px] cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B4D14] active:scale-[0.97] transition-transform duration-150 ${
        isCompact ? 'px-6 pt-3 pb-2' : 'px-10 pt-5 pb-3'
      }`}
    >
      {/* Subtle floating +1 feedback above the toes */}
      {isKicking && (
        <span
          key={`plus-${kickSeq}`}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[-2px] z-30 px-2.5 py-0.5 rounded-full bg-[#3B4D14] text-white text-[11px] font-bold tabular-nums shadow-[0_6px_14px_rgba(59,77,20,0.25)] animate-kick-pop-float"
        >
          +1
        </span>
      )}

      {/* Centered single baby foot with expanding foot-shaped silhouette ripples */}
      <div className="relative flex items-center justify-center">
        {/* Soft ambient shadow cushion underneath */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-2 bottom-2 h-[34px] rounded-full bg-[#6A7E40]/16 blur-xl"
        />

        {/* Dual expanding foot-shaped silhouette ripples */}
        {isKicking && (
          <>
            <svg
              key={`r1-${kickSeq}`}
              viewBox="0 0 88 134"
              fill="none"
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 ${footWClass} h-auto origin-[50%_58%] animate-foot-shape-ripple`}
            >
              <FootShapeGeometry
                fill="#6A7E40"
                fillOpacity={0.22}
                stroke="#6A7E40"
                strokeWidth={2.2}
                strokeOpacity={0.72}
              />
            </svg>
            <svg
              key={`r2-${kickSeq}`}
              viewBox="0 0 88 134"
              fill="none"
              aria-hidden="true"
              style={{ animationDelay: '120ms' }}
              className={`pointer-events-none absolute inset-0 ${footWClass} h-auto origin-[50%_58%] animate-foot-shape-ripple`}
            >
              <FootShapeGeometry
                fill="none"
                stroke="#3B4D14"
                strokeWidth={1.6}
                strokeOpacity={0.48}
              />
            </svg>
          </>
        )}

        {/* Primary sculpted baby foot */}
        <div
          key={isKicking ? `kick-${kickSeq}` : 'idle'}
          className={`relative z-10 origin-[50%_68%] drop-shadow-[0_12px_20px_rgba(59,77,20,0.26)] transition-transform duration-200 ${
            isKicking
              ? 'animate-foot-kick-single'
              : 'foot-rest-single group-hover:-translate-y-1'
          }`}
        >
          <svg
            viewBox="0 0 88 134"
            fill="none"
            aria-hidden="true"
            className={`${footWClass} h-auto block`}
          >
            <defs>
              <linearGradient id={`kidzit-foot-${uid}`} x1="0.2" y1="0" x2="0.8" y2="1">
                <stop offset="0%" stopColor="#6A7E40" />
                <stop offset="48%" stopColor="#4B5F20" />
                <stop offset="100%" stopColor="#354611" />
              </linearGradient>
            </defs>
            <FootShapeGeometry fill={`url(#kidzit-foot-${uid})`} showHighlights />
          </svg>
        </div>
      </div>

      {/* Clean keepsake counter pill showing purely `xx` (no `/ 10`) */}
      <div
        className={`relative z-20 flex flex-col items-center justify-center rounded-full bg-white/95 border border-[#DCE3C7] shadow-[0_8px_20px_rgba(59,77,20,0.1)] ${
          isCompact ? 'mt-3 min-w-[54px] px-4 py-1' : 'mt-5 min-w-[74px] px-5 py-1.5'
        }`}
      >
        <AnimatedNumber
          value={kicks}
          className={`font-display leading-none font-bold text-[#1B1C17] tabular-nums ${
            isCompact ? 'text-[20px]' : 'text-[26px]'
          }`}
        />
        {showLabel && !isCompact && (
          <span className="text-[10.5px] font-semibold tracking-[0.02em] text-[#3B4D14] mt-0.5 whitespace-nowrap">
            Tap foot for kick
          </span>
        )}
      </div>
    </button>
  );
}
