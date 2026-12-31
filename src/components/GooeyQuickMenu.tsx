import { createPortal } from 'react-dom';
import {
  Baby,
  Briefcase,
  Droplet,
  FilePenLine,
  Flower2,
  HeartPulse,
  PartyPopper,
  Plus,
  SlidersHorizontal,
  Smile,
  Users,
  X,
} from 'lucide-react';
import type { JourneyMode, ScreenId } from '../app/types';
import { getRoleCapabilities, type RoleQuickAction } from '../core/roleCapabilities';
import { IconSwap } from './Motion';

interface GooeyQuickMenuProps {
  mode: JourneyMode;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  onSelectScreen?: (screen: ScreenId) => void;
  onQuickKick: () => void;
  onQuickWater: () => void;
  onQuickDiary: () => void;
  onOpenFullSheet: () => void;
}

const FAN_OFFSETS = [
  { x: -100, y: -74, delay: 0 },
  { x: -36, y: -112, delay: 40 },
  { x: 36, y: -112, delay: 80 },
  { x: 100, y: -74, delay: 120 },
] as const;

function renderActionIcon(id: RoleQuickAction['id']) {
  switch (id) {
    case 'kick':
      return <HeartPulse className="w-[18px] h-[18px]" />;
    case 'water':
      return <Droplet className="w-[18px] h-[18px]" />;
    case 'period':
      return <Flower2 className="w-[18px] h-[18px]" />;
    case 'baby':
      return <Baby className="w-[18px] h-[18px]" />;
    case 'mood':
      return <Smile className="w-[18px] h-[18px]" />;
    case 'checklist':
      return <Briefcase className="w-[18px] h-[18px]" />;
    case 'sync':
      return <Users className="w-[18px] h-[18px]" />;
    case 'diary':
      return <FilePenLine className="w-[18px] h-[18px]" />;
    case 'sheet':
    default:
      return <SlidersHorizontal className="w-[18px] h-[18px]" />;
  }
}

/**
 * 5. Gooey Menu — real SVG feGaussianBlur + feColorMatrix metaball fan-out
 * anchored above the centered mobile navigation FAB, dynamically scoped to the active role.
 */
export function GooeyQuickMenu({
  mode,
  open,
  onToggle,
  onClose,
  onSelectScreen,
  onQuickKick,
  onQuickWater,
  onQuickDiary,
  onOpenFullSheet,
}: GooeyQuickMenuProps) {
  const roleCfg = getRoleCapabilities(mode);

  const actions = roleCfg.gooeyActions.map((act, idx) => {
    const pos = FAN_OFFSETS[idx] ?? FAN_OFFSETS[3];
    const icon =
      mode === 'partner' && act.id === 'diary' ? (
        <PartyPopper className="w-[18px] h-[18px]" />
      ) : (
        renderActionIcon(act.id)
      );

    return {
      id: `${mode}-${act.id}`,
      label: act.label,
      icon,
      x: pos.x,
      y: pos.y,
      delay: pos.delay,
      onClick: () => {
        onClose();
        if (act.id === 'sheet') {
          onOpenFullSheet();
          return;
        }
        if (act.id === 'kick') {
          onQuickKick();
          return;
        }
        if (act.id === 'water') {
          onQuickWater();
          return;
        }
        if (act.id === 'diary' && !act.targetScreen) {
          onQuickDiary();
          return;
        }
        if (act.targetScreen && onSelectScreen) {
          onSelectScreen(act.targetScreen);
          return;
        }
        onOpenFullSheet();
      },
    };
  });

  return (
    <>
      {/* Hidden SVG filter defining the liquid metaball goo effect */}
      <svg aria-hidden="true" className="absolute w-0 h-0 pointer-events-none">
        <defs>
          <filter id="kidzit-goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      {/* Portal backdrop outside the blurred nav container so it dims the full viewport cleanly */}
      {open &&
        createPortal(
          <button
            type="button"
            aria-label="Close quick menu"
            onClick={onClose}
            className="lg:hidden fixed inset-0 z-30 bg-[#1B1C17]/28 animate-fade-in cursor-pointer"
          />,
          document.body
        )}

      <div className="relative -mt-5 flex items-center justify-center">
        {/* Gooey blob layer (pure solid circles for liquid metaball stretch) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute w-[46px] h-[46px] flex items-center justify-center"
          style={{ filter: 'url(#kidzit-goo)' }}
        >
          {actions.map((act) => (
            <span
              key={`blob-${act.id}`}
              style={{
                transform: open
                  ? `translate(${act.x}px, ${act.y}px) scale(1)`
                  : 'translate(0px, 0px) scale(0.4)',
                transitionDelay: `${open ? act.delay : 0}ms`,
              }}
              className="absolute w-[48px] h-[48px] rounded-full bg-[#3B4D14] transition-transform duration-350 ease-[cubic-bezier(0.22,1.35,0.36,1)]"
            />
          ))}
          <span className="w-[46px] h-[46px] rounded-full bg-[#3B4D14]" />
        </div>

        {/* Crisp interactive radial icons & labels */}
        {actions.map((act) => (
          <button
            key={act.id}
            type="button"
            tabIndex={open ? 0 : -1}
            aria-label={`Quick ${act.label}`}
            onClick={act.onClick}
            style={{
              transform: open
                ? `translate(${act.x}px, ${act.y}px) scale(1)`
                : 'translate(0px, 0px) scale(0.3)',
              opacity: open ? 1 : 0,
              transitionDelay: `${open ? act.delay + 20 : 0}ms`,
            }}
            className={`absolute z-10 w-[48px] h-[48px] rounded-full text-white flex flex-col items-center justify-center transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1.25,0.36,1)] cursor-pointer ${
              open ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            {act.icon}
            <span className="absolute -bottom-[19px] px-2 py-0.5 rounded-full bg-[#1B1C17]/88 text-[10px] font-semibold text-white whitespace-nowrap shadow-sm">
              {act.label}
            </span>
          </button>
        ))}

        {/* Primary centered FAB trigger */}
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-label={open ? 'Close quick actions' : 'Open quick actions'}
          className="relative z-20 w-[54px] h-[54px] rounded-full bg-[#3B4D14] text-white shadow-float-plum flex items-center justify-center border-4 border-white hover:bg-[#2F3E0F] transition-colors cursor-pointer"
        >
          <IconSwap swapKey={open}>
            {open ? <X className="w-6 h-6" strokeWidth={2.2} /> : <Plus className="w-6 h-6" strokeWidth={2.2} />}
          </IconSwap>
        </button>
      </div>
    </>
  );
}
