import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { INTRO_LINES } from '../data/events';
import { soundManager } from '../utils/audio';

interface PrologScreenProps {
  onFinish: () => void;
}

export default function PrologScreen({ onFinish }: PrologScreenProps) {
  const [index, setIndex] = useState(0);
  const current = INTRO_LINES[index];
  const isLast = index >= INTRO_LINES.length - 1;

  const advance = () => {
    soundManager.playSfx('click');
    if (isLast) {
      onFinish();
    } else {
      setIndex((prev) => prev + 1);
    }
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        soundManager.playSfx('click');
        if (index >= INTRO_LINES.length - 1) {
          onFinish();
        } else {
          setIndex((prev) => prev + 1);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        soundManager.playSfx('click');
        onFinish();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [index, onFinish]);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={advance}
      aria-label="Lanjutkan prolog"
      className="relative flex min-h-screen w-full cursor-pointer flex-col items-center justify-center bg-[#0D100F] px-6 py-12 select-none focus:outline-none"
    >
      <div className="mx-auto w-full max-w-3xl text-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-4"
          >
            {current.speaker && (
              <p
                className={`text-sm font-semibold tracking-wide ${
                  current.speaker === 'Panda' ? 'text-[#F4D242]' : 'text-[#80B0E8]'
                }`}
              >
                {current.speaker}
              </p>
            )}
            <p
              className={`text-2xl leading-relaxed font-medium text-balance sm:text-3xl ${
                current.speaker === 'Panda' ? 'text-[#F4D242]' : 'text-[#FBF7EE]'
              }`}
            >
              {current.speaker ? `“${current.text}”` : current.text}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-12 flex items-center gap-2">
        {INTRO_LINES.map((_, idx) => (
          <span
            key={idx}
            className={`h-2 rounded-full transition-all duration-200 ${
              idx === index ? 'w-7 bg-[#F4D242]' : idx < index ? 'w-2 bg-[#008471]' : 'w-2 bg-white/25'
            }`}
          />
        ))}
      </div>

      <div className="absolute inset-x-0 bottom-7 flex items-center justify-between px-6 sm:px-10">
        <span className="text-xs font-medium text-white/55">
          Klik layar atau tekan Enter untuk lanjut ({index + 1}/{INTRO_LINES.length})
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            soundManager.playSfx('click');
            onFinish();
          }}
          className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4D242]"
        >
          Lewati Prolog (Esc)
        </button>
      </div>
    </div>
  );
}
