import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Coins,
  HeartPulse,
  HelpCircle,
  History,
  Home,
  Smile,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BACKGROUNDS,
  PANDA_SPRITES,
  PARTNER_SPRITES,
  PandaMood,
  PartnerKey,
  SceneKey,
} from '../data/assets';
import { EventChoice } from '../data/events';
import {
  ChoiceResolution,
  DayTurnData,
  TOTAL_HARI,
  UANG_BAR_MAX,
  formatRp,
  PlayerState,
} from '../engine/gameEngine';
import { soundManager } from '../utils/audio';

interface GameScreenProps {
  player: PlayerState;
  turn: DayTurnData;
  resolution: ChoiceResolution | null;
  muted: boolean;
  onToggleMute: () => void;
  onOpenGuide: () => void;
  onReturnMenu: () => void;
  onSelectChoice: (choice: EventChoice) => void;
  onNextDay: () => void;
}

function getDefaultPandaMood(player: PlayerState): PandaMood {
  if (player.kes <= 0) return 'sedih';
  if (player.kes < 40) return 'lelah';
  if (player.keb < 35) return 'sedih';
  if (player.keb >= 70) return 'senang';
  return 'normal';
}

function formatDeltaChips(choice: EventChoice): Array<{ label: string; positive: boolean; neutral?: boolean }> {
  const chips: Array<{ label: string; positive: boolean; neutral?: boolean }> = [];
  if (choice.uang > 0) {
    chips.push({ label: `Uang -${formatRp(choice.uang)}`, positive: false });
  } else {
    chips.push({ label: 'Gratis (Rp0)', positive: true, neutral: true });
  }
  if (choice.kes !== 0) {
    chips.push({
      label: `Kesehatan ${choice.kes > 0 ? '+' : ''}${choice.kes}`,
      positive: choice.kes > 0,
    });
  }
  if (choice.keb !== 0) {
    chips.push({
      label: `Kebahagiaan ${choice.keb > 0 ? '+' : ''}${choice.keb}`,
      positive: choice.keb > 0,
    });
  }
  if (choice.aka !== 0) {
    chips.push({
      label: `Akademik ${choice.aka > 0 ? '+' : ''}${choice.aka}`,
      positive: choice.aka > 0,
    });
  }
  return chips;
}

export default function GameScreen({
  player,
  turn,
  resolution,
  muted,
  onToggleMute,
  onOpenGuide,
  onReturnMenu,
  onSelectChoice,
  onNextDay,
}: GameScreenProps) {
  const [lineIndex, setLineIndex] = useState(0);
  const [showChoices, setShowChoices] = useState(false);
  const [showLog, setShowLog] = useState(false);
  const lastPlayedLineRef = useRef<string>('');

  const { event, ambien, opsi } = turn;
  const lines = event.baris;
  const currentLine = lines[Math.min(lineIndex, lines.length - 1)];
  const phase: 'dialogue' | 'choices' | 'result' = resolution
    ? 'result'
    : showChoices
      ? 'choices'
      : 'dialogue';

  // Reset dialogue index whenever day/event changes
  useEffect(() => {
    setLineIndex(0);
    setShowChoices(false);
    setShowLog(false);
    lastPlayedLineRef.current = '';
  }, [player.hari, event.kode]);

  // Play line SFX once when a notification line appears
  useEffect(() => {
    if (phase !== 'dialogue' || !currentLine?.sfx) return;
    const key = `${player.hari}-${event.kode}-${lineIndex}`;
    if (lastPlayedLineRef.current !== key) {
      lastPlayedLineRef.current = key;
      soundManager.playSfx(currentLine.sfx);
    }
  }, [phase, currentLine, player.hari, event.kode, lineIndex]);

  const advanceDialogue = () => {
    if (phase !== 'dialogue') return;
    soundManager.playSfx('click');
    if (lineIndex + 1 < lines.length) {
      setLineIndex((prev) => prev + 1);
    } else {
      setShowChoices(true);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showLog) {
        if (e.key === 'Escape') setShowLog(false);
        return;
      }
      if (phase === 'dialogue' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        advanceDialogue();
      } else if (phase === 'result' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        soundManager.playSfx('click');
        onNextDay();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const activeScene: SceneKey =
    (phase === 'dialogue' && currentLine?.sceneOverride) ||
    (phase === 'dialogue'
      ? lines.slice(0, lineIndex + 1).reduce<SceneKey>((acc, l) => l.sceneOverride ?? acc, event.latar)
      : lines.reduce<SceneKey>((acc, l) => l.sceneOverride ?? acc, event.latar));

  const bgInfo = BACKGROUNDS[activeScene];

  const activePartner: PartnerKey =
    phase === 'dialogue'
      ? currentLine?.partner ?? event.defaultPartner
      : event.defaultPartner;

  const pandaMood: PandaMood =
    phase === 'result'
      ? resolution?.choice.pandaMoodHasil ?? getDefaultPandaMood(player)
      : currentLine?.pandaMood ?? getDefaultPandaMood(player);

  const isPandaSpeaking =
    phase === 'result' ||
    (phase === 'dialogue' && currentLine?.speaker === 'Panda');

  const isPartnerSpeaking =
    phase === 'dialogue' &&
    Boolean(currentLine?.speaker) &&
    (currentLine.speaker!.includes('Palem') || currentLine.speaker!.includes('Pacul'));

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[#19201D]">
      {/* Full-bleed Scene Background */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeScene}
          initial={{ opacity: 0.35 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0.35 }}
          transition={{ duration: 0.3 }}
          className="pointer-events-none absolute inset-0"
        >
          <img
            src={bgInfo.src}
            alt={bgInfo.label}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111715]/92 via-[#111715]/28 to-[#111715]/68" />
        </motion.div>
      </AnimatePresence>

      {/* Top HUD Header */}
      <header className="relative z-20 w-full px-3 pt-3 sm:px-5 sm:pt-4">
        <div className="relative flex items-start gap-3 pr-14 sm:gap-4 sm:pr-16">
          {/* Top-Left Corner: Calendar Day Badge */}
          <div
            aria-label={`Hari ${player.hari} dari ${TOTAL_HARI}`}
            className="relative shrink-0 pt-2 select-none"
          >
            {/* Two calendar ring clips */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-around px-3.5"
            >
              <span className="h-4 w-2 rounded-full bg-[#3C4649] ring-2 ring-white" />
              <span className="h-4 w-2 rounded-full bg-[#3C4649] ring-2 ring-white" />
            </div>
            <div className="w-[70px] overflow-hidden rounded-2xl bg-[#FCF8EF] shadow-[0_4px_10px_rgba(0,0,0,0.22)] sm:w-[76px]">
              <div className="h-4 bg-[#DE4E40] sm:h-5" />
              <div className="flex flex-col items-center justify-center px-2 py-1.5 text-center text-[#111514]">
                <span className="text-[10px] leading-none font-bold tracking-wider sm:text-[11px]">
                  HARI
                </span>
                <span className="mt-0.5 text-2xl leading-none font-bold tabular-nums sm:text-[26px]">
                  {player.hari}
                </span>
              </div>
            </div>
          </div>

          {/* Center: 4 Stat Bars Side-by-Side (Uang=Kuning, Sehat=Pink, Bahagia=Hijau, Akademik=Biru) */}
          <div className="grid min-w-0 flex-1 grid-cols-4 items-center gap-2 pt-2.5 sm:gap-3.5 sm:pt-3">
            {/* Uang (Kuning) */}
            <div className="relative flex min-w-0 items-center">
              <div className="relative z-20 -mr-5 shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.18)] sm:-mr-6">
                <Coins className="h-11 w-11 fill-[#FCE694] text-[#D99B00] stroke-[2.2] sm:h-14 sm:w-14" />
              </div>
              <div className="relative min-w-0 flex-1 rounded-full border-[3.5px] border-[#D99B00] bg-[#FBF7EE] py-1.5 pr-2 pl-6 shadow-[0_4px_10px_rgba(0,0,0,0.18)] sm:py-2 sm:pr-2.5 sm:pl-7">
                <span
                  className="pointer-events-none absolute -top-3.5 right-3 z-30 text-sm leading-none font-bold tracking-wide text-[#FBF7EE] sm:-top-4 sm:right-4 sm:text-base"
                  style={{
                    WebkitTextStroke: '4px #D99B00',
                    paintOrder: 'stroke fill',
                  }}
                >
                  Uang
                </span>
                <div className="relative flex h-5 w-full items-center justify-center overflow-hidden rounded-full border-2 border-[#D99B00] bg-[#FCE694] sm:h-6">
                  <div
                    className="absolute inset-y-[2px] left-[2px] rounded-full bg-[#D99B00] transition-all duration-300"
                    style={{
                      width:
                        player.uang > 0
                          ? `calc(${Math.min(100, (player.uang / UANG_BAR_MAX) * 100)}% - 4px)`
                          : '0px',
                    }}
                  />
                  <span
                    className="relative z-10 truncate px-1.5 text-[11px] font-bold text-white tabular-nums sm:text-xs"
                    style={{ textShadow: '0 1px 2px rgba(92, 62, 0, 0.7)' }}
                  >
                    {formatRp(player.uang)}
                  </span>
                </div>
              </div>
            </div>

            {/* Kesehatan (Pink) */}
            <div className="relative flex min-w-0 items-center">
              <div className="relative z-20 -mr-5 shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.18)] sm:-mr-6">
                <HeartPulse className="h-11 w-11 fill-[#E5A9BC] text-[#CF4E75] stroke-[2.2] sm:h-14 sm:w-14" />
              </div>
              <div className="relative min-w-0 flex-1 rounded-full border-[3.5px] border-[#CF4E75] bg-[#FBF7EE] py-1.5 pr-2 pl-6 shadow-[0_4px_10px_rgba(0,0,0,0.18)] sm:py-2 sm:pr-2.5 sm:pl-7">
                <span
                  className="pointer-events-none absolute -top-3.5 right-3 z-30 text-sm leading-none font-bold tracking-wide text-[#FBF7EE] sm:-top-4 sm:right-4 sm:text-base"
                  style={{
                    WebkitTextStroke: '4px #CF4E75',
                    paintOrder: 'stroke fill',
                  }}
                >
                  Kesehatan
                </span>
                <div className="relative flex h-5 w-full items-center justify-center overflow-hidden rounded-full border-2 border-[#CF4E75] bg-[#E5A9BC] sm:h-6">
                  <div
                    className="absolute inset-y-[2px] left-[2px] rounded-full bg-[#CF4E75] transition-all duration-300"
                    style={{
                      width: player.kes > 0 ? `calc(${player.kes}% - 4px)` : '0px',
                    }}
                  />
                  <span
                    className="relative z-10 text-xs font-bold text-white tabular-nums sm:text-sm"
                    style={{ textShadow: '0 1px 2px rgba(95, 16, 42, 0.65)' }}
                  >
                    {player.kes}
                  </span>
                </div>
              </div>
            </div>

            {/* Kebahagiaan (Hijau) */}
            <div className="relative flex min-w-0 items-center">
              <div className="relative z-20 -mr-5 shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.18)] sm:-mr-6">
                <Smile className="h-11 w-11 fill-[#9AD3C7] text-[#008371] stroke-[2.2] sm:h-14 sm:w-14" />
              </div>
              <div className="relative min-w-0 flex-1 rounded-full border-[3.5px] border-[#008371] bg-[#FBF7EE] py-1.5 pr-2 pl-6 shadow-[0_4px_10px_rgba(0,0,0,0.18)] sm:py-2 sm:pr-2.5 sm:pl-7">
                <span
                  className="pointer-events-none absolute -top-3.5 right-3 z-30 text-sm leading-none font-bold tracking-wide text-[#FBF7EE] sm:-top-4 sm:right-4 sm:text-base"
                  style={{
                    WebkitTextStroke: '4px #008371',
                    paintOrder: 'stroke fill',
                  }}
                >
                  Kebahagiaan
                </span>
                <div className="relative flex h-5 w-full items-center justify-center overflow-hidden rounded-full border-2 border-[#008371] bg-[#9AD3C7] sm:h-6">
                  <div
                    className="absolute inset-y-[2px] left-[2px] rounded-full bg-[#008371] transition-all duration-300"
                    style={{
                      width: player.keb > 0 ? `calc(${player.keb}% - 4px)` : '0px',
                    }}
                  />
                  <span
                    className="relative z-10 text-xs font-bold text-white tabular-nums sm:text-sm"
                    style={{ textShadow: '0 1px 2px rgba(0, 58, 49, 0.65)' }}
                  >
                    {player.keb}
                  </span>
                </div>
              </div>
            </div>

            {/* Akademik (Biru) */}
            <div className="relative flex min-w-0 items-center">
              <div className="relative z-20 -mr-5 shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.18)] sm:-mr-6">
                <BookOpen className="h-11 w-11 fill-[#A6CBEF] text-[#2E74B8] stroke-[2.2] sm:h-14 sm:w-14" />
              </div>
              <div className="relative min-w-0 flex-1 rounded-full border-[3.5px] border-[#2E74B8] bg-[#FBF7EE] py-1.5 pr-2 pl-6 shadow-[0_4px_10px_rgba(0,0,0,0.18)] sm:py-2 sm:pr-2.5 sm:pl-7">
                <span
                  className="pointer-events-none absolute -top-3.5 right-3 z-30 text-sm leading-none font-bold tracking-wide text-[#FBF7EE] sm:-top-4 sm:right-4 sm:text-base"
                  style={{
                    WebkitTextStroke: '4px #2E74B8',
                    paintOrder: 'stroke fill',
                  }}
                >
                  Akademik
                </span>
                <div className="relative flex h-5 w-full items-center justify-center overflow-hidden rounded-full border-2 border-[#2E74B8] bg-[#A6CBEF] sm:h-6">
                  <div
                    className="absolute inset-y-[2px] left-[2px] rounded-full bg-[#2E74B8] transition-all duration-300"
                    style={{
                      width: player.aka > 0 ? `calc(${player.aka}% - 4px)` : '0px',
                    }}
                  />
                  <span
                    className="relative z-10 text-xs font-bold text-white tabular-nums sm:text-sm"
                    style={{ textShadow: '0 1px 2px rgba(15, 48, 82, 0.65)' }}
                  >
                    {player.aka}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Top-Right: 4 Circular Utility Controls Stacked Vertically */}
          <div className="absolute top-0 right-0 flex shrink-0 flex-col items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                soundManager.playSfx('click');
                setShowLog(true);
              }}
              aria-label="Riwayat dialog"
              title="Riwayat Dialog"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border-[3.5px] border-[#008371] bg-[#F5D244] text-[#008371] shadow-[0_3px_6px_rgba(0,0,0,0.25)] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008371]"
            >
              <History className="h-5 w-5 stroke-[2.5]" />
            </button>
            <button
              type="button"
              onClick={() => {
                soundManager.playSfx('click');
                onOpenGuide();
              }}
              aria-label="Cara Main"
              title="Cara Main"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border-[3.5px] border-[#008371] bg-[#F5D244] text-[#008371] shadow-[0_3px_6px_rgba(0,0,0,0.25)] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008371]"
            >
              <HelpCircle className="h-5 w-5 stroke-[2.5]" />
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Aktifkan suara' : 'Bisukan suara'}
              title={muted ? 'Aktifkan Suara' : 'Bisukan Suara'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border-[3.5px] border-[#008371] bg-[#F5D244] text-[#008371] shadow-[0_3px_6px_rgba(0,0,0,0.25)] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008371]"
            >
              {muted ? (
                <VolumeX className="h-5 w-5 stroke-[2.5] text-[#C45F3F]" />
              ) : (
                <Volume2 className="h-5 w-5 stroke-[2.5]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                soundManager.playSfx('click');
                onReturnMenu();
              }}
              aria-label="Kembali ke menu"
              title="Kembali ke Menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border-[3.5px] border-[#008371] bg-[#F5D244] text-[#008371] shadow-[0_3px_6px_rgba(0,0,0,0.25)] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008371]"
            >
              <Home className="h-5 w-5 stroke-[2.5]" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Stage: Character Sprites */}
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-end px-3 pb-4 sm:px-6 sm:pb-6">
        <div className="relative flex min-h-[210px] items-end justify-center gap-6 px-4 pt-4 sm:min-h-[270px] sm:gap-16">
          {/* Panda Character Sprite */}
          <motion.div
            key={`panda-${pandaMood}`}
            initial={{ opacity: 0.7, y: 8, scale: 0.96 }}
            animate={{
              opacity: isPartnerSpeaking ? 0.85 : 1,
              y: isPandaSpeaking ? -6 : 0,
              scale: isPandaSpeaking ? 1.04 : 0.98,
            }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center"
          >
            <img
              src={PANDA_SPRITES[pandaMood]}
              alt={`Panda (${pandaMood})`}
              referrerPolicy="no-referrer"
              className="h-40 w-auto object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.45)] sm:h-56"
            />
          </motion.div>

          {/* Side Character (Palem or Pacul) */}
          <AnimatePresence mode="wait">
            {activePartner !== 'none' && (
              <motion.div
                key={`partner-${activePartner}`}
                initial={{ opacity: 0, x: 24 }}
                animate={{
                  opacity: isPandaSpeaking ? 0.88 : 1,
                  x: 0,
                  y: isPartnerSpeaking ? -6 : 0,
                  scale: isPartnerSpeaking ? 1.04 : 0.98,
                }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-center"
              >
                <img
                  src={PARTNER_SPRITES[activePartner].src}
                  alt={PARTNER_SPRITES[activePartner].name}
                  referrerPolicy="no-referrer"
                  className="h-38 w-auto object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.45)] sm:h-54"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Visual Novel Box */}
        <section className="relative z-20 mx-auto w-full max-w-4xl">
          {phase === 'dialogue' && (
            <div
              role="button"
              tabIndex={0}
              onClick={advanceDialogue}
              aria-label="Lanjutkan dialog"
              className="notebook-paper cursor-pointer rounded-2xl border-[3px] border-[#008471] px-6 py-5 pl-16 text-[#1F2925] shadow-2xl transition-transform duration-150 hover:border-[#006B5B] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#F4D242] sm:px-8 sm:py-6 sm:pl-20"
            >
              {ambien && lineIndex === 0 && (
                <p className="mb-2 text-xs font-medium italic text-[#5B645F] sm:text-sm">
                  {ambien}
                </p>
              )}

              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-sm font-bold tracking-wide sm:text-base ${
                    currentLine.speaker === 'Panda'
                      ? 'text-[#008471]'
                      : currentLine.speaker?.includes('Palem')
                        ? 'text-[#6A702E]'
                        : currentLine.speaker?.includes('Pacul')
                          ? 'text-[#2F6FB0]'
                          : currentLine.speaker
                            ? 'text-[#C45F3F]'
                            : 'text-[#5A635E]'
                  }`}
                >
                  {currentLine.speaker ?? 'Narasi'}
                </span>
                <span className="text-xs font-semibold text-[#6E7772] tabular-nums">
                  {lineIndex + 1} / {lines.length}
                </span>
              </div>

              <p className="mt-2 min-h-[3.5rem] text-lg leading-relaxed font-medium text-[#1F2925] sm:text-xl">
                {currentLine.speaker ? `“${currentLine.text}”` : currentLine.text}
              </p>

              <div className="mt-3 flex items-center justify-end gap-1.5 text-xs font-semibold text-[#008471]">
                <span>Klik atau tekan Spasi untuk lanjut</span>
                <ChevronRight className="h-4 w-4" />
              </div>
            </div>
          )}

          {phase === 'choices' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="rounded-2xl border-[3px] border-[#008471] bg-[#FBF7EE] p-5 text-[#1F2925] shadow-2xl sm:p-6"
            >
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#008471]/20 pb-2.5">
                <div>
                  <span className="text-xs font-bold tracking-wide text-[#008471]">
                    KEPUTUSAN HARI {player.hari}
                  </span>
                  <h2 className="text-lg font-bold text-[#1F2925] sm:text-xl">
                    {lines[lines.length - 1].speaker
                      ? `${lines[lines.length - 1].speaker}: “${lines[lines.length - 1].text}”`
                      : lines[lines.length - 1].text}
                  </h2>
                </div>
                <span className="text-xs font-medium text-[#5A635E]">
                  Saldo tersedia: <strong className="text-[#008471] tabular-nums">{formatRp(player.uang)}</strong>
                </span>
              </div>

              <div className="grid gap-2.5">
                {opsi.map((choice, idx) => {
                  const affordable = choice.uang <= player.uang;
                  const chips = formatDeltaChips(choice);
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      disabled={!affordable}
                      onClick={() => {
                        if (!affordable) return;
                        soundManager.playSfx(choice.uang > 0 ? 'notifMbanking' : 'click');
                        onSelectChoice(choice);
                      }}
                      className={`group flex w-full flex-col justify-between gap-2 rounded-xl border-2 px-4 py-3 text-left transition-all duration-150 sm:flex-row sm:items-center ${
                        affordable
                          ? 'border-[#008471]/35 bg-white hover:-translate-y-0.5 hover:border-[#008471] hover:bg-[#F4D242]/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008471]'
                          : 'cursor-not-allowed border-[#C45F3F]/25 bg-[#EFEAE0] opacity-65'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                            affordable
                              ? 'bg-[#F4D242] text-[#1F2925] group-hover:bg-[#008471] group-hover:text-white'
                              : 'bg-[#D6CFC2] text-[#6E6A63]'
                          }`}
                        >
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <div>
                          <div className="text-base font-bold text-[#1F2925]">
                            {choice.label}
                            {choice.sublabel && (
                              <span className="ml-2 text-xs font-medium text-[#646D68]">
                                · {choice.sublabel}
                              </span>
                            )}
                          </div>
                          {!affordable && (
                            <p className="mt-0.5 text-xs font-semibold text-[#C45F3F]">
                              Saldo tidak cukup ({formatRp(choice.uang)} dibutuhkan)
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Explicit numerical impact readout */}
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pl-10 text-xs font-semibold sm:justify-end sm:pl-0 tabular-nums">
                        {chips.map((c, cIdx) => (
                          <span
                            key={cIdx}
                            className={
                              c.neutral
                                ? 'text-[#5A635E]'
                                : c.positive
                                  ? 'text-[#007463]'
                                  : 'text-[#B24729]'
                            }
                          >
                            {c.label}
                          </span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {phase === 'result' && resolution && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="notebook-paper rounded-2xl border-[3px] border-[#008471] px-6 py-5 pl-16 text-[#1F2925] shadow-2xl sm:px-8 sm:py-6 sm:pl-20"
            >
              <div className="space-y-3">
                <div>
                  <span className="text-xs font-bold tracking-wide text-[#C45F3F]">
                    HASIL KEPUTUSAN
                  </span>
                  <p className="mt-1 text-base font-semibold text-[#1F2925] sm:text-lg">
                    {resolution.choice.hasil}
                  </p>
                </div>

                <div className="rounded-xl bg-[#D1CAEA]/35 px-4 py-2.5">
                  <span className="text-xs font-bold text-[#008471]">Panda:</span>{' '}
                  <span className="text-sm font-medium text-[#1F2925] sm:text-base">
                    “{resolution.choice.pandaRespons}”
                  </span>
                </div>

                {/* Delta & System Notes */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold sm:text-sm tabular-nums">
                  {resolution.delta.uang !== 0 && (
                    <span className={resolution.delta.uang > 0 ? 'text-[#007463]' : 'text-[#B24729]'}>
                      Uang {resolution.delta.uang > 0 ? '+' : '-'}
                      {formatRp(Math.abs(resolution.delta.uang))}
                    </span>
                  )}
                  {resolution.delta.kes !== 0 && (
                    <span className={resolution.delta.kes > 0 ? 'text-[#007463]' : 'text-[#B24729]'}>
                      Kesehatan {resolution.delta.kes > 0 ? '+' : ''}
                      {resolution.delta.kes}
                    </span>
                  )}
                  {resolution.delta.keb !== 0 && (
                    <span className={resolution.delta.keb > 0 ? 'text-[#007463]' : 'text-[#B24729]'}>
                      Kebahagiaan {resolution.delta.keb > 0 ? '+' : ''}
                      {resolution.delta.keb}
                    </span>
                  )}
                  {resolution.delta.aka !== 0 && (
                    <span className={resolution.delta.aka > 0 ? 'text-[#007463]' : 'text-[#B24729]'}>
                      Akademik {resolution.delta.aka > 0 ? '+' : ''}
                      {resolution.delta.aka}
                    </span>
                  )}
                </div>

                {resolution.catatan.map((note, idx) => (
                  <p key={idx} className="text-xs font-medium text-[#5B645F]">
                    · {note}
                  </p>
                ))}

                {player.tumbang && (
                  <p className="text-sm font-bold text-[#C45F3F]">
                    Kesehatan Panda mencapai 0! Panda tumbang dan tidak bisa melanjutkan hari.
                  </p>
                )}

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playSfx('click');
                      onNextDay();
                    }}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border-2 border-[#008471] bg-[#F4D242] px-6 py-2.5 text-base font-bold text-[#1F2925] shadow-[0_3px_0_#008471] transition-transform duration-150 hover:-translate-y-0.5"
                  >
                    {player.selesai ? 'Lihat Rapor Akhir' : `Lanjut ke Hari ${player.hari + 1}`}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </section>
      </main>

      {/* Dialogue History Drawer/Modal */}
      {showLog && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Riwayat dialog hari ini"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setShowLog(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border-[3px] border-[#008471] bg-[#FBF7EE] p-5 text-[#1F2925] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#008471]/20 pb-3">
              <h3 className="text-lg font-bold text-[#008471]">
                Riwayat Dialog — Hari {player.hari}
              </h3>
              <button
                type="button"
                onClick={() => setShowLog(false)}
                aria-label="Tutup riwayat"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#1F2925] hover:bg-[#FFC0C0]/40"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 max-h-80 space-y-2.5 overflow-y-auto pr-1 text-sm">
              {ambien && <p className="italic text-[#5A635E]">{ambien}</p>}
              {lines.slice(0, showChoices || resolution ? lines.length : lineIndex + 1).map((l, idx) => (
                <div key={idx} className="rounded-xl bg-white p-3">
                  <div className="text-xs font-bold text-[#008471]">
                    {l.speaker ?? 'Narasi'}
                  </div>
                  <div className="mt-0.5 text-[#1F2925]">{l.text}</div>
                </div>
              ))}
              {resolution && (
                <div className="rounded-xl bg-[#F4D242]/25 p-3">
                  <div className="text-xs font-bold text-[#008471]">Pilihan Kamu</div>
                  <div className="mt-0.5 font-semibold">{resolution.choice.label}</div>
                  <div className="mt-1 text-[#2E3833]">{resolution.choice.hasil}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
