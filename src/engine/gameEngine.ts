import { AMBIEN_LINES, EVENT_TETAP, EventChoice, GameEvent, KARTU_RANDOM, PREFERENSI_HARI } from '../data/events';

export const UANG_AWAL = 1_500_000;
export const UANG_BAR_MAX = UANG_AWAL * 2;
export const KESEHATAN_AWAL = 50;
export const KEBAHAGIAAN_AWAL = 50;
export const AKADEMIK_AWAL = 50;
export const BIAYA_MAKAN_DASAR = 20_000;
export const TOTAL_HARI = 30;

export const FASE_LIST = [
  { no: 1, start: 1, end: 7, nama: 'Minggu Pertama' },
  { no: 2, start: 8, end: 14, nama: 'Minggu Kedua' },
  { no: 3, start: 15, end: 21, nama: 'Minggu Ketiga' },
  { no: 4, start: 22, end: 30, nama: 'Akhir Bulan' },
] as const;

export type EndingKode = 'tumbang' | 'kiamat' | 'academic' | 'seimbang' | 'survivor';

export const ENDING_INFO: Record<EndingKode, { nama: string; dialog: string; badge: string }> = {
  tumbang: {
    nama: 'PANDA TUMBANG',
    dialog: 'Tugas bisa dikejar, tubuh perlu dijaga.',
    badge: 'Akhir Darurat',
  },
  kiamat: {
    nama: 'KIAMAT PACIL',
    dialog: 'Saldo nol. Kalender masih jalan.',
    badge: 'Krisis Finansial',
  },
  academic: {
    nama: 'ACADEMIC WEAPON',
    dialog: 'Nilai tinggi, waktu tidur dicari.',
    badge: 'Pejuang Akademik',
  },
  seimbang: {
    nama: 'PANDA SEIMBANG',
    dialog: 'Berhasil bertahan tanpa melupakan diri.',
    badge: 'Ending Terbaik',
  },
  survivor: {
    nama: 'SURVIVOR PACIL',
    dialog: 'Nggak sempurna, tapi berhasil sampai akhir bulan.',
    badge: 'Bertahan Hidup',
  },
};

export interface ExpenseEntry {
  hari: number;
  keterangan: string;
  jumlah: number;
}

export interface StatDelta {
  uang: number;
  kes: number;
  keb: number;
  aka: number;
}

export interface PlayerState {
  hari: number;
  uang: number;
  kes: number;
  keb: number;
  aka: number;
  persiapanKuis: 0 | 1 | 2;
  totalPengeluaran: number;
  riwayatPengeluaran: ExpenseEntry[];
  kartuKemarin: number | null;
  kartuDipakai: number[];
  tumbang: boolean;
  selesai: boolean;
}

export interface DayTurnData {
  event: GameEvent;
  ambien: string | null;
  opsi: EventChoice[];
}

export interface ChoiceResolution {
  nextState: PlayerState;
  choice: EventChoice;
  delta: StatDelta;
  catatan: string[];
}

export interface RaporData {
  kode: EndingKode;
  ending: string;
  dialog: string;
  badge: string;
  hari: number;
  saldo: number;
  pengeluaran: number;
  kes: number;
  keb: number;
  aka: number;
  ip: number;
  tips: string;
  riwayatPengeluaran: ExpenseEntry[];
}

export function formatRp(n: number): string {
  return 'Rp' + Math.round(n).toLocaleString('id-ID');
}

export function getFaseInfo(hari: number) {
  const found = FASE_LIST.find((f) => hari >= f.start && hari <= f.end);
  return found ?? FASE_LIST[FASE_LIST.length - 1];
}

export function createInitialPlayerState(): PlayerState {
  return {
    hari: 1,
    uang: UANG_AWAL,
    kes: KESEHATAN_AWAL,
    keb: KEBAHAGIAAN_AWAL,
    aka: AKADEMIK_AWAL,
    persiapanKuis: 0,
    totalPengeluaran: 0,
    riwayatPengeluaran: [],
    kartuKemarin: null,
    kartuDipakai: [],
    tumbang: false,
    selesai: false,
  };
}

export function startDayTurn(state: PlayerState): { turn: DayTurnData; nextCardState: Pick<PlayerState, 'kartuKemarin' | 'kartuDipakai'> } {
  const h = state.hari;
  let event: GameEvent;
  let kartuKemarin: number | null = state.kartuKemarin;
  let kartuDipakai = [...state.kartuDipakai];

  if (EVENT_TETAP[h]) {
    event = EVENT_TETAP[h];
    kartuKemarin = null;
  } else {
    const pref = PREFERENSI_HARI[h] ?? Object.keys(KARTU_RANDOM).map(Number);
    let kandidat = pref.filter((k) => k !== state.kartuKemarin);
    if (kandidat.length === 0) {
      kandidat = Object.keys(KARTU_RANDOM)
        .map(Number)
        .filter((k) => k !== state.kartuKemarin);
    }
    const baru = kandidat.filter((k) => !state.kartuDipakai.includes(k));
    const pool = baru.length > 0 ? baru : kandidat;
    const chosenId = pool[Math.floor(Math.random() * pool.length)];
    kartuKemarin = chosenId;
    if (!kartuDipakai.includes(chosenId)) {
      kartuDipakai.push(chosenId);
    }
    event = KARTU_RANDOM[chosenId];
  }

  const opsi = event.buildChoices({
    persiapanKuis: state.persiapanKuis,
    uang: state.uang,
  });

  // Safety guard: ensure at least one choice is always affordable
  if (!opsi.some((o) => o.uang <= state.uang)) {
    if (event.gantiMakan) {
      opsi.push({
        id: 'fallback_makan_seadanya',
        label: 'Makan seadanya (uang sisa habis)',
        hasil: 'Panda makan seadanya. Perut belum benar-benar puas, saldo menyentuh nol.',
        pandaRespons: 'Yang penting hari ini masih keisi... besok harus lebih ekstra hati-hati.',
        uang: state.uang,
        kes: -10,
        keb: -3,
        aka: 0,
        pandaMoodHasil: 'sedih',
      });
    } else {
      opsi.push({
        id: 'fallback_lewati',
        label: 'Lewati saja (saldo tidak cukup)',
        hasil: 'Panda tidak punya cukup uang dan memilih melewatkan kesempatan ini.',
        pandaRespons: 'Sabar dulu ya dompet, fokus jaga sisa uang buat makan.',
        uang: 0,
        kes: 0,
        keb: -5,
        aka: 0,
        pandaMoodHasil: 'sedih',
      });
    }
  }

  const ambien = event.ambienEligible
    ? AMBIEN_LINES[Math.floor(Math.random() * AMBIEN_LINES.length)]
    : null;

  return {
    turn: { event, ambien, opsi },
    nextCardState: { kartuKemarin, kartuDipakai },
  };
}

export function resolveChoice(
  state: PlayerState,
  event: GameEvent,
  choice: EventChoice
): ChoiceResolution {
  const before = { uang: state.uang, kes: state.kes, keb: state.keb, aka: state.aka };
  let uang = state.uang - choice.uang;
  let totalPengeluaran = state.totalPengeluaran + choice.uang;
  let kes = state.kes + choice.kes;
  let keb = state.keb + choice.keb;
  let aka = state.aka + choice.aka;
  const persiapanKuis = choice.kuis !== undefined ? choice.kuis : state.persiapanKuis;

  const riwayatPengeluaran = [...state.riwayatPengeluaran];
  if (choice.uang > 0) {
    riwayatPengeluaran.push({
      hari: state.hari,
      keterangan: choice.label,
      jumlah: choice.uang,
    });
  }

  const catatan: string[] = [];

  if (!event.gantiMakan) {
    if (uang >= BIAYA_MAKAN_DASAR) {
      uang -= BIAYA_MAKAN_DASAR;
      totalPengeluaran += BIAYA_MAKAN_DASAR;
      riwayatPengeluaran.push({
        hari: state.hari,
        keterangan: 'Biaya makan dasar harian',
        jumlah: BIAYA_MAKAN_DASAR,
      });
      catatan.push(`Biaya makan dasar hari ini dipotong: ${formatRp(BIAYA_MAKAN_DASAR)}`);
    } else {
      if (uang > 0) {
        totalPengeluaran += uang;
        riwayatPengeluaran.push({
          hari: state.hari,
          keterangan: 'Sisa saldo untuk makan dasar',
          jumlah: uang,
        });
      }
      uang = 0;
      kes -= 10;
      catatan.push('Saldo tidak cukup untuk makan dasar: Uang menjadi Rp0, Kesehatan -10');
    }
  }

  kes = Math.max(0, Math.min(100, kes));
  keb = Math.max(0, Math.min(100, keb));
  aka = Math.max(0, Math.min(100, aka));
  uang = Math.max(0, uang);

  const tumbang = kes <= 0;
  const selesai = tumbang || state.hari >= TOTAL_HARI;

  const nextState: PlayerState = {
    ...state,
    uang,
    kes,
    keb,
    aka,
    persiapanKuis,
    totalPengeluaran,
    riwayatPengeluaran,
    tumbang,
    selesai,
  };

  const delta: StatDelta = {
    uang: uang - before.uang,
    kes: kes - before.kes,
    keb: keb - before.keb,
    aka: aka - before.aka,
  };

  return { nextState, choice, delta, catatan };
}

export function evaluateEnding(state: PlayerState): EndingKode {
  if (state.kes <= 0) return 'tumbang';
  if (state.uang === 0 && state.kes < 35) return 'kiamat';
  if (state.aka >= 85 && (state.kes < 45 || state.keb < 35)) return 'academic';
  if (state.uang >= 100_000 && state.kes >= 50 && state.keb >= 50 && state.aka >= 70) return 'seimbang';
  return 'survivor';
}

export function getTipsKeuangan(state: PlayerState): string {
  if (state.uang < 100_000) {
    return 'Sisihkan dana untuk kebutuhan mendadak sebelum membelanjakan sisanya.';
  }
  if (state.keb < 50) {
    return 'Self-reward tidak harus mahal: film atau camilan hemat di kos pun bisa mengisi ulang semangat.';
  }
  return 'Catat pengeluaran kecil yang berulang; di situlah uang bulanan sering menghilang.';
}

export function buildRapor(state: PlayerState): RaporData {
  const kode = evaluateEnding(state);
  const info = ENDING_INFO[kode];
  return {
    kode,
    ending: info.nama,
    dialog: info.dialog,
    badge: info.badge,
    hari: state.hari,
    saldo: state.uang,
    pengeluaran: state.totalPengeluaran,
    kes: state.kes,
    keb: state.keb,
    aka: state.aka,
    ip: Math.min(4.0, state.aka / 25),
    tips: getTipsKeuangan(state),
    riwayatPengeluaran: state.riwayatPengeluaran,
  };
}
