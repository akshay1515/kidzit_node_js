import { useEffect, useState } from 'react';
import {
  BadgeCheck,
  Bookmark,
  ChevronRight,
  EyeOff,
  FolderOpen,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Phone,
  Plus,
  Share2,
  Star,
  Tv,
  Video,
} from 'lucide-react';
import type { CommunityPost } from '../../app/types';
import { AppAssets } from '../../core/assets';
import {
  AnimatedNumber,
  OriginAwareMenu,
  ProgressButton,
  SearchExpand,
  SkeletonCards,
  SkeletonHandoff,
  TabPillGlide,
  TextReveal,
} from '../../components/Motion';
import { BottomSheet, Button, Card, SafeImage, ScreenHeader } from '../../components/ui';

const SPECIALISTS = [
  {
    id: 'sp1',
    name: 'Dr. Kavita Nair',
    category: 'OB/GYN',
    role: 'OB/GYN · 12 yrs experience',
    shortRole: 'OB/GYN · 12 yrs · 20 min',
    langs: ['English', 'Hindi'],
    rating: '4.9',
    fee: 599,
    duration: '20 min',
    slot: 'Today, 4:30 PM',
    slotTone: 'sage' as const,
    img: AppAssets.doctorAvatar,
  },
  {
    id: 'sp2',
    name: 'Dr. Anjali Menon',
    category: 'Nutritionist',
    role: 'Prenatal Nutritionist · 8 yrs',
    shortRole: 'Nutritionist · 8 yrs · 25 min',
    langs: ['English', 'Malayalam'],
    rating: '4.8',
    fee: 499,
    duration: '25 min',
    slot: 'Tomorrow, 11:00 AM',
    slotTone: 'lavender' as const,
    img: AppAssets.doctorAvatar2,
  },
  {
    id: 'sp3',
    name: 'Dr. Meera Deshmukh',
    category: 'Lactation',
    role: 'Lactation Specialist · 9 yrs',
    shortRole: 'Lactation · 9 yrs · 20 min',
    langs: ['English', 'Marathi'],
    rating: '4.9',
    fee: 449,
    duration: '20 min',
    slot: 'Thu, 6:00 PM',
    slotTone: 'sage' as const,
    img: AppAssets.doctorAvatar3,
  },
];

const BOOKING_DATES = [
  { day: 'Mon', date: '28' },
  { day: 'Tue', date: '29' },
  { day: 'Wed', date: '30' },
  { day: 'Thu', date: '31' },
  { day: 'Fri', date: '1' },
  { day: 'Sat', date: '2' },
];

const BOOKING_SLOTS = ['10:00 AM', '11:30 AM', '4:30 PM', '6:00 PM', '7:15 PM', '8:00 PM'];

const TAG_PILL_STYLE: Record<CommunityPost['tag'], string> = {
  'Week 24': 'bg-[#EEF2E2] text-[#3B4D14]',
  Nutrition: 'bg-[#FDF1EF] text-[#B34B3F]',
  'Ask an Expert': 'bg-[#F1F5E8] text-[#3B4D14]',
  Sleep: 'bg-[#EEF2E2] text-[#3B4D14]',
};

export function CommunityView({
  posts,
  onBack,
  onToggleLike,
  onToggleSave,
  onAddPost,
  onOpenConsults,
  onToast,
}: {
  posts: CommunityPost[];
  onBack: () => void;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  onAddPost: (post: Omit<CommunityPost, 'id' | 'timeAgo' | 'likes' | 'comments' | 'liked' | 'saved'>) => void;
  onOpenConsults: () => void;
  onToast: (msg: string) => void;
}) {
  const [filter, setFilter] = useState<'All' | CommunityPost['tag']>('All');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState('');
  const [tag, setTag] = useState<CommunityPost['tag']>('Week 24');
  const [anon, setAnon] = useState(false);

  const visible = posts.filter((p) => {
    const matchTag = filter === 'All' || p.tag === filter;
    const matchQuery =
      !query.trim() ||
      p.content.toLowerCase().includes(query.toLowerCase()) ||
      p.author.toLowerCase().includes(query.toLowerCase());
    return matchTag && matchQuery;
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onAddPost({
      author: anon ? 'Anonymous Mom' : 'Priya Sharma',
      anonymous: anon,
      tag,
      content: content.trim(),
    });
    setContent('');
    setOpen(false);
    onToast('Shared with your circle');
  };

  return (
    <div className="space-y-4 pb-4 animate-fade-in">
      <ScreenHeader
        title="April 2027 Circle"
        subtitle="342 moms · Moderated"
        onBack={onBack}
        right={
          <SearchExpand
            value={query}
            onChange={setQuery}
            placeholder="Search circle discussions..."
            ariaLabel="Search circle discussions"
            expandedWidth={312}
          />
        }
      />

      {/* Filter pills with Tab Pill Glide */}
      <TabPillGlide
        ariaLabel="Filter circle posts"
        variant="olive"
        size="sm"
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'All', label: 'All' },
          { value: 'Week 24', label: 'Week 24' },
          { value: 'Nutrition', label: 'Nutrition' },
          { value: 'Ask an Expert', label: 'Expert' },
          { value: 'Sleep', label: 'Sleep' },
        ]}
      />

      {/* Weekly AMA Card */}
      <Card tone="lavender" className="rounded-[22px] p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <button
            type="button"
            onClick={onOpenConsults}
            aria-label="Open specialist directory"
            className="w-11 h-11 rounded-[14px] bg-white text-[#3B4D14] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <Tv className="w-5 h-5" strokeWidth={1.8} />
          </button>
          <div className="min-w-0">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-white text-[#3B4D14] text-[11px] font-semibold">
              Weekly AMA
            </span>
            <p className="text-[15px] font-semibold text-[#1B1C17] leading-[20px] mt-1">
              Live Q&amp;A with Dr. Meera · Thu 6 PM
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onToast('Reminder set for Thu 6:00 PM AMA')}
          className="h-[38px] px-4 rounded-full bg-[#3B4D14] text-white text-[13px] font-semibold hover:bg-[#2F3E0F] shrink-0 cursor-pointer"
        >
          Remind
        </button>
      </Card>

      {/* Feed Cards */}
      <div className="space-y-3.5">
        {visible.map((post) => {
          const initials = post.author
            .split(' ')
            .map((w) => w[0])
            .slice(0, 2)
            .join('');
          return (
            <Card key={post.id} className="rounded-[22px] p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {post.anonymous ? (
                    <div className="w-10 h-10 rounded-full bg-[#F1F5E8] text-[#3B4D14] flex items-center justify-center shrink-0">
                      <EyeOff className="w-4 h-4" />
                    </div>
                  ) : post.id === 'cp1' ? (
                    <div className="avatar-hover w-10 h-10 rounded-full overflow-hidden bg-[#EEF2E2] shrink-0">
                      <SafeImage
                        src={AppAssets.communityAvatar}
                        alt={post.author}
                        fallbackTitle={initials}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                  ) : (
                    <div className="avatar-hover w-10 h-10 rounded-full bg-[#EEF2E2] text-[#3B4D14] text-[13px] font-semibold flex items-center justify-center shrink-0">
                      {initials}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p
                      className={`text-[14.5px] font-semibold truncate ${
                        post.anonymous ? 'text-[#3B4D14]' : 'text-[#1B1C17]'
                      }`}
                    >
                      {post.author}
                    </p>
                    <p className="text-[12px] text-[#596246]">{post.timeAgo}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11.5px] font-semibold whitespace-nowrap shrink-0 ${TAG_PILL_STYLE[post.tag]}`}
                  >
                    {post.tag}
                  </span>
                  <OriginAwareMenu
                    ariaLabel="Post options"
                    trigger={<MoreHorizontal className="w-4 h-4 text-[#596246]" />}
                    items={[
                      {
                        id: 'save',
                        label: post.saved ? 'Remove bookmark' : 'Save discussion',
                        icon: <Bookmark className="w-4 h-4 text-[#3B4D14]" />,
                        onSelect: () => onToggleSave(post.id),
                      },
                      {
                        id: 'share',
                        label: 'Copy link to post',
                        icon: <Share2 className="w-4 h-4 text-[#3B4D14]" />,
                        onSelect: () => onToast('Discussion link copied'),
                      },
                      {
                        id: 'consult',
                        label: 'Ask a specialist',
                        icon: <Video className="w-4 h-4 text-[#3B4D14]" />,
                        onSelect: onOpenConsults,
                      },
                    ]}
                  />
                </div>
              </div>

              <p className="text-[14px] leading-[21px] text-[#1B1C17] mt-3">{post.content}</p>

              <div className="mt-3.5 pt-3 border-t border-[#EAE8DE] flex items-center gap-5">
                <button
                  type="button"
                  onClick={() => onToggleLike(post.id)}
                  className={`relative inline-flex items-center gap-1.5 text-[13px] font-medium cursor-pointer tabular-nums ${
                    post.liked ? 'text-[#B34B3F]' : 'text-[#596246]'
                  }`}
                >
                  <span className="relative inline-flex items-center justify-center">
                    {post.liked && (
                      <span
                        key={`ring-${post.likes}`}
                        className="animate-like-ring absolute inset-0 rounded-full border border-[#D9786C]"
                        aria-hidden="true"
                      />
                    )}
                    <Heart
                      key={`h-${post.liked}`}
                      className={`w-4 h-4 ${post.liked ? 'animate-like-pop' : ''}`}
                      fill={post.liked ? '#D9786C' : 'none'}
                    />
                  </span>
                  <AnimatedNumber value={post.likes} />
                </button>
                <span className="inline-flex items-center gap-1.5 text-[13px] text-[#596246] tabular-nums">
                  <MessageCircle className="w-4 h-4" />
                  <span>{post.comments}</span>
                </span>
                <button
                  type="button"
                  onClick={() => onToggleSave(post.id)}
                  aria-label="Save discussion"
                  className={`ml-auto inline-flex items-center gap-1 text-[13px] font-medium cursor-pointer ${
                    post.saved ? 'text-[#3B4D14]' : 'text-[#596246]'
                  }`}
                >
                  <Bookmark
                    key={`b-${post.saved}`}
                    className={`w-4 h-4 ${post.saved ? 'animate-like-pop' : ''}`}
                    fill={post.saved ? '#3B4D14' : 'none'}
                  />
                </button>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Sticky bottom action bar without overlapping post content */}
      <div className="pt-2 flex items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={() => {
            setAnon(true);
            setOpen(true);
          }}
          className="h-[46px] px-4 rounded-full bg-white border border-[#EAE8DE] shadow-float-sheet text-[13px] font-medium text-[#1B1C17] inline-flex items-center gap-2 hover:bg-[#FBFAF1] cursor-pointer"
        >
          <EyeOff className="w-4 h-4 text-[#596246]" />
          <span>Post anonymously</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setAnon(false);
            setOpen(true);
          }}
          className="h-[46px] px-5 rounded-full bg-[#3B4D14] shadow-float-plum text-[13.5px] font-semibold text-white inline-flex items-center gap-1.5 hover:bg-[#2F3E0F] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Post</span>
        </button>
      </div>

      <BottomSheet open={open} title="Share with your circle" onClose={() => setOpen(false)}>
        <form onSubmit={submit} className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Post topic"
              value={tag}
              onChange={(e) => setTag(e.target.value as CommunityPost['tag'])}
              className="h-[42px] px-3 rounded-[12px] border border-[#EAE8DE] bg-[#FBFAF1] text-[13px]"
            >
              <option value="Week 24">Week 24</option>
              <option value="Nutrition">Nutrition</option>
              <option value="Ask an Expert">Ask an Expert</option>
              <option value="Sleep">Sleep</option>
            </select>
            <label className="inline-flex items-center gap-2 text-[13px] text-[#596246] cursor-pointer">
              <input type="checkbox" checked={anon} onChange={(e) => setAnon(e.target.checked)} />
              Post anonymously
            </label>
          </div>
          <textarea
            required
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Ask a question or share a small win..."
            className="w-full p-3.5 rounded-[12px] border border-[#EAE8DE] bg-[#FBFAF1] text-[14px] focus:outline-none focus:border-[#3B4D14]"
          />
          <Button type="submit" className="w-full">
            Publish post
          </Button>
        </form>
      </BottomSheet>
    </div>
  );
}

export function TeleconsultsView({
  onBack,
  onBook,
  onOpenCompanion,
}: {
  onBack: () => void;
  onBook: (title: string, amount: number, subtitle: string) => void;
  onOpenCompanion: () => void;
}) {
  const [cat, setCat] = useState<'All' | 'OB/GYN' | 'Lactation' | 'Nutritionist'>('All');
  const [loadingCat, setLoadingCat] = useState(false);
  const [selected, setSelected] = useState<(typeof SPECIALISTS)[number] | null>(null);
  const [dateIdx, setDateIdx] = useState(0);
  const [slot, setSlot] = useState('4:30 PM');
  const [callMode, setCallMode] = useState<'video' | 'audio'>('video');
  const [attachReport, setAttachReport] = useState(false);

  useEffect(() => {
    if (!loadingCat) return;
    const t = window.setTimeout(() => setLoadingCat(false), 260);
    return () => window.clearTimeout(t);
  }, [loadingCat]);

  const handleSelectCat = (next: 'All' | 'OB/GYN' | 'Lactation' | 'Nutritionist') => {
    if (next === cat) return;
    setCat(next);
    setLoadingCat(true);
  };

  const visibleDocs =
    cat === 'All' ? SPECIALISTS : SPECIALISTS.filter((s) => s.category === cat);

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Top row: Back + Clinically Verified pill */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="w-11 h-11 rounded-full bg-white border border-[#EAE8DE] flex items-center justify-center text-[#1B1C17] hover:bg-[#EEF2E2] transition-colors cursor-pointer"
        >
          <ChevronRight className="w-5 h-5 rotate-180" />
        </button>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#EAE8DE] text-[12px] font-semibold text-[#3B4D14]">
          <BadgeCheck className="w-3.5 h-3.5 text-[#3B4D14]" />
          Clinically Verified
        </span>
      </div>

      <div>
        <h1 className="font-display text-[30px] leading-[36px] font-bold tracking-[-0.5px] text-[#1B1C17]">
          <TextReveal>Care &amp; Consults</TextReveal>
        </h1>
        <p className="text-[14px] leading-[20px] text-[#596246] mt-1">
          Private 1:1 video visits with OB/GYNs, lactation specialists, and maternal nutritionists.
        </p>
      </div>

      {/* Category Pills with Tab Pill Glide */}
      <TabPillGlide
        ariaLabel="Specialist categories"
        variant="olive"
        size="sm"
        value={cat}
        onChange={handleSelectCat}
        options={[
          { value: 'All', label: 'All' },
          { value: 'OB/GYN', label: 'OB/GYN' },
          { value: 'Lactation', label: 'Lactation' },
          { value: 'Nutritionist', label: 'Nutrition' },
        ]}
      />

      <SkeletonHandoff
        loading={loadingCat}
        handoffKey={cat}
        skeleton={<SkeletonCards count={visibleDocs.length || 2} />}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleDocs.map((doc, idx) => (
          <Card key={doc.id} className="rounded-[22px] p-4 bg-white/95">
            <div className="flex items-start gap-3.5">
              <div className="avatar-hover w-[64px] h-[64px] rounded-[18px] overflow-hidden border border-[#EAE8DE] bg-[#EEF2E2] shrink-0 flex items-center justify-center">
                {doc.img ? (
                  <SafeImage
                    src={doc.img}
                    alt={doc.name}
                    fallbackTitle={doc.name}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-display text-[22px] font-bold bg-[#EEF2E2] text-[#3B4D14]">
                    DR
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[16px] font-semibold text-[#1B1C17] truncate">{doc.name}</p>
                  <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#1B1C17] tabular-nums shrink-0">
                    {doc.rating}
                    <Star className="w-3.5 h-3.5 text-[#3B4D14] fill-[#3B4D14]" />
                  </span>
                </div>
                <p className="text-[12.5px] text-[#596246] mt-0.5">{doc.role}</p>
                <p className="text-[12px] text-[#76786B] mt-0.5">{doc.langs.join(', ')}</p>
              </div>
            </div>

            <div className="mt-3.5 pt-3.5 border-t border-[#EAE8DE] flex items-center justify-between gap-3">
              <div>
                {idx === 0 ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#EEF2E2] text-[#3B4D14] text-[11px] font-semibold mb-1">
                    Available Today
                  </span>
                ) : (
                  <p className="text-[11.5px] text-[#596246]">Next available</p>
                )}
                <p className="text-[14.5px] font-semibold text-[#1B1C17] tabular-nums">
                  {doc.slot} · ₹{doc.fee}
                </p>
              </div>
              <Button
                size="sm"
                variant={idx === 0 ? 'primary' : 'secondary'}
                className="h-[42px] px-5 rounded-[14px]"
                onClick={() => setSelected(doc)}
              >
                Book Visit
              </Button>
            </div>
          </Card>
        ))}
        </div>
      </SkeletonHandoff>

      {/* Not sure who to book banner */}
      <Card
        onClick={onOpenCompanion}
        className="arrow-nudge-group rounded-[20px] px-4 py-3.5 flex items-center justify-between gap-3 bg-[#F3F6E9]/90"
      >
        <div className="min-w-0">
          <p className="text-[14.5px] font-semibold text-[#1B1C17]">Not sure who to book?</p>
          <p className="text-[12.5px] text-[#596246]">
            Ask KidzIt Companion to match a specialist
          </p>
        </div>
        <ChevronRight className="w-5 h-5 text-[#3B4D14] shrink-0 arrow-nudge" />
      </Card>

      {/* Appointment Slot Booking Sheet */}
      <BottomSheet
        open={Boolean(selected)}
        title="Book Consultation"
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-[14px] overflow-hidden bg-[#EEF2E2] shrink-0">
                <SafeImage
                  src={selected.img}
                  alt={selected.name}
                  fallbackTitle={selected.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="text-[15px] font-semibold text-[#1B1C17] inline-flex items-center gap-1">
                  <span>{selected.name}</span>
                  <BadgeCheck className="w-4 h-4 text-[#3B4D14]" />
                </p>
                <p className="text-[12.5px] text-[#596246]">{selected.shortRole}</p>
              </div>
            </div>

            {/* Horizontal Date Strip */}
            <div>
              <p className="text-[13px] font-medium text-[#1B1C17] mb-2">Select Date</p>
              <div className="grid grid-cols-6 gap-2">
                {BOOKING_DATES.map((d, idx) => {
                  const active = dateIdx === idx;
                  return (
                    <button
                      key={d.date}
                      type="button"
                      onClick={() => setDateIdx(idx)}
                      className={`py-2.5 rounded-[14px] border text-center transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#3B4D14] border-[#3B4D14] text-white'
                          : 'bg-white border-[#EAE8DE] text-[#1B1C17] hover:border-[#D5DBC3]'
                      }`}
                    >
                      <span
                        className={`block text-[11px] ${
                          active ? 'text-white/90' : 'text-[#596246]'
                        }`}
                      >
                        {d.day}
                      </span>
                      <span className="block text-[14px] font-semibold tabular-nums mt-0.5">
                        {d.date}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Available Slots */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-[13px] font-medium text-[#1B1C17]">Available Slots</p>
                <span className="text-[12px] font-medium text-[#3B4D14]">Morning &amp; Evening</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {BOOKING_SLOTS.map((s) => {
                  const active = slot === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSlot(s)}
                      className={`min-h-[42px] px-2 rounded-[12px] border text-[13px] font-medium tabular-nums transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#EEF2E2] border-[#3B4D14] text-[#3B4D14] font-semibold'
                          : 'bg-white border-[#EAE8DE] text-[#1B1C17] hover:border-[#D5DBC3]'
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Video / Audio Toggle with Tab Pill Glide */}
            <TabPillGlide
              ariaLabel="Consultation call mode"
              variant="white"
              value={callMode}
              onChange={setCallMode}
              options={[
                {
                  value: 'video',
                  label: (
                    <>
                      <Video className="w-4 h-4 text-[#3B4D14]" />
                      <span>Video Call</span>
                    </>
                  ),
                },
                {
                  value: 'audio',
                  label: (
                    <>
                      <Phone className="w-4 h-4 text-[#596246]" />
                      <span>Audio Call</span>
                    </>
                  ),
                },
              ]}
            />

            {/* Attach Report row */}
            <button
              type="button"
              onClick={() => setAttachReport((v) => !v)}
              className={`w-full px-3.5 py-3 rounded-[14px] border flex items-center justify-between gap-2 text-left cursor-pointer ${
                attachReport ? 'bg-[#F1F5E8] border-[#6A7E40]' : 'bg-[#FBFAF1] border-[#EAE8DE]'
              }`}
            >
              <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[#1B1C17]">
                <FolderOpen className="w-4 h-4 text-[#3B4D14]" />
                <span>
                  {attachReport ? 'Anomaly Scan attached from Vault' : 'Notes / Attach Report from Vault'}
                </span>
              </span>
              <ChevronRight className="w-4 h-4 text-[#76786B] shrink-0" />
            </button>

            <div className="pt-2 border-t border-[#EAE8DE] flex items-center justify-between">
              <span className="text-[13px] text-[#596246]">Total consultation fee</span>
              <span className="text-[16px] font-bold text-[#1B1C17] tabular-nums">
                ₹{selected.fee}
              </span>
            </div>

            <ProgressButton
              label={`Proceed to Pay ₹${selected.fee}`}
              loadingLabel="Reserving your slot…"
              doneLabel="Slot reserved"
              durationMs={750}
              onComplete={() => {
                const chosenDate = BOOKING_DATES[dateIdx];
                onBook(
                  `Consultation · ${selected.name}`,
                  selected.fee,
                  `${callMode === 'video' ? 'Video' : 'Audio'} Call · ${chosenDate.day} ${chosenDate.date}, ${slot}`
                );
                setSelected(null);
              }}
            />
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
