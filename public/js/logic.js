export const ASSET_PATHS = {
  heroCover: '/assets/images/hero_arabic_academy_1795742421932.jpg',
  bannerSapphire: '/assets/images/banner_bg_sapphire_1795742421716.jpg',
  posterEmerald: '/assets/images/poster_bg_emerald_1795742421704.jpg',
  emblem: '/assets/images/emblem_baitul_arabiyyah_1795742422314.jpg',
  arenaTitleBg: '/assets/images/arena_title_bg_1795743664420.jpg',
  gamePoster: '/assets/images/game_poster_benteng_1795745630589.jpg'
};

export const DEFAULT_BANNERS = [
  {
    id: 'bn-welcome',
    format: '16:9',
    theme: 'sapphire',
    bgImage: ASSET_PATHS.bannerSapphire,
    kicker: 'Tahun Ajaran 2026/2027 · Baitul \'Arabiyyah MIMHa',
    arab: 'أَهْلاً وَسَهْلاً بِكُمْ يَا طُلَّابَ العِلْمِ',
    title: 'Selamat Datang di Ruang Belajar Bahasa Arab!',
    subtitle: 'Jelajahi kosakata interaktif, bioskop edukasi, roda kuis seru, dan studio poster digital.',
    footer: 'Ust. Muhammad Yusuf A., S.Pd · Kelas 7, 8 & 9',
    createdAt: '2026-11-26'
  },
  {
    id: 'bn-quote',
    format: '16:9',
    theme: 'courtyard',
    bgImage: ASSET_PATHS.heroCover,
    kicker: 'Motivasi Pekan Ini · Mahfuzhat Pilihan',
    arab: 'مَنْ جَدَّ وَجَدَ وَمَنْ سَارَ عَلَى الدَّرْبِ وَصَلَ',
    title: 'Bersungguh-sungguh Pasti Berhasil',
    subtitle: 'Luangkan 10 menit setiap hari menghafal 5 mufrodat baru dan dengarkan pengucapannya.',
    footer: 'Program Literasi Bahasa Arab · MIMHa',
    createdAt: '2026-11-26'
  },
  {
    id: 'bn-poster-mufrodat',
    format: '3:4',
    theme: 'emerald',
    bgImage: ASSET_PATHS.posterEmerald,
    kicker: 'Poster Edukasi · Mufrodat Kelas 7',
    arab: 'القَلَمُ مِفْتَاحُ العِلْمِ',
    title: 'Pena adalah Kunci Ilmu',
    subtitle: 'Catat setiap kosakata baru di buku catatanmu dan praktikkan bersama teman sebangku.',
    footer: 'Baitul \'Arabiyyah MIMHa',
    createdAt: '2026-11-26'
  }
];

export const DEFAULT_CONFIG = {
  title: "Baitul 'Arabiyyah MIMHa",
  tagline: 'Media Pembelajaran Bahasa Arab Interaktif',
  pengampu: 'Muhammad Yusuf A., S.Pd',
  role: 'Guru Pengampu Bahasa Arab MIMHa',
  photo: '',
  about: 'Platform pembelajaran mandiri untuk santri menguasai bahasa Arab secara interaktif, menyenangkan, dan terstruktur.',
  classDesc: {
    '7': 'Mufrodat Dasar, Perkenalan & Peralatan Sekolah',
    '8': 'Kegiatan Sehari-hari, Rumah & Hobi',
    '9': "Tahun Baru Hijriyah, Al-Qur'an & Hari Besar"
  },
  announcements: {
    '7': 'Selamat datang di Ruang Kelas 7! Silakan pelajari Mufrodat Perkenalan.',
    '8': 'Ruang Kelas 8 aktif. Harap kerjakan LKPD Bab 1 minggu ini.',
    '9': 'Kelas 9: Persiapan ujian lisan Hiwar hari Jumat.'
  },
  classPass: { '7': 'qolamun', '8': 'qolamun', '9': 'qolamun' },
  passHint: 'Hint: "Pulpen" dalam bahasa Arab (latin)',
  spinner: {
    '7': "Usman, Zubair, Ali, Asma, Ja'far, Mu'adz, Salma",
    '8': 'Bilal, Siti, Hasan, Husain',
    '9': 'Umar, Khadijah, Fathimah'
  },
  videos: [
    { title: 'Kartun Belajar Mufrodat', url: 'https://www.youtube.com/watch?v=5D344BInMmg' },
    { title: 'Lagu Bahasa Arab Anak', url: 'https://www.youtube.com/watch?v=3Q3_N9Z9y_M' }
  ],
  banners: DEFAULT_BANNERS,
  mufrodat: [
    { arab: 'مَدْرَسَةٌ', text: 'Sekolah', cls: '7', bab: '1' },
    { arab: 'قَلَمٌ', text: 'Pulpen', cls: '7', bab: '1' },
    { arab: 'كِتَابٌ', text: 'Buku', cls: '7', bab: '1' },
    { arab: 'مُدَرِّسٌ', text: 'Guru (laki-laki)', cls: '7', bab: '1' },
    { arab: 'طَالِبٌ', text: 'Siswa (laki-laki)', cls: '7', bab: '1' },
    { arab: 'بَابٌ', text: 'Pintu', cls: '7', bab: '2' },
    { arab: 'نَافِذَةٌ', text: 'Jendela', cls: '7', bab: '2' },
    { arab: 'مَكْتَبٌ', text: 'Meja', cls: '7', bab: '2' },
    { arab: 'بَيْتٌ', text: 'Rumah', cls: '8', bab: '1' },
    { arab: 'غُرْفَةٌ', text: 'Kamar', cls: '8', bab: '1' },
    { arab: 'مَطْبَخٌ', text: 'Dapur', cls: '8', bab: '1' },
    { arab: 'قُرْآنٌ', text: "Al-Qur'an", cls: '9', bab: '1' },
    { arab: 'سَنَةٌ', text: 'Tahun', cls: '9', bab: '1' },
    { arab: 'هِجْرَةٌ', text: 'Hijrah', cls: '9', bab: '1' }
  ],
  bab: {
    '7': [{
      no: '1',
      judul: 'Perkenalan (التَّعَارُفُ)',
      desc: 'Mengenal kosakata dasar dan ungkapan perkenalan diri.',
      tp: 'Siswa mampu memperkenalkan diri dalam bahasa Arab sederhana.',
      pertemuan: [{
        no: '1',
        judul: 'Salam & Perkenalan Diri',
        isi: 'Ungkapan salam dan kalimat "ismī ..." untuk memperkenalkan nama.',
        alur: 'Pembukaan: salam dan doa\nApersepsi: tanya jawab nama teman\nGuru memodelkan kalimat perkenalan\nLatihan berpasangan\nPenutup: refleksi dan tugas',
        slide: '',
        lkpd: '',
        game: '',
        gameNote: ''
      }]
    }],
    '8': [{
      no: '1',
      judul: 'Kegiatan Sehari-hari (الأَنْشِطَةُ اليَوْمِيَّةُ)',
      desc: 'Menceritakan aktivitas harian dengan kosakata Arab.',
      tp: 'Siswa mampu menyebutkan dan menceritakan kegiatan sehari-hari.',
      pertemuan: [{
        no: '1',
        judul: 'Kegiatan Pagi Hari',
        isi: 'Kosakata kegiatan dari bangun tidur hingga berangkat sekolah.',
        alur: 'Pembukaan\nTayangan video kegiatan pagi\nPengenalan mufrodat\nLatihan hiwar\nPenutup',
        slide: '',
        lkpd: '',
        game: '',
        gameNote: ''
      }]
    }],
    '9': [{
      no: '1',
      judul: 'Tahun Baru Hijriyah (رَأْسُ السَّنَةِ الهِجْرِيَّةِ)',
      desc: 'Mengenal momentum hijrah dan kosakata terkait.',
      tp: 'Siswa mampu memahami teks pendek tentang tahun baru Hijriyah.',
      pertemuan: [{
        no: '1',
        judul: 'Teks Bacaan Tahun Baru Hijriyah',
        isi: 'Membaca dan memahami teks pendek.',
        alur: 'Pembukaan\nMembaca teks bersama\nMenjawab pertanyaan pemahaman\nDiskusi\nPenutup',
        slide: '',
        lkpd: '',
        game: '',
        gameNote: ''
      }]
    }]
  },
  quizBank: [
    {
      id: 'qb-7-1',
      cls: '7',
      bab: '1',
      topic: 'Perkenalan (Hiwar)',
      arab: 'مَا اسْمُكَ؟ ... اِسْمِي زَيْدٌ',
      question: 'Apa arti ungkapan "مَا اسْمُكَ؟" saat berkenalan?',
      options: ['Siapa namamu?', 'Dari mana asalmu?', 'Apa kabarmu?', 'Di mana rumahmu?'],
      correctIndex: 0
    },
    {
      id: 'qb-7-2',
      cls: '7',
      bab: '1',
      topic: 'Perkenalan (Hiwar)',
      arab: 'كَيْفَ حَالُكَ؟',
      question: 'Jawaban yang paling tepat ketika ditanya "كَيْفَ حَالُكَ؟" adalah...',
      options: ['بِخَيْرٍ، وَالحَمْدُ لِلَّهِ', 'مِنْ جَاكَرْتَا', 'اِسْمِي طَالِبٌ', 'إِلَى اللِّقَاءِ'],
      correctIndex: 0
    },
    {
      id: 'qb-7-3',
      cls: '7',
      bab: '1',
      topic: 'Dhomir (Kata Ganti)',
      arab: 'هُوَ طَالِبٌ نَشِيطٌ',
      question: 'Kata ganti "هُوَ" (Huwa) dalam kalimat tersebut digunakan untuk...',
      options: ['Dia (laki-laki)', 'Dia (perempuan)', 'Kamu (laki-laki)', 'Saya'],
      correctIndex: 0
    },
    {
      id: 'qb-7-4',
      cls: '7',
      bab: '2',
      topic: 'Isim Isyarah',
      arab: 'هٰذِهِ مَدْرَسَةٌ جَمِيلَةٌ',
      question: 'Mengapa kalimat tersebut memakai "هٰذِهِ" bukan "هٰذَا"?',
      options: ['Karena مَدْرَسَةٌ termasuk kata muannats (bertanda ة)', 'Karena jumlah sekolahnya banyak', 'Karena bermakna jauh', 'Karena kata kerja lampau'],
      correctIndex: 0
    },
    {
      id: 'qb-8-1',
      cls: '8',
      bab: '1',
      topic: 'Aktivitas Harian',
      arab: 'أَسْتَيْقِظُ مِنَ النَّوْمِ صَبَاحًا',
      question: 'Arti kalimat "أَسْتَيْقِظُ مِنَ النَّوْمِ صَبَاحًا" adalah...',
      options: ['Saya bangun tidur pada pagi hari', 'Saya makan siang di kantin', 'Saya pulang sekolah sore hari', 'Saya membaca buku di kamar'],
      correctIndex: 0
    },
    {
      id: 'qb-8-2',
      cls: '8',
      bab: '1',
      topic: 'Fiil Mudhari',
      arab: 'نَحْنُ نَذْهَبُ إِلَى المَسْجِدِ',
      question: 'Awalan huruf "نـ" pada kata "نَذْهَبُ" menunjukkan pelaku...',
      options: ['Kami / Kita (نَحْنُ)', 'Dia perempuan (هِيَ)', 'Mereka (هُمْ)', 'Kamu (أَنْتَ)'],
      correctIndex: 0
    },
    {
      id: 'qb-8-3',
      cls: '8',
      bab: '1',
      topic: 'Jam & Waktu',
      arab: 'السَّاعَةُ السَّابِعَةُ تَمَامًا',
      question: 'Pukul berapakah yang dimaksud oleh "السَّاعَةُ السَّابِعَةُ تَمَامًا"?',
      options: ['Pukul 07.00 tepat', 'Pukul 06.30', 'Pukul 08.00 tepat', 'Pukul 09.15'],
      correctIndex: 0
    },
    {
      id: 'qb-8-4',
      cls: '8',
      bab: '1',
      topic: 'Ruangan Rumah',
      arab: 'أُمِّي تَطْبُخُ فِي المَطْبَخِ',
      question: 'Di mana ibu sedang memasak berdasarkan kalimat di atas?',
      options: ['Di dapur (المَطْبَخِ)', 'Di ruang tamu', 'Di halaman rumah', 'Di perpustakaan'],
      correctIndex: 0
    },
    {
      id: 'qb-9-1',
      cls: '9',
      bab: '1',
      topic: 'Tahun Baru Hijriyah',
      arab: 'أَوَّلُ شَهْرٍ فِي التَّقْوِيمِ الهِجْرِيِّ',
      question: 'Bulan pertama dalam penanggalan Hijriyah adalah...',
      options: ['المُحَرَّمُ (Muharram)', 'رَمَضَانُ (Ramadhan)', 'شَوَّالُ (Syawal)', 'رَجَبُ (Rajab)'],
      correctIndex: 0
    },
    {
      id: 'qb-9-2',
      cls: '9',
      bab: '1',
      topic: 'Sejarah Hijrah',
      arab: 'هَاجَرَ النَّبِيُّ مِنْ مَكَّةَ إِلَى المَدِينَةِ',
      question: 'Ke kota manakah Nabi Muhammad SAW berhijrah dalam kalimat tersebut?',
      options: ['Madinah (المَدِينَةُ)', 'Thaif', 'Syam', 'Baghdad'],
      correctIndex: 0
    },
    {
      id: 'qb-9-3',
      cls: '9',
      bab: '1',
      topic: 'Fiil Madhi',
      arab: 'كَتَبَ التِّلْمِيذُ الدَّرْسَ',
      question: 'Kata kerja "كَتَبَ" merupakan bentuk Fi\'il Madhi yang bermakna...',
      options: ['Telah menulis', 'Sedang berjalan', 'Akan tidur', 'Sedang mendengar'],
      correctIndex: 0
    },
    {
      id: 'qb-9-4',
      cls: '9',
      bab: '1',
      topic: 'Budaya & Hikmah',
      arab: 'مَنْ جَدَّ وَجَدَ',
      question: 'Makna pepatah Arab terkenal "مَنْ جَدَّ وَجَدَ" adalah...',
      options: ['Barang siapa bersungguh-sungguh pasti berhasil', 'Kebersihan sebagian dari iman', 'Waktu bagaikan pedang', 'Ilmu adalah cahaya kehidupan'],
      correctIndex: 0
    }
  ]
};

export const MAHFUZHAT = [
  { ar: 'مَنْ جَدَّ وَجَدَ', id: 'Siapa yang bersungguh-sungguh, ia akan mendapatkan.' },
  { ar: 'مَنْ سَارَ عَلَى الدَّرْبِ وَصَلَ', id: 'Siapa yang berjalan di jalannya, ia akan sampai.' },
  { ar: 'مَنْ صَبَرَ ظَفِرَ', id: 'Siapa yang bersabar, ia akan beruntung.' },
  { ar: 'الصَّبْرُ مِفْتَاحُ الفَرَجِ', id: 'Kesabaran adalah kunci kelapangan.' },
  { ar: 'الوَقْتُ كَالسَّيْفِ', id: 'Waktu bagaikan pedang.' },
  { ar: 'العِلْمُ فِي الصِّغَرِ كَالنَّقْشِ عَلَى الحَجَرِ', id: 'Ilmu di waktu kecil bagaikan ukiran di atas batu.' },
  { ar: 'النَّظَافَةُ مِنَ الإِيمَانِ', id: 'Kebersihan sebagian dari iman.' }
];

export const WELCOME_PHRASES = [
  { ar: 'أَهْلاً وَسَهْلاً بِكُمْ', id: 'Selamat Datang di Baitul \'Arabiyyah', sub: 'Mari jelajahi indahnya Bahasa Arab hari ini' },
  { ar: 'مَرْحَبًا يَا طُلَّابَ العِلْمِ', id: 'Halo Para Penuntut Ilmu!', sub: 'Belajar mufrodat, hiwar, dan budaya Arab lebih seru' },
  { ar: 'هَيَّا نَتَعَلَّمُ العَرَبِيَّةَ', id: 'Ayo Belajar Bahasa Arab Bersama', sub: 'Satu kata baru setiap hari menuju fasih berbahasa' }
];

export const CLASS_THEME = {
  '7': { g1: '#0ea5e9', g2: '#1d4ed8', gd: '#1e3a8a', sh: 'rgba(29,78,216,.28)' },
  '8': { g1: '#10b981', g2: '#047857', gd: '#064e3b', sh: 'rgba(4,120,87,.28)' },
  '9': { g1: '#f59e0b', g2: '#c2410c', gd: '#7c2d12', sh: 'rgba(194,65,12,.28)' }
};

export const POSTER_TEMPLATES = [
  {
    id: 'sambutan',
    label: 'Sambutan Kelas',
    format: '16:9',
    theme: 'sapphire',
    kicker: 'Selamat Datang · Semester Baru',
    arab: 'أَهْلاً وَسَهْلاً فِي الصَّفِّ',
    title: 'Semangat Belajar Bahasa Arab!',
    subtitle: 'Siapkan buku catatan, hafalkan mufrodat baru, dan ikuti kuis interaktif di kelas.',
    footer: "Baitul 'Arabiyyah MIMHa"
  },
  {
    id: 'lomba',
    label: 'Pengumuman Acara',
    format: '16:9',
    theme: 'gold',
    kicker: 'Agenda Penting · Pekan Bahasa',
    arab: 'مُسَابَقَةُ اللُّغَةِ العَرَبِيَّةِ',
    title: 'Festival & Lomba Bahasa Arab MIMHa',
    subtitle: 'Ikuti cabang lomba Kaligrafi, Pidato Arab, dan Cerdas Cermat Mufrodat antar kelas.',
    footer: 'Daftar ke Ustaz Pengampu sebelum Jumat'
  },
  {
    id: 'mufrodat',
    label: 'Poster Mufrodat',
    format: '3:4',
    theme: 'emerald',
    kicker: 'Poster Edukasi · Kosakata Pilihan',
    arab: 'مَدْرَسَةٌ · قَلَمٌ · كِتَابٌ',
    title: 'Kosakata Peralatan Sekolah',
    subtitle: 'Madrasatun (Sekolah), Qolamun (Pulpen), Kitabun (Buku). Ucapkan 3 kali setiap pagi!',
    footer: 'Bank Mufrodat · Kelas 7'
  },
  {
    id: 'mahfuzhat',
    label: 'Kutipan Hikmah',
    format: '3:4',
    theme: 'maroon',
    kicker: 'Mahfuzhat Harian · Inspirasi Santri',
    arab: 'مَنْ جَدَّ وَجَدَ',
    title: 'Siapa Bersungguh-sungguh Pasti Berhasil',
    subtitle: 'Jangan pernah menyerah saat belajar kosakata dan percakapan bahasa Arab.',
    footer: "Baitul 'Arabiyyah MIMHa"
  }
];

export const POSTER_THEMES = {
  sapphire: {
    name: 'Safir Lentera',
    bg1: '#0c2d57',
    bg2: '#0f172a',
    accent: '#fbbf24',
    text: '#ffffff',
    subtext: '#cbd5e1',
    light: false,
    bgImage: ASSET_PATHS.bannerSapphire
  },
  courtyard: {
    name: 'Pelataran Senja',
    bg1: '#1e3a5f',
    bg2: '#0f172a',
    accent: '#fcd34d',
    text: '#ffffff',
    subtext: '#e2e8f0',
    light: false,
    bgImage: ASSET_PATHS.heroCover
  },
  emerald: {
    name: 'Zamrud Klasik',
    bg1: '#f7f3e8',
    bg2: '#ebe3cf',
    accent: '#047857',
    text: '#14532d',
    subtext: '#334155',
    light: true,
    bgImage: ASSET_PATHS.posterEmerald
  },
  gold: {
    name: 'Emas Andalusia',
    bg1: '#78350f',
    bg2: '#451a03',
    accent: '#fde68a',
    text: '#ffffff',
    subtext: '#fef3c7',
    light: false,
    bgImage: ''
  },
  maroon: {
    name: 'Delima Hangat',
    bg1: '#7f1d1d',
    bg2: '#3f0d12',
    accent: '#fcd34d',
    text: '#ffffff',
    subtext: '#fecdd3',
    light: false,
    bgImage: ''
  }
};

export function clone(o) {
  return JSON.parse(JSON.stringify(o));
}

export function num(v) {
  return parseFloat(v) || 0;
}

export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}

export function safeParse(s) {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}

export function safeUrl(u) {
  const s = String(u || '').trim();
  if (/^https?:\/\//i.test(s)) return s;
  if (/^\/assets\/images\/[\w.-]+$/i.test(s)) return s;
  if (/^data:image\/(png|jpeg|jpg|webp);base64,/i.test(s)) return s;
  return '';
}

export function sanitizeNisn(v) {
  return String(v || '').replace(/[^0-9A-Za-z]/g, '');
}

export function stripHarakat(t, showHarakat = true) {
  return showHarakat ? String(t || '') : String(t || '').replace(/[\u064B-\u065F\u0670]/g, '');
}

export function ytId(u) {
  const s = String(u || '').trim();
  const m = s.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  if (m) return m[1];
  return /^[\w-]{11}$/.test(s) ? s : '';
}

export function mergeConfig(loaded) {
  const d = clone(DEFAULT_CONFIG);
  if (!loaded || typeof loaded !== 'object') return d;
  for (const k in loaded) {
    if (loaded[k] && typeof loaded[k] === 'object' && !Array.isArray(loaded[k]) && d[k] && typeof d[k] === 'object') {
      d[k] = Object.assign(d[k], loaded[k]);
    } else {
      d[k] = loaded[k];
    }
  }
  if (!Array.isArray(d.banners)) d.banners = clone(DEFAULT_BANNERS);
  if (!Array.isArray(d.quizBank) || !d.quizBank.length) d.quizBank = clone(DEFAULT_CONFIG.quizBank);
  return d;
}

export function splitGroups(names, k, rng = Math.random) {
  const arr = names.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  const groups = Array.from({ length: k }, () => []);
  arr.forEach((n, i) => groups[i % k].push(n));
  return groups;
}

export function computeWheelTarget(currentRot, winnerIdx, totalSlices, extraSpins = 6, jitter = 0) {
  const seg = 360 / totalSlices;
  const centerAngle = (winnerIdx + 0.5) * seg + jitter * seg * 0.35;
  const target = ((270 - centerAngle) % 360 + 360) % 360;
  const cur = ((currentRot % 360) + 360) % 360;
  return currentRot + ((target - cur) + 360) % 360 + 360 * extraSpins;
}

export function computeStudentStats(student) {
  const items = Array.isArray(student?.nilai) ? student.nilai : [];
  if (!items.length) return { count: 0, avg: 0 };
  const sum = items.reduce((acc, x) => acc + num(x.val), 0);
  return { count: items.length, avg: sum / items.length };
}

export function computeClassEval(studentsMap, cls, monthPrefix, kkm) {
  const rows = Object.values(studentsMap || {})
    .filter(s => String(s.cls) === String(cls))
    .map(s => {
      const filtered = (s.nilai || []).filter(x => !monthPrefix || String(x.tgl || '').startsWith(monthPrefix));
      const avg = filtered.length ? filtered.reduce((a, x) => a + num(x.val), 0) / filtered.length : null;
      return { name: s.name, n: filtered.length, avg };
    })
    .sort((a, b) => (b.avg === null) - (a.avg === null) || (b.avg || 0) - (a.avg || 0));

  const scored = rows.filter(r => r.avg !== null);
  const below = scored.filter(r => r.avg < kkm);
  const classAvg = scored.length ? scored.reduce((a, r) => a + r.avg, 0) / scored.length : 0;
  const highest = scored.length ? Math.max(...scored.map(r => r.avg)) : 0;
  return { rows, scoredCount: scored.length, belowCount: below.length, classAvg, highest };
}

export function validateBannerInput({ title, arab, subtitle }) {
  const cleanTitle = String(title || '').trim();
  const cleanArab = String(arab || '').trim();
  const cleanSub = String(subtitle || '').trim();
  if (!cleanTitle && !cleanArab) {
    return { ok: false, error: 'Isi minimal Judul Utama atau Teks Arab terlebih dahulu.' };
  }
  return {
    ok: true,
    data: {
      title: cleanTitle || cleanArab,
      arab: cleanArab,
      subtitle: cleanSub
    }
  };
}

export function wrapWordsByLimit(text, maxCharsPerLine) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let line = '';
  for (const w of words) {
    const candidate = line ? `${line} ${w}` : w;
    if (candidate.length > maxCharsPerLine && line) {
      lines.push(line);
      line = w;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/* ===================== BENTENG HIKMAH: DUEL KALIGRAFI (GAME LOGIC) ===================== */
export const GAME_HEROES = [
  {
    id: 'zaid',
    name: 'Zaid',
    title: 'Kesatria Pena',
    role: 'Seimbang · +15% Skor Kombo',
    maxHp: 5,
    ultGainBonus: 1.0,
    scoreBonus: 1.15,
    coinBonus: 1.0,
    accent: '#38bdf8',
    armor: '#1d4ed8',
    cloak: '#fbbf24',
    weapon: 'pen'
  },
  {
    id: 'aisyah',
    name: 'Aisyah',
    title: 'Pemanah Kilat',
    role: 'Ulti Cepat +30% · 4 Nyawa',
    maxHp: 4,
    ultGainBonus: 1.3,
    scoreBonus: 1.05,
    coinBonus: 1.05,
    accent: '#34d399',
    armor: '#047857',
    cloak: '#fde68a',
    weapon: 'bow'
  },
  {
    id: 'umar',
    name: 'Umar',
    title: 'Penjaga Benteng',
    role: '6 Nyawa · +25% Koin',
    maxHp: 6,
    ultGainBonus: 0.95,
    scoreBonus: 1.0,
    coinBonus: 1.25,
    accent: '#fbbf24',
    armor: '#b45309',
    cloak: '#fef3c7',
    weapon: 'shield'
  }
];

export const GAME_MODES = [
  {
    id: 'adventure',
    name: 'Petualangan Benteng',
    badge: '3 Babak + Raja Bayangan',
    desc: 'Kalahkan pasukan bayangan & Bos hanya dengan menjawab mufrodat!'
  },
  {
    id: 'relax',
    name: 'Mode Santai',
    badge: 'Latihan Tanpa Kalah',
    desc: 'Duel animasi santai tanpa takut nyawa habis, cocok untuk latihan.'
  }
];

export const GAME_RANKS = [
  { level: 1, minXp: 0, title: 'Santri Pemula' },
  { level: 2, minXp: 120, title: 'Penjelajah Kata' },
  { level: 3, minXp: 300, title: 'Kesatria Mufrodat' },
  { level: 4, minXp: 600, title: 'Panglima Kalimat' },
  { level: 5, minXp: 1000, title: "Sultan 'Arabiyyah" },
  { level: 6, minXp: 1500, title: 'Grandmaster Bahasa' }
];

export const CROP_CATALOG = [
  { id: 'kurma', name: 'Kurma Muda', arab: 'تَمْرٌ', seedCost: 0, growSec: 20, coinReward: 14, xpReward: 18, color: '#d97706', leaf: '#16a34a' },
  { id: 'delima', name: 'Delima Oasis', arab: 'رُمَّانٌ', seedCost: 12, growSec: 28, coinReward: 30, xpReward: 26, color: '#e11d48', leaf: '#15803d' },
  { id: 'zaitun', name: 'Zaitun Emas', arab: 'زَيْتُونٌ', seedCost: 24, growSec: 36, coinReward: 52, xpReward: 38, color: '#84cc16', leaf: '#047857' },
  { id: 'mawar', name: 'Mawar Hijaz', arab: 'وَرْدَةٌ', seedCost: 40, growSec: 45, coinReward: 82, xpReward: 55, color: '#ec4899', leaf: '#0d9488' }
];

export const FISH_CATALOG = [
  { id: 'tilapia', name: 'Nila Sungai Nil', arab: 'سَمَكَةُ النِّيلِ', rarity: 'Biasa', weight: 46, coins: 12, xp: 16, color: '#38bdf8' },
  { id: 'mas', name: 'Ikan Mas Oasis', arab: 'سَمَكَةٌ ذَهَبِيَّةٌ', rarity: 'Sering', weight: 28, coins: 20, xp: 24, color: '#f59e0b' },
  { id: 'safir', name: 'Bawal Safir', arab: 'سَمَكَةُ اليَاقُوتِ', rarity: 'Unik', weight: 15, coins: 34, xp: 35, color: '#6366f1' },
  { id: 'koi', name: 'Koi Kaligrafi', arab: 'سَمَكَةُ الخَطِّ', rarity: 'Langka', weight: 8, coins: 55, xp: 52, color: '#f43f5e' },
  { id: 'mutiara', name: 'Pari Mutiara', arab: 'لُؤْلُؤَةُ البَحْرِ', rarity: 'Legenda', weight: 3, coins: 90, xp: 80, color: '#fbbf24' }
];

export const COSTUME_CATALOG = [
  {
    id: 'classic',
    name: 'Jubah Santri Klasik',
    desc: 'Seragam kesatria standar bawaan pahlawan.',
    cost: 0,
    armor: '#1d4ed8',
    cloak: '#fbbf24',
    accent: '#38bdf8',
    crown: ''
  },
  {
    id: 'andalus',
    name: 'Jubah Safir Andalusia',
    desc: 'Jubah biru malam berhias sulaman perak.',
    cost: 40,
    armor: '#0f766e',
    cloak: '#38bdf8',
    accent: '#99f6e4',
    crown: 'circlet'
  },
  {
    id: 'goldknight',
    name: 'Zirah Emas Benteng',
    desc: 'Pelindung berkilau emas untuk juara duel.',
    cost: 90,
    armor: '#b45309',
    cloak: '#fde68a',
    accent: '#fbbf24',
    crown: 'crest'
  },
  {
    id: 'sultan',
    name: 'Sorban Panglima Hijaz',
    desc: 'Busana kerajaan merah delima bermahkota.',
    cost: 150,
    armor: '#881337',
    cloak: '#fbbf24',
    accent: '#fda4af',
    crown: 'turban'
  }
];

export const PET_CATALOG = [
  { id: 'none', name: 'Tanpa Sahabat', desc: 'Bertualang sendiri tanpa sahabat hewan.', cost: 0, perk: 'Standar', color: '#94a3b8' },
  { id: 'hudhud', name: 'Burung Hud-Hud', desc: 'Terbang menemani · +20% Koin Panen Kebun.', cost: 35, perk: '+20% Koin Kebun', color: '#f59e0b' },
  { id: 'cat', name: 'Kucing Oasis', desc: 'Lincah di kolam · Peluang ikan langka lebih tinggi.', cost: 70, perk: 'Ikan Langka +', color: '#fb923c' },
  { id: 'camel', name: 'Unta Mini', desc: 'Tangguh di arena · +1 Nyawa Duel Benteng.', cost: 120, perk: '+1 Nyawa Duel', color: '#eab308' },
  { id: 'falcon', name: 'Elang Emas', desc: 'Cepat & tajam · +20% Skor Duel & Adu Cepat.', cost: 180, perk: '+20% Skor Duel', color: '#38bdf8' }
];

export const LIVESTOCK_CATALOG = [
  { id: 'chicken', name: 'Ayam Kampung', arab: 'دَجَاجَةٌ', product: 'Telur Segar', buyCost: 0, feedCoins: 10, feedXp: 14, cooldownSec: 16, emoji: '🐔', color: '#fbbf24' },
  { id: 'goat', name: 'Kambing Gurun', arab: 'غَنَمٌ', product: 'Susu Murni', buyCost: 45, feedCoins: 24, feedXp: 26, cooldownSec: 20, emoji: '🐐', color: '#e2e8f0' },
  { id: 'cow', name: 'Sapi Oasis', arab: 'بَقَرَةٌ', product: 'Susu & Keju', buyCost: 95, feedCoins: 46, feedXp: 42, cooldownSec: 24, emoji: '🐄', color: '#f8fafc' }
];

export const VILLAGE_ZONES = [
  { id: 'rumah', label: 'Rumah Santri', sub: 'Tidur, Energi & Poin', icon: '🏡', x: 175, y: 158, r: 78 },
  { id: 'perpustakaan', label: 'Maktabah Ilmu', sub: 'Kamus & Cerdas Cermat Arab', icon: '🕌', x: 425, y: 146, r: 80 },
  { id: 'koloseum', label: 'Koloseum Hikmah', sub: 'Duel Benteng & Adu Cepat 2P', icon: '🏟️', x: 690, y: 138, r: 92 },
  { id: 'toko', label: 'Toko & Bazar', sub: 'Kostum & Sahabat Hewan', icon: '🛍️', x: 1055, y: 156, r: 80 },
  { id: 'kebun', label: 'Kebun Oasis', sub: 'Tanam Kurma & Delima', icon: '🌱', x: 185, y: 372, r: 90 },
  { id: 'plaza', label: 'Alun-Alun Misi', sub: 'Misi Harian & Hikmah', icon: '📜', x: 615, y: 356, r: 72 },
  { id: 'bola', label: 'Lapangan Bola', sub: 'Tendang Penalti Arab', icon: '⚽', x: 1055, y: 350, r: 82 },
  { id: 'dapur', label: 'Dapur & Warung', sub: 'Masak Resep Bahasa Arab', icon: '🍲', x: 205, y: 565, r: 82 },
  { id: 'kolam', label: 'Kolam Mancing', sub: 'Pancing Ikan Langka', icon: '🎣', x: 545, y: 565, r: 92 },
  { id: 'peternakan', label: 'Peternakan Barokah', sub: 'Sapi, Kambing & Ayam', icon: '🐄', x: 865, y: 560, r: 92 },
  { id: 'hartakarun', label: 'Tenda Harta Karun', sub: 'Gali Peti & Permata Arab', icon: '🧭', x: 1105, y: 550, r: 76 }
];

export const VILLAGE_NPCS = [
  {
    id: 'ustadz',
    name: 'Ust. Yusuf',
    arab: 'السَّلَامُ عَلَيْكُمْ! اِجْتَهِدْ فِي التَّعَلُّمِ',
    indo: 'Assalamu\'alaikum! Bersungguh-sungguhlah belajar!',
    robe: '#0f766e',
    accent: '#fde68a',
    path: [{ x: 480, y: 248 }, { x: 760, y: 248 }]
  },
  {
    id: 'ahmad',
    name: 'Ahmad',
    arab: 'أَنَا ذَاهِبٌ إِلَى الْمَلْعَبِ',
    indo: 'Aku sedang pergi ke lapangan bola!',
    robe: '#1d4ed8',
    accent: '#93c5fd',
    path: [{ x: 725, y: 356 }, { x: 895, y: 356 }]
  },
  {
    id: 'fatimah',
    name: 'Fatimah',
    arab: 'اَلْحَدِيقَةُ جَمِيلَةٌ وَالتَّمْرُ لَذِيذٌ',
    indo: 'Kebunnya indah dan buah kurmanya lezat!',
    robe: '#be185d',
    accent: '#fbcfe8',
    path: [{ x: 325, y: 420 }, { x: 325, y: 270 }]
  },
  {
    id: 'hasan',
    name: 'Pak Hasan',
    arab: 'عِنْدِي بَقَرَةٌ وَغَنَمٌ وَدَجَاجَةٌ',
    indo: 'Saya memelihara sapi, kambing, dan ayam!',
    robe: '#92400e',
    accent: '#fde68a',
    path: [{ x: 718, y: 472 }, { x: 718, y: 590 }]
  },
  {
    id: 'bilal',
    name: 'Bilal',
    arab: 'هٰذِهِ سَمَكَةٌ كَبِيرَةٌ فِي الْبِرْكَةِ',
    indo: 'Ada ikan besar berenang di dalam kolam!',
    robe: '#0369a1',
    accent: '#bae6fd',
    path: [{ x: 430, y: 465 }, { x: 660, y: 465 }]
  },
  {
    id: 'tariq',
    name: 'Kiper Tariq',
    arab: 'هَيَّا نَلْعَبُ كُرَةَ الْقَدَمِ!',
    indo: 'Ayo kita bermain sepak bola!',
    robe: '#b91c1c',
    accent: '#fef08a',
    path: [{ x: 910, y: 270 }, { x: 910, y: 405 }]
  },
  {
    id: 'maryam',
    name: 'Chef Maryam',
    arab: 'اَلطَّعَامُ اللَّذِيذُ جَاهِزٌ فِي الْمَطْبَخِ',
    indo: 'Makanan lezat sudah siap di dapur!',
    robe: '#7c2d12',
    accent: '#fed7aa',
    path: [{ x: 345, y: 550 }, { x: 410, y: 550 }]
  }
];

export const RECIPE_CATALOG = [
  { id: 'jus_kurma', name: 'Susu Kurma Madu', arab: 'عَصِيرُ التَّمْرِ', ingredient: 'Hasil Kebun Kurma', coins: 18, xp: 20, energyGain: 15, emoji: '🥤' },
  { id: 'omelet_kampung', name: 'Telur Rempah Desa', arab: 'بَيْضٌ مَقْلِيٌّ', ingredient: 'Hasil Ternak Ayam/Sapi', coins: 24, xp: 26, energyGain: 20, emoji: '🍳' },
  { id: 'ikan_bakar', name: 'Ikan Panggang Nil', arab: 'سَمَكٌ مَشْوِيٌّ', ingredient: 'Hasil Kolam Mancing', coins: 30, xp: 32, energyGain: 25, emoji: '🐟' },
  { id: 'salad_oasis', name: 'Salad Delima Zaitun', arab: 'سَلَطَةُ الرُّمَّانِ', ingredient: 'Panen Kebun Oasis', coins: 36, xp: 38, energyGain: 30, emoji: '🥗' }
];

export const TREASURE_FINDS = [
  { id: 'coin_pouch', name: 'Kantung Dinar Emas', arab: 'دِينَارٌ ذَهَبِيٌّ', coins: 18, xp: 18, relic: false, emoji: '🪙' },
  { id: 'sapphire_gem', name: 'Permata Safir Oasis', arab: 'يَاقُوتٌ أَزْرَقُ', coins: 28, xp: 26, relic: false, emoji: '💎' },
  { id: 'caliph_scroll', name: 'Gulungan Kaligrafi Emas', arab: 'مَخْطُوطَةٌ نَادِرَةٌ', coins: 38, xp: 40, relic: true, emoji: '📜' },
  { id: 'brass_lamp', name: 'Lentera Al-Andalus', arab: 'مِصْبَاحُ الأَنْدَلُسِ', coins: 45, xp: 46, relic: true, emoji: '🪔' }
];

export function createDefaultFarmPlots() {
  return Array.from({ length: 6 }, (_, idx) => ({
    idx,
    cropId: null,
    plantedAt: 0,
    boostSec: 0
  }));
}

export function createDefaultLivestock() {
  return {
    chicken: { owned: true, lastFedAt: 0 },
    goat: { owned: false, lastFedAt: 0 },
    cow: { owned: false, lastFedAt: 0 }
  };
}

export const DEFAULT_GAME_PROFILE = {
  xp: 0,
  coins: 20,
  bestScore: 0,
  gamesPlayed: 0,
  wordsMastered: 0,
  heroId: 'zaid',
  modeId: 'adventure',
  clsFilter: 'all',
  questionType: 'all',
  ownedCostumes: ['classic'],
  equippedCostume: 'classic',
  ownedPets: [],
  equippedPet: 'none',
  farmPlots: createDefaultFarmPlots(),
  fishBasket: {},
  totalHarvests: 0,
  totalFish: 0,
  energy: 100,
  lastRestAt: 0,
  livestock: createDefaultLivestock(),
  soccerWins: 0,
  greetedNpcs: [],
  dailyClaimed: false,
  dishesCooked: 0,
  scholarStars: 0,
  relicsCount: 0
};

export function normalizeGameModeId(modeId) {
  return modeId === 'relax' ? 'relax' : 'adventure';
}

export function normalizeQuestionType(qType) {
  if (qType === 'mufrodat' || qType === 'materi') return qType;
  return 'all';
}

export function getHeroById(heroId) {
  return GAME_HEROES.find(h => h.id === heroId) || GAME_HEROES[0];
}

export function getCostumeById(costumeId) {
  return COSTUME_CATALOG.find(c => c.id === costumeId) || COSTUME_CATALOG[0];
}

export function getPetById(petId) {
  return PET_CATALOG.find(p => p.id === petId) || PET_CATALOG[0];
}

export function computeRankInfo(xp) {
  const safeXp = Math.max(0, Math.floor(Number(xp) || 0));
  let current = GAME_RANKS[0];
  let next = null;
  for (let i = 0; i < GAME_RANKS.length; i++) {
    if (safeXp >= GAME_RANKS[i].minXp) {
      current = GAME_RANKS[i];
      next = GAME_RANKS[i + 1] || null;
    }
  }
  const span = next ? next.minXp - current.minXp : 1;
  const into = next ? safeXp - current.minXp : 1;
  const progressPct = next ? Math.min(100, Math.max(0, Math.round((into / span) * 100))) : 100;
  return {
    level: current.level,
    title: current.title,
    currentXp: safeXp,
    nextLevelXp: next ? next.minXp : current.minXp,
    progressPct
  };
}

export function updateGameProfile(profile, runResult = {}) {
  const base = Object.assign({}, DEFAULT_GAME_PROFILE, profile || {});
  const earnedXp = Math.max(0, Math.round(Number(runResult.earnedXp) || 0));
  const earnedCoins = Math.max(0, Math.round(Number(runResult.earnedCoins) || 0));
  const score = Math.max(0, Math.round(Number(runResult.score) || 0));
  const correctCount = Math.max(0, Math.round(Number(runResult.correctCount) || 0));
  return {
    ...base,
    xp: base.xp + earnedXp,
    coins: base.coins + earnedCoins,
    bestScore: Math.max(base.bestScore, score),
    gamesPlayed: base.gamesPlayed + 1,
    wordsMastered: base.wordsMastered + correctCount
  };
}

export function purchaseShopItem(profile, itemType, itemId) {
  const base = Object.assign({}, DEFAULT_GAME_PROFILE, profile || {});
  const ownedCostumes = Array.isArray(base.ownedCostumes) ? base.ownedCostumes.slice() : ['classic'];
  const ownedPets = Array.isArray(base.ownedPets) ? base.ownedPets.slice() : [];

  if (itemType === 'costume') {
    const item = COSTUME_CATALOG.find(c => c.id === itemId);
    if (!item) return { ok: false, error: 'Kostum tidak ditemukan.', profile: base };
    if (ownedCostumes.includes(item.id)) {
      return { ok: true, alreadyOwned: true, profile: { ...base, ownedCostumes, equippedCostume: item.id } };
    }
    if (base.coins < item.cost) {
      return { ok: false, error: `Koin kurang! Butuh ${item.cost} Koin.`, profile: base };
    }
    ownedCostumes.push(item.id);
    return {
      ok: true,
      purchased: item,
      profile: {
        ...base,
        coins: base.coins - item.cost,
        ownedCostumes,
        equippedCostume: item.id
      }
    };
  }

  if (itemType === 'pet') {
    const item = PET_CATALOG.find(p => p.id === itemId);
    if (!item) return { ok: false, error: 'Sahabat hewan tidak ditemukan.', profile: base };
    if (item.id === 'none' || ownedPets.includes(item.id)) {
      return { ok: true, alreadyOwned: true, profile: { ...base, ownedPets, equippedPet: item.id } };
    }
    if (base.coins < item.cost) {
      return { ok: false, error: `Koin kurang! Butuh ${item.cost} Koin.`, profile: base };
    }
    ownedPets.push(item.id);
    return {
      ok: true,
      purchased: item,
      profile: {
        ...base,
        coins: base.coins - item.cost,
        ownedPets,
        equippedPet: item.id
      }
    };
  }

  return { ok: false, error: 'Tipe item tidak valid.', profile: base };
}

export function equipShopItem(profile, itemType, itemId) {
  const base = Object.assign({}, DEFAULT_GAME_PROFILE, profile || {});
  if (itemType === 'costume') {
    const owned = base.ownedCostumes || ['classic'];
    if (!owned.includes(itemId)) return { ok: false, error: 'Beli kostum dulu.', profile: base };
    return { ok: true, profile: { ...base, equippedCostume: itemId } };
  }
  if (itemType === 'pet') {
    const owned = base.ownedPets || [];
    if (itemId !== 'none' && !owned.includes(itemId)) return { ok: false, error: 'Beli sahabat hewan dulu.', profile: base };
    return { ok: true, profile: { ...base, equippedPet: itemId } };
  }
  return { ok: false, error: 'Tipe item tidak valid.', profile: base };
}

export function advanceFarmPlot(plot, nowMs, catalog = CROP_CATALOG) {
  if (!plot || !plot.cropId) {
    return { status: 'empty', pct: 0, remainingSec: 0, stage: 0, crop: null };
  }
  const crop = catalog.find(c => c.id === plot.cropId) || catalog[0];
  const elapsedSec = Math.max(0, (nowMs - Number(plot.plantedAt || 0)) / 1000) + Number(plot.boostSec || 0);
  const pct = Math.min(100, Math.round((elapsedSec / crop.growSec) * 100));
  const remainingSec = Math.max(0, Math.ceil(crop.growSec - elapsedSec));
  const ready = elapsedSec >= crop.growSec;
  const stage = ready ? 3 : pct >= 50 ? 2 : 1;
  return {
    status: ready ? 'ready' : 'growing',
    pct,
    remainingSec,
    stage,
    crop
  };
}

export function harvestFarmPlot(plot, nowMs, petId = 'none', catalog = CROP_CATALOG) {
  const info = advanceFarmPlot(plot, nowMs, catalog);
  if (info.status !== 'ready' || !info.crop) {
    return { ok: false, error: 'Tanaman belum siap panen!' };
  }
  const bonusMult = petId === 'hudhud' ? 1.2 : 1;
  const coins = Math.round(info.crop.coinReward * bonusMult);
  const xp = info.crop.xpReward;
  return {
    ok: true,
    crop: info.crop,
    coins,
    xp,
    nextPlot: { idx: plot.idx, cropId: null, plantedAt: 0, boostSec: 0 }
  };
}

export function pickRandomFish(petId = 'none', rng = Math.random, catalog = FISH_CATALOG) {
  const catBonus = petId === 'cat';
  const weighted = catalog.map(f => ({
    fish: f,
    w: catBonus && (f.rarity === 'Unik' || f.rarity === 'Langka' || f.rarity === 'Legenda') ? f.weight * 2.1 : f.weight
  }));
  const total = weighted.reduce((acc, x) => acc + x.w, 0);
  let roll = Math.max(0, Math.min(0.999999, rng())) * total;
  for (const item of weighted) {
    roll -= item.w;
    if (roll <= 0) return item.fish;
  }
  return catalog[0];
}

export function resolve2PDuelState(p1Score, p2Score, targetWins = 7) {
  const s1 = Math.max(0, Math.floor(Number(p1Score) || 0));
  const s2 = Math.max(0, Math.floor(Number(p2Score) || 0));
  const target = Math.max(1, Math.floor(Number(targetWins) || 7));
  if (s1 >= target) return { finished: true, winner: 1 };
  if (s2 >= target) return { finished: true, winner: 2 };
  return { finished: false, winner: 0 };
}

export function restAtHome(profile, nowMs, cooldownSec = 25) {
  const base = Object.assign({}, DEFAULT_GAME_PROFILE, profile || {});
  const last = Number(base.lastRestAt || 0);
  const elapsedSec = (nowMs - last) / 1000;
  const awardBonus = !last || elapsedSec >= cooldownSec;
  const bonusCoins = awardBonus ? 6 : 0;
  const bonusXp = awardBonus ? 12 : 0;
  return {
    ok: true,
    awardBonus,
    cooldownRemainingSec: awardBonus ? 0 : Math.ceil(cooldownSec - elapsedSec),
    bonusCoins,
    bonusXp,
    profile: {
      ...base,
      energy: 100,
      lastRestAt: awardBonus ? nowMs : last,
      coins: base.coins + bonusCoins,
      xp: base.xp + bonusXp
    }
  };
}

export function buyLivestock(profile, animalId, catalog = LIVESTOCK_CATALOG) {
  const base = Object.assign({}, DEFAULT_GAME_PROFILE, profile || {});
  const item = catalog.find(a => a.id === animalId);
  if (!item) return { ok: false, error: 'Hewan ternak tidak ditemukan.', profile: base };
  const livestock = Object.assign({}, createDefaultLivestock(), base.livestock || {});
  if (livestock[animalId]?.owned) {
    return { ok: false, error: `${item.name} sudah ada di kandang.`, profile: base };
  }
  if (base.coins < item.buyCost) {
    return { ok: false, error: `Koin kurang! Butuh ${item.buyCost} Koin.`, profile: base };
  }
  livestock[animalId] = { owned: true, lastFedAt: 0 };
  return {
    ok: true,
    animal: item,
    profile: {
      ...base,
      coins: base.coins - item.buyCost,
      livestock
    }
  };
}

export function getLivestockStatus(animalState, nowMs, catalogEntry) {
  const owned = Boolean(animalState?.owned);
  if (!owned || !catalogEntry) return { owned: false, ready: false, remainingSec: 0 };
  const last = Number(animalState?.lastFedAt || 0);
  if (!last) return { owned: true, ready: true, remainingSec: 0 };
  const elapsed = Math.max(0, (nowMs - last) / 1000);
  const remainingSec = Math.max(0, Math.ceil(catalogEntry.cooldownSec - elapsed));
  return { owned: true, ready: remainingSec === 0, remainingSec };
}

export function feedLivestock(profile, animalId, nowMs, catalog = LIVESTOCK_CATALOG) {
  const base = Object.assign({}, DEFAULT_GAME_PROFILE, profile || {});
  const item = catalog.find(a => a.id === animalId);
  if (!item) return { ok: false, error: 'Hewan tidak ditemukan.', profile: base };
  const livestock = Object.assign({}, createDefaultLivestock(), base.livestock || {});
  const st = getLivestockStatus(livestock[animalId], nowMs, item);
  if (!st.owned) return { ok: false, error: `Adopsi ${item.name} dulu.`, profile: base };
  if (!st.ready) return { ok: false, error: `${item.name} masih kenyang (${st.remainingSec}d).`, profile: base };

  livestock[animalId] = { owned: true, lastFedAt: nowMs };
  return {
    ok: true,
    animal: item,
    coins: item.feedCoins,
    xp: item.feedXp,
    profile: {
      ...base,
      coins: base.coins + item.feedCoins,
      xp: base.xp + item.feedXp,
      livestock
    }
  };
}

export function resolveSoccerShot(playerDir, keeperDir, isCorrect) {
  if (!isCorrect) {
    return { outcome: 'wrong_answer', goal: false, label: 'Jawaban kurang tepat — tendangan melambung!' };
  }
  if (playerDir === keeperDir) {
    return { outcome: 'saved', goal: false, label: 'Kiper menepis tendanganmu! Pilih sudut lain!' };
  }
  return { outcome: 'goal', goal: true, label: 'GOOOL! Tendangan tepat sasaran!' };
}

export function findNearestVillageZone(px, py, zones = VILLAGE_ZONES) {
  let best = null;
  let bestDist = Infinity;
  for (const z of zones) {
    const dist = Math.hypot(px - z.x, py - z.y);
    if (dist <= z.r && dist < bestDist) {
      best = z;
      bestDist = dist;
    }
  }
  return best;
}

export function cookVillageDish(profile, recipeId, catalog = RECIPE_CATALOG) {
  const base = Object.assign({}, DEFAULT_GAME_PROFILE, profile || {});
  const recipe = catalog.find(r => r.id === recipeId);
  if (!recipe) return { ok: false, error: 'Resep tidak ditemukan.', profile: base };
  const hasStockBonus =
    (recipe.id === 'ikan_bakar' && (base.totalFish || 0) > 0) ||
    ((recipe.id === 'jus_kurma' || recipe.id === 'salad_oasis') && (base.totalHarvests || 0) > 0) ||
    (recipe.id === 'omelet_kampung' && Boolean(base.livestock?.chicken?.lastFedAt || base.livestock?.cow?.lastFedAt));
  const coins = hasStockBonus ? Math.round(recipe.coins * 1.35) : recipe.coins;
  const xp = recipe.xp;
  const nextEnergy = Math.min(100, Number(base.energy ?? 100) + recipe.energyGain);
  return {
    ok: true,
    recipe,
    hasStockBonus,
    coins,
    xp,
    energyGain: recipe.energyGain,
    profile: {
      ...base,
      coins: base.coins + coins,
      xp: base.xp + xp,
      energy: nextEnergy,
      dishesCooked: Number(base.dishesCooked || 0) + 1
    }
  };
}

export function resolveTreasureDig(profile, rng = Math.random, catalog = TREASURE_FINDS) {
  const base = Object.assign({}, DEFAULT_GAME_PROFILE, profile || {});
  const roll = Math.max(0, Math.min(0.999999, rng()));
  const idx = roll < 0.4 ? 0 : roll < 0.72 ? 1 : roll < 0.9 ? 2 : 3;
  const find = catalog[idx] || catalog[0];
  return {
    ok: true,
    find,
    profile: {
      ...base,
      coins: base.coins + find.coins,
      xp: base.xp + find.xp,
      relicsCount: Number(base.relicsCount || 0) + (find.relic ? 1 : 0)
    }
  };
}

export function resolveLibraryChallenge(profile, streakCount = 3) {
  const base = Object.assign({}, DEFAULT_GAME_PROFILE, profile || {});
  const streak = Math.max(1, Math.floor(Number(streakCount) || 1));
  const coins = 8 + streak * 5;
  const xp = 12 + streak * 8;
  return {
    ok: true,
    coins,
    xp,
    profile: {
      ...base,
      coins: base.coins + coins,
      xp: base.xp + xp,
      scholarStars: Number(base.scholarStars || 0) + 1
    }
  };
}

const BACKUP_WORDS = [
  { arab: 'مَسْجِدٌ', text: 'Masjid', cls: '7', bab: '1' },
  { arab: 'كُرْسِيٌّ', text: 'Kursi', cls: '7', bab: '2' },
  { arab: 'سَبُّورَةٌ', text: 'Papan Tulis', cls: '7', bab: '2' },
  { arab: 'حَقِيبَةٌ', text: 'Tas Sekolah', cls: '7', bab: '1' },
  { arab: 'مَاءٌ', text: 'Air', cls: '8', bab: '1' },
  { arab: 'صَدِيقٌ', text: 'Teman', cls: '8', bab: '1' }
];

export function buildMufrodatQuestion(mufrodatList, clsFilter = 'all', recentArabs = [], rng = Math.random) {
  const source = Array.isArray(mufrodatList) && mufrodatList.length ? mufrodatList : DEFAULT_CONFIG.mufrodat;
  const filtered =
    clsFilter && clsFilter !== 'all'
      ? source.filter(w => String(w.cls) === String(clsFilter))
      : source;
  const pool = filtered.length ? filtered : source;

  const recentSet = new Set(recentArabs || []);
  const freshPool = pool.filter(w => !recentSet.has(w.arab));
  const pickPool = freshPool.length ? freshPool : pool;
  const target = pickPool[Math.floor(rng() * pickPool.length) % pickPool.length];

  const distractorSource = [...source, ...BACKUP_WORDS].filter(
    w => w && w.text && w.text.trim().toLowerCase() !== String(target.text || '').trim().toLowerCase()
  );
  const seenText = new Set([String(target.text || '').trim().toLowerCase()]);
  const uniqueDistractors = [];
  const shuffled = distractorSource.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  for (const item of shuffled) {
    const norm = String(item.text).trim().toLowerCase();
    if (!seenText.has(norm)) {
      seenText.add(norm);
      uniqueDistractors.push(item.text);
      if (uniqueDistractors.length === 3) break;
    }
  }
  while (uniqueDistractors.length < 3) {
    uniqueDistractors.push(`Pilihan ${uniqueDistractors.length + 1}`);
  }

  const rawOptions = [
    { text: target.text, isCorrect: true },
    ...uniqueDistractors.map(text => ({ text, isCorrect: false }))
  ];
  for (let i = rawOptions.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [rawOptions[i], rawOptions[j]] = [rawOptions[j], rawOptions[i]];
  }
  const correctIndex = rawOptions.findIndex(o => o.isCorrect);
  return {
    target,
    options: rawOptions,
    correctIndex
  };
}

export function validateQuizInput({ question, options, correctIndex }) {
  const q = String(question || '').trim();
  const opts = Array.isArray(options) ? options.map(o => String(o || '').trim()).filter(Boolean) : [];
  if (!q) return { ok: false, error: 'Isi pertanyaan soal terlebih dahulu.' };
  if (opts.length !== 4) return { ok: false, error: 'Isi keempat pilihan jawaban (A, B, C, D).' };
  const idx = Math.max(0, Math.min(3, Number(correctIndex) || 0));
  return { ok: true, data: { question: q, options: opts, correctIndex: idx } };
}

export function buildGameQuestion(
  configObj,
  { clsFilter = 'all', questionType = 'all', recentKeys = [] } = {},
  rng = Math.random
) {
  const qType = normalizeQuestionType(questionType);
  const quizList = Array.isArray(configObj?.quizBank) && configObj.quizBank.length ? configObj.quizBank : DEFAULT_CONFIG.quizBank;
  const filteredQuiz = clsFilter && clsFilter !== 'all' ? quizList.filter(q => String(q.cls) === String(clsFilter)) : quizList;
  const quizPool = filteredQuiz.length ? filteredQuiz : quizList;

  const useMateri = qType === 'materi' || (qType === 'all' && quizPool.length > 0 && rng() < 0.42);
  if (useMateri && quizPool.length) {
    const recentSet = new Set(recentKeys || []);
    const fresh = quizPool.filter(q => !recentSet.has(q.id || q.question));
    const pickPool = fresh.length ? fresh : quizPool;
    const item = pickPool[Math.floor(rng() * pickPool.length) % pickPool.length];
    const cleanOpts = (item.options || []).slice(0, 4).map((text, idx) => ({
      text: String(text || `Pilihan ${idx + 1}`),
      isCorrect: idx === Number(item.correctIndex || 0)
    }));
    while (cleanOpts.length < 4) cleanOpts.push({ text: `Pilihan ${cleanOpts.length + 1}`, isCorrect: false });
    for (let i = cleanOpts.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [cleanOpts[i], cleanOpts[j]] = [cleanOpts[j], cleanOpts[i]];
    }
    const correctIndex = cleanOpts.findIndex(o => o.isCorrect);
    return {
      kind: 'materi',
      key: item.id || item.question,
      meta: `Materi · Kelas ${item.cls || '7'} · ${item.topic || 'Bab ' + (item.bab || 1)}`,
      arab: item.arab || '',
      promptText: item.question,
      speakText: item.arab || item.question,
      target: { arab: item.arab || 'سُؤَالٌ', text: cleanOpts[correctIndex]?.text || '', cls: item.cls || '7', bab: item.bab || '1' },
      options: cleanOpts,
      correctIndex
    };
  }

  const muf = buildMufrodatQuestion(configObj?.mufrodat, clsFilter, recentKeys, rng);
  return {
    kind: 'mufrodat',
    key: muf.target.arab,
    meta: `Mufrodat · Kelas ${muf.target.cls || '7'} · Bab ${muf.target.bab || 1}`,
    arab: muf.target.arab,
    promptText: 'Pilih arti kata Arab ini:',
    speakText: muf.target.arab,
    target: muf.target,
    options: muf.options,
    correctIndex: muf.correctIndex
  };
}

export function pickHintEliminationIndices(options, correctIndex, count = 2, rng = Math.random) {
  if (!Array.isArray(options) || options.length < 2) return [];
  const wrongIndices = [];
  for (let i = 0; i < options.length; i++) {
    if (i !== correctIndex && !options[i]?.isCorrect) {
      wrongIndices.push(i);
    }
  }
  for (let i = wrongIndices.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [wrongIndices[i], wrongIndices[j]] = [wrongIndices[j], wrongIndices[i]];
  }
  return wrongIndices.slice(0, Math.min(count, wrongIndices.length));
}

export function computeSpellDamage(combo, isUlti = false) {
  if (isUlti) return 4;
  const c = Math.max(0, Math.floor(Number(combo) || 0));
  if (c >= 5) return 3;
  if (c >= 2) return 2;
  return 1;
}

export function computeSafeZoneRadius(elapsedSec, maxSec, startRadius, minRadius) {
  const safeMax = Math.max(1, Number(maxSec) || 1);
  const progress = Math.min(1, Math.max(0, (Number(elapsedSec) || 0) / safeMax));
  return Math.max(minRadius, startRadius - progress * (startRadius - minRadius));
}



