import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, CheckCircle2, X } from 'lucide-react';
import { SheetMandalaAccent } from './MandalaBackdrop';
import { SectionInfoButton } from './SectionInfo';

export function Button({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  ariaLabel,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'terracotta';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  disabled?: boolean;
  type?: 'button' | 'submit';
  ariaLabel?: string;
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap shrink-0 rounded-[14px] transition-all duration-150 ease-out active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B4D14] disabled:opacity-45 disabled:pointer-events-none cursor-pointer';
  const sizes = {
    sm: 'min-h-[40px] px-3.5 text-[13px]',
    md: 'min-h-[48px] px-5 text-[15px]',
    lg: 'min-h-[52px] px-6 text-[15px]',
  };
  const variants = {
    primary: 'bg-[#3B4D14] text-white hover:bg-[#2F3E0F]',
    terracotta: 'bg-[#B34B3F] text-white hover:bg-[#9E3F34]',
    secondary: 'bg-[#EEF2E2] text-[#3B4D14] hover:bg-[#E1E8CD]',
    ghost: 'bg-transparent text-[#3B4D14] border border-[#EAE8DE] hover:bg-[#EEF2E2]/70',
    danger: 'bg-[#FDF1EF] text-[#B34B3F] hover:bg-[#F9E3DF]',
  };
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export function Card({
  children,
  className = '',
  onClick,
  tone = 'white',
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  tone?: 'white' | 'ivory' | 'lavender' | 'sage' | 'terracotta' | 'safe';
}) {
  const tones = {
    white: 'bg-[#FFFFFF] border-[#EAE8DE]',
    ivory: 'bg-[#FBFAF1] border-[#EAE8DE]',
    lavender: 'bg-[#EEF2E2] border-[#DCE3C7]',
    sage: 'bg-[#F1F5E8] border-[#E1E8D3]',
    terracotta: 'bg-[#FDF1EF] border-[#F4DFDC]',
    safe: 'bg-[#FCF6E6] border-[#F0E3BF]',
  };
  const hasAllPad = /\bp-(?:\d+|\[)/.test(className);
  const hasXPad = hasAllPad || /\bpx-(?:\d+|\[)/.test(className);
  const hasYPad = hasAllPad || /\bpy-(?:\d+|\[)/.test(className);
  const padClass = `${hasXPad ? '' : 'px-4'} ${hasYPad ? '' : 'py-4'}`.trim();
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`w-full text-left border rounded-[20px] ${padClass} transition-colors duration-150 hover:border-[#D5DBC3] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B4D14] cursor-pointer ${tones[tone]} ${className}`}
      >
        {children}
      </button>
    );
  }
  return (
    <div className={`border rounded-[20px] ${padClass} ${tones[tone]} ${className}`}>
      {children}
    </div>
  );
}

export function ScreenHeader({
  title,
  subtitle,
  onBack,
  right,
  centered = false,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
  centered?: boolean;
}) {
  if (centered) {
    return (
      <div className="flex items-center justify-between gap-3 mb-5">
        <div className="min-w-[44px] shrink-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="w-11 h-11 rounded-full bg-white border border-[#EAE8DE] flex items-center justify-center text-[#1B1C17] hover:bg-[#EEF2E2] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" strokeWidth={1.8} />
            </button>
          )}
        </div>
        <div className="min-w-0 text-center flex-1">
          <h1 className="font-display text-[22px] sm:text-[24px] leading-[28px] sm:leading-[30px] font-bold tracking-[-0.25px] text-[#1B1C17] truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-[12.5px] leading-[17px] text-[#596246] mt-0.5 truncate">
              {subtitle}
            </p>
          )}
        </div>
        <div className="min-w-[44px] shrink-0 flex items-center justify-end gap-2">
          {right}
          <SectionInfoButton size="md" />
        </div>
      </div>
    );
  }
  return (
    <div className="flex items-center justify-between gap-3 mb-6">
      <div className="flex items-center gap-3 min-w-0">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="w-11 h-11 rounded-full bg-white border border-[#EAE8DE] flex items-center justify-center text-[#1B1C17] hover:bg-[#EEF2E2] transition-colors shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" strokeWidth={1.8} />
          </button>
        )}
        <div className="min-w-0">
          <h1 className="font-display text-[22px] sm:text-[24px] leading-[28px] sm:leading-[30px] font-bold tracking-[-0.25px] text-[#1B1C17] truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-[13px] leading-[18px] text-[#596246] mt-0.5 truncate">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      <div className="shrink-0 flex items-center gap-2">
        {right}
        <SectionInfoButton size="md" />
      </div>
    </div>
  );
}

export function ProgressRing({
  size = 64,
  stroke = 6,
  progress,
  color = '#6A7E40',
  trackColor = '#EAE8DE',
  children,
}: {
  size?: number;
  stroke?: number;
  progress: number;
  color?: string;
  trackColor?: string;
  children?: React.ReactNode;
}) {
  const clamped = Math.max(0, Math.min(100, progress));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);
  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 450ms cubic-bezier(0.25, 0.8, 0.25, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  const mountedRef = useRef(false);
  const [animClass, setAnimClass] = useState('');

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    setAnimClass(checked ? 'animate-toggle-squash-on' : 'animate-toggle-squash-off');
  }, [checked]);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="relative min-h-[44px] min-w-[52px] inline-flex items-center justify-end shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B4D14]"
    >
      <span
        className={`w-12 h-7 rounded-full transition-colors duration-250 flex items-center px-1 ${
          checked ? 'bg-[#3B4D14]' : 'bg-[#DAD8CC]'
        }`}
      >
        <span
          className={`w-5 h-5 rounded-full bg-white shadow-[0_1px_3px_rgba(27,28,23,0.18)] ${
            animClass || (checked ? 'translate-x-5' : 'translate-x-0')
          }`}
        />
      </span>
    </button>
  );
}

export function useAnimatedMount(open: boolean, exitMs = 210): {
  rendered: boolean;
  closing: boolean;
} {
  const [rendered, setRendered] = useState(open);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (open) {
      setRendered(true);
      setClosing(false);
      return;
    }
    if (!rendered) return;
    setClosing(true);
    const t = window.setTimeout(() => {
      setRendered(false);
      setClosing(false);
    }, exitMs);
    return () => window.clearTimeout(t);
  }, [open, rendered, exitMs]);

  return { rendered, closing };
}

let activeScrollLocks = 0;
let savedBodyOverflow = '';
let savedHtmlOverflow = '';
let savedBodyPaddingRight = '';

export function useBodyScrollLock(locked: boolean): void {
  useEffect(() => {
    if (!locked) return;
    if (activeScrollLocks === 0) {
      savedBodyOverflow = document.body.style.overflow;
      savedHtmlOverflow = document.documentElement.style.overflow;
      savedBodyPaddingRight = document.body.style.paddingRight;
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      if (scrollbarWidth > 0) {
        document.body.style.paddingRight = `${scrollbarWidth}px`;
      }
    }
    activeScrollLocks += 1;

    return () => {
      activeScrollLocks = Math.max(0, activeScrollLocks - 1);
      if (activeScrollLocks === 0) {
        document.documentElement.style.overflow = savedHtmlOverflow;
        document.body.style.overflow = savedBodyOverflow;
        document.body.style.paddingRight = savedBodyPaddingRight;
      }
    };
  }, [locked]);
}

export function BottomSheet({
  open,
  title,
  subtitle,
  icon,
  tone = 'olive',
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  tone?: 'olive' | 'terracotta';
  onClose: () => void;
  children: React.ReactNode;
}) {
  const { rendered, closing } = useAnimatedMount(open, 210);
  useBodyScrollLock(rendered);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!rendered) return null;

  const isRose = tone === 'terracotta';
  const headerGradient = isRose
    ? 'from-[#FDF1EF] via-[#FFF9F8] to-white/90'
    : 'from-[#F1F5E8] via-[#FAFBF6] to-white/90';
  const accentStrip = isRose
    ? 'from-[#D9786C] via-[#E9A59B] to-[#D9786C]/20'
    : 'from-[#3B4D14] via-[#6A7E40] to-[#9BB05C]/30';
  const iconBadge = isRose
    ? 'bg-white text-[#B34B3F] ring-1 ring-[#F0D5D0] shadow-[0_6px_16px_-6px_rgba(179,75,63,0.28)]'
    : 'bg-white text-[#3B4D14] ring-1 ring-[#DCE3C7] shadow-[0_6px_16px_-6px_rgba(59,77,20,0.24)]';

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end lg:items-center justify-center p-0 lg:p-6 overscroll-none"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Frosted Animated Backdrop */}
      <button
        type="button"
        aria-label="Close dialog backdrop"
        onClick={onClose}
        className={`absolute inset-0 bg-[#1B1C17]/38 touch-none cursor-pointer ${
          closing ? 'animate-backdrop-out' : 'animate-backdrop-in'
        }`}
      />

      {/* Elevated Botanical Sheet / Dialog */}
      <div
        className={`relative z-10 w-full max-w-[490px] bg-gradient-to-b from-white via-white to-[#FBFAF1] rounded-t-[30px] lg:rounded-[30px] ring-1 ring-[#EAE8DE] border border-white/80 shadow-[0_28px_72px_-16px_rgba(27,28,23,0.3),0_8px_24px_-8px_rgba(59,77,20,0.12)] max-h-[88dvh] flex flex-col overflow-hidden ${
          closing ? 'animate-dialog-out' : 'animate-dialog-in'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className={`relative z-10 h-[3px] w-full bg-gradient-to-r ${accentStrip} shrink-0`}
        />
        <SheetMandalaAccent />

        <div
          className={`relative z-10 pt-3 px-5 sm:px-6 pb-4 bg-gradient-to-b ${headerGradient} border-b border-[#EAE8DE]/80 shrink-0`}
        >
          <div className="w-11 h-1.5 rounded-full bg-[#DCDAC9]/90 mx-auto mb-3.5 lg:hidden" />
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              {icon && (
                <div
                  className={`w-11 h-11 rounded-[14px] flex items-center justify-center shrink-0 animate-icon-swap ${iconBadge}`}
                >
                  {icon}
                </div>
              )}
              <div className="min-w-0">
                <h2 className="font-display text-[22px] leading-[27px] font-bold tracking-[-0.2px] text-[#1B1C17] truncate">
                  {title}
                </h2>
                {subtitle && (
                  <p className="text-[12.5px] leading-[17px] text-[#596246] mt-0.5 truncate tabular-nums">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="w-10 h-10 -mr-1 rounded-full bg-white/90 border border-[#EAE8DE] flex items-center justify-center text-[#596246] hover:bg-[#EEF2E2] hover:text-[#1B1C17] hover:rotate-90 active:scale-90 transition-all duration-250 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B4D14]"
            >
              <X className="w-4 h-4" strokeWidth={2.2} />
            </button>
          </div>
        </div>

        <div className="relative z-10 px-5 sm:px-6 py-5 overflow-y-auto overscroll-contain pb-safe">
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}

export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [pill, setPill] = useState({ left: 0, width: 0, ready: false });

  useLayoutEffect(() => {
    const idx = options.findIndex((o) => o.value === value);
    const el = tabRefs.current[idx];
    if (!el) return;
    setPill({ left: el.offsetLeft, width: el.offsetWidth, ready: true });
  }, [value, options.length]);

  useEffect(() => {
    const onResize = () => {
      const idx = options.findIndex((o) => o.value === value);
      const el = tabRefs.current[idx];
      if (!el) return;
      setPill({ left: el.offsetLeft, width: el.offsetWidth, ready: true });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [value, options]);

  return (
    <div
      ref={wrapRef}
      role="tablist"
      aria-label={ariaLabel}
      className="relative flex items-center gap-1 p-1 bg-[#EEF2E2]/80 rounded-[14px] overflow-x-auto no-scrollbar"
    >
      <span
        aria-hidden="true"
        className={`absolute top-1 bottom-1 left-0 bg-white border border-[#EAE8DE] rounded-[10px] shadow-[0_2px_8px_rgba(59,77,20,0.08)] pointer-events-none transition-[transform,width] duration-300 ease-[cubic-bezier(0.22,1.15,0.36,1)] ${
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
              tabRefs.current[idx] = node;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`relative z-10 flex-1 min-h-[40px] px-3.5 rounded-[10px] text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer ${
              active ? 'text-[#3B4D14] font-semibold' : 'text-[#596246] hover:text-[#1B1C17]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-[#EEF2E2] text-[#3B4D14] text-[13px] font-medium text-center p-4 ${className}`}
      >
        {fallbackTitle}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return createPortal(
    <div
      key={message}
      role="status"
      aria-live="polite"
      className="fixed bottom-[94px] lg:bottom-6 left-1/2 z-[80] min-w-[210px] max-w-[90vw] rounded-[16px] bg-[#1B1C17] text-white shadow-float-sheet overflow-hidden animate-toast-slide"
    >
      <div className="px-4 py-3 flex items-center gap-2.5">
        <span className="w-5 h-5 rounded-full bg-[#6A7E40] text-white flex items-center justify-center shrink-0 animate-icon-swap">
          <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.5} />
        </span>
        <span className="text-[13px] font-medium whitespace-nowrap truncate">{message}</span>
      </div>
      <div className="h-[2.5px] w-full bg-white/15">
        <div className="h-full bg-[#9BB05C] animate-toast-progress" />
      </div>
    </div>,
    document.body
  );
}
