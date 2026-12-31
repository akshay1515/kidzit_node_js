import { useState } from 'react';
import {
  AudioLines,
  Check,
  CheckCircle2,
  Download,
  Heart,
  Leaf,
  Moon,
  Pause,
  Play,
  Sunrise,
} from 'lucide-react';
import type { AudioTrack } from '../../app/types';
import { AppAssets } from '../../core/assets';
import { Card, SafeImage, ScreenHeader } from '../../components/ui';

interface AudioLibraryViewProps {
  tracks: AudioTrack[];
  playingTrackId: string | null;
  isPlaying: boolean;
  onBack: () => void;
  onTogglePlay: (id: string) => void;
  onToggleDownload: (id: string) => void;
}

const TRACK_STYLES = [
  { bg: '#EEF2E2', color: '#3B4D14', icon: AudioLines },
  { bg: '#F1F5E8', color: '#3B4D14', icon: Leaf },
  { bg: '#FDF1EF', color: '#B34B3F', icon: Heart },
  { bg: '#EEF2E2', color: '#3B4D14', icon: Moon },
  { bg: '#FCF6E6', color: '#98682C', icon: Sunrise },
];

export function AudioLibraryView({
  tracks,
  playingTrackId,
  isPlaying,
  onBack,
  onTogglePlay,
  onToggleDownload,
}: AudioLibraryViewProps) {
  const [cat, setCat] = useState<'All' | AudioTrack['category']>('All');
  const hero = tracks[0];
  const heroPlaying = isPlaying && playingTrackId === hero.id;
  const activeTrack = tracks.find((t) => t.id === playingTrackId) ?? null;

  const visibleTracks = cat === 'All' ? tracks : tracks.filter((t) => t.category === cat);

  return (
    <div className="space-y-4 animate-fade-in">
      <ScreenHeader
        title="Audio Wellness"
        onBack={onBack}
        right={
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#F1F5E8] text-[#3B4D14] text-[12px] font-semibold whitespace-nowrap">
            <Check className="w-3.5 h-3.5" />
            <span>Offline</span>
          </span>
        }
      />

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {(['All', 'Trimester 2', 'Prayers', 'Breathing', 'Sleep'] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`min-h-[38px] px-4 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              cat === c
                ? 'bg-[#3B4D14] text-white'
                : 'bg-white text-[#1B1C17] border border-[#EAE8DE] hover:border-[#D5DBC3]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Featured Calm Hero Card */}
      <Card className="rounded-[24px] p-0 overflow-hidden">
        <div className="relative h-52 sm:h-60 overflow-hidden bg-[#3B4D14]">
          <SafeImage
            src={AppAssets.audioEvening}
            alt="Evening Garbh Sanskar dusk lake"
            fallbackTitle="Featured Calm"
            className="w-full h-full object-cover object-center"
          />
          <span className="absolute top-3.5 left-3.5 inline-flex items-center px-3 py-1 rounded-full bg-white/95 text-[#3B4D14] text-[12px] font-semibold">
            Garbh Sanskar · Trimester 2
          </span>
          <span className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/95 text-[#3B4D14] flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4" />
          </span>
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-display text-[24px] leading-[29px] font-bold text-[#1B1C17]">
              {hero.title}
            </h2>
            <p className="text-[13px] text-[#596246] mt-1 tabular-nums">
              {hero.durationLabel} · Gentle flute &amp; baby bonding
            </p>
          </div>
          <button
            type="button"
            onClick={() => onTogglePlay(hero.id)}
            aria-label={heroPlaying ? `Pause ${hero.title}` : `Play ${hero.title}`}
            className="w-12 h-12 rounded-full bg-[#3B4D14] text-white flex items-center justify-center shrink-0 hover:bg-[#2F3E0F] transition-colors cursor-pointer"
          >
            {heroPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
          </button>
        </div>
      </Card>

      {/* Track List */}
      <section className="pb-2">
        <div className="flex items-center justify-between mb-2.5 px-0.5">
          <h2 className="text-[17px] font-semibold text-[#1B1C17]">Curated Library</h2>
          <span className="text-[12.5px] text-[#596246] tabular-nums">
            {visibleTracks.length} tracks
          </span>
        </div>
        <Card className="rounded-[22px] p-0 overflow-hidden divide-y divide-[#EAE8DE]">
          {visibleTracks.map((track, idx) => {
            const active = isPlaying && playingTrackId === track.id;
            const style = TRACK_STYLES[idx % TRACK_STYLES.length];
            const Icon = style.icon;
            return (
              <div
                key={track.id}
                className={`px-3.5 py-3 flex items-center justify-between gap-2.5 ${
                  active ? 'bg-[#EEF2E2]/45' : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div
                    className="w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0"
                    style={{ backgroundColor: style.bg, color: style.color }}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p
                      className={`text-[14.5px] font-semibold truncate ${
                        active ? 'text-[#3B4D14]' : 'text-[#1B1C17]'
                      }`}
                    >
                      {track.title}
                    </p>
                    <p className="text-[12px] text-[#596246] truncate tabular-nums">
                      {track.durationLabel} · {track.category}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleDownload(track.id)}
                    aria-label={track.downloaded ? `Remove ${track.title} offline` : `Download ${track.title}`}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[#596246] hover:bg-[#FBFAF1] cursor-pointer"
                  >
                    {track.downloaded ? (
                      <Check className="w-4 h-4 text-[#3B4D14]" />
                    ) : (
                      <Download className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onTogglePlay(track.id)}
                    aria-label={active ? `Pause ${track.title}` : `Play ${track.title}`}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#3B4D14] text-white'
                        : 'bg-[#FBFAF1] border border-[#EAE8DE] text-[#1B1C17] hover:bg-[#EEF2E2]'
                    }`}
                  >
                    {active ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                  </button>
                </div>
              </div>
            );
          })}
        </Card>
      </section>

      {/* Inline Sticky Mini Player */}
      {activeTrack && isPlaying && (
        <div className="sticky bottom-4 z-30 bg-white border border-[#EAE8DE] rounded-[20px] p-3 shadow-float-sheet overflow-hidden animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-[12px] overflow-hidden bg-[#3B4D14] shrink-0">
              <SafeImage
                src={AppAssets.audioEvening}
                alt={activeTrack.title}
                fallbackTitle="Audio"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold text-[#1B1C17] truncate">
                {activeTrack.title}
              </p>
              <p className="text-[12px] text-[#596246] tabular-nums">
                Playing · {activeTrack.durationLabel} · Offline
              </p>
            </div>
            <button
              type="button"
              onClick={() => onTogglePlay(activeTrack.id)}
              aria-label={`Pause ${activeTrack.title}`}
              className="w-10 h-10 rounded-full bg-[#EEF2E2] text-[#3B4D14] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-2.5 h-1 w-full bg-[#EEF2E2] rounded-full overflow-hidden">
            <div className="h-full w-2/5 bg-[#3B4D14] rounded-full" />
          </div>
        </div>
      )}
    </div>
  );
}
