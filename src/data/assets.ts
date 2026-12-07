export type SceneKey = 'kos' | 'kelas' | 'kampus' | 'kantin' | 'cafe';

export type PandaMood = 'normal' | 'senang' | 'panik' | 'kaget' | 'lelah' | 'sedih';

export type PartnerKey = 'none' | 'palem' | 'pacul';

export const BACKGROUNDS: Record<SceneKey, { src: string; label: string }> = {
  kos: {
    src: '/assets/backgrounds/bg_kos.png',
    label: 'Kamar Kos Panda',
  },
  kelas: {
    src: '/assets/backgrounds/bg_kelas.png',
    label: 'Ruang Kelas Fasilkom',
  },
  kampus: {
    src: '/assets/backgrounds/bg_kampus.png',
    label: 'Jalanan Kampus UI',
  },
  kantin: {
    src: '/assets/backgrounds/bg_kantin.png',
    label: 'Kantin Fasilkom (Kancil)',
  },
  cafe: {
    src: '/assets/backgrounds/bg_cafe.png',
    label: 'Kafe Nongkrong',
  },
};

export const PANDA_SPRITES: Record<PandaMood, string> = {
  normal: '/assets/svg/pacil_normal.svg',
  senang: '/assets/svg/pacil_senang.svg',
  panik: '/assets/svg/pacil_panik.svg',
  kaget: '/assets/svg/pacil_kaget.svg',
  lelah: '/assets/svg/pacil_lelah.svg',
  sedih: '/assets/svg/pacil_sedih.svg',
};

export const PARTNER_SPRITES: Record<Exclude<PartnerKey, 'none'>, { src: string; name: string; role: string }> = {
  palem: {
    src: '/assets/svg/palem.svg',
    name: 'Palem',
    role: 'Teman Sekampus (Kalem)',
  },
  pacul: {
    src: '/assets/svg/pacul.svg',
    name: 'Pacul',
    role: 'Teman Sekampus (Pacil)',
  },
};

export const AUDIO_PATHS = {
  bgm: '/assets/audio/bgm_loop.mp3',
  click: '/assets/audio/click_button.mp3',
  notifGame: '/assets/audio/notif_game.mp3',
  notifMbanking: '/assets/audio/notif_mbanking.mp3',
};
