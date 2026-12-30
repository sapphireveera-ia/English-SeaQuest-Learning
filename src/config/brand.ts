// Central Brand & Theme Configuration for SeaQuest English
// All app titles, mascot identity, game names, colors, and fonts are defined here for easy customization.

export const BRAND = {
  APP_NAME: 'SeaQuest English',
  APP_SUBTITLE: 'Game Petualangan Bahasa Inggris SD',
  TAGLINE: 'Selam, main, dan belajar English! 🐧🌊',
  MASCOT_NAME: 'Pip',
  MASCOT_TITLE: 'Penguin Penjelajah Laut',
  POINT_UNIT: 'Mutiara',
  POINT_EMOJI: '🦪',
  STAR_UNIT: 'Bintang Laut',
  STAR_EMOJI: '⭐',
} as const;

export const THEME_COLORS = {
  // Dominant Ocean Palette
  oceanBlue: '#8ECDF5',
  skyBlue: '#BFE6FF',
  aqua: '#9BE8E4',
  softTurquoise: '#6FD3CF',
  lightOceanBg: '#EBF7FF',

  // Soft Accents
  coralPink: '#FF9FA8',
  coralPinkPastel: '#FFD3D6',
  softYellow: '#FFE9A8',
  lavender: '#D9CCFF',
  mintGreen: '#C9F2DD',
  white: '#FFFFFF',

  // High-contrast text color for screens & projectors
  textOceanNavy: '#1F4E6B',
  textSecondary: '#4A7694',

  // Soft Feedback Colors (gentle, child-friendly, no scary red)
  correctMint: '#C9F2DD',
  correctMintBorder: '#86E3B3',
  tryAgainPeach: '#FFE2DB',
  tryAgainPeachBorder: '#FFAFA3',
} as const;

export const THEME_FONTS = {
  heading: "'Baloo 2', 'Fredoka', cursive, sans-serif",
  body: "'Nunito', 'Baloo 2', sans-serif",
} as const;

export interface OceanGameMeta {
  id: number;
  type: string;
  name: string;
  shortName: string;
  icon: string;
  zoneName: string;
  zoneDescription: string;
  description: string;
}

export const OCEAN_GAMES: OceanGameMeta[] = [
  {
    id: 1,
    type: 'mcq',
    name: 'Pip Quiz',
    shortName: 'Pip Quiz',
    icon: '🐧',
    zoneName: 'Terumbu Karang Ceria',
    zoneDescription: 'Pulau karang warna-warni tempat Pip menguji kosakata pilihan ganda.',
    description: 'Pilihan ganda interaktif 3 opsi dengan ilustrasi dan penjelasan ramah.',
  },
  {
    id: 2,
    type: 'memory',
    name: 'Kerang Ajaib',
    shortName: 'Kerang Ajaib',
    icon: '🐚',
    zoneName: 'Teluk Kerang Ajaib',
    zoneDescription: 'Buka cangkang kerang laut untuk menemukan pasangan kata dan artinya.',
    description: 'Memory match 10 pasang kartu kerang dengan audio pengucapan otomatis.',
  },
  {
    id: 3,
    type: 'speaking',
    name: 'Nyanyian Paus',
    shortName: 'Nyanyian Paus',
    icon: '🐋',
    zoneName: 'Laut Dalam Paus Biru',
    zoneDescription: 'Bernyanyi dan berbicara bahasa Inggris bersama gelombang suara paus!',
    description: 'Latihan pengucapan bahasa Inggris dengan panduan cara baca fonetik.',
  },
  {
    id: 4,
    type: 'wordScramble',
    name: 'Gelembung Huruf',
    shortName: 'Gelembung Huruf',
    icon: '🫧',
    zoneName: 'Palung Gelembung Ceria',
    zoneDescription: 'Ketuk gelembung huruf mengapung untuk menyusun kata bahasa Inggris.',
    description: 'Menyusun huruf gelembung warna-warni menjadi kata yang tepat.',
  },
  {
    id: 5,
    type: 'sentenceBuilder',
    name: 'Kapal Kata',
    shortName: 'Kapal Kata',
    icon: '⛵',
    zoneName: 'Dermaga Kapal Layar',
    zoneDescription: 'Susun balok layar dan geladak kapal menjadi kalimat yang sempurna.',
    description: 'Menyusun kata menjadi kalimat yang tepat sesuai pola tata bahasa.',
  },
  {
    id: 6,
    type: 'listening',
    name: 'Sonar Pip',
    shortName: 'Sonar Pip',
    icon: '📡',
    zoneName: 'Menara Sonar Bawah Air',
    zoneDescription: 'Dengarkan frekuensi sonar suara native speaker dan tebak gambarnya!',
    description: 'Latihan mendengarkan audio pengucapan dan mencocokkan artinya.',
  },
  {
    id: 7,
    type: 'fillBlank',
    name: 'Peti Harta Karun',
    shortName: 'Peti Karun',
    icon: '🧰',
    zoneName: 'Gua Peti Mutiara Emas',
    zoneDescription: 'Lengkapi kalimat rumpang untuk membuka gembok peti harta karun.',
    description: 'Mengisi kata yang hilang pada kalimat rumpang untuk melatih grammar.',
  },
  {
    id: 8,
    type: 'spotError',
    name: 'Penyelam Detektif',
    shortName: 'Penyelam Detektif',
    icon: '🔍',
    zoneName: 'Labirin Penyelam Misteri',
    zoneDescription: 'Periksa kalimat bawah air: apakah sudah benar atau ada yang janggal?',
    description: 'Mendeteksi tata bahasa benar atau janggal dan memperbaiki kesalahannya.',
  },
];
