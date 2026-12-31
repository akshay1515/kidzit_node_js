import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Loader2, Search, X } from 'lucide-react';

/**
 * 1. 3D Tilt wrapper with subtle olive-tinted specular sheen.
 */
export function TiltCard({
  children,
  className = '',
  maxTilt = 6,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  onClick?: () => void;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [transform, setTransform] = useState('perspective(900px) rotateX(0deg) rotateY(0deg)');
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType === 'touch') return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * maxTilt * 2;
    const ry = (px - 0.5) * maxTilt * 2;
    setTransform(`perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(1.01,1.01,1.01)`);
    setGlare({ x: px * 100, y: py * 100, opacity: 0.22 });
  };

  const reset = () => {
    setTransform('perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)');
    setGlare((g) => ({ ...g, opacity: 0 }));
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      onClick={onClick}
      className={`relative will-change-transform transition-transform duration-200 ease-out ${onClick ? 'cursor-pointer' : ''} ${className}`}
      style={{ transform, transformStyle: 'preserve-3d' }}
    >
      {children}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200"
        style={{
          opacity: glare.opacity,
          background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.85), rgba(238,242,226,0) 60%)`,
        }}
      />
    </div>
  );
}

/**
 * 2. Number Pop-in when value changes.
 */
export function AnimatedNumber({
  value,
  className = '',
}: {
  value: string | number;
  className?: string;
}) {
  return (
    <span key={String(value)} className={`animate-number-pop tabular-nums ${className}`}>
      {value}
    </span>
  );
}

/**
 * 3. Text Swap crossfade when text label changes.
 */
export function TextSwap({
  text,
  className = '',
}: {
  text: string;
  className?: string;
}) {
  return (
    <span key={text} className={`animate-text-swap ${className}`}>
      {text}
    </span>
  );
}

/**
 * 4. Confetti Burst portaled over the viewport in The KidzIt botanical palette.
 */
const CONFETTI_COLORS = ['#3B4D14', '#6A7E40', '#E9C46A', '#D9786C', '#9BB05C', '#EEF2E2'];

export function ConfettiBurst({
  triggerKey,
  originY = '42%',
}: {
  triggerKey: number;
  originY?: string;
}) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (triggerKey <= 0) return;
    setActive(true);
    const id = window.setTimeout(() => setActive(false), 1000);
    return () => window.clearTimeout(id);
  }, [triggerKey]);

  if (!active) return null;

  const pieces = Array.from({ length: 24 }, (_, i) => {
    const angle = (i / 24) * Math.PI * 2 + (i % 3) * 0.14;
    const dist = 70 + (i % 5) * 32;
    const dx = Math.round(Math.cos(angle) * dist);
    const dy = Math.round(Math.sin(angle) * dist - 36);
    const rot = (i % 2 === 0 ? 1 : -1) * (160 + (i % 4) * 90);
    const size = i % 3 === 0 ? 10 : 7;
    return {
      id: i,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      dx,
      dy,
      rot,
      size,
      round: i % 4 === 0,
    };
  });

  return createPortal(
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[90] overflow-hidden"
    >
      {pieces.map((p) => (
        <span
          key={`${triggerKey}-${p.id}`}
          className="animate-confetti-piece absolute left-1/2"
          style={
            {
              top: originY,
              width: `${p.size}px`,
              height: `${p.round ? p.size : p.size * 0.55}px`,
              borderRadius: p.round ? '9999px' : '2px',
              backgroundColor: p.color,
              '--dx': `${p.dx}px`,
              '--dy': `${p.dy}px`,
              '--rot': `${p.rot}deg`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>,
    document.body
  );
}

/**
 * 6. Icon Swap crossfade with subtle rotation.
 */
export function IconSwap({
  swapKey,
  children,
  className = '',
}: {
  swapKey: string | number | boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span key={String(swapKey)} className={`animate-icon-swap ${className}`}>
      {children}
    </span>
  );
}

/**
 * 7. Animated SVG Success Check Circle.
 */
export function SuccessCheck({ size = 84 }: { size?: number }) {
  return (
    <div
      className="rounded-full bg-[#F1F5E8] flex items-center justify-center animate-success-halo"
      style={{ width: size + 44, height: size + 44 }}
      aria-hidden="true"
    >
      <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
        <circle cx="40" cy="40" r="35" fill="#6A7E40" className="opacity-95" />
        <circle
          cx="40"
          cy="40"
          r="35"
          stroke="#3B4D14"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="animate-circle-draw"
        />
        <path
          d="M25 41.5L35 51.5L56 30"
          stroke="#FFFFFF"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-check-draw"
        />
      </svg>
    </div>
  );
}

/**
 * 9. Card Stack — interactive layered card deck users can tap or arrow through.
 */
export function CardStack<T extends { id: string }>({
  items,
  activeIndex,
  onSelectIndex,
  renderCard,
}: {
  items: T[];
  activeIndex: number;
  onSelectIndex: (idx: number) => void;
  renderCard: (item: T, isFront: boolean) => React.ReactNode;
}) {
  return (
    <div className="relative pt-4 pb-2">
      {items.map((item, idx) => {
        const offset = (idx - activeIndex + items.length) % items.length;
        const isFront = offset === 0;
        const zIndex = items.length - offset;
        const translateY = Math.min(offset, 2) * -10;
        const scale = 1 - Math.min(offset, 2) * 0.045;
        const rotate = offset === 0 ? 0 : offset === 1 ? 2.2 : -2.2;
        const opacity = offset > 2 ? 0 : offset === 0 ? 1 : 0.72 - (offset - 1) * 0.16;

        return (
          <div
            key={item.id}
            onClick={() => !isFront && onSelectIndex(idx)}
            className={`transition-all duration-400 ease-[cubic-bezier(0.2,1,0.3,1)] ${
              isFront ? 'relative' : 'absolute inset-x-0 top-4 cursor-pointer'
            }`}
            style={{
              zIndex,
              opacity,
              transform: `translateY(${translateY}px) scale(${scale}) rotate(${rotate}deg)`,
              transformOrigin: 'center top',
              pointerEvents: offset > 2 ? 'none' : 'auto',
            }}
          >
            {renderCard(item, isFront)}
          </div>
        );
      })}
    </div>
  );
}

/**
 * 12. Warm Cream Ivory Skeleton Loader matching The KidzIt surfaces.
 */
export function SkeletonCards({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-[22px] bg-white border border-[#EAE8DE] p-4 flex items-center gap-3.5"
        >
          <div className="w-[56px] h-[56px] rounded-[16px] skeleton-shimmer shrink-0" />
          <div className="flex-1 space-y-2.5">
            <div className="h-4 w-2/3 rounded-full skeleton-shimmer" />
            <div className="h-3 w-1/2 rounded-full skeleton-shimmer" />
          </div>
          <div className="h-9 w-20 rounded-[12px] skeleton-shimmer shrink-0" />
        </div>
      ))}
    </div>
  );
}

/**
 * 13. Text Reveal — upward masked line reveal for editorial headings.
 */
export function TextReveal({
  children,
  className = '',
  delayMs = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}) {
  return (
    <span className="inline-block overflow-hidden align-bottom">
      <span
        className={`animate-text-reveal ${className}`}
        style={delayMs ? { animationDelay: `${delayMs}ms` } : undefined}
      >
        {children}
      </span>
    </span>
  );
}

/**
 * 16. Dropdown Morph — smooth grid-rows accordion/dropdown with morphing chevron.
 */
export function DropdownMorph({
  trigger,
  subtitle,
  defaultOpen = false,
  children,
  className = '',
}: {
  trigger: React.ReactNode;
  subtitle?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div
      className={`rounded-[20px] bg-white border border-[#EAE8DE] overflow-hidden transition-shadow duration-200 ${
        open ? 'shadow-[0_6px_22px_rgba(59,77,20,0.08)]' : ''
      } ${className}`}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FBFAF1] transition-colors cursor-pointer"
      >
        <div className="min-w-0">
          <div className="text-[14px] font-semibold text-[#1B1C17]">{trigger}</div>
          {subtitle && <p className="text-[12px] text-[#596246] mt-0.5">{subtitle}</p>}
        </div>
        <span
          className={`w-8 h-8 rounded-full bg-[#EEF2E2] text-[#3B4D14] flex items-center justify-center shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.2,1.2,0.4,1)] ${
            open ? 'rotate-180 bg-[#3B4D14] text-white' : ''
          }`}
        >
          <ChevronDown className="w-4 h-4" />
        </span>
      </button>
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="px-4 pb-4 pt-1 border-t border-[#EAE8DE]/70">{children}</div>
        </div>
      </div>
    </div>
  );
}

/**
 * 19. Checkbox Tick — spring bounce + SVG path stroke-draw checkmark.
 */
export function CheckboxTick({
  checked,
  size = 24,
}: {
  checked: boolean;
  size?: number;
}) {
  return (
    <span
      key={checked ? 'on' : 'off'}
      style={{ width: size, height: size }}
      className={`rounded-[7px] border flex items-center justify-center shrink-0 transition-colors duration-200 ${
        checked
          ? 'bg-[#6A7E40] border-[#6A7E40] text-white animate-checkbox-bounce'
          : 'bg-white border-[#D6CEC6]'
      }`}
    >
      {checked && (
        <svg width={size * 0.68} height={size * 0.68} viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <path
            d="M3.5 9.5L7.2 13.2L14.5 5.2"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-tick-path"
          />
        </svg>
      )}
    </span>
  );
}

/**
 * 21. Search Expand — circular search button smoothly expands into a pill search field.
 */
export function SearchExpand({
  value,
  onChange,
  placeholder = 'Search...',
  ariaLabel = 'Search',
  expandedWidth = 240,
}: {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  expandedWidth?: number;
}) {
  const [open, setOpen] = useState(Boolean(value));
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      const t = window.setTimeout(() => inputRef.current?.focus(), 140);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  const handleClose = () => {
    onChange('');
    setOpen(false);
  };

  return (
    <div className="relative w-11 h-11 shrink-0">
      <div
        className={`search-expand-shell absolute right-0 z-30 rounded-full bg-white border flex items-center overflow-hidden ${
          open
            ? '-top-1 h-[52px] border-[#3B4D14] shadow-[0_10px_26px_rgba(59,77,20,0.16)]'
            : 'top-0 h-11 border-[#EAE8DE] hover:bg-[#EEF2E2]'
        }`}
        style={{ width: open ? `min(${expandedWidth}px, calc(100vw - 84px))` : 44 }}
      >
        <button
          type="button"
          aria-label={open ? 'Focus search' : ariaLabel}
          aria-expanded={open}
          onClick={() => (open ? inputRef.current?.focus() : setOpen(true))}
          className="w-11 h-11 flex items-center justify-center text-[#1B1C17] shrink-0 cursor-pointer"
        >
          <Search className="w-[18px] h-[18px]" strokeWidth={1.85} />
        </button>
        <input
          ref={inputRef}
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          tabIndex={open ? 0 : -1}
          className={`min-w-0 flex-1 bg-transparent text-[13.5px] text-[#1B1C17] placeholder:text-[#76786B] focus:outline-none transition-opacity duration-200 ${
            open ? 'opacity-100 pr-1' : 'opacity-0 pointer-events-none'
          }`}
        />
        {open && (
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close search"
            className="w-8 h-8 mr-1 rounded-full flex items-center justify-center text-[#596246] hover:bg-[#EEF2E2] shrink-0 cursor-pointer animate-icon-swap"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * 22. Skeleton Handoff — overlapping cross-fade from skeleton shimmer to real content.
 */
export function SkeletonHandoff({
  loading,
  skeleton,
  children,
  handoffKey,
}: {
  loading: boolean;
  skeleton: React.ReactNode;
  children: React.ReactNode;
  handoffKey?: string | number;
}) {
  return (
    <div className="grid">
      <div
        aria-hidden={!loading}
        className={`col-start-1 row-start-1 transition-all duration-300 ease-out ${
          loading
            ? 'opacity-100 scale-100 pointer-events-auto'
            : 'opacity-0 scale-[0.985] pointer-events-none select-none'
        }`}
      >
        {skeleton}
      </div>
      <div
        key={loading ? 'loading' : String(handoffKey ?? 'ready')}
        aria-hidden={loading}
        className={`col-start-1 row-start-1 transition-all duration-300 ease-out ${
          loading
            ? 'opacity-0 translate-y-2 pointer-events-none'
            : 'opacity-100 translate-y-0 animate-handoff-in'
        }`}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * 23. Tab Pill Glide — sliding measured pill indicator behind any horizontal tab row.
 */
export function TabPillGlide<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  variant = 'olive',
  size = 'md',
  className = '',
}: {
  options: { value: T; label: React.ReactNode }[];
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
  variant?: 'olive' | 'white';
  size?: 'sm' | 'md';
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [pill, setPill] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  useLayoutEffect(() => {
    const activeIdx = options.findIndex((o) => o.value === value);
    const el = btnRefs.current[activeIdx];
    const parent = containerRef.current;
    if (!el || !parent) return;
    setPill({
      left: el.offsetLeft,
      width: el.offsetWidth,
      ready: true,
    });
  }, [value, options.length]);

  useEffect(() => {
    const onResize = () => {
      const activeIdx = options.findIndex((o) => o.value === value);
      const el = btnRefs.current[activeIdx];
      if (!el) return;
      setPill({ left: el.offsetLeft, width: el.offsetWidth, ready: true });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [value, options]);

  const shellClass =
    variant === 'olive'
      ? 'bg-white border border-[#EAE8DE] p-1 rounded-full'
      : 'bg-[#EEF2E2]/85 p-1 rounded-[14px]';
  const pillClass =
    variant === 'olive'
      ? 'bg-[#3B4D14] rounded-full shadow-[0_4px_12px_rgba(59,77,20,0.22)]'
      : 'bg-white border border-[#EAE8DE] rounded-[10px] shadow-[0_2px_8px_rgba(59,77,20,0.08)]';
  const heightClass = size === 'sm' ? 'min-h-[36px] text-[12.5px] px-3' : 'min-h-[40px] text-[13px] px-3.5';

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`relative flex items-center overflow-x-auto no-scrollbar ${shellClass} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-1 bottom-1 left-0 pointer-events-none transition-[transform,width] duration-300 ease-[cubic-bezier(0.22,1.15,0.36,1)] ${pillClass} ${
          pill.ready ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          width: `${pill.width}px`,
          transform: `translateX(${pill.left}px)`,
        }}
      />
      {options.map((opt, idx) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            ref={(node) => {
              btnRefs.current[idx] = node;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`relative z-10 flex-1 ${heightClass} font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 inline-flex items-center justify-center gap-1.5 cursor-pointer ${
              variant === 'olive'
                ? active
                  ? 'text-white'
                  : 'text-[#596246] hover:text-[#1B1C17]'
                : active
                ? 'text-[#3B4D14]'
                : 'text-[#596246] hover:text-[#1B1C17]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * 25. Origin Aware Menu — popover scales & fades outward from the exact trigger corner.
 */
export interface OriginMenuItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  danger?: boolean;
  onSelect: () => void;
}

export function OriginAwareMenu({
  trigger,
  items,
  ariaLabel = 'More options',
  align = 'right',
  direction = 'down',
}: {
  trigger: React.ReactNode;
  items: OriginMenuItem[];
  ariaLabel?: string;
  align?: 'left' | 'right';
  direction?: 'up' | 'down';
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const originClass =
    direction === 'down'
      ? align === 'right'
        ? 'origin-top-right top-[calc(100%+8px)] right-0'
        : 'origin-top-left top-[calc(100%+8px)] left-0'
      : align === 'right'
      ? 'origin-bottom-right bottom-[calc(100%+8px)] right-0'
      : 'origin-bottom-left bottom-[calc(100%+8px)] left-0';

  return (
    <div ref={wrapRef} className="relative inline-flex shrink-0">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="w-10 h-10 rounded-full bg-white border border-[#EAE8DE] flex items-center justify-center text-[#1B1C17] hover:bg-[#EEF2E2] active:scale-95 transition-all cursor-pointer"
      >
        {trigger}
      </button>
      {open && (
        <div
          role="menu"
          className={`absolute z-40 min-w-[208px] rounded-[18px] bg-white border border-[#EAE8DE] p-1.5 shadow-[0_14px_34px_rgba(59,77,20,0.16)] animate-origin-menu ${originClass}`}
        >
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                item.onSelect();
              }}
              className={`w-full px-3 py-2.5 rounded-[12px] flex items-center gap-2.5 text-left text-[13.5px] font-medium transition-colors cursor-pointer ${
                item.danger
                  ? 'text-[#B34B3F] hover:bg-[#FDF1EF]'
                  : 'text-[#1B1C17] hover:bg-[#F1F5E8]'
              }`}
            >
              {item.icon && <span className="shrink-0 opacity-85">{item.icon}</span>}
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * 26. Button to Progress — CTA button morphs into an animated progress fill bar before finishing.
 */
export function ProgressButton({
  label,
  loadingLabel = 'Processing...',
  doneLabel = 'Done',
  durationMs = 850,
  onComplete,
  className = '',
  disabled = false,
}: {
  label: React.ReactNode;
  loadingLabel?: string;
  doneLabel?: string;
  durationMs?: number;
  onComplete: () => void;
  className?: string;
  disabled?: boolean;
}) {
  const [phase, setPhase] = useState<'idle' | 'loading' | 'done'>('idle');
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleClick = () => {
    if (disabled || phase !== 'idle') return;
    setPhase('loading');
    const t1 = window.setTimeout(() => {
      setPhase('done');
      const t2 = window.setTimeout(() => {
        onComplete();
        setPhase('idle');
      }, 320);
      timersRef.current.push(t2);
    }, durationMs);
    timersRef.current.push(t1);
  };

  return (
    <button
      type="button"
      disabled={disabled || phase !== 'idle'}
      onClick={handleClick}
      className={`relative w-full h-[52px] rounded-[16px] text-[15px] font-semibold overflow-hidden transition-all duration-200 active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 ${
        phase === 'loading'
          ? 'bg-[#2C3A0E] text-white'
          : phase === 'done'
          ? 'bg-[#6A7E40] text-white'
          : 'bg-[#3B4D14] text-white hover:bg-[#2F3E0F]'
      } ${className}`}
    >
      {phase === 'loading' && (
        <span
          aria-hidden="true"
          className="animate-btn-progress-fill absolute inset-0 bg-[#6A7E40]/85 pointer-events-none"
          style={{ '--btn-duration': `${durationMs}ms` } as React.CSSProperties}
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-2">
        {phase === 'idle' && label}
        {phase === 'loading' && (
          <>
            <Loader2 className="w-4 h-4 animate-btn-spin" />
            <span>{loadingLabel}</span>
          </>
        )}
        {phase === 'done' && (
          <span className="inline-flex items-center gap-1.5 animate-icon-swap">
            <Check className="w-4 h-4" strokeWidth={2.6} />
            <span>{doneLabel}</span>
          </span>
        )}
      </span>
    </button>
  );
}

/**
 * 27. Hold To Confirm — press-and-hold tactile fill bar for destructive/critical actions.
 */
export function HoldToConfirmButton({
  title,
  subtitle,
  holdHint = 'Hold to confirm',
  icon,
  holdMs = 1100,
  onConfirm,
  variant = 'danger',
  compact = false,
}: {
  title: string;
  subtitle?: string;
  holdHint?: string;
  icon?: React.ReactNode;
  holdMs?: number;
  onConfirm: () => void;
  variant?: 'danger' | 'subtle';
  compact?: boolean;
}) {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [confirmed, setConfirmed] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  const stop = (reset = true) => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setHolding(false);
    if (reset) setProgress(0);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const begin = () => {
    if (holding || confirmed) return;
    setHolding(true);
    startRef.current = performance.now();
    const tick = (now: number) => {
      const pct = Math.min(1, (now - startRef.current) / holdMs);
      setProgress(pct);
      if (pct >= 1) {
        stop(false);
        setConfirmed(true);
        window.setTimeout(() => {
          onConfirm();
          setConfirmed(false);
          setProgress(0);
        }, 220);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  if (compact) {
    return (
      <button
        type="button"
        onPointerDown={begin}
        onPointerUp={() => !confirmed && stop(true)}
        onPointerLeave={() => !confirmed && stop(true)}
        onPointerCancel={() => !confirmed && stop(true)}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            begin();
          }
        }}
        onKeyUp={() => !confirmed && stop(true)}
        aria-label={`${title} (${holdHint})`}
        className="relative overflow-hidden h-9 px-3.5 rounded-full border border-[#EAE8DE] bg-white text-[12.5px] font-medium text-[#596246] hover:border-[#D9786C] select-none touch-none cursor-pointer transition-colors"
      >
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 bg-[#FDF1EF] pointer-events-none"
          style={{
            width: `${Math.round(progress * 100)}%`,
            transition: holding ? 'none' : 'width 200ms ease-out',
          }}
        />
        <span className={`relative z-10 ${holding ? 'text-[#B34B3F] font-semibold' : ''}`}>
          {confirmed ? 'Resetting…' : holding ? 'Keep holding…' : title}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onPointerDown={begin}
      onPointerUp={() => !confirmed && stop(true)}
      onPointerLeave={() => !confirmed && stop(true)}
      onPointerCancel={() => !confirmed && stop(true)}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          begin();
        }
      }}
      onKeyUp={() => !confirmed && stop(true)}
      className={`relative w-full overflow-hidden rounded-[20px] border px-4 py-3.5 flex items-center justify-between gap-3 text-left select-none touch-none cursor-pointer transition-transform ${
        holding ? 'scale-[0.985]' : ''
      } ${
        variant === 'danger'
          ? 'bg-[#FDF1EF] border-[#F4DFDC]'
          : 'bg-white border-[#EAE8DE]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 pointer-events-none ${
          variant === 'danger' ? 'bg-[#D9786C]/28' : 'bg-[#6A7E40]/20'
        }`}
        style={{
          width: `${Math.round(progress * 100)}%`,
          transition: holding ? 'none' : 'width 220ms ease-out',
        }}
      />
      <div className="relative z-10 flex items-center gap-3 min-w-0">
        {icon && (
          <div className="w-10 h-10 rounded-full bg-white text-[#BA1A1A] flex items-center justify-center shrink-0">
            {icon}
          </div>
        )}
        <div className="min-w-0">
          <p className="text-[15px] font-semibold text-[#B34B3F]">{title}</p>
          {subtitle && (
            <p className="text-[12px] text-[#596246] mt-0.5 truncate">
              {confirmed ? 'Erasing & resetting…' : holding ? 'Keep holding to confirm…' : subtitle}
            </p>
          )}
        </div>
      </div>
      <span
        className={`relative z-10 px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 tabular-nums transition-colors ${
          holding
            ? 'bg-[#B34B3F] text-white'
            : 'bg-white/90 border border-[#F4DFDC] text-[#B34B3F]'
        }`}
      >
        {holding ? `${Math.round(progress * 100)}%` : holdHint}
      </span>
    </button>
  );
}

/**
 * 28. Liquid Fill — animated dual-wave SVG vessel filling smoothly to target percentage.
 */
export function LiquidFillGauge({
  percent,
  size = 220,
  impactKey = 0,
  goalPulseKey = 0,
  showSpecular = false,
  showTicks = false,
  children,
}: {
  percent: number;
  size?: number;
  impactKey?: number;
  goalPulseKey?: number;
  showSpecular?: boolean;
  showTicks?: boolean;
  children?: React.ReactNode;
}) {
  const uid = useId().replace(/:/g, '');
  const clamped = Math.max(0, Math.min(100, percent));
  // Translate Y: 100% full -> top near 0%; 0% empty -> bottom near 100%
  const fillTopPct = 100 - clamped * 0.92 - (clamped > 0 ? 4 : -4);
  const outerRingSize = size;
  const innerSize = Math.round(size * 0.84);
  const stroke = size >= 120 ? 10 : 4;
  const r = (outerRingSize - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - clamped / 100);

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: outerRingSize, height: outerRingSize }}
    >
      {/* Celebratory outer halo pulse when daily goal is met */}
      {goalPulseKey > 0 && (
        <span
          key={`goal-halo-${goalPulseKey}`}
          aria-hidden="true"
          className="animate-goal-ring-pulse pointer-events-none absolute inset-0 rounded-full border-2 border-[#6A7E40]"
        />
      )}

      {/* Crisp outer progress ring */}
      <svg
        width={outerRingSize}
        height={outerRingSize}
        className="absolute inset-0 -rotate-90 pointer-events-none"
        aria-hidden="true"
      >
        <circle
          cx={outerRingSize / 2}
          cy={outerRingSize / 2}
          r={r}
          fill="none"
          stroke="#EEF2E2"
          strokeWidth={stroke}
        />
        <circle
          cx={outerRingSize / 2}
          cy={outerRingSize / 2}
          r={r}
          fill="none"
          stroke={clamped >= 100 ? '#3B4D14' : '#6A7E40'}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 680ms cubic-bezier(0.22, 1, 0.36, 1), stroke 300ms ease' }}
        />
      </svg>

      {/* Circular glass vessel with parallax liquid waves */}
      <div
        className="relative rounded-full overflow-hidden bg-gradient-to-b from-[#FAFBF4] to-[#F1F5E8] border border-[#DCE3C7] shadow-[inset_0_5px_16px_rgba(59,77,20,0.08)] flex items-center justify-center"
        style={{ width: innerSize, height: innerSize }}
      >
        {/* Subtle left-wall volumetric tick marks */}
        {showTicks && (
          <svg
            viewBox="0 0 100 100"
            className="pointer-events-none absolute inset-0 w-full h-full z-20"
            aria-hidden="true"
          >
            {[28, 50, 72].map((yPos) => (
              <line
                key={yPos}
                x1="9"
                y1={yPos}
                x2={yPos === 50 ? '15.5' : '13.5'}
                y2={yPos}
                stroke="#3B4D14"
                strokeOpacity="0.22"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            ))}
          </svg>
        )}

        {/* Reactive liquid body that gently sloshes on pour impact */}
        <div
          key={`slosh-${impactKey}`}
          className={`absolute inset-x-[-10%] bottom-0 ${impactKey > 0 ? 'animate-vessel-slosh' : ''}`}
          style={{ height: '100%' }}
          aria-hidden="true"
        >
          <div
            className="absolute inset-x-0 bottom-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              height: '115%',
              transform: `translateY(${fillTopPct}%)`,
            }}
          >
            {/* Back wave */}
            <svg
              viewBox="0 0 240 24"
              preserveAspectRatio="none"
              className="animate-liquid-wave-slow absolute -top-[10px] left-0 w-[200%] h-[18px]"
            >
              <path
                id={`wave-back-${uid}`}
                d="M0 12 Q 30 2, 60 12 T 120 12 T 180 12 T 240 12 V 24 H 0 Z"
                fill="#A9BD6E"
                fillOpacity="0.5"
              />
            </svg>
            {/* Front wave */}
            <svg
              viewBox="0 0 240 24"
              preserveAspectRatio="none"
              className="animate-liquid-wave-fast absolute -top-[8px] left-0 w-[200%] h-[16px]"
            >
              <path
                id={`wave-front-${uid}`}
                d="M0 12 Q 30 22, 60 12 T 120 12 T 180 12 T 240 12 V 24 H 0 Z"
                fill="#6A7E40"
                fillOpacity="0.62"
              />
              <path
                d="M0 12 Q 30 22, 60 12 T 120 12 T 180 12 T 240 12"
                stroke="#F4F8E8"
                strokeOpacity="0.45"
                strokeWidth="1.5"
                fill="none"
              />
            </svg>
            {/* Liquid body gradient */}
            <div className="w-full h-full bg-gradient-to-b from-[#6A7E40]/64 via-[#5D7135]/76 to-[#3B4D14]/88" />
          </div>
        </div>

        {/* Crisp curved specular reflection mimicking apothecary glass */}
        {showSpecular && (
          <svg
            viewBox="0 0 100 100"
            className="pointer-events-none absolute inset-0 w-full h-full z-20"
            aria-hidden="true"
          >
            <path
              d="M21 31 A 35 35 0 0 1 42 15"
              stroke="#FFFFFF"
              strokeOpacity="0.62"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="17.5" cy="39" r="1.8" fill="#FFFFFF" fillOpacity="0.52" />
          </svg>
        )}

        {/* Center frosted readout ensures crisp contrast at any fill level */}
        {children && (
          <div className="relative z-10 flex flex-col items-center justify-center">
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
