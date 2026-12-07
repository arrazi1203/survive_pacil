import { useState } from 'react';
import { RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { soundManager } from '../utils/audio';
import LandingSvgScene from './LandingSvgScene';

interface TitleMenuProps {
  onStart: () => void;
  onOpenGuide: () => void;
  onReplayProlog: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

export default function TitleMenu({
  onStart,
  onOpenGuide,
  onReplayProlog,
  muted,
  onToggleMute,
}: TitleMenuProps) {
  const [hovered, setHovered] = useState<'play' | 'guide' | null>(null);

  return (
    <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[#EAE89D]">
      {/* Minimal utility controls top-right */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-end gap-2.5 px-4 pt-4 sm:px-6 sm:pt-5">
        <button
          type="button"
          onClick={() => {
            soundManager.playSfx('click');
            onReplayProlog();
          }}
          className="pointer-events-auto inline-flex min-h-[38px] items-center gap-2 rounded-xl border-2 border-[#008371]/45 bg-[#FBF7EE]/95 px-3.5 py-1.5 text-xs font-semibold text-[#1F2925] shadow-sm transition-transform duration-150 hover:-translate-y-0.5 hover:border-[#008371] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008371] whitespace-nowrap shrink-0 sm:text-sm"
        >
          <RotateCcw className="h-4 w-4 text-[#008371]" />
          Putar Prolog
        </button>
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Aktifkan suara' : 'Bisukan suara'}
          className="pointer-events-auto inline-flex min-h-[38px] items-center gap-2 rounded-xl border-2 border-[#008371]/45 bg-[#FBF7EE]/95 px-3.5 py-1.5 text-xs font-semibold text-[#1F2925] shadow-sm transition-transform duration-150 hover:-translate-y-0.5 hover:border-[#008371] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008371] whitespace-nowrap shrink-0 sm:text-sm"
        >
          {muted ? (
            <VolumeX className="h-4 w-4 text-[#C45F3F]" />
          ) : (
            <Volume2 className="h-4 w-4 text-[#008371]" />
          )}
          {muted ? 'Suara Mati' : 'Suara Aktif'}
        </button>
      </div>

      {/* Top sky extension for taller viewports */}
      <div className="flex-1 bg-[#EAE89D]" />

      {/* 16:9 Vector Stage anchored flush to bottom on desktop/tablet */}
      <div className="relative flex w-full shrink-0 justify-center">
        {/* Seamless horizontal sky & desk extensions for ultrawide viewports */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[60.1852%] bg-[#EAE89D]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[39.8148%] bg-[#7A5A3A]"
        />

        <div className="relative z-10 aspect-[16/9] w-full max-w-[calc(100dvh*16/9)]">
          <LandingSvgScene hovered={hovered} />

          {/* Accessible PLAY button mapped to SVG rect (x:919..1240, y:604..734) */}
          <button
            type="button"
            aria-label="Mulai bermain"
            onMouseEnter={() => setHovered('play')}
            onMouseLeave={() => setHovered((prev) => (prev === 'play' ? null : prev))}
            onFocus={() => setHovered('play')}
            onBlur={() => setHovered((prev) => (prev === 'play' ? null : prev))}
            onClick={() => {
              soundManager.playSfx('click');
              soundManager.startBgm();
              onStart();
            }}
            className="absolute left-[47.86%] top-[55.93%] h-[12.04%] w-[16.72%] cursor-pointer rounded-full bg-transparent focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#008371]"
          />

          {/* Accessible Cara Main (?) button mapped to SVG rect (x:1263..1394, y:601..731) */}
          <button
            type="button"
            aria-label="Cara Main"
            title="Cara Main"
            onMouseEnter={() => setHovered('guide')}
            onMouseLeave={() => setHovered((prev) => (prev === 'guide' ? null : prev))}
            onFocus={() => setHovered('guide')}
            onBlur={() => setHovered((prev) => (prev === 'guide' ? null : prev))}
            onClick={() => {
              soundManager.playSfx('click');
              onOpenGuide();
            }}
            className="absolute left-[65.78%] top-[55.65%] h-[12.04%] w-[6.82%] cursor-pointer rounded-full bg-transparent focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#008371]"
          />
        </div>
      </div>

      {/* Bottom desk extension on portrait mobile so stage stays centered without floating cut on desktop */}
      <div className="flex-1 bg-[#7A5A3A] sm:hidden" />
    </div>
  );
}
