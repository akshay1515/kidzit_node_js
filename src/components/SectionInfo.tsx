import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { BookOpen, Info, Sparkles, X } from 'lucide-react';
import { createPortal } from 'react-dom';
import type { JourneyMode, ScreenId } from '../app/types';
import { getSectionInfo, type SectionInfoItem } from '../core/sectionInfo';

interface SectionInfoContextValue {
  screen: ScreenId;
  mode: JourneyMode;
  info: SectionInfoItem | null;
  openInfo: () => void;
}

const SectionInfoContext = createContext<SectionInfoContextValue | null>(null);

/**
 * Provides the active screen's info guide to ScreenHeader and page headers
 * without duplicating modal state in every view.
 */
export function SectionInfoProvider({
  screen,
  mode,
  children,
}: {
  screen: ScreenId;
  mode: JourneyMode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const info = getSectionInfo(screen, mode);

  useEffect(() => {
    setOpen(false);
  }, [screen, mode]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const openInfo = useCallback(() => {
    if (info) setOpen(true);
  }, [info]);

  return (
    <SectionInfoContext.Provider value={{ screen, mode, info, openInfo }}>
      {children}
      {open && info && (
        <SectionInfoDialog info={info} onClose={() => setOpen(false)} />
      )}
    </SectionInfoContext.Provider>
  );
}

/**
 * Compact circular Info icon button styled for The KidzIt botanical headers.
 */
export function SectionInfoButton({
  size = 'md',
  className = '',
}: {
  size?: 'sm' | 'md';
  className?: string;
}) {
  const ctx = useContext(SectionInfoContext);
  if (!ctx?.info) return null;

  const sizeClass = size === 'sm' ? 'w-9 h-9' : 'w-10 h-10';
  const iconClass = size === 'sm' ? 'w-[18px] h-[18px]' : 'w-[19px] h-[19px]';

  return (
    <button
      type="button"
      onClick={ctx.openInfo}
      aria-label={`About ${ctx.info.title}`}
      title={`How to use ${ctx.info.title}`}
      className={`${sizeClass} rounded-full flex items-center justify-center text-[#596246] hover:text-[#3B4D14] hover:bg-[#EEF2E2]/65 active:scale-95 transition-all shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B4D14] ${className}`}
    >
      <Info className={iconClass} strokeWidth={1.9} />
    </button>
  );
}

/**
 * Calm editorial sheet/modal displaying what the section is for,
 * step-by-step "How to use" instructions, and an optional helpful tip.
 */
function SectionInfoDialog({
  info,
  onClose,
}: {
  info: SectionInfoItem;
  onClose: () => void;
}) {
  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="section-info-title"
    >
      <div
        className="absolute inset-0 bg-[#1B1C17]/38 animate-fade-in"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-[460px] bg-[#FBFAF1] border border-[#EAE8DE] rounded-t-[28px] sm:rounded-[28px] p-5 sm:p-6 shadow-[0_24px_60px_rgba(27,28,23,0.18)] max-h-[88dvh] overflow-y-auto animate-sheet-in">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-[14px] bg-[#EEF2E2] text-[#3B4D14] flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" strokeWidth={1.85} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-[0.06em] uppercase text-[#596246]">
                {info.category}
              </p>
              <h2
                id="section-info-title"
                className="font-display text-[22px] leading-[27px] font-bold text-[#1B1C17] truncate"
              >
                {info.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close feature guide"
            className="w-10 h-10 rounded-full bg-white border border-[#EAE8DE] flex items-center justify-center text-[#596246] hover:bg-[#EEF2E2] hover:text-[#1B1C17] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        {/* Summary */}
        <p className="mt-4 text-[14.5px] leading-[22px] text-[#3F4535]">
          {info.summary}
        </p>

        {/* How to use steps */}
        <div className="mt-5 pt-4 border-t border-[#EAE8DE]">
          <p className="text-[12px] font-semibold tracking-[0.05em] uppercase text-[#596246] mb-3">
            How to use
          </p>
          <ol className="space-y-2.5">
            {info.howToUse.map((step, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#EEF2E2] text-[#3B4D14] text-[12px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                  {idx + 1}
                </span>
                <span className="text-[13.5px] leading-[20px] text-[#1B1C17]">
                  {step}
                </span>
              </li>
            ))}
          </ol>
        </div>

        {/* Helpful Tip */}
        {info.tip && (
          <div className="mt-5 rounded-[16px] bg-[#EEF2E2]/80 border border-[#DDE4C8] px-4 py-3 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-[#3B4D14] shrink-0 mt-0.5" strokeWidth={2} />
            <p className="text-[12.5px] leading-[18.5px] text-[#3B4D14]">
              <span className="font-semibold">Tip: </span>
              {info.tip}
            </p>
          </div>
        )}

        {/* Primary Dismiss */}
        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full h-[48px] rounded-[14px] bg-[#3B4D14] text-white text-[14.5px] font-semibold hover:bg-[#2F3E0F] transition-colors cursor-pointer"
        >
          Got it
        </button>
      </div>
    </div>,
    document.body
  );
}
