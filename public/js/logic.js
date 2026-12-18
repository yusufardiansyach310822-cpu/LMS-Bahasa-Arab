export const ASSET_PATHS = {
  heroCover: '/assets/images/hero_arabic_academy_1795742421932.jpg',
  bannerSapphire: '/assets/images/banner_bg_sapphire_1795742421716.jpg',
  posterEmerald: '/assets/images/poster_bg_emerald_1795742421704.jpg',
  emblem: '/assets/images/emblem_baitul_arabiyyah_1795742422314.jpg',
  arenaTitleBg: '/assets/images/arena_title_bg_1795743664420.jpg',
  gamePoster: '/assets/images/game_poster_benteng_1795745630589.jpg',
  classroomBg: '/assets/images/classroom_sanctuary_bg_1795878419715.jpg'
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
  schoolLogo: '',
  schoolAddress: '',
  schoolContact: '',
  defaultTheme: 'sky',
  vendorNote: '',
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
  rombelOptions: {
    '7': ['A', 'B'],
    '8': ['A', 'B'],
    '9': ['A', 'B']
  },
  videos: [
    {
      title: 'Kartun Belajar Mufrodat',
      url: 'https://www.youtube.com/watch?v=5D344BInMmg',
      cls: '7',
      category: 'Kartun Hiwar',
      desc: 'Mengenal kosakata benda sehari-hari dengan dialog animasi ceria dan pengucapan jelas.',
      keywords: [
        { arab: 'مَدْرَسَةٌ', text: 'Sekolah' },
        { arab: 'قَلَمٌ', text: 'Pulpen' },
        { arab: 'كِتَابٌ', text: 'Buku' }
      ]
    },
    {
      title: 'Lagu Bahasa Arab Anak',
      url: 'https://www.youtube.com/watch?v=3Q3_N9Z9y_M',
      cls: '7',
      category: 'Lagu Arab',
      desc: 'Menghafal kosakata Arab dasar melalui irama lagu yang mudah diikuti santri.',
      keywords: [
        { arab: 'بَيْتٌ', text: 'Rumah' },
        { arab: 'صَدِيقٌ', text: 'Teman' },
        { arab: 'مَاءٌ', text: 'Air' }
      ]
    }
  ],
  banners: DEFAULT_BANNERS,
  mufrodat: [
    { arab: 'مَدْرَسَةٌ', latin: 'Madrasatun', text: 'Sekolah', example: 'أَذْهَبُ إِلَى الْمَدْرَسَةِ صَبَاحًا', exampleMeaning: 'Saya pergi ke sekolah pada pagi hari.', cls: '7', bab: '1' },
    { arab: 'قَلَمٌ', latin: 'Qalamun', text: 'Pulpen', example: 'أَكْتُبُ الدَّرْسَ بِالْقَلَمِ', exampleMeaning: 'Saya menulis pelajaran dengan pulpen.', cls: '7', bab: '1' },
    { arab: 'كِتَابٌ', latin: 'Kitābun', text: 'Buku', example: 'هٰذَا كِتَابٌ جَدِيدٌ', exampleMeaning: 'Ini adalah buku yang baru.', cls: '7', bab: '1' },
    { arab: 'مُدَرِّسٌ', latin: 'Mudarrisun', text: 'Guru (laki-laki)', example: 'الْمُدَرِّسُ يَشْرَحُ الدَّرْسَ', exampleMeaning: 'Pak guru sedang menjelaskan pelajaran.', cls: '7', bab: '1' },
    { arab: 'طَالِبٌ', latin: 'Ṭālibun', text: 'Siswa (laki-laki)', example: 'زَيْدٌ طَالِبٌ نَشِيطٌ', exampleMeaning: 'Zaid adalah siswa yang rajin.', cls: '7', bab: '1' },
    { arab: 'بَابٌ', latin: 'Bābun', text: 'Pintu', example: 'افْتَحْ بَابَ الْفَصْلِ', exampleMeaning: 'Bukalah pintu kelas itu.', cls: '7', bab: '2' },
    { arab: 'نَافِذَةٌ', latin: 'Nāfidzatun', text: 'Jendela', example: 'النَّافِذَةُ نَظِيفَةٌ وَكَبِيرَةٌ', exampleMeaning: 'Jendela itu bersih dan besar.', cls: '7', bab: '2' },
    { arab: 'مَكْتَبٌ', latin: 'Maktabun', text: 'Meja', example: 'الْكِتَابُ عَلَى الْمَكْتَبِ', exampleMeaning: 'Buku itu berada di atas meja.', cls: '7', bab: '2' },
    { arab: 'بَيْتٌ', latin: 'Baytun', text: 'Rumah', example: 'بَيْتِي قَرِيبٌ مِنَ الْمَسْجِدِ', exampleMeaning: 'Rumahku dekat dari masjid.', cls: '8', bab: '1' },
    { arab: 'غُرْفَةٌ', latin: 'Ghurfatun', text: 'Kamar', example: 'أَنَامُ فِي غُرْفَةِ النَّوْمِ', exampleMeaning: 'Saya tidur di dalam kamar tidur.', cls: '8', bab: '1' },
    { arab: 'مَطْبَخٌ', latin: 'Maṭbakhun', text: 'Dapur', example: 'أُمِّي تَطْبُخُ فِي الْمَطْبَخِ', exampleMeaning: 'Ibuku memasak di dapur.', cls: '8', bab: '1' },
    { arab: 'قُرْآنٌ', latin: "Qur'ānun", text: "Al-Qur'an", example: 'أَقْرَأُ الْقُرْآنَ بَعْدَ الصُّبْحِ', exampleMeaning: 'Saya membaca Al-Qur\'an setelah Subuh.', cls: '9', bab: '1' },
    { arab: 'سَنَةٌ', latin: 'Sanatun', text: 'Tahun', example: 'كُلُّ سَنَةٍ وَأَنْتُمْ بِخَيْرٍ', exampleMeaning: 'Semoga setiap tahun kalian dalam kebaikan.', cls: '9', bab: '1' },
    { arab: 'هِجْرَةٌ', latin: 'Hijratun', text: 'Hijrah', example: 'ذِكْرَى هِجْرَةِ الرَّسُولِ', exampleMeaning: 'Peringatan hijrahnya Rasulullah SAW.', cls: '9', bab: '1' }
  ],
  bab: {
    '7': [{
      no: '1',
      judul: 'Perkenalan (التَّعَارُفُ)',
      desc: 'Mengenal kosakata dasar dan ungkapan perkenalan diri.',
      tp: 'Siswa mampu memperkenalkan diri dalam bahasa Arab sederhana.',
      kaidah: {
        title: 'Dhomir Mufrad & Kata Tanya Perkenalan',
        formula: 'مَا اسْمُكَ؟ ← اِسْمِي ...  |  مِنْ أَيْنَ أَنْتَ؟ ← أَنَا مِنْ ...',
        notes: 'Gunakan أَنْتَ (Anta) dan akhiran ـكَ saat menyapa teman laki-laki, serta أَنْتِ (Anti) dan akhiran ـكِ untuk teman perempuan.'
      },
      hiwar: [
        { speaker: 'Zaid', arab: 'السَّلَامُ عَلَيْكُمْ، أَنَا زَيْدٌ. مَا اسْمُكَ؟', indo: 'Assalamu\'alaikum, saya Zaid. Siapa namamu?' },
        { speaker: 'Umar', arab: 'وَعَلَيْكُمُ السَّلَامُ، اِسْمِي عُمَرُ. كَيْفَ حَالُكَ؟', indo: 'Wa\'alaikumussalam, namaku Umar. Bagaimana kabarmu?' },
        { speaker: 'Zaid', arab: 'بِخَيْرٍ وَالحَمْدُ لِلَّهِ، أَنَا طَالِبٌ جَدِيدٌ.', indo: 'Alhamdulillah baik, saya siswa baru.' }
      ],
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
      kaidah: {
        title: "Fi'il Mudhari' (Kata Kerja Sedang / Rutin)",
        formula: 'أَنَا أَسْتَيْقِظُ (Saya)  ·  نَحْنُ نَذْهَبُ (Kami)  ·  هُوَ يَقْرَأُ (Dia lk.)',
        notes: "Perhatikan huruf awal kata kerja (huruf mudhara'ah): أ untuk saya, ن untuk kami/kita, ي untuk dia laki-laki, dan ت untuk dia perempuan."
      },
      hiwar: [
        { speaker: 'Hasan', arab: 'مَتَى تَسْتَيْقِظُ مِنَ النَّوْمِ يَا بِلَالُ؟', indo: 'Kapan kamu bangun tidur, wahai Bilal?' },
        { speaker: 'Bilal', arab: 'أَسْتَيْقِظُ فِي السَّاعَةِ الرَّابِعَةِ وَالنِّصْفِ صَبَاحًا.', indo: 'Saya bangun pada pukul 04.30 pagi.' },
        { speaker: 'Hasan', arab: 'نَحْنُ نَذْهَبُ إِلَى المَدْرَسَةِ فِي السَّابِعَةِ تَمَامًا.', indo: 'Kita berangkat ke sekolah tepat pukul 07.00.' }
      ],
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
      kaidah: {
        title: "Fi'il Madhi (Kata Kerja Bentuk Lampau)",
        formula: 'هَاجَرَ النَّبِيُّ (Nabi telah berhijrah)  ·  كَتَبَتْ فَاطِمَةُ (Fatimah telah menulis)',
        notes: "Fi'il Madhi dipakai untuk menceritakan peristiwa masa lalu seperti kisah Hijrah. Untuk pelaku perempuan tunggal ditambahkan Ta' Ta'nits (ـتْ) di akhir kata."
      },
      hiwar: [
        { speaker: 'Umar', arab: 'مَا أَوَّلُ شَهْرٍ فِي التَّقْوِيمِ الهِجْرِيِّ؟', indo: 'Apa bulan pertama dalam kalender Hijriyah?' },
        { speaker: 'Fathimah', arab: 'أَوَّلُ شَهْرٍ هُوَ شَهْرُ المُحَرَّمِ.', indo: 'Bulan pertama adalah bulan Muharram.' },
        { speaker: 'Umar', arab: 'كُلُّ سَنَةٍ وَأَنْتُمْ بِخَيْرٍ، هَيَّا نَجْتَهِدْ فِي العِلْمِ.', indo: 'Semoga setiap tahun penuh kebaikan, ayo bersungguh-sungguh menuntut ilmu.' }
      ],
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
    sticker: 'moon',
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
    sticker: 'stars',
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
    sticker: 'none',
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
    sticker: 'moon',
    kicker: 'Mahfuzhat Harian · Inspirasi Santri',
    arab: 'مَنْ جَدَّ وَجَدَ',
    title: 'Siapa Bersungguh-sungguh Pasti Berhasil',
    subtitle: 'Jangan pernah menyerah saat belajar kosakata dan percakapan bahasa Arab.',
    footer: "Baitul 'Arabiyyah MIMHa"
  },
  {
    id: 'juara',
    label: 'Santri Terbaik',
    format: '3:4',
    theme: 'gold',
    sticker: 'ribbon',
    kicker: 'Apresiasi Prestasi · Pekan Ini',
    arab: 'مَبْرُوكٌ عَلَى النَّجَاحِ',
    title: 'Bintang Bahasa Arab Terbaik',
    subtitle: 'Selamat atas pencapaian hafalan mufrodat dan skor tertinggi di kuis kelas!',
    footer: 'Terus Menginspirasi · MIMHa'
  },
  {
    id: 'jadwal',
    label: 'Jadwal Kelas',
    format: '16:9',
    theme: 'courtyard',
    sticker: 'mosque',
    kicker: 'Info Akademik · Bahasa Arab',
    arab: 'جَدْوَلُ دُرُوسِ اللُّغَةِ العَرَبِيَّةِ',
    title: 'Jadwal Murojaah & Setoran Mufrodat',
    subtitle: 'Senin: Kelas 7 · Rabu: Kelas 8 · Jumat: Kelas 9 & Tantangan Hiwar.',
    footer: "Baitul 'Arabiyyah MIMHa"
  },
  {
    id: 'lima_mufrodat',
    label: '5 Mufrodat Harian',
    format: '3:4',
    theme: 'emerald',
    sticker: 'stars',
    kicker: 'Target Harian · Hafalan Kilat',
    arab: 'بَيْتٌ · غُرْفَةٌ · مَطْبَخٌ',
    title: 'Mufrodat Pilihan Hari Ini',
    subtitle: 'Baytun (Rumah), Ghurfatun (Kamar), Mathbakhun (Dapur). Baca dan ulangi 5 kali!',
    footer: 'Program Hafalan Harian · MIMHa'
  }
];

export const POSTER_STICKERS = [
  { id: 'none', label: 'Tanpa Stiker' },
  { id: 'moon', label: '🌙 Bulan Sabit' },
  { id: 'mosque', label: '🕌 Siluet Masjid' },
  { id: 'stars', label: '⭐ Bintang Sudut' },
  { id: 'ribbon', label: '🏅 Pita Juara' }
];

export const POSTER_ARAB_FONTS = [
  { id: 'ruqaa', label: 'Aref Ruqaa (Kaligrafi Klasik)', family: '"Aref Ruqaa", "Amiri", serif' },
  { id: 'amiri', label: 'Amiri (Kitab Elegan)', family: '"Amiri", serif' },
  { id: 'naskh', label: 'Naskh Modern (Tegas & Jelas)', family: '"Noto Naskh Arabic", "Amiri", sans-serif' }
];

export const VIDEO_CATEGORIES = ['Semua', 'Lagu Arab', 'Kartun Hiwar', 'Materi Kelas'];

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
  if (Array.isArray(d.mufrodat)) {
    const defByKey = new Map(DEFAULT_CONFIG.mufrodat.map(m => [`${m.cls}|${m.bab}|${m.arab}`, m]));
    d.mufrodat = d.mufrodat.map(m => {
      const def = defByKey.get(`${m.cls}|${m.bab}|${m.arab}`);
      return def ? Object.assign({}, def, m) : m;
    });
  }
  if (Array.isArray(d.videos)) {
    const defVid = new Map(DEFAULT_CONFIG.videos.map(v => [v.url, v]));
    d.videos = d.videos.map(v => {
      const def = defVid.get(v.url);
      return normalizeVideoItem(def ? Object.assign({}, def, v) : v);
    });
  }
  ['7', '8', '9'].forEach(cls => {
    const defList = DEFAULT_CONFIG.bab[cls] || [];
    const defByNo = new Map(defList.map(b => [String(b.no), b]));
    if (Array.isArray(d.bab?.[cls])) {
      d.bab[cls] = d.bab[cls].map(b => {
        const def = defByNo.get(String(b?.no));
        if (!def) return b;
        return {
          ...b,
          kaidah: b.kaidah !== undefined ? b.kaidah : clone(def.kaidah),
          hiwar: b.hiwar !== undefined ? b.hiwar : clone(def.hiwar)
        };
      });
    }
  });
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

export function normalizeRombel(raw, cls = '') {
  let s = String(raw || '').trim().toUpperCase();
  if (!s) return '';
  s = s.replace(/^KELAS\s+/i, '').trim();
  const c = String(cls || '').trim();
  if (c && s.startsWith(c) && s.length > c.length) {
    s = s.slice(c.length).replace(/^[\s\-_.]+/, '');
  } else if (/^[789][A-Z0-9\s\-_]+$/i.test(s) && !c) {
    s = s.slice(1).replace(/^[\s\-_.]+/, '');
  }
  return s.replace(/[^A-Z0-9\- ]/g, '').trim().slice(0, 16);
}

export function getRombelListForClass(configObj, cls) {
  const c = ['7', '8', '9'].includes(String(cls)) ? String(cls) : '7';
  const raw = configObj?.rombelOptions?.[c];
  const arr = Array.isArray(raw) ? raw : String(raw || 'A, B').split(/[,\n]/);
  const out = [];
  const seen = new Set();
  for (const item of arr) {
    const clean = normalizeRombel(item, c);
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
    }
  }
  return out;
}

export function parseClassFilterValue(val) {
  const raw = String(val || 'all').trim();
  if (!raw || raw === 'all') return { cls: 'all', rombel: '' };
  if (raw.includes('|')) {
    const [clsPart, romPart] = raw.split('|');
    const cls = ['7', '8', '9'].includes(clsPart) ? clsPart : 'all';
    return { cls, rombel: normalizeRombel(romPart, cls) };
  }
  if (/^([789])([A-Za-z][A-Za-z0-9\-]*)$/.test(raw)) {
    const [, c, r] = raw.match(/^([789])([A-Za-z][A-Za-z0-9\-]*)$/);
    return { cls: c, rombel: normalizeRombel(r, c) };
  }
  return { cls: ['7', '8', '9'].includes(raw) ? raw : 'all', rombel: '' };
}

export function matchesClassFilter(student, filterVal) {
  if (!student) return false;
  const { cls, rombel } = parseClassFilterValue(filterVal);
  if (cls === 'all') return true;
  if (String(student.cls) !== String(cls)) return false;
  if (!rombel) return true;
  return normalizeRombel(student.rombel, cls) === rombel;
}

export function formatStudentClassLabel(cls, rombel = '') {
  const c = ['7', '8', '9'].includes(String(cls)) ? String(cls) : '7';
  const r = normalizeRombel(rombel, c);
  return r ? `Kelas ${c}${r}` : `Kelas ${c}`;
}

export function parseBulkStudentsText(rawText, defaultCls = '7', defaultRombel = '') {
  const c = ['7', '8', '9'].includes(String(defaultCls)) ? String(defaultCls) : '7';
  const baseRom = normalizeRombel(defaultRombel, c);
  const out = [];
  const lines = String(rawText || '').split('\n').map(l => l.trim()).filter(Boolean);
  for (const line of lines) {
    const parts = line.split(/[,;\t]/).map(p => p.trim());
    if (parts.length < 2) continue;
    const nisn = sanitizeNisn(parts[0]);
    const name = String(parts[1] || '').trim().slice(0, 120);
    const rombel = parts[2] !== undefined ? normalizeRombel(parts[2], c) : baseRom;
    if (!nisn || !name) continue;
    out.push({ nisn, name, cls: c, rombel });
  }
  return out;
}

export function computeStudentStats(student) {
  const items = Array.isArray(student?.nilai) ? student.nilai : [];
  if (!items.length) return { count: 0, avg: 0 };
  const sum = items.reduce((acc, x) => acc + num(x.val), 0);
  return { count: items.length, avg: sum / items.length };
}

export function computeClassEval(studentsMap, cls, monthPrefix, kkm) {
  const rows = Object.values(studentsMap || {})
    .filter(s => matchesClassFilter(s, cls))
    .map(s => {
      const filtered = (s.nilai || []).filter(x => !monthPrefix || String(x.tgl || '').startsWith(monthPrefix));
      const avg = filtered.length ? filtered.reduce((a, x) => a + num(x.val), 0) / filtered.length : null;
      return { name: s.name, cls: s.cls, rombel: normalizeRombel(s.rombel, s.cls), n: filtered.length, avg };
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

export const VILLAGE_WORLD = {
  w: 2000,
  h: 1260,
  viewW: 1240,
  viewH: 700
};

export const VILLAGE_ZONES = [
  { id: 'rumah', label: 'Rumah Santri', sub: 'Kamar Tidur, TV & Energi', icon: '🏡', x: 260, y: 265, r: 95 },
  { id: 'perpustakaan', label: 'Maktabah Ilmu', sub: 'Ruang Buku & Cerdas Cermat', icon: '🕌', x: 670, y: 235, r: 98 },
  { id: 'koloseum', label: 'Koloseum Hikmah', sub: 'Duel Benteng & Adu Cepat 2P', icon: '🏟️', x: 1125, y: 225, r: 110 },
  { id: 'toko', label: 'Toko & Bazar', sub: 'Etalase Kostum & Pet', icon: '🛍️', x: 1680, y: 265, r: 98 },
  { id: 'kebun', label: 'Kebun Oasis', sub: 'Tanam Kurma & Delima', icon: '🌱', x: 270, y: 635, r: 105 },
  { id: 'plaza', label: 'Alun-Alun Misi', sub: 'Misi Harian & Hikmah', icon: '📜', x: 1000, y: 610, r: 88 },
  { id: 'bola', label: 'Lapangan Bola', sub: 'Stadion & Penalti Arab', icon: '⚽', x: 1690, y: 615, r: 104 },
  { id: 'dapur', label: 'Dapur & Warung', sub: 'Masak Resep Bahasa Arab', icon: '🍲', x: 310, y: 985, r: 98 },
  { id: 'kolam', label: 'Kolam Mancing', sub: 'Pancing Ikan Langka', icon: '🎣', x: 870, y: 1005, r: 110 },
  { id: 'peternakan', label: 'Peternakan Barokah', sub: 'Kandang Sapi, Kambing & Ayam', icon: '🐄', x: 1365, y: 990, r: 108 },
  { id: 'hartakarun', label: 'Tenda Harta Karun', sub: 'Ekspedisi & Permata Arab', icon: '🧭', x: 1755, y: 965, r: 95 }
];

export const VILLAGE_NPCS = [
  {
    id: 'ustadz',
    name: 'Ust. Yusuf',
    kind: 'scholar',
    arab: 'السَّلَامُ عَلَيْكُمْ! اِجْتَهِدْ فِي التَّعَلُّمِ',
    indo: 'Assalamu\'alaikum! Bersungguh-sungguhlah belajar!',
    robe: '#0f766e',
    accent: '#fde68a',
    path: [{ x: 760, y: 425 }, { x: 1180, y: 425 }]
  },
  {
    id: 'ahmad',
    name: 'Ahmad',
    kind: 'player',
    arab: 'أَنَا ذَاهِبٌ إِلَى الْمَلْعَبِ',
    indo: 'Aku sedang menuju ke stadion bola!',
    robe: '#1d4ed8',
    accent: '#93c5fd',
    path: [{ x: 1210, y: 610 }, { x: 1475, y: 610 }]
  },
  {
    id: 'fatimah',
    name: 'Fatimah',
    kind: 'farmer',
    arab: 'اَلْحَدِيقَةُ جَمِيلَةٌ وَالتَّمْرُ لَذِيذٌ',
    indo: 'Kebunnya subur dan buah kurmanya lezat!',
    robe: '#be185d',
    accent: '#fbcfe8',
    path: [{ x: 485, y: 685 }, { x: 485, y: 470 }]
  },
  {
    id: 'hasan',
    name: 'Pak Hasan',
    kind: 'farmer',
    arab: 'عِنْدِي بَقَرَةٌ وَغَنَمٌ وَدَجَاجَةٌ',
    indo: 'Saya memelihara sapi, kambing, dan ayam!',
    robe: '#92400e',
    accent: '#fde68a',
    path: [{ x: 1170, y: 840 }, { x: 1170, y: 1030 }]
  },
  {
    id: 'bilal',
    name: 'Bilal',
    kind: 'scholar',
    arab: 'هٰذِهِ سَمَكَةٌ كَبِيرَةٌ فِي الْبِرْكَةِ',
    indo: 'Ada ikan besar berenang di dalam kolam!',
    robe: '#0369a1',
    accent: '#bae6fd',
    path: [{ x: 720, y: 815 }, { x: 1030, y: 815 }]
  },
  {
    id: 'tariq',
    name: 'Kiper Tariq',
    kind: 'player',
    arab: 'هَيَّا نَلْعَبُ كُرَةَ الْقَدَمِ!',
    indo: 'Ayo bertanding sepak bola di stadion!',
    robe: '#b91c1c',
    accent: '#fef08a',
    path: [{ x: 1480, y: 465 }, { x: 1480, y: 685 }]
  },
  {
    id: 'maryam',
    name: 'Chef Maryam',
    kind: 'chef',
    arab: 'اَلطَّعَامُ اللَّذِيذُ جَاهِزٌ فِي الْمَطْبَخِ',
    indo: 'Hidangan hangat sudah siap di dapur!',
    robe: '#7c2d12',
    accent: '#fed7aa',
    path: [{ x: 480, y: 970 }, { x: 635, y: 970 }]
  },
  {
    id: 'zaidun',
    name: 'Pedagang Zaidun',
    kind: 'merchant',
    arab: 'أَهْلاً! تَفَضَّلْ إِلَى الدُّكَّانِ',
    indo: 'Selamat datang! Mari lihat etalase toko!',
    robe: '#4338ca',
    accent: '#fde047',
    path: [{ x: 1430, y: 280 }, { x: 1585, y: 280 }]
  },
  {
    id: 'penjaga',
    name: 'Penjaga Salim',
    kind: 'guard',
    arab: 'مَرْحَبًا بِكُمْ فِي قَرْيَةِ الْحِكْمَةِ',
    indo: 'Selamat datang di Desa Hikmah yang aman!',
    robe: '#334155',
    accent: '#fbbf24',
    path: [{ x: 870, y: 225 }, { x: 965, y: 225 }]
  },
  {
    id: 'salma',
    name: 'Tukang Kebun Salma',
    kind: 'farmer',
    arab: 'الْمَاءُ النَّقِيُّ مِنَ الْبِئْرِ',
    indo: 'Air jernih untuk menyiram tanaman desa!',
    robe: '#047857',
    accent: '#a7f3d0',
    path: [{ x: 540, y: 745 }, { x: 690, y: 745 }]
  },
  {
    id: 'khalid',
    name: 'Santri Khalid',
    kind: 'kid',
    arab: 'أَقْرَأُ الْكِتَابَ فِي الْمَكْتَبَةِ',
    indo: 'Aku suka membaca kitab di Maktabah Ilmu!',
    robe: '#0d9488',
    accent: '#fef3c7',
    path: [{ x: 440, y: 315 }, { x: 580, y: 315 }]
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
  relicsCount: 0,
  flashQuizDone: 0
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
    wordsMastered: base.wordsMastered + correctCount,
    flashQuizDone: (Number(base.flashQuizDone) || 0) + (runResult.flashQuizCompleted ? 1 : 0)
  };
}

export function purchaseShopItem(profile, itemType, itemId, hasDiscount = false) {
  const base = Object.assign({}, DEFAULT_GAME_PROFILE, profile || {});
  const ownedCostumes = Array.isArray(base.ownedCostumes) ? base.ownedCostumes.slice() : ['classic'];
  const ownedPets = Array.isArray(base.ownedPets) ? base.ownedPets.slice() : [];

  if (itemType === 'costume') {
    const item = COSTUME_CATALOG.find(c => c.id === itemId);
    if (!item) return { ok: false, error: 'Kostum tidak ditemukan.', profile: base };
    if (ownedCostumes.includes(item.id)) {
      return { ok: true, alreadyOwned: true, profile: { ...base, ownedCostumes, equippedCostume: item.id } };
    }
    const finalCost = applyShopDiscount(item.cost, hasDiscount);
    if (base.coins < finalCost) {
      return { ok: false, error: `Koin kurang! Butuh ${finalCost} Koin.`, profile: base };
    }
    ownedCostumes.push(item.id);
    return {
      ok: true,
      purchased: item,
      paidCoins: finalCost,
      profile: {
        ...base,
        coins: base.coins - finalCost,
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
    const finalCost = applyShopDiscount(item.cost, hasDiscount);
    if (base.coins < finalCost) {
      return { ok: false, error: `Koin kurang! Butuh ${finalCost} Koin.`, profile: base };
    }
    ownedPets.push(item.id);
    return {
      ok: true,
      purchased: item,
      paidCoins: finalCost,
      profile: {
        ...base,
        coins: base.coins - finalCost,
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

export function computeCameraViewport(
  heroX,
  heroY,
  worldW = VILLAGE_WORLD.w,
  worldH = VILLAGE_WORLD.h,
  viewW = VILLAGE_WORLD.viewW,
  viewH = VILLAGE_WORLD.viewH
) {
  const maxX = Math.max(0, worldW - viewW);
  const maxY = Math.max(0, worldH - viewH);
  return {
    camX: Math.max(0, Math.min(maxX, Math.round(heroX - viewW / 2))),
    camY: Math.max(0, Math.min(maxY, Math.round(heroY - viewH / 2)))
  };
}

export function applyShopDiscount(cost, hasDiscount = false) {
  const safeCost = Math.max(0, Math.round(Number(cost) || 0));
  if (!hasDiscount || safeCost === 0) return safeCost;
  return Math.max(1, Math.round(safeCost * 0.8));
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

/* ===================== 4 FITUR UTAMA HELPERS (MUFRODAT, BIOSKOP, RODA, STUDIO) ===================== */
export function getMufrodatKey(item) {
  if (!item) return '';
  return `${String(item.cls || '7')}|${String(item.bab || '1')}|${String(item.arab || '').trim()}`;
}

export function filterMufrodatItems(
  list,
  { cls = 'all', bab = 'all', query = '', onlyUnmastered = false, masteredKeys = [] } = {}
) {
  const source = Array.isArray(list) ? list : [];
  const q = String(query || '').trim().toLowerCase();
  const masteredSet = new Set(Array.isArray(masteredKeys) ? masteredKeys : []);
  return source.filter(m => {
    if (!m) return false;
    if (cls && cls !== 'all' && String(m.cls) !== String(cls)) return false;
    if (bab && bab !== 'all' && String(m.bab) !== String(bab)) return false;
    if (onlyUnmastered && masteredSet.has(getMufrodatKey(m))) return false;
    if (q) {
      const hay = `${m.text || ''} ${m.latin || ''} ${m.exampleMeaning || ''}`.toLowerCase();
      const arHay = `${m.arab || ''} ${m.example || ''}`;
      if (!hay.includes(q) && !arHay.includes(q)) return false;
    }
    return true;
  });
}

export function getMufrodatMasteryStats(list, masteredKeys = []) {
  const source = Array.isArray(list) ? list : [];
  const masteredSet = new Set(Array.isArray(masteredKeys) ? masteredKeys : []);
  const total = source.length;
  const mastered = source.reduce((acc, m) => acc + (masteredSet.has(getMufrodatKey(m)) ? 1 : 0), 0);
  const pct = total ? Math.round((mastered / total) * 100) : 0;
  return { total, mastered, pct };
}

export function normalizeVideoItem(v) {
  const item = v && typeof v === 'object' ? v : {};
  const cls = ['7', '8', '9'].includes(String(item.cls)) ? String(item.cls) : 'all';
  const category = item.category && String(item.category).trim() ? String(item.category).trim() : 'Materi Kelas';
  const desc = item.desc && String(item.desc).trim()
    ? String(item.desc).trim()
    : 'Simak tayangan video bahasa Arab ini lalu uji pemahamanmu lewat kuis singkat.';
  const keywords = Array.isArray(item.keywords)
    ? item.keywords.filter(k => k && k.arab && k.text).slice(0, 6)
    : [];
  return {
    title: String(item.title || 'Video Bahasa Arab').trim(),
    url: String(item.url || '').trim(),
    cls,
    category,
    desc,
    keywords
  };
}

export function filterVideos(videos, { cls = 'all', category = 'Semua', query = '' } = {}) {
  const list = (Array.isArray(videos) ? videos : []).map(normalizeVideoItem);
  const q = String(query || '').trim().toLowerCase();
  return list.filter(v => {
    if (cls && cls !== 'all' && v.cls !== 'all' && String(v.cls) !== String(cls)) return false;
    if (category && category !== 'Semua' && v.category !== category) return false;
    if (q && !`${v.title} ${v.desc} ${v.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
}

export function formatGroupsForCopy(groups) {
  if (!Array.isArray(groups) || !groups.length) return '';
  return groups
    .map((members, idx) => `Kelompok ${idx + 1}: ${(members || []).join(', ')}`)
    .join('\n');
}

export function reorderArrayItem(arr, index, dir) {
  if (!Array.isArray(arr)) return [];
  const next = arr.slice();
  const targetIdx = index + dir;
  if (index < 0 || index >= next.length || targetIdx < 0 || targetIdx >= next.length) {
    return next;
  }
  const [moved] = next.splice(index, 1);
  next.splice(targetIdx, 0, moved);
  return next;
}

export function pickRandomMufrodatSummary(mufrodatList, count = 3, rng = Math.random) {
  const pool = (Array.isArray(mufrodatList) && mufrodatList.length ? mufrodatList : DEFAULT_CONFIG.mufrodat).slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const picked = pool.slice(0, Math.min(Math.max(1, count), pool.length));
  return {
    items: picked,
    arabLine: picked.map(w => w.arab).join(' · '),
    subtitleLine: picked.map(w => `${w.latin || w.arab} (${w.text})`).join(' · '),
    count: picked.length
  };
}

/* ===================== RUANG KELAS HELPERS ===================== */
export function getMeetingKey(cls, babNo, mtgNo) {
  return `${String(cls || '7')}|${String(babNo || '1')}|${String(mtgNo || '1')}`;
}

export function getClassProgressStats(babs, cls, completedKeys = []) {
  const list = Array.isArray(babs) ? babs : [];
  const doneSet = new Set(Array.isArray(completedKeys) ? completedKeys : []);
  let totalMeetings = 0;
  let completedMeetings = 0;
  const byBab = {};
  for (const b of list) {
    const mts = Array.isArray(b?.pertemuan) ? b.pertemuan : [];
    const babTotal = mts.length;
    let babDone = 0;
    for (const m of mts) {
      if (doneSet.has(getMeetingKey(cls, b.no, m?.no))) babDone += 1;
    }
    totalMeetings += babTotal;
    completedMeetings += babDone;
    byBab[String(b?.no || '')] = {
      total: babTotal,
      completed: babDone,
      pct: babTotal ? Math.round((babDone / babTotal) * 100) : 0
    };
  }
  const pct = totalMeetings ? Math.round((completedMeetings / totalMeetings) * 100) : 0;
  return { totalMeetings, completedMeetings, pct, byBab };
}

export function parseHiwarLines(text) {
  return String(text || '')
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => {
      const parts = line.split('|').map(p => p.trim());
      if (parts.length >= 3) {
        return { speaker: parts[0] || 'Santri', arab: parts[1], indo: parts.slice(2).join(' | ') };
      }
      if (parts.length === 2) {
        return { speaker: 'Dialog', arab: parts[0], indo: parts[1] };
      }
      return { speaker: 'Dialog', arab: parts[0], indo: '' };
    })
    .filter(item => item.arab);
}

export function formatHiwarLines(hiwarList) {
  if (!Array.isArray(hiwarList)) return '';
  return hiwarList
    .filter(h => h && (h.arab || h.indo))
    .map(h => `${String(h.speaker || 'Santri').trim()} | ${String(h.arab || '').trim()} | ${String(h.indo || '').trim()}`)
    .join('\n');
}

export function getClassroomMufrodat(mufrodatList, cls, babNo) {
  const source = Array.isArray(mufrodatList) ? mufrodatList : [];
  const inClass = source.filter(m => m && String(m.cls) === String(cls));
  const exact = inClass.filter(m => String(m.bab) === String(babNo));
  return {
    items: exact.length ? exact : inClass,
    isFallbackClassPool: !exact.length && inClass.length > 0
  };
}

export function getClassroomQuizPool(configObj, cls, babNo, count = 5, rng = Math.random) {
  const quizList = Array.isArray(configObj?.quizBank) ? configObj.quizBank : DEFAULT_CONFIG.quizBank;
  const mufList = Array.isArray(configObj?.mufrodat) ? configObj.mufrodat : DEFAULT_CONFIG.mufrodat;

  const exactQuiz = quizList.filter(q => String(q.cls) === String(cls) && String(q.bab) === String(babNo));
  const classQuiz = exactQuiz.length ? exactQuiz : quizList.filter(q => String(q.cls) === String(cls));

  const questions = [];
  const usedKeys = new Set();

  for (const item of classQuiz) {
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
    const key = item.id || item.question;
    usedKeys.add(key);
    questions.push({
      kind: 'materi',
      key,
      topic: item.topic || `Bab ${item.bab || babNo || 1}`,
      arab: item.arab || '',
      prompt: item.question,
      options: cleanOpts,
      correctIndex
    });
    if (questions.length >= count) break;
  }

  let guard = 0;
  const classMuf = getClassroomMufrodat(mufList, cls, babNo).items;
  while (questions.length < count && classMuf.length > 0 && guard < 12) {
    guard += 1;
    const recentArabs = questions.filter(q => q.kind === 'mufrodat').map(q => q.arab);
    const muf = buildMufrodatQuestion(classMuf, cls, recentArabs, rng);
    const key = `muf|${muf.target.arab}`;
    if (usedKeys.has(key) && recentArabs.length < classMuf.length) continue;
    usedKeys.add(key);
    questions.push({
      kind: 'mufrodat',
      key,
      topic: `Mufrodat Kelas ${cls}`,
      arab: muf.target.arab,
      prompt: `Pilih arti yang paling tepat untuk kata "${muf.target.latin || muf.target.arab}"`,
      options: muf.options,
      correctIndex: muf.correctIndex
    });
  }

  return questions.slice(0, count);
}

export function evaluateStudentPerformance(student, kkm = 75) {
  const items = Array.isArray(student?.nilai) ? student.nilai : [];
  const safeKkm = Math.max(1, Number(kkm) || 75);
  if (!items.length) {
    return {
      count: 0,
      avg: 0,
      highest: 0,
      lowest: 0,
      kkm: safeKkm,
      passed: false,
      statusCode: 'empty',
      statusLabel: 'Belum Ada Nilai',
      summaryMessage: 'Guru belum menginput nilai tugas atau evaluasi. Tetap semangat belajar!'
    };
  }
  const vals = items.map(x => num(x?.val));
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  const highest = Math.max(...vals);
  const lowest = Math.min(...vals);
  const passed = avg >= safeKkm;
  let statusCode = 'remedial';
  let statusLabel = 'Perlu Pengayaan';
  let summaryMessage = 'Terus tingkatkan hafalan mufrodat dan ulangi kuis latihan agar melampaui KKM!';
  if (avg >= 90) {
    statusCode = 'excellent';
    statusLabel = 'Mumtaz (Melampaui KKM)';
    summaryMessage = 'MasyaAllah, capaian nilaimu sangat membanggakan! Pertahankan konsistensimu.';
  } else if (passed) {
    statusCode = 'passed';
    statusLabel = 'Tuntas KKM';
    summaryMessage = 'Alhamdulillah, rata-rata nilaimu sudah tuntas KKM. Lanjutkan berlatih hiwar!';
  }
  return {
    count: items.length,
    avg,
    highest,
    lowest,
    kkm: safeKkm,
    passed,
    statusCode,
    statusLabel,
    summaryMessage
  };
}

/* ===================== DAPUR ADMIN HELPERS ===================== */
export function computeAdminOverviewStats(configObj, studentsMap) {
  const cfg = configObj || DEFAULT_CONFIG;
  const students = Object.values(studentsMap || {});
  const studentsByClass = { '7': 0, '8': 0, '9': 0 };
  const studentsByRombel = {};
  let totalScoresLogged = 0;

  for (const s of students) {
    const c = String(s?.cls || '');
    if (c === '7' || c === '8' || c === '9') {
      studentsByClass[c] += 1;
      const rom = normalizeRombel(s?.rombel, c);
      if (rom) {
        const key = `${c}${rom}`;
        studentsByRombel[key] = (studentsByRombel[key] || 0) + 1;
      }
    }
    totalScoresLogged += Array.isArray(s?.nilai) ? s.nilai.length : 0;
  }

  let totalBabs = 0;
  let totalMeetings = 0;
  for (const c of ['7', '8', '9']) {
    const babs = Array.isArray(cfg?.bab?.[c]) ? cfg.bab[c] : [];
    totalBabs += babs.length;
    for (const b of babs) {
      totalMeetings += Array.isArray(b?.pertemuan) ? b.pertemuan.length : 0;
    }
  }

  return {
    totalStudents: students.length,
    studentsByClass,
    studentsByRombel,
    totalBabs,
    totalMeetings,
    totalMufrodat: Array.isArray(cfg?.mufrodat) ? cfg.mufrodat.length : 0,
    totalQuiz: Array.isArray(cfg?.quizBank) ? cfg.quizBank.length : 0,
    totalVideos: Array.isArray(cfg?.videos) ? cfg.videos.length : 0,
    totalBanners: Array.isArray(cfg?.banners) ? cfg.banners.length : 0,
    totalScoresLogged
  };
}

function escapeCsvCell(value) {
  let str = String(value == null ? '' : value);
  if (/^[=+\-@]/.test(str)) str = "'" + str;
  if (/[",\n\r]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

export function buildClassGradesCsv(studentsMap, cls = 'all', kkm = 75) {
  const safeKkm = Math.max(1, Number(kkm) || 75);
  const rows = Object.values(studentsMap || {})
    .filter(s => s && matchesClassFilter(s, cls))
    .sort(
      (a, b) =>
        String(a.cls).localeCompare(String(b.cls)) ||
        normalizeRombel(a.rombel, a.cls).localeCompare(normalizeRombel(b.rombel, b.cls)) ||
        String(a.name || '').localeCompare(String(b.name || ''))
    );

  const header = ['NISN', 'Nama Siswa', 'Kelas', 'Jumlah Nilai', 'Rata-rata', 'Nilai Tertinggi', 'Status KKM', 'Riwayat Nilai'];
  const lines = [header.map(escapeCsvCell).join(',')];

  for (const s of rows) {
    const evalRes = evaluateStudentPerformance(s, safeKkm);
    const history = (s.nilai || [])
      .map(n => `${n.ket || 'Tugas'} (${n.val}${n.tgl ? ', ' + n.tgl : ''})`)
      .join(' | ');
    lines.push(
      [
        s.nisn || '',
        s.name || '',
        formatStudentClassLabel(s.cls, s.rombel),
        evalRes.count,
        evalRes.count ? evalRes.avg.toFixed(1) : '-',
        evalRes.count ? evalRes.highest : '-',
        evalRes.statusLabel,
        history || '-'
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\n');
}

export function filterQuizItems(quizList, { cls = 'all', bab = 'all', query = '' } = {}) {
  const source = Array.isArray(quizList) ? quizList : [];
  const q = String(query || '').trim().toLowerCase();
  const out = [];
  source.forEach((item, index) => {
    if (!item) return;
    if (cls && cls !== 'all' && String(item.cls) !== String(cls)) return;
    if (bab && bab !== 'all' && String(item.bab || '1') !== String(bab)) return;
    if (q) {
      const hay = `${item.topic || ''} ${item.question || ''} ${(item.options || []).join(' ')}`.toLowerCase();
      const arHay = String(item.arab || '');
      if (!hay.includes(q) && !arHay.includes(q)) return;
    }
    out.push({ item, index });
  });
  return out;
}

export function applyBulkGrades(studentsMap, entries, { ket, tgl }) {
  const cleanKet = String(ket || '').trim();
  const cleanTgl = String(tgl || '').trim();
  if (!cleanKet) {
    return { ok: false, error: 'Isi keterangan penilaian terlebih dahulu (mis. UTS Ganjil).', updatedStudents: [], count: 0 };
  }
  const updatedStudents = [];
  for (const entry of entries || []) {
    const raw = String(entry?.rawVal ?? '').trim();
    if (!raw) continue;
    const val = Number(raw);
    if (!Number.isFinite(val) || val < 0 || val > 100) {
      return {
        ok: false,
        error: `Nilai untuk ${entry?.name || entry?.nisn || 'siswa'} harus angka 0–100.`,
        updatedStudents: [],
        count: 0
      };
    }
    const base = studentsMap?.[entry.nisn];
    if (!base) continue;
    const nextStudent = clone(base);
    nextStudent.nilai = Array.isArray(nextStudent.nilai) ? nextStudent.nilai : [];
    nextStudent.nilai.push({ ket: cleanKet, val, tgl: cleanTgl });
    updatedStudents.push(nextStudent);
  }
  if (!updatedStudents.length) {
    return { ok: false, error: 'Isi minimal satu nilai siswa sebelum menyimpan.', updatedStudents: [], count: 0 };
  }
  return { ok: true, updatedStudents, count: updatedStudents.length };
}

export function validateBackupPayload(rawObj) {
  if (!rawObj || typeof rawObj !== 'object' || Array.isArray(rawObj)) {
    return { ok: false, error: 'Format file cadangan tidak valid.' };
  }
  const hasConfig = rawObj.config && typeof rawObj.config === 'object' && !Array.isArray(rawObj.config);
  const hasStudents = rawObj.students && typeof rawObj.students === 'object' && !Array.isArray(rawObj.students);
  if (!hasConfig && !hasStudents) {
    return { ok: false, error: 'File cadangan tidak berisi data konfigurasi maupun data siswa.' };
  }
  const nextConfig = hasConfig ? mergeConfig(rawObj.config) : null;
  const cleanStudents = {};
  if (hasStudents) {
    for (const [k, s] of Object.entries(rawObj.students)) {
      if (!s || typeof s !== 'object') continue;
      const nisn = sanitizeNisn(s.nisn || k);
      const name = String(s.name || '').trim();
      const cls = ['7', '8', '9'].includes(String(s.cls)) ? String(s.cls) : '7';
      const rombel = normalizeRombel(s.rombel, cls);
      if (!nisn || !name) continue;
      const nilai = Array.isArray(s.nilai)
        ? s.nilai
            .filter(n => n && !isNaN(Number(n.val)))
            .map(n => ({
              ket: String(n.ket || 'Penilaian').trim(),
              val: Math.max(0, Math.min(100, Number(n.val))),
              tgl: String(n.tgl || '').trim()
            }))
        : [];
      cleanStudents[nisn] = { nisn, name, cls, rombel, nilai };
    }
  }
  return {
    ok: true,
    config: nextConfig,
    students: cleanStudents,
    studentCount: Object.keys(cleanStudents).length
  };
}

/* ===================== TAHAP 1: MASKOT, STREAK, SERTIFIKAT & WHITE-LABEL ===================== */
export const MASCOT_GREETINGS = [
  { ar: 'أَهْلاً يَا صَدِيقِي!', id: 'Halo sahabatku! Ayo belajar bahasa Arab hari ini!' },
  { ar: 'هَيَّا نَتَعَلَّمُ مَعًا!', id: 'Mari belajar bersama dengan gembira!' },
  { ar: 'مَنْ جَدَّ وَجَدَ!', id: 'Siapa bersungguh-sungguh pasti berhasil!' },
  { ar: 'بَارَكَ اللَّهُ فِيكُمْ', id: 'Semoga Allah memberkahi belajarmu hari ini!' }
];

export function pickWordOfTheDay(mufrodatList, dateStr = '2026-12-15') {
  const list = Array.isArray(mufrodatList) && mufrodatList.length ? mufrodatList : DEFAULT_CONFIG.mufrodat;
  const key = String(dateStr || '2026-12-15').slice(0, 10);
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  const idx = hash % list.length;
  return list[idx] || DEFAULT_CONFIG.mufrodat[0];
}

function prevDayIso(dateStr) {
  const parts = String(dateStr || '').split('-').map(Number);
  if (parts.length !== 3 || parts.some(n => !Number.isFinite(n))) return '';
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] - 1));
  return dt.toISOString().slice(0, 10);
}

export function updateDailyStreak(streakObj, dateStr) {
  const todayStr = String(dateStr || '').slice(0, 10);
  const base = streakObj && typeof streakObj === 'object' ? streakObj : {};
  const count = Math.max(0, Number(base.count) || 0);
  const lastDate = String(base.lastDate || '').slice(0, 10);
  const claimedDate = String(base.claimedDate || '').slice(0, 10);

  if (!todayStr) {
    return { count: Math.max(1, count), lastDate, claimedDate };
  }
  if (lastDate === todayStr) {
    return { count: Math.max(1, count), lastDate: todayStr, claimedDate };
  }
  const yesterday = prevDayIso(todayStr);
  const nextCount = lastDate && lastDate === yesterday ? Math.max(1, count) + 1 : 1;
  return { count: nextCount, lastDate: todayStr, claimedDate };
}

export function claimDailyMissionBonus(streakObj, gameProfileObj, dateStr) {
  const todayStr = String(dateStr || '').slice(0, 10);
  const updatedStreak = updateDailyStreak(streakObj, todayStr);
  const profile = Object.assign({}, DEFAULT_GAME_PROFILE, gameProfileObj || {});
  if (updatedStreak.claimedDate === todayStr) {
    return {
      ok: false,
      alreadyClaimed: true,
      streak: updatedStreak,
      profile,
      rewardCoins: 0,
      rewardXp: 0
    };
  }
  const rewardCoins = 15;
  const rewardXp = 20;
  const nextStreak = Object.assign({}, updatedStreak, { claimedDate: todayStr });
  const nextProfile = updateGameProfile(profile, {
    earnedCoins: rewardCoins,
    earnedXp: rewardXp,
    score: 0,
    correctCount: 0
  });
  return {
    ok: true,
    alreadyClaimed: false,
    streak: nextStreak,
    profile: nextProfile,
    rewardCoins,
    rewardXp
  };
}

export function buildCertificateData({
  studentName = '',
  nisn = '',
  cls = '7',
  babTitle = '',
  schoolTitle = DEFAULT_CONFIG.title,
  teacherName = DEFAULT_CONFIG.pengampu,
  avgScore = null,
  dateStr = ''
} = {}) {
  const cleanName = String(studentName || '').trim() || 'Santri Teladan';
  const cleanCls = ['7', '8', '9'].includes(String(cls)) ? String(cls) : '7';
  const cleanBab = String(babTitle || '').trim() || `Materi Pokok Kelas ${cleanCls}`;
  const cleanSchool = String(schoolTitle || '').trim() || DEFAULT_CONFIG.title;
  const cleanTeacher = String(teacherName || '').trim() || DEFAULT_CONFIG.pengampu;
  const scoreNum = avgScore !== null && avgScore !== undefined && Number.isFinite(Number(avgScore))
    ? Math.max(0, Math.min(100, Number(avgScore)))
    : null;
  const scoreText = scoreNum !== null ? `Nilai Rata-rata: ${scoreNum.toFixed(1)} · Tuntas KKM` : 'Telah Menuntaskan Pembelajaran Bab';
  return {
    studentName: cleanName,
    nisn: sanitizeNisn(nisn),
    cls: cleanCls,
    babTitle: cleanBab,
    schoolTitle: cleanSchool,
    teacherName: cleanTeacher,
    scoreNum,
    scoreText,
    dateStr: String(dateStr || '').trim() || new Date().toISOString().slice(0, 10)
  };
}

export function createCleanStarterConfig(currentConfig) {
  const src = currentConfig && typeof currentConfig === 'object' ? currentConfig : DEFAULT_CONFIG;
  const title = String(src.title || DEFAULT_CONFIG.title).trim() || DEFAULT_CONFIG.title;
  const pengampu = String(src.pengampu || DEFAULT_CONFIG.pengampu).trim() || DEFAULT_CONFIG.pengampu;
  const next = clone(DEFAULT_CONFIG);
  next.title = title;
  next.tagline = String(src.tagline || DEFAULT_CONFIG.tagline);
  next.pengampu = pengampu;
  next.role = String(src.role || `Guru Pengampu Bahasa Arab · ${title}`);
  next.photo = String(src.photo || '');
  next.schoolLogo = String(src.schoolLogo || '');
  next.schoolAddress = String(src.schoolAddress || '');
  next.schoolContact = String(src.schoolContact || '');
  next.defaultTheme = ['sky', 'emerald', 'gold'].includes(src.defaultTheme) ? src.defaultTheme : 'sky';
  next.vendorNote = String(src.vendorNote || '');
  next.about = String(src.about || DEFAULT_CONFIG.about);
  next.classDesc = Object.assign({}, DEFAULT_CONFIG.classDesc, src.classDesc || {});
  next.announcements = {
    '7': `Selamat datang di Ruang Kelas 7 · ${title}.`,
    '8': `Selamat datang di Ruang Kelas 8 · ${title}.`,
    '9': `Selamat datang di Ruang Kelas 9 · ${title}.`
  };
  next.classPass = Object.assign({}, DEFAULT_CONFIG.classPass, src.classPass || {});
  next.passHint = String(src.passHint || DEFAULT_CONFIG.passHint);
  next.spinner = { '7': '', '8': '', '9': '' };
  next.videos = [];
  next.mufrodat = [];
  next.quizBank = [];
  next.banners = [
    {
      id: 'bn-starter',
      format: '16:9',
      theme: next.defaultTheme === 'emerald' ? 'emerald' : 'sapphire',
      bgImage: next.defaultTheme === 'emerald' ? ASSET_PATHS.posterEmerald : ASSET_PATHS.bannerSapphire,
      kicker: title,
      arab: 'أَهْلاً وَسَهْلاً بِكُمْ يَا طُلَّابَ العِلْمِ',
      title: `Selamat Datang di ${title}`,
      subtitle: 'Silakan buka Ruang Kelas, Bank Mufrodat, atau Arena Game Belajar.',
      footer: `${pengampu} · Kelas 7, 8 & 9`,
      createdAt: new Date().toISOString().slice(0, 10)
    }
  ];
  next.bab = {
    '7': [{ no: '1', judul: 'Bab 1 Kelas 7', desc: '', tp: '', kaidah: { title: '', formula: '', notes: '' }, hiwar: [], pertemuan: [{ no: '1', judul: 'Pertemuan Pertama', isi: '', alur: '', slide: '', lkpd: '', game: '', gameNote: '' }] }],
    '8': [{ no: '1', judul: 'Bab 1 Kelas 8', desc: '', tp: '', kaidah: { title: '', formula: '', notes: '' }, hiwar: [], pertemuan: [{ no: '1', judul: 'Pertemuan Pertama', isi: '', alur: '', slide: '', lkpd: '', game: '', gameNote: '' }] }],
    '9': [{ no: '1', judul: 'Bab 1 Kelas 9', desc: '', tp: '', kaidah: { title: '', formula: '', notes: '' }, hiwar: [], pertemuan: [{ no: '1', judul: 'Pertemuan Pertama', isi: '', alur: '', slide: '', lkpd: '', game: '', gameNote: '' }] }]
  };
  return next;
}

/* ===================== TAHAP 2 & 3: LENCANA SANTRI & WHITE-LABEL PACKAGER ===================== */
export const BADGE_CATALOG = [
  {
    id: 'first_step',
    icon: '🌱',
    title: 'Langkah Pertama',
    arab: 'خُطْوَةٌ أُولَى',
    desc: 'Selesaikan minimal 1 pertemuan di Ruang Kelas',
    check: s => (s.meetingsCount || 0) >= 1
  },
  {
    id: 'hafiz_mufrodat',
    icon: '📖',
    title: 'Penghafal Mufrodat',
    arab: 'حَافِظُ الْمُفْرَدَاتِ',
    desc: 'Tandai minimal 5 kosakata hafal di Bank Mufrodat',
    check: s => (s.masteredCount || 0) >= 5
  },
  {
    id: 'flash_master',
    icon: '⚡',
    title: 'Bintang Kuis Kilat',
    arab: 'نَجْمُ الْمُسَابَقَةِ',
    desc: 'Tuntaskan minimal 1 sesi Kuis Kilat Mufrodat',
    check: s => (s.flashQuizDone || 0) >= 1
  },
  {
    id: 'streak_warrior',
    icon: '🔥',
    title: 'Santri Istiqamah',
    arab: 'اَلْمُدَاوِمُ',
    desc: 'Pertahankan streak belajar 3 hari berturut-turut',
    check: s => (s.streakCount || 0) >= 3
  },
  {
    id: 'village_champion',
    icon: '🏰',
    title: 'Pahlawan Desa',
    arab: 'بَطَلُ الْقَرْيَةِ',
    desc: 'Mainkan duel atau aktivitas di Desa Hikmah',
    check: s => (s.gamesPlayed || 0) >= 1
  },
  {
    id: 'treasurer',
    icon: '🪙',
    title: 'Kolektor Dinar',
    arab: 'جَامِعُ الدِّينَارِ',
    desc: 'Kumpulkan minimal 50 Koin Desa',
    check: s => (s.coins || 0) >= 50
  }
];

export function computeEarnedBadges(stats = {}) {
  const safeStats = {
    masteredCount: Math.max(0, Number(stats.masteredCount) || 0),
    meetingsCount: Math.max(0, Number(stats.meetingsCount) || 0),
    flashQuizDone: Math.max(0, Number(stats.flashQuizDone) || 0),
    streakCount: Math.max(0, Number(stats.streakCount) || 0),
    gamesPlayed: Math.max(0, Number(stats.gamesPlayed) || 0),
    coins: Math.max(0, Number(stats.coins) || 0)
  };
  const all = BADGE_CATALOG.map(b => ({
    id: b.id,
    icon: b.icon,
    title: b.title,
    arab: b.arab,
    desc: b.desc,
    unlocked: Boolean(b.check(safeStats))
  }));
  const unlocked = all.filter(b => b.unlocked);
  const locked = all.filter(b => !b.unlocked);
  return {
    all,
    unlocked,
    locked,
    unlockedCount: unlocked.length,
    totalCount: all.length
  };
}

export function computeWhiteLabelReadiness(cfg) {
  const c = cfg && typeof cfg === 'object' ? cfg : {};
  const checks = [
    {
      id: 'title',
      label: 'Nama Sekolah / Lembaga',
      ok: Boolean(String(c.title || '').trim()),
      hint: 'Isi nama lembaga pada menu Branding.'
    },
    {
      id: 'pengampu',
      label: 'Profil Guru Pengampu',
      ok: Boolean(String(c.pengampu || '').trim()),
      hint: 'Isi nama pengampu agar tampil di beranda & piagam.'
    },
    {
      id: 'logo',
      label: 'Logo Sekolah Khusus',
      ok: Boolean(String(c.schoolLogo || '').trim()),
      hint: 'Unggah logo sekolah di menu Branding (opsional jika ingin lambang bawaan).'
    },
    {
      id: 'contact',
      label: 'Alamat & Kontak Sekolah',
      ok: Boolean(String(c.schoolContact || '').trim() || String(c.schoolAddress || '').trim()),
      hint: 'Lengkapi kontak/alamat sekolah agar footer & pop-up terlihat resmi.'
    },
    {
      id: 'license',
      label: 'Catatan Lisensi Sekolah',
      ok: Boolean(String(c.vendorNote || '').trim()),
      hint: 'Tambahkan keterangan lisensi tahun ajaran pada menu Branding.'
    }
  ];
  const readyCount = checks.filter(x => x.ok).length;
  return {
    checks,
    readyCount,
    totalCount: checks.length,
    isReady: readyCount >= 4
  };
}

export function buildWhiteLabelStarterPackage(cfg, exportedAt = new Date().toISOString()) {
  const starterConfig = createCleanStarterConfig(cfg);
  return {
    app: 'baitul-arabiyyah-whitelabel',
    version: '2.0',
    exportedAt,
    config: starterConfig,
    students: {}
  };
}

/* ===================== 3-TIER GOOGLE AUTH & GMAIL ACCESS CONTROL ===================== */
export const OWNER_BOOTSTRAP_EMAIL = 'yusufardiansyach310822@gmail.com';

export function normalizeGmail(email) {
  return String(email || '').trim().toLowerCase();
}

export function isValidEmailAddress(email) {
  const clean = normalizeGmail(email);
  return clean.length >= 5 && clean.length <= 120 && /^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/.test(clean);
}

export function emailToGrantId(email) {
  return normalizeGmail(email).replace(/[^a-z0-9]/g, '_');
}

export function resolveUserAccessRole({ email = '', emailVerified = false, grantDoc = null } = {}) {
  const cleanEmail = normalizeGmail(email);
  if (!cleanEmail || !emailVerified) return 'guest';
  if (cleanEmail === OWNER_BOOTSTRAP_EMAIL) return 'owner';
  if (grantDoc && typeof grantDoc === 'object' && grantDoc.status === 'active') {
    if (grantDoc.role === 'owner') return 'owner';
    if (grantDoc.role === 'licensed') return 'licensed';
  }
  return 'free';
}

export function getRolePermissions(role = 'guest') {
  const isOwner = role === 'owner';
  const isLicensed = isOwner || role === 'licensed';
  const isFree = role === 'free';
  const isSignedIn = role !== 'guest';
  const labels = {
    owner: 'Pemilik Penuh (Full Admin)',
    licensed: 'Akun Berizin (Klien LMS)',
    free: 'Akses Gratis (Penjelajah)',
    guest: 'Belum Masuk'
  };
  const badges = {
    owner: 'Pemilik Penuh',
    licensed: 'Berizin',
    free: 'Penjelajah Gratis',
    guest: 'Belum Masuk'
  };
  return {
    role,
    isSignedIn,
    isOwner,
    isLicensed,
    isFree,
    canOpenAdmin: isLicensed,
    canEditLmsContent: isLicensed,
    canManageStudents: isLicensed,
    canManageAccessGrants: isOwner,
    canManageBackupsAndPackages: isOwner,
    canResetConfig: isOwner,
    roleLabel: labels[role] || labels.guest,
    roleBadgeShort: badges[role] || badges.guest
  };
}

export function validateAccessGrantInput({ email = '', displayName = '', role = 'licensed', status = 'active', note = '' } = {}) {
  const cleanEmail = normalizeGmail(email);
  if (!isValidEmailAddress(cleanEmail)) {
    return { ok: false, error: 'Masukkan alamat email Google (Gmail) yang valid.' };
  }
  if (cleanEmail === OWNER_BOOTSTRAP_EMAIL) {
    return { ok: false, error: 'Akun pemilik utama sudah otomatis memiliki akses penuh.' };
  }
  const cleanRole = role === 'owner' ? 'owner' : 'licensed';
  const cleanStatus = status === 'suspended' ? 'suspended' : 'active';
  const cleanName = String(displayName || '').trim().slice(0, 120);
  const cleanNote = String(note || '').trim().slice(0, 200);
  return {
    ok: true,
    grantId: emailToGrantId(cleanEmail),
    data: {
      email: cleanEmail,
      displayName: cleanName,
      role: cleanRole,
      status: cleanStatus,
      note: cleanNote
    }
  };
}

export function prepareSiteConfigPayload(rawCfg, uid = '') {
  const merged = mergeConfig(rawCfg);
  return {
    title: String(merged.title || DEFAULT_CONFIG.title).trim().slice(0, 160) || DEFAULT_CONFIG.title,
    tagline: String(merged.tagline || '').slice(0, 240),
    pengampu: String(merged.pengampu || DEFAULT_CONFIG.pengampu).trim().slice(0, 120) || DEFAULT_CONFIG.pengampu,
    role: String(merged.role || '').slice(0, 160),
    photo: String(merged.photo || '').slice(0, 1000),
    schoolLogo: String(merged.schoolLogo || '').slice(0, 200000),
    schoolAddress: String(merged.schoolAddress || '').slice(0, 240),
    schoolContact: String(merged.schoolContact || '').slice(0, 200),
    defaultTheme: ['sky', 'emerald', 'gold'].includes(merged.defaultTheme) ? merged.defaultTheme : 'sky',
    vendorNote: String(merged.vendorNote || '').slice(0, 240),
    about: String(merged.about || '').slice(0, 1000),
    passHint: String(merged.passHint || '').slice(0, 200),
    classDesc: merged.classDesc,
    announcements: merged.announcements,
    classPass: merged.classPass,
    spinner: merged.spinner,
    videos: (merged.videos || []).slice(0, 200),
    banners: (merged.banners || []).slice(0, 40),
    mufrodat: (merged.mufrodat || []).slice(0, 1500),
    bab: merged.bab,
    quizBank: (merged.quizBank || []).slice(0, 1500),
    rombelOptions: {
      '7': getRombelListForClass(merged, '7').slice(0, 12),
      '8': getRombelListForClass(merged, '8').slice(0, 12),
      '9': getRombelListForClass(merged, '9').slice(0, 12)
    },
    updatedBy: String(uid || '').slice(0, 128)
  };
}

export function formatGoogleAuthError(error, hostname = '', inIframe = false) {
  const code = String(error?.code || '').trim();
  const host = String(hostname || '').trim();
  const iframeHints = new Set([
    'auth/popup-blocked',
    'auth/popup-closed-by-user',
    'auth/cancelled-popup-request',
    'auth/web-storage-unsupported',
    'auth/internal-error'
  ]);

  if (code === 'auth/unauthorized-domain') {
    const domainInfo = host ? ` (${host})` : '';
    return {
      code,
      showOpenNewTab: false,
      message: `Domain ini${domainInfo} belum terdaftar di Authorized Domains Firebase. Buka lewat link aplikasi resmi AI Studio atau tambahkan "${host || 'domain Anda'}" di Firebase Console → Authentication → Settings → Authorized domains.`
    };
  }
  if (code === 'auth/popup-blocked') {
    return {
      code,
      showOpenNewTab: Boolean(inIframe),
      message: 'Pop-up login Google terblokir oleh browser. Izinkan pop-up untuk situs ini lalu klik Masuk lagi.'
    };
  }
  if (code === 'auth/popup-closed-by-user') {
    return {
      code,
      showOpenNewTab: Boolean(inIframe),
      message: 'Jendela login Google ditutup sebelum proses masuk selesai. Silakan klik Masuk lagi.'
    };
  }
  if (code === 'auth/cancelled-popup-request') {
    return {
      code,
      showOpenNewTab: Boolean(inIframe),
      message: 'Permintaan pop-up login sebelumnya bentrok atau dibatalkan. Tunggu sebentar lalu klik Masuk satu kali lagi.'
    };
  }
  if (code === 'auth/operation-not-allowed') {
    return {
      code,
      showOpenNewTab: false,
      message: 'Metode login Google belum aktif di Firebase Console (Authentication → Sign-in method → Google).'
    };
  }
  if (code === 'auth/web-storage-unsupported' || code === 'auth/internal-error') {
    return {
      code,
      showOpenNewTab: Boolean(inIframe),
      message: inIframe
        ? 'Pratinjau di dalam bingkai (iframe) memblokir pop-up atau cookie Google. Klik "Buka di Tab Browser Penuh" di bawah lalu masuk lewat Chrome/Safari.'
        : 'Browser memblokir penyimpanan atau jendela pop-up login Google. Pastikan cookie/pop-up diizinkan lalu coba di Chrome atau Safari.'
    };
  }
  if (code === 'auth/network-request-failed') {
    return {
      code,
      showOpenNewTab: false,
      message: 'Koneksi ke layanan login Google gagal. Periksa jaringan internet atau nonaktifkan pemblokir iklan/skrip lalu coba lagi.'
    };
  }
  const suffix = code ? ` [${code}]` : '';
  return {
    code: code || 'unknown',
    showOpenNewTab: Boolean(inIframe && (!code || iframeHints.has(code))),
    message: `Login Google gagal atau dibatalkan${suffix}. ${inIframe ? 'Jika memakai pratinjau, coba buka di tab browser penuh.' : 'Silakan coba lagi.'}`
  };
}


