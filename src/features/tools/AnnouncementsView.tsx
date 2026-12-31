import { useState } from 'react';
import { ChevronRight, Heart, Share2, Sparkles } from 'lucide-react';
import { AppAssets } from '../../core/assets';
import { CardStack, TextReveal, TiltCard } from '../../components/Motion';
import { BottomSheet, Button, SafeImage, ScreenHeader } from '../../components/ui';

interface AnnouncementsViewProps {
  onBack: () => void;
  onToast: (msg: string) => void;
}

const TEMPLATES = [
  {
    id: 'a1',
    chip: 'April 2027',
    shortLabel: 'Expecting',
    title: 'We’re expecting!',
    subtitle: 'Priya & Arjun · Growing with love',
    image: AppAssets.onboardingParents,
    cardBg: '#EEF2E2',
    chipBg: '#EEF2E2',
    chipText: '#3B4D14',
    icon: <Sparkles className="w-4 h-4 text-[#3B4D14]" />,
  },
  {
    id: 'a2',
    chip: 'Week 20',
    shortLabel: '20 weeks of tiny kicks',
    title: 'Halfway there!',
    subtitle: '20 weeks of tiny kicks & big dreams',
    image: AppAssets.babyFeet,
    cardBg: '#EEF2E2',
    chipBg: '#EEF2E2',
    chipText: '#3B4D14',
    icon: <Sparkles className="w-4 h-4 text-[#3B4D14]" />,
  },
  {
    id: 'a3',
    chip: 'Arrival',
    shortLabel: 'Welcome, our little one',
    title: 'Hello, little one',
    subtitle: 'Sharing our joyous arrival with loved ones',
    image: AppAssets.newbornSleeping,
    cardBg: '#F1F5E8',
    chipBg: '#F1F5E8',
    chipText: '#3B4D14',
    icon: <Heart className="w-4 h-4 text-[#3B4D14]" />,
  },
];

export function AnnouncementsView({ onBack, onToast }: AnnouncementsViewProps) {
  const [selectedId, setSelectedId] = useState(TEMPLATES[0].id);
  const [sheetOpen, setSheetOpen] = useState(false);
  const selected = TEMPLATES.find((t) => t.id === selectedId) ?? TEMPLATES[0];
  const [customTitle, setCustomTitle] = useState(selected.title);
  const [customSubtitle, setCustomSubtitle] = useState(selected.subtitle);

  const openCustomize = () => {
    setCustomTitle(selected.title);
    setCustomSubtitle(selected.subtitle);
    setSheetOpen(true);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <ScreenHeader title="Announcements" onBack={onBack} centered />

      <div className="max-w-xl">
        <h2 className="font-display text-[28px] leading-[33px] font-bold text-[#1B1C17]">
          <TextReveal>Celebrate your milestones</TextReveal>
        </h2>
        <p className="text-[14.5px] leading-[21px] text-[#596246] mt-1.5">
          Keepsake cards crafted for family chats, prints, and quiet moments worth sharing.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-semibold shimmer-text">Interactive Card Stack</span>
            <button
              type="button"
              onClick={() => {
                const idx = TEMPLATES.findIndex((t) => t.id === selectedId);
                setSelectedId(TEMPLATES[(idx + 1) % TEMPLATES.length].id);
              }}
              className="arrow-nudge-group inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#EEF2E2] text-[#3B4D14] text-[12px] font-semibold cursor-pointer"
            >
              <span>Next card</span>
              <ChevronRight className="w-3.5 h-3.5 arrow-nudge" />
            </button>
          </div>

          <CardStack
            items={TEMPLATES}
            activeIndex={Math.max(0, TEMPLATES.findIndex((t) => t.id === selectedId))}
            onSelectIndex={(idx) => setSelectedId(TEMPLATES[idx].id)}
            renderCard={(tpl, isFront) => (
              <TiltCard
                maxTilt={isFront ? 5 : 0}
                className={`rounded-[26px] bg-white p-4 sm:p-5 text-center border-2 ${
                  isFront ? 'border-[#3B4D14] shadow-float-sheet' : 'border-[#EAE8DE]'
                }`}
              >
                <div className="rounded-[20px] overflow-hidden bg-[#FBFAF1] aspect-[4/3]">
                  <SafeImage
                    src={tpl.image}
                    alt={tpl.title}
                    fallbackTitle={tpl.title}
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <span
                  className="inline-flex items-center mt-5 px-3.5 py-1 rounded-full text-[12.5px] font-semibold tabular-nums"
                  style={{ backgroundColor: tpl.chipBg, color: tpl.chipText }}
                >
                  {tpl.chip}
                </span>
                <h3 className="font-display text-[30px] leading-[36px] font-bold text-[#1B1C17] mt-2.5">
                  {tpl.title}
                </h3>
                <p className="text-[14px] text-[#596246] mt-1.5">{tpl.subtitle}</p>
              </TiltCard>
            )}
          />
        </div>

        <div className="lg:col-span-5 space-y-4">
          <h3 className="text-[18px] font-semibold text-[#1B1C17]">More Milestone Cards</h3>
          <div className="grid grid-cols-2 gap-3">
            {TEMPLATES.slice(1).map((tpl) => {
              const active = tpl.id === selectedId;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedId(tpl.id)}
                  className={`rounded-[22px] p-4 text-left transition-all cursor-pointer border ${
                    active ? 'border-[#3B4D14] ring-1 ring-[#3B4D14]' : 'border-[#EAE8DE]'
                  }`}
                  style={{ backgroundColor: tpl.cardBg }}
                >
                  <div className="flex items-center justify-between gap-2 mb-5">
                    <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center shrink-0">
                      {tpl.icon}
                    </div>
                    <span
                      className="text-[12px] font-semibold"
                      style={{ color: tpl.chipText }}
                    >
                      {tpl.chip}
                    </span>
                  </div>
                  <p className="text-[13.5px] font-semibold text-[#1B1C17] leading-[18px]">
                    {tpl.shortLabel}
                  </p>
                </button>
              );
            })}
          </div>

          {selectedId !== TEMPLATES[0].id && (
            <button
              type="button"
              onClick={() => setSelectedId(TEMPLATES[0].id)}
              className="text-[13px] font-medium text-[#3B4D14] hover:underline cursor-pointer"
            >
              Reset to “We’re expecting!”
            </button>
          )}

          <Button
            className="w-full h-[54px] rounded-[16px] text-[15.5px]"
            onClick={openCustomize}
          >
            <Share2 className="w-4 h-4" />
            <span>Customize &amp; Share</span>
          </Button>
        </div>
      </div>

      <BottomSheet
        open={sheetOpen}
        title="Customize & Share"
        onClose={() => setSheetOpen(false)}
      >
        <div className="space-y-4">
          <div className="rounded-[20px] bg-[#FBFAF1] border border-[#EAE8DE] p-5 text-center">
            <span
              className="inline-flex items-center px-3 py-0.5 rounded-full text-[12px] font-semibold"
              style={{ backgroundColor: selected.chipBg, color: selected.chipText }}
            >
              {selected.chip}
            </span>
            <p className="font-display text-[26px] leading-[32px] font-bold text-[#1B1C17] mt-2">
              {customTitle || selected.title}
            </p>
            <p className="text-[13.5px] text-[#596246] mt-1">
              {customSubtitle || selected.subtitle}
            </p>
          </div>
          <div>
            <label htmlFor="ann-title" className="block text-[13px] font-medium text-[#1B1C17] mb-1">
              Headline
            </label>
            <input
              id="ann-title"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              className="w-full h-[46px] px-3.5 rounded-[12px] border border-[#EAE8DE] bg-[#FBFAF1] text-[15px] focus:outline-none focus:border-[#3B4D14]"
            />
          </div>
          <div>
            <label htmlFor="ann-sub" className="block text-[13px] font-medium text-[#1B1C17] mb-1">
              Subtitle
            </label>
            <input
              id="ann-sub"
              value={customSubtitle}
              onChange={(e) => setCustomSubtitle(e.target.value)}
              className="w-full h-[46px] px-3.5 rounded-[12px] border border-[#EAE8DE] bg-[#FBFAF1] text-[15px] focus:outline-none focus:border-[#3B4D14]"
            />
          </div>
          <Button
            className="w-full"
            onClick={() => {
              onToast('Share card copied for WhatsApp & family');
              setSheetOpen(false);
            }}
          >
            <Share2 className="w-4 h-4" />
            <span>Share card</span>
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}
