import { useState } from 'react';
import {
  ArrowUp,
  BookOpen,
  ChevronRight,
  FileText,
  Info,
  Leaf,
  Mic,
  Paperclip,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { AppAssets } from '../../core/assets';
import { BottomSheet, Button, Card, SafeImage, ScreenHeader } from '../../components/ui';

const TOPICS = [
  {
    pill: 'Explain my scan',
    q: 'Is my fasting blood sugar of 98 normal?',
    body: 'A fasting reading of 98 mg/dL is just slightly above the typical pregnancy target (usually 95 mg/dL or lower). One reading alone doesn’t mean gestational diabetes, so it’s worth sharing with your OB/GYN at your next visit.',
    questions: [
      'Should I repeat my fasting blood sugar test?',
      'When is my routine glucose screening scheduled?',
      'Would a protein-rich bedtime snack help?',
    ],
  },
  {
    pill: 'Safe foods?',
    q: 'What should I focus on eating in Week 24?',
    body: 'Prioritize iron-rich foods (spinach, lentils, roasted chana, dates) and calcium (curd, paneer, ragi). Pair iron supplements with vitamin C from lemon water or amla for gentle absorption.',
    questions: [
      'Does my Week 22 hemoglobin panel need a dose change?',
      'Which evening snacks keep energy steady overnight?',
      'How many glasses of water should I target daily?',
    ],
  },
  {
    pill: 'Draft doctor questions',
    q: 'When should I start counting baby kicks?',
    body: 'From Weeks 24–28 onward, pick a calm window after dinner when baby tends to be active and notice how long 10 gentle flutters or kicks take. Consistent rhythm matters most.',
    questions: [
      'What kick pattern should I expect around Week 24?',
      'When should I call if movement feels quieter than usual?',
      'Can my partner time sessions with me in the app?',
    ],
  },
];

export function CompanionView({ onBack }: { onBack: () => void }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [draft, setDraft] = useState('');
  const [customQ, setCustomQ] = useState<string | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);

  const current = TOPICS[selectedIdx];
  const displayQ = customQ ?? current.q;

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setCustomQ(draft.trim());
    setDraft('');
  };

  return (
    <div className="min-h-[calc(100dvh-132px)] flex flex-col justify-between gap-5 animate-fade-in">
      <div className="space-y-4">
        <ScreenHeader
          centered
          title="KidzIt Companion"
          onBack={onBack}
          right={
            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              aria-label="About curated guidance"
              className="w-11 h-11 rounded-full bg-white border border-[#EAE8DE] flex items-center justify-center text-[#1B1C17] hover:bg-[#EEF2E2] cursor-pointer"
            >
              <Info className="w-5 h-5" strokeWidth={1.8} />
            </button>
          }
        />

        <div className="flex flex-col items-center gap-2.5 -mt-3">
          <span className="px-3 py-1 rounded-full bg-[#EEF2E2] text-[#3B4D14] text-[12px] font-semibold">
            Personalized to Week 24
          </span>
          <span className="px-3 py-1 rounded-full bg-white border border-[#EAE8DE] text-[#596246] text-[11.5px] tabular-nums">
            Today · 9:14 AM
          </span>
        </div>

        {/* User question bubble */}
        <div className="flex justify-end pt-1">
          <div className="max-w-[85%] rounded-[20px] rounded-br-[6px] bg-[#3B4D14] text-white px-4 py-3 text-[14.5px] leading-[21px]">
            {displayQ}
          </div>
        </div>

        {/* Structured guidance card */}
        <Card className="rounded-[24px] p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#EEF2E2] text-[#3B4D14] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="text-[13.5px] font-semibold text-[#3B4D14]">Week 24 Context</span>
          </div>

          <p className="text-[14.5px] leading-[22px] text-[#1B1C17]">{current.body}</p>

          <div className="space-y-2">
            <p className="text-[13.5px] font-semibold text-[#1B1C17]">Questions to ask your OB/GYN</p>
            <div className="space-y-1.5">
              {current.questions.map((q) => (
                <div
                  key={q}
                  className="px-3.5 py-2.5 rounded-[12px] bg-[#FBFAF1] border border-[#EEF2E2] flex items-start gap-2 text-[13px] text-[#1B1C17]"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#3B4D14] mt-2 shrink-0" aria-hidden="true" />
                  <span>{q}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[14px] bg-[#FCF6E6] border border-[#F0E3BF] px-3.5 py-2.5 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#98682C] shrink-0 mt-0.5" />
            <p className="text-[12px] leading-[17px] text-[#596246]">
              Guidance only — not a medical diagnosis. Call your doctor for urgent symptoms.
            </p>
          </div>
        </Card>
      </div>

      {/* Bottom quick-prompt chips + composer bar */}
      <div className="space-y-2.5 pt-2">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {TOPICS.map((t, idx) => (
            <button
              key={t.pill}
              type="button"
              onClick={() => {
                setSelectedIdx(idx);
                setCustomQ(null);
              }}
              className={`min-h-[38px] px-3.5 rounded-full border text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                idx === selectedIdx && !customQ
                  ? 'bg-[#EEF2E2] border-[#3B4D14] text-[#3B4D14]'
                  : 'bg-white border-[#EAE8DE] text-[#1B1C17] hover:border-[#D5DBC3]'
              }`}
            >
              {t.pill}
            </button>
          ))}
        </div>

        <form
          onSubmit={handleAsk}
          className="h-[54px] pl-3.5 pr-1.5 rounded-full bg-white border border-[#EAE8DE] flex items-center gap-2"
        >
          <Paperclip className="w-4 h-4 text-[#76786B] shrink-0" />
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ask about symptoms, labs, foods..."
            className="flex-1 min-w-0 bg-transparent text-[14px] text-[#1B1C17] placeholder:text-[#76786B] focus:outline-none"
          />
          <Mic className="w-4 h-4 text-[#76786B] shrink-0" />
          <button
            type="submit"
            aria-label="Send question"
            className="w-10 h-10 rounded-full bg-[#3B4D14] text-white flex items-center justify-center shrink-0 hover:bg-[#2F3E0F] cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </form>
      </div>

      <BottomSheet open={infoOpen} title="About KidzIt Companion" onClose={() => setInfoOpen(false)}>
        <p className="text-[14px] leading-[21px] text-[#596246]">
          This preview displays curated educational responses tailored to Week 24. Always confirm
          clinical questions, prescriptions, or lab results directly with your OB/GYN.
        </p>
      </BottomSheet>
    </div>
  );
}

export function MemoryBookView({
  diaryCount,
  babyName,
  onBack,
  onOrderBook,
  onToast,
}: {
  diaryCount: number;
  babyName: string;
  onBack: () => void;
  onOrderBook: () => void;
  onToast: (msg: string) => void;
}) {
  const [style, setStyle] = useState<'ivory' | 'plum' | 'minimal'>('ivory');
  const styles = {
    ivory: { bg: '#FFFFFF', text: '#1B1C17', sub: '#3B4D14', border: '#EAE8DE', label: 'Linen Ivory' },
    plum: { bg: '#3B4D14', text: '#FFFFFF', sub: '#EEF2E2', border: '#3B4D14', label: 'Plum Blossom' },
    minimal: { bg: '#FBFAF1', text: '#1B1C17', sub: '#596246', border: '#EAE8DE', label: 'Minimal' },
  };
  const chosen = styles[style];

  return (
    <div className="min-h-[calc(100dvh-132px)] flex flex-col justify-between gap-6 animate-fade-in">
      <div className="space-y-5">
        <ScreenHeader centered title="Memory Book" onBack={onBack} />

        {/* Hardcover Book Preview */}
        <div className="flex justify-center">
          <div
            className="w-full max-w-[300px] aspect-[3/4] rounded-[22px] border shadow-float-sheet flex overflow-hidden transition-colors duration-200"
            style={{ backgroundColor: chosen.bg, borderColor: chosen.border, color: chosen.text }}
          >
            {/* Book spine crease */}
            <div
              className="w-3.5 shrink-0 border-r"
              style={{
                borderColor: style === 'plum' ? 'rgba(255,255,255,0.16)' : '#EAE8DE',
                backgroundColor: style === 'plum' ? 'rgba(0,0,0,0.08)' : '#FBFAF1',
              }}
            />
            <div className="flex-1 p-5 flex flex-col justify-between items-center text-center">
              <div className="w-full flex items-center justify-between text-[10.5px] font-semibold tracking-[0.08em] uppercase opacity-75">
                <span>The KidzIt Keepsake</span>
                <Leaf className="w-3.5 h-3.5" />
              </div>

              <div className="flex flex-col items-center">
                <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[#EAE8DE] bg-[#FBFAF1] mb-5">
                  <SafeImage
                    src={AppAssets.babyFeet}
                    alt="Tiny newborn baby feet keepsake photo"
                    fallbackTitle={babyName}
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <p className="font-display text-[28px] leading-[34px] font-bold">
                  {babyName}’s Story
                </p>
                <p className="text-[13.5px] mt-1.5 tabular-nums" style={{ color: chosen.sub }}>
                  40 Weeks · 2026
                </p>
              </div>

              <div
                className="w-full pt-3 border-t text-[12px] opacity-80"
                style={{ borderColor: style === 'plum' ? 'rgba(255,255,255,0.2)' : '#EAE8DE' }}
              >
                Curated by Priya &amp; Arjun
              </div>
            </div>
          </div>
        </div>

        {/* Included summary card */}
        <Card className="rounded-[20px] px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-[#EEF2E2] text-[#3B4D14] flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[15px] font-semibold text-[#1B1C17]">Included in Your Book</p>
              <p className="text-[12.5px] text-[#596246] tabular-nums">
                {diaryCount} diary entries · 12 bump photos · 6 milestones
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#76786B] shrink-0" />
        </Card>

        {/* Cover Style selector */}
        <div>
          <h2 className="text-[16px] font-semibold text-[#1B1C17] mb-2.5">Cover Style</h2>
          <div className="grid grid-cols-3 gap-2.5">
            {(['ivory', 'plum', 'minimal'] as const).map((k) => {
              const active = style === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setStyle(k)}
                  className={`min-h-[44px] px-2 rounded-[14px] border text-[12px] sm:text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#3B4D14] border-[#3B4D14] text-white'
                      : 'bg-white border-[#EAE8DE] text-[#1B1C17] hover:border-[#D5DBC3]'
                  }`}
                >
                  {styles[k].label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Pinned action row */}
      <div className="grid grid-cols-5 gap-2.5 pt-2">
        <Button
          variant="ghost"
          className="col-span-2 bg-white h-[50px] rounded-[14px] px-3"
          onClick={() => onToast('Digital PDF preview opened')}
        >
          <FileText className="w-4 h-4" />
          <span>Preview PDF</span>
        </Button>
        <Button className="col-span-3 h-[50px] rounded-[14px] px-3" onClick={onOrderBook}>
          Create Keepsake Book
        </Button>
      </div>
    </div>
  );
}
