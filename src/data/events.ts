import { PandaMood, PartnerKey, SceneKey } from './assets';
import { CAFE_LIST, JAJAN_LIST, MAKANAN_LIST, MenuCatalogItem, sampleTieredMakanan, sampleUnique } from './menus';

export interface DialogueLine {
  speaker: string | null;
  text: string;
  pandaMood?: PandaMood;
  partner?: PartnerKey;
  sfx?: 'notifGame' | 'notifMbanking';
  sceneOverride?: SceneKey;
}

export interface EventChoice {
  id: string;
  label: string;
  sublabel?: string;
  hasil: string;
  pandaRespons: string;
  uang: number; // biaya positif = mengurangi saldo
  kes: number;
  keb: number;
  aka: number;
  kuis?: 0 | 1 | 2;
  pandaMoodHasil?: PandaMood;
}

export interface GameEvent {
  kode: string;
  judul: string;
  kategori: string;
  waktu: string;
  latar: SceneKey;
  defaultPartner: PartnerKey;
  gantiMakan: boolean;
  ambienEligible: boolean;
  baris: DialogueLine[];
  buildChoices: (ctx: { persiapanKuis: 0 | 1 | 2; uang: number }) => EventChoice[];
}

export const INTRO_LINES: DialogueLine[] = [
  {
    speaker: 'Narator',
    text: 'Selamat! Kamu resmi menjadi mahasiswa Fakultas Ilmu Komputer Universitas Indonesia.',
  },
  {
    speaker: 'Narator',
    text: 'Tempat tugas datang tanpa henti, deadline terasa lebih cepat daripada waktu tidur, dan kuis Kalkulus selalu punya cara untuk mengejutkanmu.',
  },
  {
    speaker: 'Narator',
    text: 'Kamu akan menjalani 30 hari sebagai seekor Panda, mahasiswa Pacil yang baru saja menerima uang saku bulanan.',
  },
  {
    speaker: 'Panda',
    text: 'Bulan ini gue pasti bisa hidup hemat, rajin belajar, tidur cukup, dan masih sempat nongkrong bareng Palem sama Pacul!',
  },
  {
    speaker: 'Narator',
    text: 'Terdengar mudah, bukan?',
  },
  {
    speaker: null,
    text: 'Sayangnya... kamu belum tahu apa yang akan terjadi selama 30 hari ke depan.',
  },
];

export const AMBIEN_LINES: string[] = [
  'Pagi berlalu dengan kuliah seperti biasa. Makan dan kebutuhan dasar sudah beres.',
  'Hari ini Panda sudah kuliah, sudah makan, dan sudah mengecek ponsel berkali-kali.',
  'Kelas selesai tanpa drama. Setidaknya, sampai sekarang.',
];

function rpLabel(n: number): string {
  return 'Rp' + Math.round(n).toLocaleString('id-ID');
}

function menuToChoice(
  item: MenuCatalogItem,
  idx: number,
  options?: {
    prefix?: string;
    extraPrice?: number;
    aka?: number;
    kuis?: 0 | 1 | 2;
    kesOverride?: number;
    kebOverride?: number;
    hasil?: string;
    respons?: string;
  }
): EventChoice {
  const totalHarga = item.harga + (options?.extraPrice ?? 0);
  const kes = options?.kesOverride ?? item.kes;
  const keb = options?.kebOverride ?? item.keb;
  const aka = options?.aka ?? 0;
  const labelPrefix = options?.prefix ? `${options.prefix} ` : '';
  return {
    id: `${item.id}_${idx}`,
    label: `${labelPrefix}${item.nama}`,
    sublabel: item.lokasi,
    hasil:
      options?.hasil ??
      `Panda memilih ${item.nama} (${rpLabel(totalHarga)}). Perut aman dan suasana hati ikut terjaga.`,
    pandaRespons:
      options?.respons ??
      (totalHarga <= 16_000
        ? `Lumayan banget, ${item.nama} cuma ${rpLabel(totalHarga)} tapi sudah bikin kenyang!`
        : `${item.nama} emang enak banget sih, tapi abis ini dompet harus tetap dijaga ya!`),
    uang: totalHarga,
    kes,
    keb,
    aka,
    kuis: options?.kuis,
    pandaMoodHasil: keb >= 8 ? 'senang' : 'normal',
  };
}

function buildSceleEvent(hari: number, topik: string): GameEvent {
  return {
    kode: `scele${hari}`,
    judul: `Tugas Besar SCELE - Minggu ${Math.floor(hari / 7)}`,
    kategori: 'Akademik',
    waktu: '20.00',
    latar: 'kos',
    defaultPartner: 'none',
    gantiMakan: false,
    ambienEligible: true,
    baris: [
      {
        speaker: null,
        text: '20.00. Panda membuka laptop di kamar kos; notifikasi pengumpulan tugas muncul.',
        pandaMood: 'normal',
      },
      {
        speaker: 'SCELE',
        text: `Pengingat: tenggat ${topik} besok pukul 23.59.`,
        pandaMood: 'kaget',
        sfx: 'notifGame',
      },
      {
        speaker: 'Panda',
        text: 'Baru juga kemarin gue ngerjain tugas. Kok SCELE sudah manggil lagi?',
        pandaMood: 'lelah',
      },
    ],
    buildChoices: () => [
      {
        id: 'scele_now',
        label: 'Kerjakan sekarang sampai beres',
        hasil: 'Tugas selesai tepat waktu. Panda boleh bernapas sebentar.',
        pandaRespons: 'Akhirnya submit juga! Tinggal rebahan sebentar sebelum besok kuliah lagi.',
        uang: 0,
        kes: -8,
        keb: -4,
        aka: 12,
        pandaMoodHasil: 'lelah',
      },
      {
        id: 'scele_later',
        label: 'Tunda, malam ini istirahat dulu',
        hasil: 'Malam ini tenang. Besok mungkin notifikasinya tidak setenang ini.',
        pandaRespons: 'Badan butuh istirahat. Besok pagi gue kebut sebelum kelas mulai!',
        uang: 0,
        kes: 6,
        keb: 6,
        aka: -9,
        pandaMoodHasil: 'normal',
      },
    ],
  };
}

export const EVENT_TETAP: Record<number, GameEvent> = {
  1: {
    kode: 'hari1',
    judul: 'Transfer dari Ibu & Makan Siang Pertama',
    kategori: 'Keuangan / Makanan',
    waktu: '07.00 / 12.00',
    latar: 'kos',
    defaultPartner: 'none',
    gantiMakan: true,
    ambienEligible: false,
    baris: [
      {
        speaker: null,
        text: '07.00. Kamar kos Panda. Notifikasi ponsel menyala dua kali.',
        pandaMood: 'normal',
      },
      {
        speaker: 'M-banking',
        text: 'Transfer masuk sebesar Rp1.500.000.',
        pandaMood: 'senang',
        sfx: 'notifMbanking',
      },
      {
        speaker: 'Ibu',
        text: 'Ibu sudah kirim uang bulanan, ya, Nak. Dipakai baik-baik. Jangan lupa makan yang benar.',
        pandaMood: 'senang',
        sfx: 'notifGame',
      },
      {
        speaker: 'Panda',
        text: 'Siap, Bu! Bulan ini aku bakal jadi mahasiswa paling hemat se-Pacil.',
        pandaMood: 'senang',
      },
      {
        speaker: null,
        text: '12.00. Jam istirahat kuliah di Kantin. Palem dan Pacul sudah menunggu untuk makan siang.',
        pandaMood: 'normal',
        partner: 'palem',
        sceneOverride: 'kantin',
      },
    ],
    buildChoices: () => {
      const picks = sampleTieredMakanan(3);
      return picks.map((item, idx) =>
        menuToChoice(item, idx, {
          prefix: 'Pesan',
          hasil:
            item.harga <= 16_000
              ? `Panda memilih ${item.nama} (${rpLabel(item.harga)}). Perut kenyang, rekening tetap aman!`
              : `Panda merayakan hari gajian dengan ${item.nama} (${rpLabel(item.harga)}). Enak banget!`,
        })
      );
    },
  },

  2: {
    kode: 'hari2',
    judul: 'Token Listrik Kos Bunyi!',
    kategori: 'Tagihan Kos',
    waktu: '19.00',
    latar: 'kos',
    defaultPartner: 'none',
    gantiMakan: false,
    ambienEligible: true,
    baris: [
      {
        speaker: null,
        text: '19.00. Meteran listrik kamar kos berbunyi “tit... tit... tit...” tanda kWh hampir habis.',
        pandaMood: 'kaget',
        sfx: 'notifGame',
      },
      {
        speaker: 'Panda',
        text: 'Baru hari kedua udah nyanyi aja nih meteran. Harus isi token sebulan biar aman buat laptop sama lampu belajar.',
        pandaMood: 'lelah',
      },
    ],
    buildChoices: () => [
      {
        id: 'token_full',
        label: 'Isi token listrik sebulan penuh',
        sublabel: 'Kos nyaman',
        hasil: 'Token masuk! Lampu, kulkas mini, dan charger laptop aman sepanjang bulan.',
        pandaRespons: 'Sip, sebulan ke depan nggak bakal gelap-gelapan pas ngerjain tugas!',
        uang: 100_000,
        kes: 4,
        keb: 4,
        aka: 4,
        pandaMoodHasil: 'senang',
      },
      {
        id: 'token_hemat',
        label: 'Tunda isi penuh, irit listrik & nebeng colokan kampus',
        hasil: 'Listrik kos sering mati di malam hari; Panda jadi kurang nyaman istirahat dan belajar.',
        pandaRespons: 'Agak ribet sih bolak-balik cari colokan di Fasilkom demi ngehemat...',
        uang: 0,
        kes: -5,
        keb: -6,
        aka: -4,
        pandaMoodHasil: 'sedih',
      },
    ],
  },

  3: {
    kode: 'hari3',
    judul: 'Kuota Paket Data Sekarat',
    kategori: 'Tagihan Bulanan',
    waktu: '08.30',
    latar: 'kampus',
    defaultPartner: 'pacul',
    gantiMakan: false,
    ambienEligible: true,
    baris: [
      {
        speaker: null,
        text: '08.30. Ponsel Panda menerima SMS peringatan kuota internet tinggal 50 MB.',
        pandaMood: 'kaget',
        partner: 'pacul',
        sfx: 'notifGame',
      },
      {
        speaker: 'Pacul',
        text: 'Eh, file slide dosen barusan di-share di grup. Udah lo download belum?',
        pandaMood: 'panik',
        partner: 'pacul',
      },
      {
        speaker: 'Panda',
        text: 'Bentaaar, kuota gue sekarat! Nggak beli paket data sebulan bisa kudet materi sama SCELE.',
        pandaMood: 'panik',
        partner: 'pacul',
      },
    ],
    buildChoices: () => [
      {
        id: 'data_sebulan',
        label: 'Beli paket data internet sebulan',
        sublabel: 'Kuota bulanan',
        hasil: 'Paket data aktif untuk sebulan penuh! Akses SCELE, grup kelas, dan ojol lancar tanpa drama.',
        pandaRespons: 'Aman! Tinggal fokus kuliah tanpa takut sinyal putus di jalan.',
        uang: 50_000,
        kes: 0,
        keb: 4,
        aka: 6,
        pandaMoodHasil: 'senang',
      },
      {
        id: 'data_wifi',
        label: 'Tidak beli, andalkan Wi-Fi kampus & kos saja',
        hasil: 'Uang utuh, tapi Panda sering tertinggal info mendadak saat sedang di perjalanan.',
        pandaRespons: 'Hemat Rp50.000 sih, cuma agak deg-degan kalau Wi-Fi kos lagi lemot.',
        uang: 0,
        kes: 0,
        keb: -5,
        aka: -6,
        pandaMoodHasil: 'lelah',
      },
    ],
  },

  4: {
    kode: 'hari4',
    judul: 'Ajakan Belajar Bareng Sebelum Kuis',
    kategori: 'Akademik / Kafe',
    waktu: '15.00',
    latar: 'cafe',
    defaultPartner: 'palem',
    gantiMakan: false,
    ambienEligible: true,
    baris: [
      {
        speaker: null,
        text: '15.00. Ponsel Panda bergetar; pesan dari Palem masuk selepas kuliah.',
        pandaMood: 'normal',
        partner: 'palem',
        sfx: 'notifGame',
      },
      {
        speaker: 'Palem',
        text: 'Besok kuis Kalkulus! Mau belajar bareng sambil ngopi di kafe, belajar sendiri di kos, atau... pasrah?',
        pandaMood: 'kaget',
        partner: 'palem',
      },
      {
        speaker: 'Panda',
        text: 'Kalau integral bisa masuk ke otak lewat Wi-Fi, gue udah beli paket data unlimited.',
        pandaMood: 'panik',
        partner: 'palem',
      },
    ],
    buildChoices: () => {
      const budgetCafes = CAFE_LIST.filter((c) => c.harga <= 25_000);
      const priceyCafes = CAFE_LIST.filter((c) => c.harga > 25_000);
      const cafeA = sampleUnique(budgetCafes, 1)[0];
      const cafeB = sampleUnique(priceyCafes, 1)[0];
      return [
        menuToChoice(cafeA, 0, {
          prefix: 'Belajar bareng Palem di',
          aka: 12,
          kuis: 2,
          kesOverride: 0,
          kebOverride: 5,
          hasil: `Belajar bareng Palem di ${cafeA.nama} bikin rumus Kalkulus akhirnya masuk akal!`,
          respons: `Worth it banget nongkrong di ${cafeA.nama} bareng Palem. Besok kuis gue siap tempur!`,
        }),
        menuToChoice(cafeB, 1, {
          prefix: 'Belajar fokus + traktir diri di',
          aka: 14,
          kuis: 2,
          kesOverride: 1,
          kebOverride: 8,
          hasil: `Suasana nyaman di ${cafeB.nama} bikin Panda dan Palem lancar bahas semua latihan soal!`,
          respons: `Agak pricey sih di ${cafeB.nama}, tapi materi Kalkulus langsung nempel di kepala.`,
        }),
        {
          id: 'study_kos',
          label: 'Belajar mandiri di kos',
          hasil: 'Hening, fokus, dan nggak perlu keluar uang minuman kafe.',
          pandaRespons: 'Sepi sih belajar sendirian, tapi dompet aman dan catatan beres.',
          uang: 0,
          kes: 0,
          keb: -2,
          aka: 10,
          kuis: 1,
          pandaMoodHasil: 'normal',
        },
        {
          id: 'study_skip',
          label: 'Nanti aja, rebahan dulu',
          hasil: 'Gue percaya diri. Itu masalah buat Panda besok pagi.',
          pandaRespons: 'Otak butuh istirahat dulu... semoga besok soalnya bersahabat.',
          uang: 0,
          kes: 2,
          keb: 8,
          aka: -8,
          kuis: 0,
          pandaMoodHasil: 'senang',
        },
      ];
    },
  },

  5: {
    kode: 'hari5',
    judul: 'Kuis Kalkulus',
    kategori: 'Akademik',
    waktu: '08.00',
    latar: 'kelas',
    defaultPartner: 'pacul',
    gantiMakan: false,
    ambienEligible: false,
    baris: [
      {
        speaker: null,
        text: '08.00. Ruang kelas Fasilkom. Dosen membagikan soal kuis di samping meja Panda dan Pacul.',
        pandaMood: 'panik',
        partner: 'pacul',
      },
      {
        speaker: 'Dosen',
        text: 'Silakan mulai. Waktu pengerjaan 45 menit.',
        pandaMood: 'panik',
        partner: 'pacul',
      },
      {
        speaker: 'Pacul',
        text: 'Bro, ini soal nomor dua maksudnya apa dah...',
        pandaMood: 'panik',
        partner: 'pacul',
      },
      {
        speaker: 'Panda',
        text: 'Tuhan, semoga yang keluar bukan soal dari dimensi lain.',
        pandaMood: 'panik',
        partner: 'pacul',
      },
    ],
    buildChoices: ({ persiapanKuis }) => {
      if (persiapanKuis === 2) {
        return [
          {
            id: 'kuis_siap',
            label: 'Kerjakan soal kuis dengan percaya diri',
            hasil: '“Wah, yang semalam dibahas bareng Palem keluar!” Belajar bareng ternyata ada hasilnya.',
            pandaRespons: 'Mantap! Semua soal keisi rapi. Pacul sampai melongo ngelihat gue keluar duluan.',
            uang: 0,
            kes: 0,
            keb: 4,
            aka: 10,
            pandaMoodHasil: 'senang',
          },
        ];
      }
      if (persiapanKuis === 1) {
        return [
          {
            id: 'kuis_lumayan',
            label: 'Kerjakan soal kuis semaksimal mungkin',
            hasil: '“Masih ada yang susah, tapi setidaknya gue bisa mulai ngerjain.”',
            pandaRespons: 'Untung semalam sempat baca catatan di kos. Lumayan selamat lah!',
            uang: 0,
            kes: 0,
            keb: 0,
            aka: 7,
            pandaMoodHasil: 'normal',
          },
        ];
      }
      return [
        {
          id: 'kuis_pasrah',
          label: 'Kerjakan soal kuis seadanya',
          hasil: '“Ini integral atau surat perpisahan?” Panda dan Pacul pulang dengan wajah pucat.',
          pandaRespons: 'Menyesal banget kemarin malah rebahan. Lain kali harus nyicil belajar!',
          uang: 0,
          kes: 0,
          keb: -6,
          aka: -10,
          pandaMoodHasil: 'sedih',
        },
      ];
    },
  },

  6: {
    kode: 'hari6',
    judul: 'Kebutuhan Hidup Minggu 1: Sampo & Sabun Habis',
    kategori: 'Kebutuhan Kos',
    waktu: '17.00',
    latar: 'kos',
    defaultPartner: 'none',
    gantiMakan: false,
    ambienEligible: true,
    baris: [
      {
        speaker: null,
        text: '17.00. Waktu mandi sore, botol sampo dan sabun mandi di kamar mandi kos ternyata sudah kosong.',
        pandaMood: 'kaget',
      },
      {
        speaker: 'Panda',
        text: 'Pantesan pas dipencet bunyinya angin doang... Tiap minggu pasti ada aja kebutuhan kos yang habis.',
        pandaMood: 'lelah',
      },
    ],
    buildChoices: () => [
      {
        id: 'minggu1_hemat',
        label: 'Beli sampo & sabun ukuran hemat di minimarket',
        hasil: 'Sampo dan sabun terisi lagi; Panda tetap bersih dan segar untuk kuliah besok.',
        pandaRespons: 'Pilih kemasan hemat aja biar uang bulanan tetap terkendali.',
        uang: 28_000,
        kes: 5,
        keb: 3,
        aka: 0,
        pandaMoodHasil: 'normal',
      },
      {
        id: 'minggu1_lengkap',
        label: 'Beli sampo, sabun, plus sekalian snack kamar kos',
        hasil: 'Perlengkapan mandi aman dan stok camilan malam di kos ikut terisi!',
        pandaRespons: 'Sekalian jalan biar nggak bolak-balik minimarket minggu ini.',
        uang: 45_000,
        kes: 6,
        keb: 7,
        aka: 0,
        pandaMoodHasil: 'senang',
      },
      {
        id: 'minggu1_tunda',
        label: 'Tunda belanja, pakai sisa air & sabun seadanya',
        hasil: 'Dompet tidak berkurang, tetapi kebersihan dan kenyamanan Panda menurun.',
        pandaRespons: 'Besok-besok nggak boleh ditunda lagi nih urusan mandi...',
        uang: 0,
        kes: -6,
        keb: -5,
        aka: 0,
        pandaMoodHasil: 'sedih',
      },
    ],
  },

  7: buildSceleEvent(7, 'latihan Matdis'),

  9: {
    kode: 'hari9',
    judul: 'Galon Kos Habis!',
    kategori: 'Kebutuhan Kos',
    waktu: '16.30',
    latar: 'kos',
    defaultPartner: 'palem',
    gantiMakan: false,
    ambienEligible: true,
    baris: [
      {
        speaker: null,
        text: '16.30. Panda pulang kuliah dengan tenggorokan kering, lalu menyadari galon air minum di kos sudah kosong.',
        pandaMood: 'lelah',
      },
      {
        speaker: 'Palem',
        text: 'Pesan isi ulang galon aja sekalian buat stok dua minggu ke depan.',
        pandaMood: 'normal',
        partner: 'palem',
        sfx: 'notifGame',
      },
    ],
    buildChoices: () => [
      {
        id: 'galon1_beli',
        label: 'Beli galon air minum kos',
        sublabel: 'Stok 2 minggu',
        hasil: 'Galon baru terpasang! Air minum di kamar kos aman untuk dua minggu ke depan.',
        pandaRespons: 'Segernya minum air dingin di kos. Dehidrasi langsung minggat!',
        uang: 22_000,
        kes: 6,
        keb: 3,
        aka: 0,
        pandaMoodHasil: 'senang',
      },
      {
        id: 'galon1_tunda',
        label: 'Tahan dulu, isi botol di dispenser kampus saja',
        hasil: 'Malam hari di kos jadi sering kehausan karena tidak ada stok air minum.',
        pandaRespons: 'Repot juga ya kalau malam-malam haus nggak ada galon...',
        uang: 0,
        kes: -6,
        keb: -4,
        aka: 0,
        pandaMoodHasil: 'lelah',
      },
    ],
  },

  13: {
    kode: 'hari13',
    judul: 'Kebutuhan Hidup Minggu 2: Odol & Tisu Habis',
    kategori: 'Kebutuhan Kos',
    waktu: '18.30',
    latar: 'kos',
    defaultPartner: 'none',
    gantiMakan: false,
    ambienEligible: true,
    baris: [
      {
        speaker: null,
        text: '18.30. Tube pasta gigi (odol) sudah dipencet sampai gepeng, tisu meja belajar pun ikut habis.',
        pandaMood: 'lelah',
      },
      {
        speaker: 'Panda',
        text: 'Beneran tiap minggu ada aja yang habis di kos. Sekarang giliran odol sama tisu.',
        pandaMood: 'normal',
      },
    ],
    buildChoices: () => [
      {
        id: 'minggu2_hemat',
        label: 'Beli odol & tisu secukupnya',
        hasil: 'Stok pasta gigi dan tisu kembali aman tanpa keluar biaya berlebih.',
        pandaRespons: 'Bersih lagi deh kamar sama gigi gue!',
        uang: 25_000,
        kes: 4,
        keb: 3,
        aka: 0,
        pandaMoodHasil: 'normal',
      },
      {
        id: 'minggu2_paket',
        label: 'Beli odol, tisu, plus deterjen & snack kecil',
        hasil: 'Kebutuhan minggu kedua beres semua sekaligus!',
        pandaRespons: 'Baju bersih, meja belajar rapi, camilan juga aman.',
        uang: 42_000,
        kes: 5,
        keb: 6,
        aka: 0,
        pandaMoodHasil: 'senang',
      },
      {
        id: 'minggu2_skip',
        label: 'Irit ekstrem, pakai sisa odol tipis-tipis',
        hasil: 'Saldo tidak tersentuh, tapi Panda merasa kurang terawat minggu ini.',
        pandaRespons: 'Aduh, besok harus tetap nyisihin budget buat keperluan dasar.',
        uang: 0,
        kes: -5,
        keb: -4,
        aka: 0,
        pandaMoodHasil: 'sedih',
      },
    ],
  },

  14: buildSceleEvent(14, 'debug DDP'),
  20: {
    kode: 'hari20',
    judul: 'Kebutuhan Hidup Minggu 3: Skincare & Face Wash Habis',
    kategori: 'Kebutuhan Kos',
    waktu: '20.30',
    latar: 'kos',
    defaultPartner: 'palem',
    gantiMakan: false,
    ambienEligible: true,
    baris: [
      {
        speaker: null,
        text: '20.30. Setelah seharian kena debu jalanan UI, sabun cuci muka dan skincare Panda tinggal tetes terakhir.',
        pandaMood: 'lelah',
      },
      {
        speaker: 'Palem',
        text: 'Jangan lupa skincare-an bro, muka kusam ntar pas presentasi tugas!',
        pandaMood: 'normal',
        partner: 'palem',
        sfx: 'notifGame',
      },
      {
        speaker: 'Panda',
        text: 'Iya nih, face wash sama moisturizer kompak habis di minggu ketiga.',
        pandaMood: 'panik',
        partner: 'palem',
      },
    ],
    buildChoices: () => [
      {
        id: 'minggu3_basic',
        label: 'Beli face wash basic dulu',
        hasil: 'Wajah tetap bersih dan segar meski skincare lain ditahan sementara.',
        pandaRespons: 'Yang penting muka bersih dulu dari debu kampus!',
        uang: 30_000,
        kes: 4,
        keb: 4,
        aka: 0,
        pandaMoodHasil: 'normal',
      },
      {
        id: 'minggu3_lengkap',
        label: 'Restock face wash + moisturizer + snack',
        hasil: 'Kulit terawat dan suasana hati Panda naik drastis!',
        pandaRespons: 'Self-care dikit biar makin semangat ngerjain minggu ketiga!',
        uang: 55_000,
        kes: 5,
        keb: 8,
        aka: 0,
        pandaMoodHasil: 'senang',
      },
      {
        id: 'minggu3_air',
        label: 'Cuci muka pakai air biasa saja',
        hasil: 'Gratis, namun kulit kering dan Panda merasa kurang percaya diri.',
        pandaRespons: 'Agak kusam dikit gapapa lah demi menjaga saldo akhir bulan...',
        uang: 0,
        kes: -3,
        keb: -6,
        aka: 0,
        pandaMoodHasil: 'sedih',
      },
    ],
  },

  21: buildSceleEvent(21, 'laporan PSD'),

  23: {
    kode: 'hari23',
    judul: 'Galon Kos Habis Lagi (2 Minggu Berlalu)',
    kategori: 'Kebutuhan Kos',
    waktu: '17.30',
    latar: 'kos',
    defaultPartner: 'none',
    gantiMakan: false,
    ambienEligible: true,
    baris: [
      {
        speaker: null,
        text: '17.30. Tepat dua minggu berlalu, galon air minum di kamar kos Panda kembali kosong melompong.',
        pandaMood: 'lelah',
      },
      {
        speaker: 'Panda',
        text: 'Dua minggu cepat banget lewatnya, galon udah habis lagi aja.',
        pandaMood: 'normal',
      },
    ],
    buildChoices: () => [
      {
        id: 'galon2_beli',
        label: 'Beli isi ulang galon Rp22.000',
        sublabel: 'Stok 2 minggu',
        hasil: 'Air minum di kos kembali penuh sampai akhir bulan nanti!',
        pandaRespons: 'Minum air yang cukup biar fokus tetap terjaga di minggu terakhir.',
        uang: 22_000,
        kes: 6,
        keb: 3,
        aka: 0,
        pandaMoodHasil: 'senang',
      },
      {
        id: 'galon2_skip',
        label: 'Nebeng isi botol dari kampus saja',
        hasil: 'Menghemat Rp22.000, tapi Panda sering kekurangan minum saat malam hari.',
        pandaRespons: 'Semoga kuat sampai tanggal gajian berikutnya...',
        uang: 0,
        kes: -6,
        keb: -4,
        aka: 0,
        pandaMoodHasil: 'lelah',
      },
    ],
  },

  26: {
    kode: 'hari26',
    judul: 'Kebutuhan Hidup Minggu 4: Snack & Stok Belajar Habis',
    kategori: 'Kebutuhan Kos',
    waktu: '20.00',
    latar: 'kos',
    defaultPartner: 'pacul',
    gantiMakan: false,
    ambienEligible: true,
    baris: [
      {
        speaker: null,
        text: '20.00. Laci camilan dan stok perlengkapan belajar Panda kosong menjelang minggu terakhir.',
        pandaMood: 'lelah',
      },
      {
        speaker: 'Pacul',
        text: 'Lembur minggu terakhir nggak lengkap kalau nggak ada snack buat nemenin ngoding, Bro!',
        pandaMood: 'normal',
        partner: 'pacul',
        sfx: 'notifGame',
      },
    ],
    buildChoices: () => [
      {
        id: 'minggu4_hemat',
        label: 'Beli snack hemat & air mineral kecil',
        hasil: 'Ada teman ngemil saat belajar malam tanpa menguras dompet akhir bulan.',
        pandaRespons: 'Cukup lah buat ganjal semangat malam ini!',
        uang: 20_000,
        kes: 2,
        keb: 5,
        aka: 3,
        pandaMoodHasil: 'normal',
      },
      {
        id: 'minggu4_lengkap',
        label: 'Beli paket snack + kopi sachet + tisu',
        hasil: 'Stok minggu keempat lengkap, belajar malam bareng Pacul jadi makin betah.',
        pandaRespons: 'Siap hadapin tugas minggu terakhir dengan perut tenang!',
        uang: 35_000,
        kes: 1,
        keb: 8,
        aka: 5,
        pandaMoodHasil: 'senang',
      },
      {
        id: 'minggu4_tahan',
        label: 'Tahan jajan, fokus hemat menuju akhir bulan',
        hasil: 'Saldo utuh, meski Panda agak lesu mengerjakan tugas malam sendirian.',
        pandaRespons: 'Dikit lagi akhir bulan, harus kuat nahan godaan snack!',
        uang: 0,
        kes: 0,
        keb: -5,
        aka: 0,
        pandaMoodHasil: 'lelah',
      },
    ],
  },

  27: {
    kode: 'hari27',
    judul: 'Kecelakaan di Jalan Kampus!',
    kategori: 'Darurat / Kesehatan',
    waktu: '08.15',
    latar: 'kampus',
    defaultPartner: 'pacul',
    gantiMakan: false,
    ambienEligible: false,
    baris: [
      {
        speaker: null,
        text: '08.15. Jalanan kampus licin setelah hujan. Panda terburu-buru mengejar kelas pagi hingga terjatuh dan terserempet di tikungan!',
        pandaMood: 'kaget',
        partner: 'pacul',
        sfx: 'notifGame',
      },
      {
        speaker: 'Pacul',
        text: 'Waduh, Panda! Lutut sama siku lo lecet parah tuh! Ayo buruan ke klinik sebelum makin bengkak!',
        pandaMood: 'panik',
        partner: 'pacul',
      },
      {
        speaker: 'Panda',
        text: 'Aduh, perih banget... Mana udah hampir akhir bulan, semoga tabungan darurat gue cukup buat berobat.',
        pandaMood: 'sedih',
        partner: 'pacul',
      },
    ],
    buildChoices: () => [
      {
        id: 'accident_klinik',
        label: 'Berobat ke klinik lengkap & tebus obat',
        sublabel: 'Dana darurat',
        hasil: 'Luka Panda langsung dibersihkan dan diobati dokter. Kondisi cepat stabil meski biaya cukup terasa di akhir bulan.',
        pandaRespons: 'Untung masih nyisihin uang darurat! Kesehatan tetap nomor satu.',
        uang: 150_000,
        kes: -6,
        keb: -6,
        aka: -2,
        pandaMoodHasil: 'lelah',
      },
      {
        id: 'accident_puskesmas',
        label: 'Periksa ringan & beli perban serta obat standar',
        sublabel: 'Opsi hemat',
        hasil: 'Luka diatasi dengan perawatan dasar. Masih terasa nyeri, tetapi saldo tidak terkuras terlalu dalam.',
        pandaRespons: 'Makasih Pacul udah nganterin... lumayan aman walau masih nyut-nyutan.',
        uang: 75_000,
        kes: -12,
        keb: -9,
        aka: -4,
        pandaMoodHasil: 'sedih',
      },
      {
        id: 'accident_kos',
        label: 'Pulang ke kos & obati sendiri seadanya',
        hasil: 'Tidak keluar biaya berobat, tetapi luka membuat Panda kesakitan dan kesehatan turun drastis.',
        pandaRespons: 'Aduh... sakit banget ternyata nggak langsung diperiksa...',
        uang: 0,
        kes: -24,
        keb: -14,
        aka: -6,
        pandaMoodHasil: 'sedih',
      },
    ],
  },

  28: buildSceleEvent(28, 'tugas kelompok'),

  15: {
    kode: 'hari15',
    judul: 'Krisis Pertengahan Bulan',
    kategori: 'Akademik / Organisasi',
    waktu: '20.00',
    latar: 'kos',
    defaultPartner: 'palem',
    gantiMakan: false,
    ambienEligible: true,
    baris: [
      {
        speaker: null,
        text: '20.00. Panda hendak tidur. Dua notifikasi grup datang bersamaan.',
        pandaMood: 'normal',
      },
      {
        speaker: 'Palem (Grup DDP1)',
        text: 'Guys, reminder tugas kelompok dikumpulkan besok jam 23.59! Bagian Panda masih ditunggu ya.',
        pandaMood: 'kaget',
        partner: 'palem',
        sfx: 'notifGame',
      },
      {
        speaker: 'Pacul (Grup Panitia)',
        text: 'Besok rapat persiapan acara, ya. Ditunggu semua, jangan sampai bolos!',
        pandaMood: 'panik',
        partner: 'pacul',
        sfx: 'notifGame',
      },
      {
        speaker: 'Panda',
        text: 'Tugas butuh gue. Panitia butuh gue. Panda yang asli cuma satu.',
        pandaMood: 'lelah',
      },
    ],
    buildChoices: () => [
      {
        id: 'crisis_tugas',
        label: 'Prioritaskan tugas kelompok bareng Palem',
        hasil: 'Tugas kelompok aman, walau Panda harus mengorbankan waktu santai.',
        pandaRespons: 'Untung Palem ngerti dan mau bantu ngecek. Kelompok aman!',
        uang: 0,
        kes: -5,
        keb: -4,
        aka: 12,
        pandaMoodHasil: 'lelah',
      },
      {
        id: 'crisis_rapat',
        label: 'Datang rapat bareng Pacul, kerjakan tugas setelahnya',
        hasil: 'Ketemu teman-teman seru, tapi deadline menatap Panda dari kejauhan.',
        pandaRespons: 'Rapatnya rame banget sama Pacul, tapi mata gue udah minta kompromi nih.',
        uang: 0,
        kes: -7,
        keb: 10,
        aka: -8,
        pandaMoodHasil: 'lelah',
      },
    ],
  },

  30: {
    kode: 'hari30',
    judul: 'Hari Penghakiman',
    kategori: 'Makanan / Sosial',
    waktu: '07.00 / 12.00',
    latar: 'kantin',
    defaultPartner: 'palem',
    gantiMakan: true,
    ambienEligible: false,
    baris: [
      {
        speaker: null,
        text: '07.00. Kalender berganti menjadi HARI 30/30. Ponsel bergetar.',
        pandaMood: 'senang',
        sfx: 'notifGame',
      },
      {
        speaker: 'Narator',
        text: 'Akhirnya hari ke-30. Panda telah melewati kelas, kuis, tugas, ajakan nongkrong, dan godaan diskon.',
        pandaMood: 'normal',
      },
      {
        speaker: 'Palem',
        text: 'Hari terakhir bulan ini nih! Gas makan bareng buat ngerayain bareng Pacul!',
        pandaMood: 'senang',
        partner: 'palem',
      },
      {
        speaker: 'Panda',
        text: 'Boleh. Tapi gue perlu tanya saldo rekening dulu, masih kuat apa nggak.',
        pandaMood: 'normal',
        partner: 'palem',
      },
    ],
    buildChoices: () => {
      const feasts = sampleUnique(
        MAKANAN_LIST.filter((m) => m.harga >= 18_000),
        2
      );
      const jajanHemat = sampleUnique(
        JAJAN_LIST.filter((j) => j.harga <= 14_000),
        1
      )[0];
      return [
        ...feasts.map((item, idx) =>
          menuToChoice(item, idx, {
            prefix: 'Traktir diri di akhir bulan:',
            kebOverride: item.keb + 6,
            hasil: `Makan bareng Palem & Pacul pesan ${item.nama} (${rpLabel(item.harga)}) sukses! Panda membuka m-banking dengan satu mata tertutup.`,
            respons: `Worth it lah buat merayakan 30 hari bertahan hidup di Pacil!`,
          })
        ),
        menuToChoice(jajanHemat, 2, {
          prefix: 'Rayakan sederhana di kos dengan',
          kesOverride: 4,
          kebOverride: 6,
          hasil: `Nggak harus mahal—cukup ${jajanHemat.nama} (${rpLabel(jajanHemat.harga)}) untuk merayakan berhasil bertahan sampai Hari 30.`,
          respons: 'Saldo aman, perut senang, dan siap lihat rapor akhir bulan!',
        }),
      ];
    },
  },
};

export const KARTU_RANDOM: Record<number, GameEvent> = {
  1: {
    kode: 'k01',
    judul: 'Kancil Penuh!',
    kategori: 'Makanan / Sekitar UI',
    waktu: '12.00',
    latar: 'kantin',
    defaultPartner: 'palem',
    gantiMakan: true,
    ambienEligible: true,
    baris: [
      {
        speaker: null,
        text: '12.00 - Kancil. Semua kursi penuh. Panda dan Palem melihat antrean panjang, lalu melihat perut sendiri.',
        pandaMood: 'kaget',
        partner: 'palem',
      },
      {
        speaker: 'Palem',
        text: 'Rame banget hari ini! Pindah tempat atau beli jajan aja nih?',
        pandaMood: 'panik',
        partner: 'palem',
      },
      {
        speaker: 'Panda',
        text: 'Kancil penuh? Perut gue nggak bisa booking kursi, nih?',
        pandaMood: 'panik',
        partner: 'palem',
      },
    ],
    buildChoices: () => {
      const dallasOrKampus = sampleUnique(
        MAKANAN_LIST.filter((m) => m.lokasi === 'Dallas' || m.harga <= 20_000),
        2
      );
      const jajan = sampleUnique(JAJAN_LIST, 1)[0];
      return [
        ...dallasOrKampus.map((item, idx) =>
          menuToChoice(item, idx, {
            prefix: `Geser ke ${item.lokasi} beli`,
            hasil: `Perjalanan sebentar ke ${item.lokasi}, dapat ${item.nama} (${rpLabel(item.harga)}). Perut selamat!`,
          })
        ),
        menuToChoice(jajan, 2, {
          prefix: 'Ganjal perut pakai jajan',
          kesOverride: 3,
          kebOverride: 5,
          hasil: `Sederhana dengan ${jajan.nama} (${rpLabel(jajan.harga)}), tapi cukup untuk lanjut kelas siang.`,
        }),
      ];
    },
  },

  2: {
    kode: 'k02',
    judul: 'Diskon 50%, Ongkir 100% Terasa',
    kategori: 'Makanan / Keuangan',
    waktu: '12.00',
    latar: 'kos',
    defaultPartner: 'none',
    gantiMakan: true,
    ambienEligible: true,
    baris: [
      {
        speaker: null,
        text: '12.00 - Notifikasi promo aplikasi pesan makanan muncul saat Panda merasa lapar.',
        pandaMood: 'kaget',
        sfx: 'notifGame',
      },
      {
        speaker: 'Panda',
        text: 'Promo 50 persen, tapi setelah biaya layanan dan ongkir kok total bayarnya masih bikin nyesek?',
        pandaMood: 'panik',
      },
    ],
    buildChoices: () => {
      const mahal = sampleUnique(
        MAKANAN_LIST.filter((m) => m.harga >= 18_000),
        2
      );
      const hemat = sampleUnique(
        MAKANAN_LIST.filter((m) => m.harga <= 15_000),
        1
      )[0];
      return [
        ...mahal.map((item, idx) =>
          menuToChoice(item, idx, {
            prefix: 'Pesan promo delivery:',
            extraPrice: 12_000,
            kebOverride: item.keb + 4,
            hasil: `${item.nama} plus ongkir (${rpLabel(item.harga + 12_000)}) sampai dengan selamat. Saldo Panda tidak ikut bahagia.`,
            respons: 'Katanya diskon, tapi saldonya tetap berkurang lumayan yah...',
          })
        ),
        menuToChoice(hemat, 2, {
          prefix: 'Jalan kaki beli',
          hasil: `Kadang diskon terbesar adalah ongkir yang berhasil dihindari. ${hemat.nama} cuma ${rpLabel(hemat.harga)}!`,
          respons: 'Untung nggak tergoda promo. Dompet masih aman!',
        }),
      ];
    },
  },

  3: {
    kode: 'k03',
    judul: 'Ajakan Nongkrong: “Cuma Minum Kok”',
    kategori: 'Sosial / Keuangan',
    waktu: '15.00',
    latar: 'cafe',
    defaultPartner: 'palem',
    gantiMakan: false,
    ambienEligible: true,
    baris: [
      {
        speaker: null,
        text: '15.00 - Selepas kelas, Palem dan Pacul mengajak geser nongkrong.',
        pandaMood: 'normal',
        partner: 'palem',
      },
      {
        speaker: 'Palem',
        text: 'Ayo nongkrong bentar! Cuma beli minum doang, serius.',
        pandaMood: 'senang',
        partner: 'palem',
      },
    ],
    buildChoices: () => {
      const drinks = sampleUnique(CAFE_LIST, 2);
      return [
        ...drinks.map((drink, idx) =>
          menuToChoice(drink, idx, {
            prefix: 'Ikut nongkrong & pesan',
            kesOverride: -3,
            kebOverride: drink.keb + 5,
            hasil: `Memori seru bareng Palem terbentuk di ${drink.nama} (${rpLabel(drink.harga)}); mutasi rekening ikut bertambah.`,
          })
        ),
        {
          id: 'nongkrong_skip',
          label: 'Pulang ke kos dan bereskan catatan',
          hasil: 'Dompet aman. Panda cuma harus tahan melihat story teman-temannya.',
          pandaRespons: 'Nggak apa-apa FOMO dikit, yang penting materi hari ini beres.',
          uang: 0,
          kes: 0,
          keb: -4,
          aka: 7,
          pandaMoodHasil: 'normal',
        },
      ];
    },
  },

  4: {
    kode: 'k04',
    judul: 'Laptop Memilih Pensiun Dini',
    kategori: 'Akademik / Keuangan',
    waktu: '20.00',
    latar: 'kos',
    defaultPartner: 'palem',
    gantiMakan: false,
    ambienEligible: true,
    baris: [
      {
        speaker: null,
        text: '20.00 - Laptop Panda tiba-tiba freeze saat tugas belum tersimpan.',
        pandaMood: 'panik',
      },
      {
        speaker: 'Panda',
        text: 'Tolong jangan mati sekarang. Gue belum nge-save!',
        pandaMood: 'kaget',
      },
      {
        speaker: 'Palem',
        text: 'Kalau masih error, lo bisa bawa ke servis atau pinjam laptop cadangan gue dulu buat malam ini.',
        pandaMood: 'normal',
        partner: 'palem',
      },
    ],
    buildChoices: () => [
      {
        id: 'laptop_servis',
        label: 'Bawa ke tempat servis besok pagi',
        hasil: 'Laptop hidup lagi. Saldo Panda sekarang butuh pertolongan.',
        pandaRespons: 'Alhamdulillah file selamat, tapi tabungan langsung teriak.',
        uang: 150_000,
        kes: 0,
        keb: -5,
        aka: 10,
        pandaMoodHasil: 'sedih',
      },
      {
        id: 'laptop_pinjam',
        label: 'Pinjam laptop Palem dulu',
        hasil: 'Masih bisa mengerjakan tugas, meskipun harus menyesuaikan diri.',
        pandaRespons: 'Makasih banget Palem udah minjemin laptop di saat genting!',
        uang: 0,
        kes: 0,
        keb: -6,
        aka: 5,
        pandaMoodHasil: 'normal',
      },
    ],
  },

  5: {
    kode: 'k05',
    judul: 'Kuis Dadakan: Plot Twist Semester',
    kategori: 'Akademik',
    waktu: '08.00',
    latar: 'kelas',
    defaultPartner: 'pacul',
    gantiMakan: false,
    ambienEligible: true,
    baris: [
      {
        speaker: null,
        text: '08.00 - Dosen mengumumkan kuis singkat sebelum materi dimulai.',
        pandaMood: 'kaget',
        partner: 'pacul',
        sfx: 'notifGame',
      },
      {
        speaker: 'Pacul',
        text: 'Lah?! Bukannya minggu ini nggak ada jadwal kuis?!',
        pandaMood: 'panik',
        partner: 'pacul',
      },
      {
        speaker: 'Panda',
        text: 'Singkat buat dosen, panjang buat perjuangan batin gue.',
        pandaMood: 'lelah',
        partner: 'pacul',
      },
    ],
    buildChoices: () => [
      {
        id: 'kuis_dadakan_serius',
        label: 'Kerjakan dengan serius',
        hasil: 'Panda mengerahkan semua rumus yang masih tersisa di kepala.',
        pandaRespons: 'Kepala berasap tapi puas udah usaha maksimal!',
        uang: 0,
        kes: -5,
        keb: -5,
        aka: 12,
        pandaMoodHasil: 'lelah',
      },
      {
        id: 'kuis_dadakan_santai',
        label: 'Kerjakan sebisanya',
        hasil: 'Nggak semuanya terjawab, tapi Panda nggak panik berlebihan.',
        pandaRespons: 'Yang penting sudah diisi semua. Jangan sampai stres duluan.',
        uang: 0,
        kes: 0,
        keb: 3,
        aka: -5,
        pandaMoodHasil: 'normal',
      },
    ],
  },

  6: {
    kode: 'k06',
    judul: 'Rapat Lagi, Rapat Lagi',
    kategori: 'Organisasi / Sosial',
    waktu: '15.00',
    latar: 'kampus',
    defaultPartner: 'palem',
    gantiMakan: false,
    ambienEligible: true,
    baris: [
      {
        speaker: null,
        text: '15.00 - Grup kepanitiaan kembali ramai.',
        pandaMood: 'normal',
        partner: 'palem',
        sfx: 'notifGame',
      },
      {
        speaker: 'Panda',
        text: 'Katanya nambah relasi. Yang nambah kok kalender rapat gue?',
        pandaMood: 'lelah',
        partner: 'palem',
      },
    ],
    buildChoices: () => [
      {
        id: 'rapat_datang',
        label: 'Datang rapat bareng Palem',
        hasil: 'Panda ketemu teman-teman dan dapat progres divisi, walau tugas masih menunggu.',
        pandaRespons: 'Seru sih ketemu anak-anak, tapi abis ini harus ngebut nugas.',
        uang: 0,
        kes: -8,
        keb: 10,
        aka: -5,
        pandaMoodHasil: 'senang',
      },
      {
        id: 'rapat_izin',
        label: 'Izin dan fokus belajar',
        hasil: 'Tugas maju selangkah. FOMO datang setengah langkah.',
        pandaRespons: 'Palem bilang nggak apa-apa izin sekali-sekali demi akademik.',
        uang: 0,
        kes: 0,
        keb: -4,
        aka: 10,
        pandaMoodHasil: 'normal',
      },
    ],
  },

  7: {
    kode: 'k07',
    judul: 'Volunteer OH Fasilkom',
    kategori: 'Kegiatan Kampus',
    waktu: '15.00',
    latar: 'kampus',
    defaultPartner: 'pacul',
    gantiMakan: false,
    ambienEligible: true,
    baris: [
      {
        speaker: null,
        text: '15.00 - Di jalanan kampus, Pacul meminta bantuan untuk kepanitiaan Open House Fasilkom.',
        pandaMood: 'normal',
        partner: 'pacul',
      },
      {
        speaker: 'Pacul',
        text: 'Bantu sebentar dong jadi panitia OH Fasilkom. Seru kok acaranya!',
        pandaMood: 'senang',
        partner: 'pacul',
      },
    ],
    buildChoices: () => [
      {
        id: 'oh_ikut',
        label: 'Ikut bantu jadi volunteer bersama Pacul',
        hasil: 'Dapat teman dan pengalaman baru, tapi tugas di kos belum berkurang.',
        pandaRespons: 'Rame banget acaranya! Lumayan nambah pengalaman organisasi.',
        uang: 0,
        kes: -8,
        keb: 14,
        aka: -8,
        pandaMoodHasil: 'senang',
      },
      {
        id: 'oh_skip',
        label: 'Tidak ikut, kerjakan tugas di kos',
        hasil: 'Panda memilih menuntaskan prioritas kuliah hari itu.',
        pandaRespons: 'Maaf ya Cul, tugas minggu ini lagi numpuk banget.',
        uang: 0,
        kes: 0,
        keb: -4,
        aka: 12,
        pandaMoodHasil: 'normal',
      },
    ],
  },

  8: {
    kode: 'k08',
    judul: 'Satu Match Lagi, Janji',
    kategori: 'Self-reward',
    waktu: '20.00',
    latar: 'kos',
    defaultPartner: 'pacul',
    gantiMakan: false,
    ambienEligible: true,
    baris: [
      {
        speaker: null,
        text: '20.00 - Panda selesai kuliah dan Pacul langsung chat ngajak mabar sebelum tidur.',
        pandaMood: 'normal',
        partner: 'pacul',
        sfx: 'notifGame',
      },
      {
        speaker: 'Pacul',
        text: 'Gas login! Satu match terakhir sebelum tidur, janji!',
        pandaMood: 'senang',
        partner: 'pacul',
      },
      {
        speaker: 'Panda',
        text: 'Satu match terakhir. Kalimat yang selalu berbahaya.',
        pandaMood: 'panik',
        partner: 'pacul',
      },
    ],
    buildChoices: () => [
      {
        id: 'mabar_puas',
        label: 'Mabar sampai puas bareng Pacul',
        hasil: 'Rank naik. Jam tidur Panda menurun drastis.',
        pandaRespons: 'Winstreak sih, tapi besok pagi mata pasti sepet banget.',
        uang: 0,
        kes: -10,
        keb: 15,
        aka: -7,
        pandaMoodHasil: 'lelah',
      },
      {
        id: 'mabar_sebentar',
        label: 'Main satu match saja, lalu tidur',
        hasil: 'Ternyata satu match memang bisa berarti satu match.',
        pandaRespons: 'Disiplin banget gue malam ini. Pacul gue tinggal tidur duluan!',
        uang: 0,
        kes: 6,
        keb: 7,
        aka: 0,
        pandaMoodHasil: 'senang',
      },
    ],
  },

  9: {
    kode: 'k09',
    judul: 'Tubuh Mengajukan Cuti',
    kategori: 'Kesehatan',
    waktu: '07.00',
    latar: 'kos',
    defaultPartner: 'palem',
    gantiMakan: false,
    ambienEligible: false,
    baris: [
      {
        speaker: null,
        text: '07.00 - Panda bangun dengan tubuh pegal setelah beberapa hari sibuk.',
        pandaMood: 'lelah',
      },
      {
        speaker: 'Panda',
        text: 'Kayaknya baterai Panda tinggal tiga persen.',
        pandaMood: 'lelah',
      },
      {
        speaker: 'Palem',
        text: 'Kalau nggak kuat jangan dipaksa masuk kelas, istirahat dulu biar nggak tumbang!',
        pandaMood: 'lelah',
        partner: 'palem',
        sfx: 'notifGame',
      },
    ],
    buildChoices: () => [
      {
        id: 'cuti_paksa',
        label: 'Tetap ikut aktivitas seharian',
        hasil: 'Kelas terlewati, tapi Panda makin kelelahan.',
        pandaRespons: 'Materi kepegang, tapi badan rasanya pengen rebahan seharian.',
        uang: 0,
        kes: -12,
        keb: -5,
        aka: 8,
        pandaMoodHasil: 'lelah',
      },
      {
        id: 'cuti_istirahat',
        label: 'Izin dan beristirahat di kos',
        hasil: 'Panda memilih pulih agar bisa aktif lagi besok.',
        pandaRespons: 'Makasih Palem udah ngingetin. Tidur cukup itu investasi juga!',
        uang: 0,
        kes: 15,
        keb: 4,
        aka: -5,
        pandaMoodHasil: 'normal',
      },
    ],
  },

  10: {
    kode: 'k10',
    judul: 'Bus Kuning, Jangan PHP!',
    kategori: 'Transportasi',
    waktu: '07.00',
    latar: 'kampus',
    defaultPartner: 'pacul',
    gantiMakan: false,
    ambienEligible: false,
    baris: [
      {
        speaker: null,
        text: '07.00 - Panda dan Pacul kesiangan di pinggir jalan kampus; kelas mulai sebentar lagi.',
        pandaMood: 'panik',
        partner: 'pacul',
      },
      {
        speaker: 'Panda',
        text: 'Kalau bus kuning datang sekarang, kita masih bisa selamat.',
        pandaMood: 'panik',
        partner: 'pacul',
      },
    ],
    buildChoices: () => [
      {
        id: 'bikun_ojol',
        label: 'Pesan ojek online',
        hasil: 'Panda sampai tepat waktu. Rekening sedikit terpotong.',
        pandaRespons: 'Selamat dari absen telat! Ongkos dikit nggak apa-apa lah.',
        uang: 18_000,
        kes: 0,
        keb: 3,
        aka: 8,
        pandaMoodHasil: 'normal',
      },
      {
        id: 'bikun_tunggu',
        label: 'Tunggu transportasi kampus bareng Pacul',
        hasil: 'Ongkos hemat, tetapi Panda harus lari mengejar waktu masuk kelas.',
        pandaRespons: 'Lumayan hemat Rp18.000, walaupun napas ngos-ngosan sampai kelas.',
        uang: 0,
        kes: -3,
        keb: 0,
        aka: -5,
        pandaMoodHasil: 'lelah',
      },
    ],
  },

  11: {
    kode: 'k11',
    judul: 'Deadline 23.59',
    kategori: 'Akademik',
    waktu: '20.00',
    latar: 'kos',
    defaultPartner: 'pacul',
    gantiMakan: false,
    ambienEligible: true,
    baris: [
      {
        speaker: null,
        text: '20.00 - Notifikasi SCELE: pengumpulan tugas tinggal beberapa jam.',
        pandaMood: 'panik',
        sfx: 'notifGame',
      },
      {
        speaker: 'Pacul',
        text: 'Bro, kode gue masih error di test case terakhir! Lo udah beres belum?',
        pandaMood: 'panik',
        partner: 'pacul',
      },
      {
        speaker: 'Panda',
        text: 'Kenapa error paling setia muncul pas deadline?',
        pandaMood: 'panik',
        partner: 'pacul',
      },
    ],
    buildChoices: () => [
      {
        id: 'deadline_debug',
        label: 'Fokus debug sampai selesai',
        hasil: '23.58. Submitted! Laptop selamat, mata Panda belum tentu.',
        pandaRespons: 'Akhirnya hijau semua test case-nya! Saatnya merem.',
        uang: 0,
        kes: -12,
        keb: -6,
        aka: 15,
        pandaMoodHasil: 'lelah',
      },
      {
        id: 'deadline_tidur',
        label: 'Kerjakan semampunya, lalu tidur',
        hasil: 'Panda bisa bangun lebih segar, meski tugas tidak maksimal.',
        pandaRespons: 'Setidaknya sudah ngumpulin progres dan kesehatan tetap terjaga.',
        uang: 0,
        kes: 8,
        keb: 3,
        aka: -8,
        pandaMoodHasil: 'normal',
      },
    ],
  },

  12: {
    kode: 'k12',
    judul: 'Self-Reward Setelah Pekan Berat',
    kategori: 'Self-reward / Keuangan',
    waktu: '20.00',
    latar: 'cafe',
    defaultPartner: 'palem',
    gantiMakan: false,
    ambienEligible: true,
    baris: [
      {
        speaker: null,
        text: '20.00 - Panda ingin merayakan seminggu penuh tugas dan kelas bersama teman.',
        pandaMood: 'senang',
        partner: 'palem',
      },
      {
        speaker: 'Panda',
        text: 'Gue pantas self-reward. Tapi dompet gue punya opini lain.',
        pandaMood: 'normal',
        partner: 'palem',
      },
    ],
    buildChoices: () => {
      const cafeTreat = sampleUnique(CAFE_LIST, 1)[0];
      const jajanHemat = sampleUnique(
        JAJAN_LIST.filter((j) => j.harga <= 14_000),
        1
      )[0];
      return [
        menuToChoice(cafeTreat, 0, {
          prefix: 'Jajan & santai di',
          kesOverride: 5,
          kebOverride: cafeTreat.keb + 7,
          hasil: `Hari menyenangkan di ${cafeTreat.nama} (${rpLabel(cafeTreat.harga)})! Mutasi saldo menyusul setelahnya.`,
        }),
        menuToChoice(jajanHemat, 1, {
          prefix: 'Beli camilan hemat:',
          kesOverride: 7,
          kebOverride: jajanHemat.keb + 4,
          hasil: `Cukup bahagia dengan ${jajanHemat.nama} (${rpLabel(jajanHemat.harga)}), tanpa harus menguras uang bulanan.`,
        }),
        {
          id: 'self_reward_free',
          label: 'Film gratis di kos tanpa jajan tambahan',
          hasil: 'Istirahat nyaman di kos, dompet aman sepenuhnya.',
          pandaRespons: 'Self-reward nggak harus mahal, yang penting pikiran fresh lagi!',
          uang: 0,
          kes: 9,
          keb: 7,
          aka: 0,
          pandaMoodHasil: 'senang',
        },
      ];
    },
  },
};

export const PREFERENSI_HARI: Record<number, number[]> = {
  8: [1, 2],
  10: [3, 10],
  11: [5, 11, 4],
  12: [6, 7, 8],
  16: [4, 12, 2],
  17: [5, 11],
  18: [7, 6],
  19: [9, 12],
  22: [1, 2],
  24: [10, 5, 11],
  25: [3, 8, 12],
  29: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
};
