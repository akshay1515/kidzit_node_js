import { useState } from 'react';
import { Camera, Search, X } from 'lucide-react';
import type { DiaryEntry } from '../../app/types';
import { AppAssets } from '../../core/assets';
import { TODAY_ISO } from '../../core/seedData';
import { Button, Card, SafeImage, ScreenHeader } from '../../components/ui';

interface DiaryViewProps {
  entries: DiaryEntry[];
  onBack: () => void;
  onAddEntry: (entry: Omit<DiaryEntry, 'id'>) => void;
  onToast: (msg: string) => void;
}

const MOOD_STYLES: Record<DiaryEntry['mood'], { bg: string; text: string }> = {
  Grateful: { bg: '#F1F5E8', text: '#3B4D14' },
  Calm: { bg: '#EEF2E2', text: '#3B4D14' },
  Excited: { bg: '#FDF1EF', text: '#B34B3F' },
  Tired: { bg: '#FBFAF1', text: '#596246' },
};

function formatDisplayDate(iso: string): string {
  const parsed = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function DiaryView({ entries, onBack, onAddEntry, onToast }: DiaryViewProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [body, setBody] = useState('');
  const [mood, setMood] = useState<DiaryEntry['mood']>('Grateful');

  const filtered = entries.filter((entry) => {
    const q = query.trim().toLowerCase();
    return (
      !q ||
      entry.title.toLowerCase().includes(q) ||
      entry.body.toLowerCase().includes(q) ||
      entry.mood.toLowerCase().includes(q)
    );
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    const firstWords = body.trim().split(/\s+/).slice(0, 5).join(' ');
    onAddEntry({
      date: TODAY_ISO,
      title: firstWords,
      body: body.trim(),
      mood,
    });
    setBody('');
    onToast('Memory saved to diary');
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <ScreenHeader
        title="Daily Diary"
        onBack={onBack}
        centered
        right={
          <button
            type="button"
            onClick={() => {
              setSearchOpen((v) => !v);
              if (searchOpen) setQuery('');
            }}
            aria-label={searchOpen ? 'Close search' : 'Search memories'}
            className="w-11 h-11 rounded-full bg-white border border-[#EAE8DE] flex items-center justify-center text-[#1B1C17] hover:bg-[#EEF2E2] cursor-pointer"
          >
            {searchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
          </button>
        }
      />

      {searchOpen && (
        <div className="relative animate-fade-in">
          <Search className="w-4 h-4 text-[#76786B] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search memories or moods..."
            aria-label="Search diary memories"
            autoFocus
            className="w-full h-[46px] pl-10 pr-4 rounded-full border border-[#EAE8DE] bg-white text-[14px] focus:outline-none focus:border-[#3B4D14]"
          />
        </div>
      )}

      {filtered.length === 0 ? (
        <Card className="py-12 text-center rounded-[24px]">
          <p className="text-[15px] text-[#596246]">No diary entries match your search.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((entry, idx) => {
            const moodStyle = MOOD_STYLES[entry.mood] ?? MOOD_STYLES.Calm;
            const showPhoto = idx === 0 && !query.trim();
            return (
              <Card key={entry.id} className="rounded-[24px] p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-[22px] leading-[28px] font-bold text-[#1B1C17] tabular-nums">
                    {formatDisplayDate(entry.date)}
                  </h2>
                  <span
                    className="inline-flex items-center px-3 py-1 rounded-full text-[12px] font-semibold shrink-0"
                    style={{ backgroundColor: moodStyle.bg, color: moodStyle.text }}
                  >
                    {entry.mood}
                  </span>
                </div>

                {showPhoto && (
                  <div className="mt-4 rounded-[18px] overflow-hidden bg-[#FBFAF1] border border-[#EAE8DE] aspect-[16/10]">
                    <SafeImage
                      src={AppAssets.ultrasoundMoment}
                      alt="Week 24 ultrasound memory"
                      fallbackTitle="Week 24 Memory"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                )}

                <p className="text-[14.5px] leading-[22px] text-[#596246] mt-3.5">{entry.body}</p>

                {showPhoto && (
                  <p className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#3B4D14]">
                    <Camera className="w-3.5 h-3.5" />
                    <span>Week 24 Milestone · Photo</span>
                  </p>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Inline Write a Memory Composer Card */}
      <Card className="rounded-[26px] p-4 sm:p-5">
        <div className="w-10 h-1 rounded-full bg-[#EAE8DE] mx-auto mb-3.5" aria-hidden="true" />
        <form onSubmit={submit} className="space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[17px] font-semibold text-[#1B1C17]">Write a memory</h3>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#EEF2E2] text-[#3B4D14] text-[12px] font-semibold tabular-nums">
              Today · Dec 30
            </span>
          </div>

          <textarea
            rows={2}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="How are you feeling today, Priya?"
            className="w-full p-3.5 rounded-[16px] border border-[#EAE8DE] bg-[#FBFAF1] text-[14.5px] text-[#1B1C17] placeholder:text-[#596246] focus:outline-none focus:border-[#3B4D14]"
          />

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['Grateful', 'Calm', 'Excited', 'Tired'] as DiaryEntry['mood'][]).map((m) => {
                const active = mood === m;
                const st = MOOD_STYLES[m];
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMood(m)}
                    className={`min-h-[34px] px-3 rounded-full text-[12.5px] font-semibold transition-colors cursor-pointer ${
                      active ? 'ring-1 ring-[#3B4D14]/30' : 'opacity-75 hover:opacity-100'
                    }`}
                    style={{
                      backgroundColor: active ? st.bg : '#FBFAF1',
                      color: active ? st.text : '#596246',
                    }}
                  >
                    {m}
                  </button>
                );
              })}
            </div>

            <Button type="submit" size="sm" className="rounded-[14px] px-4 h-[40px]">
              Save Note
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
