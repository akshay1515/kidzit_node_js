import { useState } from 'react';
import { ArrowLeft, ArrowRight, Baby, Check, Flower2, Heart } from 'lucide-react';
import type { JourneyMode, ScreenId, UserRole } from '../../app/types';
import { AppAssets } from '../../core/assets';
import { calculateLmpFromDueDate, calculatePregnancyFromLmp } from '../../core/calculations';
import { TODAY_ISO } from '../../core/seedData';
import { KidzItMark } from '../../components/KidzItMark';
import { MandalaBackdrop } from '../../components/MandalaBackdrop';
import { Button, Card, SafeImage, SegmentedTabs } from '../../components/ui';

interface OnboardingFlowProps {
  screen: ScreenId;
  initialPhone: string;
  initialRole: UserRole;
  initialMode: JourneyMode;
  initialLmp: string;
  initialDue: string;
  onNavigate: (next: ScreenId) => void;
  onCompleteSetup: (payload: {
    phone: string;
    role: UserRole;
    mode: JourneyMode;
    lmpDate: string;
    dueDate: string;
  }) => void;
  onToast: (msg: string) => void;
}

const SLIDES = [
  {
    title: 'Daily updates\nfrom the womb',
    body: 'Gentle audio & video baby growth updates crafted for both expectant mothers and fathers.',
  },
  {
    title: 'Every tracker in\none quiet place',
    body: 'Log hydration, baby kicks, contractions, vitals, and doctor visits without clutter or noisy ads.',
  },
  {
    title: 'Designed for\nboth parents',
    body: 'Share appointments, hospital bag progress, and supportive daily prompts with your partner effortlessly.',
  },
];

const JOURNEY_OPTIONS = [
  {
    id: 'cycle' as const,
    title: 'Tracking my cycle',
    body: 'Understand fertile days, ovulation peak, and period history.',
    badge: 'Cycle care',
    icon: Flower2,
    highlights: ['Fertile window', 'Ovulation peak', 'Daily check-ins'],
    selectedBg: 'bg-[#FDF5F3]',
    selectedBorder: 'border-[#D9786C]',
    selectedShadow: 'shadow-[0_12px_28px_rgba(217,120,108,0.14)]',
    iconBg: 'bg-[#FBE7E3]',
    iconActiveBg: 'bg-[#D9786C]',
    iconColor: 'text-[#B34B3F]',
    ringColor: 'bg-[#D9786C]/35',
    badgeBg: 'bg-[#FBE7E3] text-[#B34B3F]',
    checkBg: 'bg-[#B34B3F] border-[#B34B3F]',
    dotColor: 'bg-[#D9786C]',
    glowStyle: 'bg-[radial-gradient(circle_at_92%_18%,rgba(217,120,108,0.16),transparent_60%)]',
  },
  {
    id: 'pregnancy' as const,
    title: 'I am pregnant',
    body: 'Follow weekly milestones, kick counts, water, and birth prep.',
    badge: 'Most popular',
    icon: Heart,
    highlights: ['Weekly growth', 'Kick & water logs', 'Birth prep'],
    selectedBg: 'bg-[#F1F5E8]',
    selectedBorder: 'border-[#3B4D14]',
    selectedShadow: 'shadow-[0_12px_28px_rgba(59,77,20,0.13)]',
    iconBg: 'bg-[#E5ECD4]',
    iconActiveBg: 'bg-[#3B4D14]',
    iconColor: 'text-[#3B4D14]',
    ringColor: 'bg-[#6A7E40]/35',
    badgeBg: 'bg-[#E3EBC9] text-[#3B4D14]',
    checkBg: 'bg-[#3B4D14] border-[#3B4D14]',
    dotColor: 'bg-[#6A7E40]',
    glowStyle: 'bg-[radial-gradient(circle_at_92%_18%,rgba(106,126,64,0.18),transparent_60%)]',
  },
  {
    id: 'postpartum' as const,
    title: 'Baby has arrived',
    body: 'Track feeds, diapers, sleep, vaccines, and mom recovery.',
    badge: 'Fourth trimester',
    icon: Baby,
    highlights: ['Feeds & sleep', 'Vaccine schedule', 'Mom recovery'],
    selectedBg: 'bg-[#FCF6E8]',
    selectedBorder: 'border-[#C4923B]',
    selectedShadow: 'shadow-[0_12px_28px_rgba(196,146,59,0.14)]',
    iconBg: 'bg-[#F5E8C8]',
    iconActiveBg: 'bg-[#B5822D]',
    iconColor: 'text-[#8C6220]',
    ringColor: 'bg-[#C4923B]/35',
    badgeBg: 'bg-[#F5E8C8] text-[#8C6220]',
    checkBg: 'bg-[#B5822D] border-[#B5822D]',
    dotColor: 'bg-[#C4923B]',
    glowStyle: 'bg-[radial-gradient(circle_at_92%_18%,rgba(196,146,59,0.16),transparent_60%)]',
  },
] as const;

export function OnboardingFlow({
  screen,
  initialPhone,
  initialRole,
  initialMode,
  initialLmp,
  initialDue,
  onNavigate,
  onCompleteSetup,
  onToast,
}: OnboardingFlowProps) {
  const [slide, setSlide] = useState(0);
  const [phone, setPhone] = useState(initialPhone.replace('+91 ', ''));
  const [otp, setOtp] = useState('482915');
  const [role, setRole] = useState<UserRole>(initialRole);
  const [mode, setMode] = useState<JourneyMode>(initialMode === 'partner' ? 'pregnancy' : initialMode);
  const [dateInputType, setDateInputType] = useState<'lmp' | 'due'>('lmp');
  const [lmpDate, setLmpDate] = useState(initialLmp);
  const [dueDate, setDueDate] = useState(initialDue);

  const computedLmp = dateInputType === 'lmp' ? lmpDate : calculateLmpFromDueDate(dueDate);
  const progress = calculatePregnancyFromLmp(computedLmp, TODAY_ISO);

  if (screen === 'splash') {
    return (
      <div className="relative min-h-screen overflow-hidden flex flex-col items-center justify-between px-6 py-10">
        <MandalaBackdrop />
        <div className="relative z-10 w-full max-w-[420px] flex justify-end">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="min-h-[40px] px-2 text-[13px] font-medium text-[#596246] hover:text-[#3B4D14] cursor-pointer"
          >
            Skip to preview
          </button>
        </div>

        <div className="relative z-10 flex flex-col items-center text-center animate-fade-in">
          <div className="w-[104px] h-[104px] rounded-full bg-white border border-[#EAE8DE] shadow-[0_8px_28px_rgba(59,77,20,0.08)] flex items-center justify-center">
            <KidzItMark size={46} />
          </div>
          <h1 className="font-display text-[36px] leading-[42px] font-bold tracking-[-0.5px] text-[#1B1C17] mt-6">
            The KidzIt
          </h1>
          <p className="text-[15px] leading-[22px] text-[#596246] mt-2">
            Every day, closer to your little one
          </p>
        </div>

        <div className="w-full max-w-[400px] flex flex-col items-center gap-3 pb-safe">
          <Button
            onClick={() => onNavigate('onboarding')}
            className="w-full h-[54px] rounded-[16px] text-[16px]"
          >
            <span>Get Started</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
          <p className="text-[12px] text-[#596246]">Preparing your calm space</p>
        </div>
      </div>
    );
  }

  if (screen === 'onboarding') {
    return (
      <div className="relative min-h-screen overflow-hidden flex flex-col items-center px-5 py-6">
        <MandalaBackdrop />
        <div className="relative z-10 w-full max-w-[420px] flex-1 flex flex-col justify-between animate-fade-in">
          <div className="flex items-center justify-between min-h-[44px]">
            <div className="flex items-center gap-2" aria-label={`Slide ${slide + 1} of 3`}>
              {SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Go to slide ${idx + 1}`}
                  onClick={() => setSlide(idx)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === slide ? 'w-7 bg-[#3B4D14]' : 'w-2 bg-[#DDE3CC]'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="min-h-[44px] px-2 text-[14px] font-medium text-[#596246] hover:text-[#3B4D14] cursor-pointer"
            >
              Skip
            </button>
          </div>

          <div className="my-8 flex flex-col items-center text-center">
            <div className="w-full rounded-[28px] bg-white border border-[#EAE8DE] p-2.5 mb-8">
              <div className="rounded-[22px] overflow-hidden bg-[#FBFAF1] aspect-[4/3]">
                <SafeImage
                  src={AppAssets.onboardingParents}
                  alt="Expectant parents embracing peacefully"
                  fallbackTitle="The KidzIt"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <h1 className="font-display text-[32px] leading-[38px] font-semibold tracking-[-0.4px] text-[#1B1C17] whitespace-pre-line">
              {SLIDES[slide].title}
            </h1>
            <p className="text-[15px] leading-[22px] text-[#596246] mt-3 max-w-[310px]">
              {SLIDES[slide].body}
            </p>
          </div>

          <div className="flex gap-3 pb-safe">
            {slide > 0 && (
              <Button
                variant="secondary"
                className="h-[54px] px-5 rounded-[16px]"
                onClick={() => setSlide(slide - 1)}
              >
                Back
              </Button>
            )}
            <Button
              className="flex-1 h-[54px] rounded-[16px] text-[16px]"
              onClick={() => {
                if (slide < SLIDES.length - 1) setSlide(slide + 1);
                else onNavigate('login');
              }}
            >
              {slide < SLIDES.length - 1 ? 'Continue' : 'Get Started'}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (screen === 'login') {
    return (
      <div className="relative min-h-screen overflow-hidden flex flex-col items-center px-5 py-10">
        <MandalaBackdrop />
        <div className="relative z-10 w-full max-w-[420px] flex-1 flex flex-col justify-between animate-fade-in">
          <div className="pt-4 lg:pt-10 lg:bg-white lg:border lg:border-[#EAE8DE] lg:rounded-[28px] lg:p-8">
            <div className="w-[54px] h-[54px] rounded-full bg-[#EEF2E2] text-[#3B4D14] flex items-center justify-center mb-6">
              <Heart className="w-6 h-6" strokeWidth={1.8} />
            </div>

            <h1 className="font-display text-[32px] leading-[38px] font-bold tracking-[-0.4px] text-[#1B1C17]">
              Welcome back
            </h1>
            <p className="text-[15px] leading-[22px] text-[#596246] mt-2.5">
              Enter your mobile number to sign in or start your family companion space.
            </p>

            <div className="mt-8">
              <label htmlFor="kidzit-phone" className="block text-[13px] font-medium text-[#1B1C17] mb-2">
                Mobile number
              </label>
              <div className="flex items-center gap-2.5">
                <div className="h-[52px] px-4 rounded-[14px] border border-[#EAE8DE] bg-white flex items-center gap-1.5 text-[15px] font-medium text-[#1B1C17] tabular-nums shrink-0">
                  <span>+91</span>
                </div>
                <input
                  id="kidzit-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98765 43210"
                  className="flex-1 min-w-0 h-[52px] px-4 rounded-[14px] border border-[#EAE8DE] bg-white text-[15px] text-[#1B1C17] placeholder:text-[#76786B] tabular-nums focus:outline-none focus:border-[#3B4D14]"
                />
              </div>
              <p className="text-[12px] leading-[17px] text-[#596246] mt-2.5">
                We’ll send a 6-digit verification code via SMS. Standard rates may apply.
              </p>
            </div>

            <Button
              className="w-full h-[54px] rounded-[16px] text-[16px] mt-7"
              onClick={() => {
                onToast('Verification code ready for preview');
                onNavigate('otp');
              }}
            >
              Send OTP
            </Button>
          </div>

          <div className="pt-8 text-center text-[12px] leading-[18px] text-[#596246] pb-safe">
            <p>By continuing, you agree to our</p>
            <p className="mt-0.5">
              <button
                type="button"
                onClick={() => onToast('Terms of Service preview')}
                className="underline text-[#3B4D14] hover:text-[#1B1C17] cursor-pointer"
              >
                Terms of Service
              </button>
              {' & '}
              <button
                type="button"
                onClick={() => onToast('Privacy Policy preview')}
                className="underline text-[#3B4D14] hover:text-[#1B1C17] cursor-pointer"
              >
                Privacy Policy
              </button>
              .
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden flex items-center justify-center p-4 lg:p-8">
      <MandalaBackdrop />
      <div className="relative z-10 w-full max-w-[460px] animate-fade-in">
        {screen === 'otp' && (
          <div className="bg-white border border-[#EAE8DE] rounded-[24px] p-6">
            <button
              type="button"
              onClick={() => onNavigate('login')}
              aria-label="Go back"
              className="min-h-[44px] min-w-[44px] -ml-2 mb-3 flex items-center justify-center rounded-full hover:bg-[#EEF2E2] cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5 text-[#1B1C17]" />
            </button>
            <h1 className="font-display text-[26px] leading-[32px] font-semibold text-[#1B1C17]">
              Verify your number
            </h1>
            <p className="text-[15px] text-[#596246] mt-2 tabular-nums">
              Enter the 6-digit code sent to +91 {phone || '98765 43210'}
            </p>

            <div className="mt-6">
              <label htmlFor="kidzit-otp" className="block text-[13px] font-medium text-[#1B1C17] mb-2">
                One-time passcode
              </label>
              <input
                id="kidzit-otp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full h-[54px] px-4 rounded-[12px] border border-[#3B4D14] bg-[#FBFAF1] text-center tracking-[0.55em] text-[20px] font-semibold text-[#1B1C17] tabular-nums focus:outline-none"
              />
              <div className="mt-3 flex items-center justify-between text-[13px]">
                <span className="text-[#596246] tabular-nums">Resend code in 0:28</span>
                <button
                  type="button"
                  onClick={() => onToast('Preview code resent: 482915')}
                  className="text-[#3B4D14] font-medium cursor-pointer"
                >
                  Resend now
                </button>
              </div>
            </div>

            <Button className="w-full mt-6 h-[52px] rounded-[16px]" onClick={() => onNavigate('setup_role')}>
              Verify &amp; continue
            </Button>
          </div>
        )}

        {screen === 'setup_role' && (
          <div className="bg-white border border-[#EAE8DE] rounded-[24px] p-6">
            <div className="h-1.5 w-full bg-[#EEF2E2] rounded-full overflow-hidden mb-5">
              <div className="h-full w-1/3 bg-[#3B4D14] rounded-full" />
            </div>
            <p className="text-[12px] font-medium text-[#596246] tabular-nums">Step 1 of 3</p>
            <h1 className="font-display text-[26px] leading-[32px] font-semibold text-[#1B1C17] mt-1">
              Who is joining The KidzIt?
            </h1>

            <div className="grid grid-cols-2 gap-3 mt-6">
              {(
                [
                  { id: 'mother', title: 'Mom-to-be', img: AppAssets.roleMom },
                  { id: 'father', title: 'Dad-to-be', img: AppAssets.roleDad },
                ] as const
              ).map((item) => {
                const selected = role === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setRole(item.id)}
                    className={`p-3 rounded-[20px] border text-center transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#EEF2E2] border-[#3B4D14]'
                        : 'bg-white border-[#EAE8DE] hover:border-[#D5DBC3]'
                    }`}
                  >
                    <div className="aspect-square rounded-[14px] overflow-hidden bg-[#FBFAF1] mb-3">
                      <SafeImage
                        src={item.img}
                        alt={item.title}
                        fallbackTitle={item.title}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="flex items-center justify-center gap-1.5">
                      {selected && <Check className="w-4 h-4 text-[#3B4D14]" />}
                      <span className="text-[15px] font-semibold text-[#1B1C17]">{item.title}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <Button
              className="w-full mt-6 h-[52px] rounded-[16px]"
              onClick={() => {
                if (role === 'father') {
                  onCompleteSetup({
                    phone: `+91 ${phone || '98765 43210'}`,
                    role: 'father',
                    mode: 'partner',
                    lmpDate,
                    dueDate,
                  });
                } else {
                  onNavigate('setup_mode');
                }
              }}
            >
              Continue
            </Button>
          </div>
        )}

        {screen === 'setup_mode' && (
          <div className="bg-white/95 border border-[#EAE8DE] rounded-[28px] p-5 sm:p-7 shadow-[0_12px_36px_rgba(27,28,23,0.05)] animate-fade-in">
            {/* Animated step indicator */}
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-1.5 flex-1">
                <div className="h-1.5 flex-1 rounded-full bg-[#3B4D14]" />
                <div className="h-1.5 flex-1 rounded-full bg-[#EEF2E2] overflow-hidden">
                  <div className="h-full w-full rounded-full bg-[#3B4D14] animate-journey-step2-fill" />
                </div>
                <div className="h-1.5 flex-1 rounded-full bg-[#EEF2E2]" />
              </div>
              <span className="text-[11.5px] font-semibold tracking-[0.04em] uppercase text-[#596246] tabular-nums shrink-0">
                Step 2 of 3
              </span>
            </div>

            <div className="mt-2">
              <h1 className="font-display text-[28px] leading-[33px] font-bold tracking-[-0.35px] text-[#1B1C17]">
                Where are you in your journey?
              </h1>
              <p className="text-[14px] leading-[20px] text-[#596246] mt-1.5">
                We’ll shape your dashboard, trackers, and milestones around your stage.
              </p>
            </div>

            <div
              role="radiogroup"
              aria-label="Choose your journey stage"
              className="space-y-3 mt-6"
            >
              {JOURNEY_OPTIONS.map((item, idx) => {
                const selected = mode === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setMode(item.id)}
                    style={{ animationDelay: `${idx * 85}ms` }}
                    className={`animate-journey-card-in group relative w-full text-left rounded-[22px] border p-4 overflow-hidden transition-[background-color,border-color,box-shadow,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B4D14] ${
                      selected
                        ? `${item.selectedBg} ${item.selectedBorder} ${item.selectedShadow} border-[1.5px] -translate-y-0.5`
                        : 'bg-[#FBFAF1]/65 border-[#EAE8DE] hover:bg-white hover:border-[#D5DBC3] hover:-translate-y-0.5'
                    }`}
                  >
                    {/* Soft ambient radial wash when selected */}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 transition-opacity duration-400 ${item.glowStyle} ${
                        selected ? 'opacity-100' : 'opacity-0'
                      }`}
                    />

                    <div className="relative flex items-start gap-3.5">
                      {/* Icon medallion with subtle pulse on selection */}
                      <div className="relative shrink-0 mt-0.5">
                        {selected && (
                          <span
                            key={`pulse-${item.id}`}
                            aria-hidden="true"
                            className={`animate-journey-ring-pulse absolute inset-0 rounded-[16px] ${item.ringColor}`}
                          />
                        )}
                        <div
                          key={selected ? `icon-on-${item.id}` : `icon-off-${item.id}`}
                          className={`relative w-12 h-12 rounded-[16px] flex items-center justify-center transition-colors duration-300 ${
                            selected
                              ? `${item.iconActiveBg} text-white animate-journey-icon-pop`
                              : `${item.iconBg} ${item.iconColor} group-hover:scale-105 transition-transform`
                          }`}
                        >
                          <Icon className="w-[22px] h-[22px]" strokeWidth={1.9} />
                        </div>
                      </div>

                      {/* Title, badge, description */}
                      <div className="flex-1 min-w-0 pt-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[16.5px] leading-[21px] font-semibold text-[#1B1C17]">
                            {item.title}
                          </span>
                          <span
                            className={`text-[10.5px] font-semibold leading-none px-2 py-1 rounded-full transition-colors duration-200 ${
                              selected ? item.badgeBg : 'bg-[#EFEFE6] text-[#596246]'
                            }`}
                          >
                            {item.badge}
                          </span>
                        </div>
                        <p className="text-[13px] leading-[19px] text-[#596246] mt-1">
                          {item.body}
                        </p>
                      </div>

                      {/* Animated radio -> checkmark circle */}
                      <div
                        className={`w-6 h-6 rounded-full border-[1.75px] flex items-center justify-center shrink-0 mt-1 transition-all duration-250 ${
                          selected
                            ? item.checkBg
                            : 'border-[#CFCFC2] bg-white group-hover:border-[#9BA680]'
                        }`}
                      >
                        {selected && (
                          <Check
                            key={`chk-${item.id}`}
                            className="w-3.5 h-3.5 text-white animate-journey-check-pop"
                            strokeWidth={2.75}
                          />
                        )}
                      </div>
                    </div>

                    {/* Smoothly expanding capability preview strip on active card */}
                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        selected ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="pt-3 mt-3 border-t border-[#1B1C17]/8 flex flex-wrap items-center gap-x-3 gap-y-1.5 pl-[62px]">
                          {item.highlights.map((hl) => (
                            <span
                              key={hl}
                              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#3F4535]"
                            >
                              <span
                                aria-hidden="true"
                                className={`w-1.5 h-1.5 rounded-full ${item.dotColor}`}
                              />
                              <span>{hl}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 mt-6">
              <Button variant="ghost" onClick={() => onNavigate('setup_role')}>
                Back
              </Button>
              <Button
                className="arrow-nudge-group flex-1 h-[52px] rounded-[16px]"
                onClick={() => onNavigate('setup_date')}
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4 arrow-nudge" strokeWidth={2.1} />
              </Button>
            </div>

            <p className="text-center text-[12px] text-[#76786B] mt-3.5">
              You can switch stages anytime from Profile.
            </p>
          </div>
        )}

        {screen === 'setup_date' && (
          <div className="bg-white/95 border border-[#EAE8DE] rounded-[28px] p-5 sm:p-7 shadow-[0_12px_36px_rgba(27,28,23,0.05)] animate-fade-in">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-1.5 flex-1">
                <div className="h-1.5 flex-1 rounded-full bg-[#3B4D14]" />
                <div className="h-1.5 flex-1 rounded-full bg-[#3B4D14]" />
                <div className="h-1.5 flex-1 rounded-full bg-[#EEF2E2] overflow-hidden">
                  <div className="h-full w-full rounded-full bg-[#3B4D14] animate-journey-step3-fill" />
                </div>
              </div>
              <span className="text-[11.5px] font-semibold tracking-[0.04em] uppercase text-[#596246] tabular-nums shrink-0">
                Step 3 of 3
              </span>
            </div>
            <h1 className="font-display text-[26px] leading-[32px] font-semibold text-[#1B1C17] mt-1">
              Set your key date
            </h1>

            <div className="mt-5">
              <SegmentedTabs
                ariaLabel="Date calculation method"
                value={dateInputType}
                onChange={setDateInputType}
                options={[
                  { value: 'lmp', label: 'Last period date' },
                  { value: 'due', label: 'Estimated due date' },
                ]}
              />
            </div>

            <div className="mt-5">
              <label htmlFor="key-date-input" className="block text-[13px] font-medium text-[#1B1C17] mb-2">
                {dateInputType === 'lmp' ? 'First day of last period' : 'Expected due date'}
              </label>
              <input
                id="key-date-input"
                type="date"
                value={dateInputType === 'lmp' ? lmpDate : dueDate}
                onChange={(e) => {
                  const val = e.target.value;
                  if (dateInputType === 'lmp') {
                    setLmpDate(val);
                    setDueDate(calculatePregnancyFromLmp(val, TODAY_ISO).estimatedDueDate);
                  } else {
                    setDueDate(val);
                    setLmpDate(calculateLmpFromDueDate(val));
                  }
                }}
                className="w-full h-[48px] px-3.5 rounded-[12px] border border-[#EAE8DE] bg-[#FBFAF1] text-[15px] text-[#1B1C17] tabular-nums focus:outline-none focus:border-[#3B4D14]"
              />
            </div>

            <Card tone="sage" className="mt-5">
              <p className="text-[12px] font-medium text-[#3B4D14]">Calculated preview</p>
              <p className="font-display text-[20px] font-semibold text-[#1B1C17] mt-1 tabular-nums">
                Week {progress.week} · Day {progress.day}
              </p>
              <p className="text-[13px] text-[#3B4D14] mt-1 tabular-nums">
                Estimated due date: {progress.estimatedDueDate} · {progress.daysRemaining} days remaining
              </p>
            </Card>

            <div className="flex gap-3 mt-6">
              <Button variant="ghost" onClick={() => onNavigate('setup_mode')}>
                Back
              </Button>
              <Button
                className="flex-1 h-[52px] rounded-[16px]"
                onClick={() =>
                  onCompleteSetup({
                    phone: `+91 ${phone || '98765 43210'}`,
                    role,
                    mode,
                    lmpDate: computedLmp,
                    dueDate: progress.estimatedDueDate,
                  })
                }
              >
                Start my journey
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
