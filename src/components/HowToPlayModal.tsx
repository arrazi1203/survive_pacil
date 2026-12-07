import { BookOpen, Coins, HeartPulse, Smile, X } from 'lucide-react';
import { soundManager } from '../utils/audio';

interface HowToPlayModalProps {
  open: boolean;
  onClose: () => void;
}

export default function HowToPlayModal({ open, onClose }: HowToPlayModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={() => {
        soundManager.playSfx('click');
        onClose();
      }}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border-[3px] border-[#008471] bg-[#FBF7EE] p-6 text-[#1F2925] shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#008471]/20 pb-4">
          <div>
            <h2 id="guide-title" className="text-2xl font-bold text-[#008471]">
              Cara Main Survive, Pacil!
            </h2>
            <p className="mt-1 text-sm text-[#4A5550]">
              Bertahan 30 hari di Fasilkom UI dengan uang saku awal{' '}
              <span className="font-bold text-[#008471] tabular-nums">Rp1.500.000</span>.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundManager.playSfx('click');
              onClose();
            }}
            aria-label="Tutup panduan"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#008471]/30 bg-white text-[#1F2925] transition-colors hover:bg-[#FFC0C0]/40"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#008471]/20 bg-white p-3.5">
            <div className="flex items-center gap-2 font-bold text-[#008471]">
              <Coins className="h-4 w-4" />
              Uang (Rp1.500.000)
            </div>
            <p className="mt-1 text-sm text-[#424D48]">
              Berkurang untuk makan, jajanan kampus, kafe, transportasi, dan kebutuhan mendadak. Pilihan di atas saldo otomatis dinonaktifkan.
            </p>
          </div>

          <div className="rounded-xl border border-[#C45F3F]/25 bg-white p-3.5">
            <div className="flex items-center gap-2 font-bold text-[#C45F3F]">
              <HeartPulse className="h-4 w-4" />
              Kesehatan (0–100)
            </div>
            <p className="mt-1 text-sm text-[#424D48]">
              Turun akibat begadang atau kelelahan; naik saat makan dan istirahat. Jika mencapai 0, Panda tumbang dan permainan langsung berakhir.
            </p>
          </div>

          <div className="rounded-xl border border-[#D6D35F]/60 bg-white p-3.5">
            <div className="flex items-center gap-2 font-bold text-[#9A7B06]">
              <Smile className="h-4 w-4" />
              Kebahagiaan (0–100)
            </div>
            <p className="mt-1 text-sm text-[#424D48]">
              Naik saat nongkrong bersama Palem &amp; Pacul atau self-reward, turun bila terlalu tertekan tugas terus-menerus.
            </p>
          </div>

          <div className="rounded-xl border border-[#80B0E8]/40 bg-white p-3.5">
            <div className="flex items-center gap-2 font-bold text-[#2F6FB0]">
              <BookOpen className="h-4 w-4" />
              Akademik (0–100)
            </div>
            <p className="mt-1 text-sm text-[#424D48]">
              Naik ketika rajin belajar, hadir kelas, dan menyelesaikan tugas SCELE tepat waktu. Menentukan IP simulasi di rapor akhir.
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-2 rounded-xl bg-[#D1CAEA]/35 p-4 text-sm text-[#2A332E]">
          <p className="font-semibold text-[#1F2925]">Aturan Penting Harian:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Klik kotak dialog (atau tekan Enter/Spasi) untuk membaca percakapan hingga tombol pilihan muncul.</li>
            <li>Setiap tombol menampilkan harga dan pratinjau dampak angka ke 4 indikator sebelum dipilih.</li>
            <li>Pada hari yang bukan event makanan, biaya makan dasar <strong className="tabular-nums">Rp20.000</strong> dipotong otomatis di akhir hari.</li>
            <li>Di Hari 4 keputusan belajarmu bersama Palem memengaruhi hasil Kuis Kalkulus pada Hari 5.</li>
          </ul>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={() => {
              soundManager.playSfx('click');
              onClose();
            }}
            className="min-h-[44px] rounded-xl border-2 border-[#008471] bg-[#F4D242] px-6 py-2.5 text-base font-bold text-[#1F2925] shadow-[0_3px_0_#008471] transition-transform duration-150 hover:-translate-y-0.5"
          >
            Mengerti, Siap Main!
          </button>
        </div>
      </div>
    </div>
  );
}
