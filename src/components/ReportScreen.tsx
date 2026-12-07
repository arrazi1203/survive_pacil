import { Award, BookOpen, Coins, HeartPulse, Home, Receipt, RotateCcw, Smile } from 'lucide-react';
import { motion } from 'motion/react';
import { PANDA_SPRITES, PARTNER_SPRITES, PandaMood } from '../data/assets';
import { RaporData, TOTAL_HARI, formatRp } from '../engine/gameEngine';
import { soundManager } from '../utils/audio';

interface ReportScreenProps {
  rapor: RaporData;
  onPlayAgain: () => void;
  onReturnMenu: () => void;
}

const ENDING_THEME: Record<
  RaporData['kode'],
  { accent: string; bgTint: string; mood: PandaMood }
> = {
  tumbang: { accent: '#C45F3F', bgTint: '#FFC0C0', mood: 'sedih' },
  kiamat: { accent: '#C45F3F', bgTint: '#FFC0C0', mood: 'panik' },
  academic: { accent: '#2F6FB0', bgTint: '#80B0E8', mood: 'lelah' },
  seimbang: { accent: '#008471', bgTint: '#D6D35F', mood: 'senang' },
  survivor: { accent: '#898E46', bgTint: '#F4D242', mood: 'normal' },
};

export default function ReportScreen({
  rapor,
  onPlayAgain,
  onReturnMenu,
}: ReportScreenProps) {
  const theme = ENDING_THEME[rapor.kode];
  const showFriends = rapor.kode !== 'tumbang';

  return (
    <div className="min-h-screen w-full bg-[#E1DD75] px-4 py-8 sm:px-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto w-full max-w-5xl rounded-3xl border-[3.5px] border-[#008471] bg-[#FBF7EE] p-6 text-[#1F2925] shadow-2xl sm:p-8"
      >
        {/* Header */}
        <div className="flex flex-col items-center border-b border-[#008471]/20 pb-6 text-center">
          <span className="text-xs font-bold tracking-widest text-[#5A635E] uppercase">
            Rapor Akhir · {rapor.badge}
          </span>
          <h1
            className="mt-1 text-4xl font-bold tracking-wide sm:text-5xl"
            style={{ color: theme.accent }}
          >
            {rapor.ending}
          </h1>
          <p className="mt-2 max-w-xl text-base font-medium italic text-[#38433E] sm:text-lg">
            “{rapor.dialog}”
          </p>
        </div>

        {/* Character & Summary Grid */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
          {/* Left: Character Cast Reaction */}
          <div
            className="flex flex-col items-center justify-center rounded-2xl p-6"
            style={{ backgroundColor: `${theme.bgTint}45` }}
          >
            <div className="flex items-end justify-center gap-3">
              <img
                src={PANDA_SPRITES[theme.mood]}
                alt={`Panda (${theme.mood})`}
                referrerPolicy="no-referrer"
                className="h-44 w-auto object-contain drop-shadow-md"
              />
              {showFriends && (
                <div className="flex flex-col gap-2">
                  <img
                    src={PARTNER_SPRITES.palem.src}
                    alt="Palem"
                    referrerPolicy="no-referrer"
                    className="h-20 w-auto object-contain"
                  />
                  <img
                    src={PARTNER_SPRITES.pacul.src}
                    alt="Pacul"
                    referrerPolicy="no-referrer"
                    className="h-20 w-auto object-contain"
                  />
                </div>
              )}
            </div>
            <p className="mt-4 text-center text-sm font-semibold text-[#3C4742] tabular-nums">
              Hari dijalani: {rapor.hari}/{TOTAL_HARI} hari
            </p>
          </div>

          {/* Right: Financial & Stat Breakdown */}
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[#008471]/25 bg-white p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#008471]">
                  <Coins className="h-4 w-4" />
                  SALDO AKHIR
                </div>
                <div className="mt-1 text-2xl font-bold text-[#1F2925] tabular-nums">
                  {formatRp(rapor.saldo)}
                </div>
              </div>

              <div className="rounded-xl border border-[#C45F3F]/25 bg-white p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#C45F3F]">
                  <Receipt className="h-4 w-4" />
                  TOTAL PENGELUARAN
                </div>
                <div className="mt-1 text-2xl font-bold text-[#1F2925] tabular-nums">
                  {formatRp(rapor.pengeluaran)}
                </div>
              </div>

              <div className="rounded-xl border border-[#80B0E8]/45 bg-white p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#2F6FB0]">
                  <Award className="h-4 w-4" />
                  IP SIMULASI
                </div>
                <div className="mt-1 text-2xl font-bold text-[#1F2925] tabular-nums">
                  {rapor.ip.toFixed(2)}{' '}
                  <span className="text-xs font-medium text-[#5A635E]">/ 4.00</span>
                </div>
                <p className="text-[11px] text-[#66706B]">Bukan perhitungan IP resmi</p>
              </div>
            </div>

            {/* Final 3 Bars */}
            <div className="grid gap-3 rounded-xl border border-[#008471]/20 bg-white p-4 sm:grid-cols-3">
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-[#C45F3F]">
                  <span className="inline-flex items-center gap-1">
                    <HeartPulse className="h-3.5 w-3.5" />
                    Kesehatan
                  </span>
                  <span className="tabular-nums">{rapor.kes}/100</span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[#EFEAE0]">
                  <div className="h-full bg-[#C45F3F]" style={{ width: `${rapor.kes}%` }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-bold text-[#9A7B06]">
                  <span className="inline-flex items-center gap-1">
                    <Smile className="h-3.5 w-3.5" />
                    Kebahagiaan
                  </span>
                  <span className="tabular-nums">{rapor.keb}/100</span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[#EFEAE0]">
                  <div className="h-full bg-[#F4D242]" style={{ width: `${rapor.keb}%` }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-bold text-[#2F6FB0]">
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5" />
                    Akademik
                  </span>
                  <span className="tabular-nums">{rapor.aka}/100</span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[#EFEAE0]">
                  <div className="h-full bg-[#80B0E8]" style={{ width: `${rapor.aka}%` }} />
                </div>
              </div>
            </div>

            {/* Financial Literacy Tip */}
            <div className="rounded-xl border border-[#008471]/25 bg-[#008471]/10 px-4 py-3.5 text-sm text-[#1F2925]">
              <span className="font-bold text-[#008471]">Tips Literasi Keuangan: </span>
              {rapor.tips}
            </div>
          </div>
        </div>

        {/* Expense Log */}
        <div className="mt-6 rounded-2xl border border-[#008471]/20 bg-white p-4">
          <h2 className="text-sm font-bold text-[#008471]">
            Catatan Pengeluaran Bulan Ini ({rapor.riwayatPengeluaran.length} transaksi)
          </h2>
          {rapor.riwayatPengeluaran.length === 0 ? (
            <p className="mt-2 text-sm text-[#5A635E]">Belum ada pengeluaran tercatat.</p>
          ) : (
            <div className="mt-2.5 max-h-44 divide-y divide-[#EFEAE0] overflow-y-auto pr-1 text-sm">
              {rapor.riwayatPengeluaran.map((entry, idx) => (
                <div key={idx} className="flex items-center justify-between gap-4 py-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-bold text-[#5A635E] tabular-nums">
                      Hari {entry.hari}
                    </span>
                    <span className="font-medium text-[#1F2925]">{entry.keterangan}</span>
                  </div>
                  <span className="font-bold text-[#C45F3F] tabular-nums">
                    -{formatRp(entry.jumlah)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => {
              soundManager.playSfx('click');
              onPlayAgain();
            }}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-[3px] border-[#008471] bg-[#F4D242] px-7 py-2.5 text-base font-bold text-[#1F2925] shadow-[0_3px_0_#008471] transition-transform duration-150 hover:-translate-y-0.5"
          >
            <RotateCcw className="h-4 w-4" />
            Main Lagi
          </button>

          <button
            type="button"
            onClick={() => {
              soundManager.playSfx('click');
              onReturnMenu();
            }}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-[#008471]/40 bg-white px-6 py-2.5 text-base font-bold text-[#1F2925] transition-colors hover:border-[#008471]"
          >
            <Home className="h-4 w-4 text-[#008471]" />
            Kembali ke Menu
          </button>
        </div>
      </motion.div>
    </div>
  );
}
