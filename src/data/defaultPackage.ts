import { GamePackage } from '../types/gamePackage';

export const DEFAULT_BUILTIN_PACKAGE: GamePackage = {
  id: 'pkg_builtin_example',
  title: 'Paket Contoh: Can You Do It? / What Are You Doing? / Where Are You?',
  gradeLevel: 'Kelas 3 SD',
  difficulty: 'Sedang',
  createdAt: '2026-10-03T00:00:00.000Z',
  isBuiltIn: true,
  materialBank: {
    title: 'Can You Do It? / What Are You Doing? / Where Are You?',
    gradeLevel: 'Kelas 3 SD',
    difficulty: 'Sedang',
    explanationLanguage: 'Bahasa Indonesia',
    teacherNotes: 'Materi kombinasi 3 dunia: Kemampuan (can/can\'t), Aktivitas sehari-hari (-ing), dan Asal serta Lokasi (where & at/in).',
    vocabulary: [
      { id: 'v1', english: 'swim', indonesian: 'berenang', pronunciationHintId: 'swim', emoji: '🏊', category: 'Aktivitas' },
      { id: 'v2', english: 'run', indonesian: 'berlari', pronunciationHintId: 'ran', emoji: '🏃', category: 'Aktivitas' },
      { id: 'v3', english: 'jump', indonesian: 'melompat', pronunciationHintId: 'jamp', emoji: '🤸', category: 'Aktivitas' },
      { id: 'v4', english: 'sing', indonesian: 'bernyanyi', pronunciationHintId: 'sing', emoji: '🎤', category: 'Aktivitas' },
      { id: 'v5', english: 'dance', indonesian: 'menari', pronunciationHintId: 'dens', emoji: '💃', category: 'Aktivitas' },
      { id: 'v6', english: 'draw', indonesian: 'menggambar', pronunciationHintId: 'dro', emoji: '🎨', category: 'Aktivitas' },
      { id: 'v7', english: 'read', indonesian: 'membaca', pronunciationHintId: 'rid', emoji: '📖', category: 'Aktivitas' },
      { id: 'v8', english: 'write', indonesian: 'menulis', pronunciationHintId: 'rait', emoji: '✍️', category: 'Aktivitas' },
      { id: 'v9', english: 'ride a bicycle', indonesian: 'naik sepeda', pronunciationHintId: 'raid e baisikel', emoji: '🚴', category: 'Aktivitas' },
      { id: 'v10', english: 'play football', indonesian: 'bermain sepak bola', pronunciationHintId: 'plei futbol', emoji: '⚽', category: 'Aktivitas' },
      { id: 'v11', english: 'climb', indonesian: 'memanjat', pronunciationHintId: 'klaim', emoji: '🧗', category: 'Aktivitas' },
      { id: 'v12', english: 'fly', indonesian: 'terbang', pronunciationHintId: 'flai', emoji: '🕊️', category: 'Aktivitas' },
      { id: 'v13', english: 'wake up', indonesian: 'bangun tidur', pronunciationHintId: 'weik ap', emoji: '⏰', category: 'Rutin' },
      { id: 'v14', english: 'eat', indonesian: 'makan', pronunciationHintId: 'it', emoji: '🍽️', category: 'Rutin' },
      { id: 'v15', english: 'drink', indonesian: 'minum', pronunciationHintId: 'dringk', emoji: '🥤', category: 'Rutin' },
      { id: 'v16', english: 'take a shower', indonesian: 'mandi', pronunciationHintId: 'teik e syawer', emoji: '🚿', category: 'Rutin' },
      { id: 'v17', english: 'brush my teeth', indonesian: 'menggosok gigi', pronunciationHintId: 'brasy mai tith', emoji: '🪥', category: 'Rutin' },
      { id: 'v18', english: 'get dressed', indonesian: 'berpakaian', pronunciationHintId: 'get drest', emoji: '👕', category: 'Rutin' },
      { id: 'v19', english: 'go to school', indonesian: 'pergi ke sekolah', pronunciationHintId: 'gou tu skul', emoji: '🎒', category: 'Rutin' },
      { id: 'v20', english: 'study', indonesian: 'belajar', pronunciationHintId: 'stadi', emoji: '📚', category: 'Rutin' },
      { id: 'v21', english: 'sleep', indonesian: 'tidur', pronunciationHintId: 'slip', emoji: '😴', category: 'Rutin' },
      { id: 'v22', english: 'Indonesia', indonesian: 'Indonesia', pronunciationHintId: 'indonesia', emoji: '🇮🇩', category: 'Negara' },
      { id: 'v23', english: 'Japan', indonesian: 'Jepang', pronunciationHintId: 'jepen', emoji: '🇯🇵', category: 'Negara' },
      { id: 'v24', english: 'Australia', indonesian: 'Australia', pronunciationHintId: 'ostreilia', emoji: '🇦🇺', category: 'Negara' },
      { id: 'v25', english: 'library', indonesian: 'perpustakaan', pronunciationHintId: 'laibreri', emoji: '📚', category: 'Tempat' },
      { id: 'v26', english: 'school', indonesian: 'sekolah', pronunciationHintId: 'skul', emoji: '🏫', category: 'Tempat' },
      { id: 'v27', english: 'kitchen', indonesian: 'dapur', pronunciationHintId: 'kit-cen', emoji: '🍳', category: 'Tempat' },
      { id: 'v28', english: 'bedroom', indonesian: 'kamar tidur', pronunciationHintId: 'bed-rum', emoji: '🛏️', category: 'Tempat' }
    ],
    sentencePatterns: [
      { id: 'p1', pattern: 'I can + [action]', example: 'I can swim.', meaningId: 'Saya bisa berenang.' },
      { id: 'p2', pattern: 'I can\'t + [action]', example: 'I can\'t fly.', meaningId: 'Saya tidak bisa terbang.' },
      { id: 'p3', pattern: 'Can you + [action]?', example: 'Can you draw?', meaningId: 'Bisakah kamu menggambar?' },
      { id: 'p4', pattern: 'I am + [verb-ing]', example: 'I am studying.', meaningId: 'Saya sedang belajar.' },
      { id: 'p5', pattern: 'She is + [verb-ing]', example: 'She is reading.', meaningId: 'Dia sedang membaca.' },
      { id: 'p6', pattern: 'He is + [verb-ing]', example: 'He is playing.', meaningId: 'Dia sedang bermain.' },
      { id: 'p7', pattern: 'I am from + [country]', example: 'I am from Indonesia.', meaningId: 'Saya berasal dari Indonesia.' },
      { id: 'p8', pattern: 'I am in the + [room]', example: 'I am in the bedroom.', meaningId: 'Saya ada di dalam kamar tidur.' },
      { id: 'p9', pattern: 'I am at + [place]', example: 'I am at school.', meaningId: 'Saya ada di sekolah.' }
    ],
    sampleSentences: [
      { id: 's1', english: 'A bird can fly.', meaningId: 'Seekor burung bisa terbang.' },
      { id: 's2', english: 'A fish can swim.', meaningId: 'Seekor ikan bisa berenang.' },
      { id: 's3', english: 'A cat can climb.', meaningId: 'Seekor kucing bisa memanjat.' },
      { id: 's4', english: 'An elephant can walk.', meaningId: 'Seekor gajah bisa berjalan.' },
      { id: 's5', english: 'Mia is from Japan.', meaningId: 'Mia berasal dari Jepang.' },
      { id: 's6', english: 'She is in the library.', meaningId: 'Dia berada di perpustakaan.' },
      { id: 's7', english: 'Leo is from Australia.', meaningId: 'Leo berasal dari Australia.' },
      { id: 's8', english: 'He is at school.', meaningId: 'Dia berada di sekolah.' }
    ],
    dialogues: [
      { id: 'd1', speakerA: 'What can you do?', speakerB: 'I can draw and sing.', meaningId: 'Apa yang bisa kamu lakukan? - Saya bisa menggambar dan bernyanyi.' },
      { id: 'd2', speakerA: 'Can you swim?', speakerB: 'Yes, I can!', meaningId: 'Bisakah kamu berenang? - Ya, saya bisa!' },
      { id: 'd3', speakerA: 'Where are you from?', speakerB: 'I am from Indonesia.', meaningId: 'Kamu berasal dari mana? - Saya berasal dari Indonesia.' }
    ],
    grammarNotes: [
      'Setelah can dan can\'t, kata kerja memakai bentuk dasar tanpa -ing atau -s (contoh: I can swim, bukan I can swimming).',
      'Aktivitas yang sedang berlangsung menggunakan to-be + verb-ing (I am reading, She is eating).',
      'Gunakan AT untuk sekolah (at school) dan IN untuk ruangan dalam gedung (in the bedroom, in the classroom).',
      'Gunakan kata FROM untuk menyebutkan asal negara kita (I am from Indonesia).'
    ]
  },
  games: {
    // GAME 1: MCQ (10 soal)
    mcq: [
      {
        id: 'mcq_1',
        prompt: 'Look at the picture! What can you do?',
        emoji: '🏊',
        options: ['I can swim.', 'I can run.', 'I can sing.'],
        answerIndex: 0,
        explanationId: 'Gambar ini adalah berenang (swim), jadi kalimat yang tepat adalah "I can swim."',
        audioText: 'What can you do? I can swim.'
      },
      {
        id: 'mcq_2',
        prompt: 'What is he doing?',
        emoji: '🧒📖',
        options: ['He is reading.', 'He is sleeping.', 'He is eating.'],
        answerIndex: 0,
        explanationId: 'Anak itu sedang membaca buku, jadi kita memakai "He is reading."',
        audioText: 'What is he doing? He is reading.'
      },
      {
        id: 'mcq_3',
        prompt: 'Where are you from?',
        emoji: '🇮🇩',
        options: ['I am from Indonesia.', 'I am from Japan.', 'I am from Australia.'],
        answerIndex: 0,
        explanationId: 'Bendera merah putih adalah Indonesia! Jawabannya "I am from Indonesia."',
        audioText: 'Where are you from? I am from Indonesia.'
      },
      {
        id: 'mcq_4',
        prompt: 'Can a bird fly?',
        emoji: '🕊️',
        options: ['Yes, it can!', 'No, it can\'t!', 'It can swim.'],
        answerIndex: 0,
        explanationId: 'Burung memang bisa terbang (fly), jadi jawabannya "Yes, it can!"',
        audioText: 'Can a bird fly? Yes, it can!'
      },
      {
        id: 'mcq_5',
        prompt: 'What is she doing?',
        emoji: '👧😴',
        options: ['She is sleeping.', 'She is studying.', 'She is drinking.'],
        answerIndex: 0,
        explanationId: 'Dia perempuan yang sedang tidur, jadi kalimatnya "She is sleeping."',
        audioText: 'What is she doing? She is sleeping.'
      },
      {
        id: 'mcq_6',
        prompt: 'Mia is reading books. Where is Mia?',
        emoji: '📚',
        options: ['She is in the library.', 'She is in the kitchen.', 'She is in the bathroom.'],
        answerIndex: 0,
        explanationId: 'Tempat membaca banyak buku adalah perpustakaan (library). Jadi "She is in the library."',
        audioText: 'She is in the library.'
      },
      {
        id: 'mcq_7',
        prompt: 'Apa bahasa Inggris dari kegiatan "menari"?',
        emoji: '💃',
        options: ['dance', 'jump', 'sing'],
        answerIndex: 0,
        explanationId: 'Menari dalam bahasa Inggris adalah dance. Jump = melompat, sing = bernyanyi.',
        audioText: 'dance'
      },
      {
        id: 'mcq_8',
        prompt: 'Apa arti dari kata "eating"?',
        emoji: '🍽️',
        options: ['Sedang makan', 'Sedang minum', 'Sedang tidur'],
        answerIndex: 0,
        explanationId: 'Eat artinya makan, karena ada akhiran -ing artinya sedang makan!',
        audioText: 'eating'
      },
      {
        id: 'mcq_9',
        prompt: 'Leo ada di sekolah. Kalimat yang tepat adalah...',
        emoji: '🏫',
        options: ['He is at school.', 'He is in the bedroom.', 'He is from Japan.'],
        answerIndex: 0,
        explanationId: 'Untuk lokasi sekolah, kita memakai "at school" 👉 "He is at school."',
        audioText: 'He is at school.'
      },
      {
        id: 'mcq_10',
        prompt: 'Where is Mia from?',
        emoji: '🇯🇵',
        options: ['She is from Japan.', 'She is from Korea.', 'She is from Indonesia.'],
        answerIndex: 0,
        explanationId: 'Sesuai cerita materi, Mia berasal dari Jepang: "She is from Japan."',
        audioText: 'Where is Mia from? She is from Japan.'
      }
    ],

    // GAME 2: Memory (10 pasang = 2 papan x 5)
    memory: {
      pairs: [
        { id: 'mem_1', a: { kind: 'text', value: 'swim' }, b: { kind: 'text', value: 'berenang', subtext: '🏊' }, speakText: 'swim' },
        { id: 'mem_2', a: { kind: 'text', value: 'eat' }, b: { kind: 'text', value: 'eating', subtext: '🍽️' }, speakText: 'eat and eating' },
        { id: 'mem_3', a: { kind: 'text', value: 'I am from Indonesia.' }, b: { kind: 'text', value: 'Saya dari Indonesia', subtext: '🇮🇩' }, speakText: 'I am from Indonesia.' },
        { id: 'mem_4', a: { kind: 'text', value: 'draw' }, b: { kind: 'text', value: 'menggambar', subtext: '🎨' }, speakText: 'draw' },
        { id: 'mem_5', a: { kind: 'text', value: 'sleep' }, b: { kind: 'text', value: 'sleeping', subtext: '😴' }, speakText: 'sleep and sleeping' },
        { id: 'mem_6', a: { kind: 'text', value: 'fly' }, b: { kind: 'text', value: 'terbang', subtext: '🕊️' }, speakText: 'fly' },
        { id: 'mem_7', a: { kind: 'text', value: 'at school' }, b: { kind: 'text', value: 'di sekolah', subtext: '🏫' }, speakText: 'at school' },
        { id: 'mem_8', a: { kind: 'text', value: 'study' }, b: { kind: 'text', value: 'belajar', subtext: '📚' }, speakText: 'study' },
        { id: 'mem_9', a: { kind: 'text', value: 'Mia is from Japan.' }, b: { kind: 'text', value: 'Mia dari Jepang', subtext: '🇯🇵' }, speakText: 'Mia is from Japan.' },
        { id: 'mem_10', a: { kind: 'text', value: 'climb' }, b: { kind: 'text', value: 'memanjat', subtext: '🧗' }, speakText: 'climb' }
      ]
    },

    // GAME 3: Speaking (10 soal)
    speaking: [
      { id: 'spk_1', targetText: 'swim', meaningId: 'Berenang', pronunciationHintId: 'swim', emoji: '🏊', acceptedVariants: ['swim'] },
      { id: 'spk_2', targetText: 'I can\'t fly.', meaningId: 'Saya tidak bisa terbang.', pronunciationHintId: 'ai kent flai', emoji: '🕊️', acceptedVariants: ['i cant fly', 'i cannot fly'] },
      { id: 'spk_3', targetText: 'She is reading.', meaningId: 'Dia sedang membaca.', pronunciationHintId: 'syi iz riding', emoji: '👧📖', acceptedVariants: ['she is reading'] },
      { id: 'spk_4', targetText: 'I am from Indonesia.', meaningId: 'Saya berasal dari Indonesia.', pronunciationHintId: 'ai em from indonesia', emoji: '🇮🇩', acceptedVariants: ['i am from indonesia', 'im from indonesia'] },
      { id: 'spk_5', targetText: 'I am in the kitchen.', meaningId: 'Saya berada di dapur.', pronunciationHintId: 'ai em in de kit-cen', emoji: '🍳', acceptedVariants: ['i am in the kitchen', 'im in the kitchen'] },
      { id: 'spk_6', targetText: 'Can you swim?', meaningId: 'Bisakah kamu berenang?', pronunciationHintId: 'ken yu swim', emoji: '🏊', acceptedVariants: ['can you swim'] },
      { id: 'spk_7', targetText: 'What are you doing?', meaningId: 'Apa yang sedang kamu lakukan?', pronunciationHintId: 'wat ar yu du-ing', emoji: '❓', acceptedVariants: ['what are you doing'] },
      { id: 'spk_8', targetText: 'climb', meaningId: 'Memanjat', pronunciationHintId: 'klaim', emoji: '🧗', acceptedVariants: ['climb'] },
      { id: 'spk_9', targetText: 'brushing', meaningId: 'Sedang menggosok', pronunciationHintId: 'brashing', emoji: '🪥', acceptedVariants: ['brushing'] },
      { id: 'spk_10', targetText: 'at school', meaningId: 'Di sekolah', pronunciationHintId: 'et skul', emoji: '🏫', acceptedVariants: ['at school'] }
    ],

    // GAME 4: Word Scramble (10 soal)
    wordScramble: [
      { id: 'scr_1', answer: 'SWIM', meaningId: 'Berenang', emoji: '🏊' },
      { id: 'scr_2', answer: 'WRITE', meaningId: 'Menulis', emoji: '✍️' },
      { id: 'scr_3', answer: 'SLEEPING', meaningId: 'Sedang tidur', emoji: '😴' },
      { id: 'scr_4', answer: 'DANCE', meaningId: 'Menari', emoji: '💃' },
      { id: 'scr_5', answer: 'EATING', meaningId: 'Sedang makan', emoji: '🍽️' },
      { id: 'scr_6', answer: 'SCHOOL', meaningId: 'Sekolah', emoji: '🏫' },
      { id: 'scr_7', answer: 'CLIMB', meaningId: 'Memanjat', emoji: '🧗' },
      { id: 'scr_8', answer: 'STUDYING', meaningId: 'Sedang belajar', emoji: '📚' },
      { id: 'scr_9', answer: 'KITCHEN', meaningId: 'Dapur', emoji: '🍳' },
      { id: 'scr_10', answer: 'JAPAN', meaningId: 'Jepang (Asal Mia)', emoji: '🇯🇵' }
    ],

    // GAME 5: Sentence Builder (10 soal)
    sentenceBuilder: [
      { id: 'sb_1', meaningId: 'Saya bisa berenang.', words: ['I', 'can', 'swim'], acceptedOrders: [['I', 'can', 'swim']], emoji: '🏊' },
      { id: 'sb_2', meaningId: 'Dia sedang membaca.', words: ['She', 'is', 'reading'], acceptedOrders: [['She', 'is', 'reading']], emoji: '👧📖' },
      { id: 'sb_3', meaningId: 'Saya berasal dari Indonesia.', words: ['I', 'am', 'from', 'Indonesia'], acceptedOrders: [['I', 'am', 'from', 'Indonesia']], emoji: '🇮🇩' },
      { id: 'sb_4', meaningId: 'Bisakah kamu menggambar?', words: ['Can', 'you', 'draw', '?'], acceptedOrders: [['Can', 'you', 'draw', '?']], emoji: '🎨' },
      { id: 'sb_5', meaningId: 'Saya berada di kamar tidur.', words: ['I', 'am', 'in', 'the', 'bedroom'], acceptedOrders: [['I', 'am', 'in', 'the', 'bedroom']], emoji: '🛏️' },
      { id: 'sb_6', meaningId: 'Apa yang sedang dia lakukan?', words: ['What', 'is', 'he', 'doing', '?'], acceptedOrders: [['What', 'is', 'he', 'doing', '?']], emoji: '❓' },
      { id: 'sb_7', meaningId: 'Seekor burung bisa terbang.', words: ['A', 'bird', 'can', 'fly'], acceptedOrders: [['A', 'bird', 'can', 'fly']], emoji: '🕊️' },
      { id: 'sb_8', meaningId: 'Dia sedang bermain.', words: ['He', 'is', 'playing'], acceptedOrders: [['He', 'is', 'playing']], emoji: '⚽' },
      { id: 'sb_9', meaningId: 'Leo berasal dari Australia.', words: ['Leo', 'is', 'from', 'Australia'], acceptedOrders: [['Leo', 'is', 'from', 'Australia']], emoji: '🇦🇺' },
      { id: 'sb_10', meaningId: 'Saya berada di sekolah.', words: ['I', 'am', 'at', 'school'], acceptedOrders: [['I', 'am', 'at', 'school']], emoji: '🏫' }
    ],

    // GAME 6: Listening (10 soal)
    listening: [
      { id: 'lis_1', audioText: 'She is sleeping.', promptDisplay: 'Dengarkan suaranya! Pilih gambar yang cocok:', options: [{ text: 'Sedang tidur', emoji: '👧😴' }, { text: 'Sedang makan', emoji: '👧🍽️' }, { text: 'Sedang berlari', emoji: '👧🏃' }], answerIndex: 0, explanationId: '"She is sleeping" artinya dia perempuan sedang tidur 😴.' },
      { id: 'lis_2', audioText: 'I can\'t swim.', promptDisplay: 'Dengarkan suaranya! Kalimat mana yang tadi diucapkan?', options: [{ text: 'I can\'t swim.' }, { text: 'I can swim.' }, { text: 'I can fly.' }], answerIndex: 0, explanationId: 'Terdengar bunyi "kent" yang berarti tidak bisa: "I can\'t swim."' },
      { id: 'lis_3', audioText: 'Where is Leo from?', promptDisplay: 'Dengarkan pertanyaannya! Apa jawaban tentang Leo?', options: [{ text: 'He is from Australia.' }, { text: 'He is from Japan.' }, { text: 'He is from Indonesia.' }], answerIndex: 0, explanationId: 'Leo berasal dari Australia! Jadi jawabannya "He is from Australia."' },
      { id: 'lis_4', audioText: 'Can you fly?', promptDisplay: 'Pip bertanya: "Can you fly?" Apa jawabanmu?', options: [{ text: 'No, I can\'t!' }, { text: 'Yes, I can!' }, { text: 'I am sleeping.' }], answerIndex: 0, explanationId: 'Manusia tidak bersayap untuk terbang, jadi "No, I can\'t!"' },
      { id: 'lis_5', audioText: 'He is playing football.', promptDisplay: 'Dengarkan suaranya! Pilih olahraga yang cocok:', options: [{ text: 'Sepak bola', emoji: '⚽' }, { text: 'Berenang', emoji: '🏊' }, { text: 'Membaca', emoji: '📚' }], answerIndex: 0, explanationId: '"Playing football" artinya bermain sepak bola ⚽.' },
      { id: 'lis_6', audioText: 'Where are you?', promptDisplay: 'Dengarkan pertanyaannya! Pilih jawaban yang tepat:', options: [{ text: 'I am in the kitchen.' }, { text: 'I can run.' }, { text: 'She is reading.' }], answerIndex: 0, explanationId: '"Where are you?" menanyakan posisi/tempat: "I am in the kitchen."' },
      { id: 'lis_7', audioText: 'A fish can swim.', promptDisplay: 'Dengarkan suaranya! Pilih gambar hewan yang sesuai:', options: [{ text: 'Ikan berenang', emoji: '🐟🏊' }, { text: 'Burung terbang', emoji: '🐦🕊️' }, { text: 'Kucing memanjat', emoji: '🐱🧗' }], answerIndex: 0, explanationId: 'A fish can swim = Ikan bisa berenang 🐟.' },
      { id: 'lis_8', audioText: 'What are you doing?', promptDisplay: 'Pip bertanya: "What are you doing?" Pilih jawabanmu:', options: [{ text: 'I am studying.' }, { text: 'I am from Japan.' }, { text: 'Yes, I can.' }], answerIndex: 0, explanationId: '"What are you doing?" menanyakan aktivitas saat ini: "I am studying."' },
      { id: 'lis_9', audioText: 'Mia is from Japan.', promptDisplay: 'Dengarkan suaranya! Mana bendera negara asal Mia?', options: [{ text: 'Japan', emoji: '🇯🇵' }, { text: 'Australia', emoji: '🇦🇺' }, { text: 'United Kingdom', emoji: '🇬🇧' }], answerIndex: 0, explanationId: 'Mia berasal dari Jepang (Japan 🇯🇵).' },
      { id: 'lis_10', audioText: 'I am at school.', promptDisplay: 'Dengarkan suaranya! Tempat manakah itu?', options: [{ text: 'Sekolah', emoji: '🏫' }, { text: 'Kamar tidur', emoji: '🛏️' }, { text: 'Dapur', emoji: '🍳' }], answerIndex: 0, explanationId: '"at school" artinya sedang berada di sekolah 🏫.' }
    ],

    // GAME 7: Fill in the Blank (10 soal)
    fillBlank: [
      { id: 'fb_1', sentenceWithBlank: 'I can ___ .', options: ['swim', 'swimming'], answerIndex: 0, meaningId: 'Saya bisa berenang.', explanationId: 'Setelah can, kata kerja bentuk dasar tanpa -ing: "I can swim."' },
      { id: 'fb_2', sentenceWithBlank: 'She ___ eating.', options: ['is', 'am'], answerIndex: 0, meaningId: 'Dia sedang makan.', explanationId: 'Untuk subjek She (dia perempuan), gunakan "is": "She is eating."' },
      { id: 'fb_3', sentenceWithBlank: 'I am ___ school.', options: ['at', 'in'], answerIndex: 0, meaningId: 'Saya berada di sekolah.', explanationId: 'Untuk sekolah gunakan "at school".' },
      { id: 'fb_4', sentenceWithBlank: 'I am ___ the bedroom.', options: ['in', 'at'], answerIndex: 0, meaningId: 'Saya berada di kamar tidur.', explanationId: 'Di dalam ruangan gunakan "in the bedroom".' },
      { id: 'fb_5', sentenceWithBlank: 'He is ___ Australia.', options: ['from', 'at'], answerIndex: 0, meaningId: 'Dia berasal dari Australia.', explanationId: 'Menyatakan asal negara menggunakan "from".' },
      { id: 'fb_6', sentenceWithBlank: 'A fish ___ fly.', options: ['can\'t', 'can'], answerIndex: 0, meaningId: 'Ikan tidak bisa terbang.', explanationId: 'Ikan tidak memiliki sayap, jadi "A fish can\'t fly."' },
      { id: 'fb_7', sentenceWithBlank: 'He is play ___ .', options: ['ing', 's'], answerIndex: 0, meaningId: 'Dia sedang bermain.', explanationId: 'Aktivitas yang sedang dilakukan memakai akhiran -ing: "playing".' },
      { id: 'fb_8', sentenceWithBlank: 'Can you swim? — Yes, I ___ !', options: ['can', 'am'], answerIndex: 0, meaningId: 'Bisakah kamu berenang? — Ya, saya bisa!', explanationId: 'Pertanyaan "Can you..." dijawab dengan "Yes, I can!"' },
      { id: 'fb_9', sentenceWithBlank: 'An elephant can ___ .', options: ['walk', 'fly'], answerIndex: 0, meaningId: 'Seekor gajah bisa berjalan.', explanationId: 'Gajah yang besar berjalan (walk), bukan terbang!' },
      { id: 'fb_10', sentenceWithBlank: 'What ___ you doing?', options: ['are', 'is'], answerIndex: 0, meaningId: 'Apa yang sedang kamu lakukan?', explanationId: 'Subjek "you" berpasangan dengan "are": "What are you doing?"' }
    ],

    // GAME 8: Spot the Error (10 soal)
    spotError: [
      { id: 'se_1', sentence: 'I can swimming.', isCorrect: false, correctedSentence: 'I can swim.', fixOptions: ['I can swim.', 'I can swimming.'], fixCorrectIndex: 0, explanationId: 'Setelah can tidak boleh ditambah -ing. Yang benar: "I can swim."' },
      { id: 'se_2', sentence: 'She is reading.', isCorrect: true, correctedSentence: 'She is reading.', fixOptions: ['She is reading.', 'She reading.'], fixCorrectIndex: 0, explanationId: 'Hebat! Kalimat ini sudah benar 100%. She + is + verb-ing.' },
      { id: 'se_3', sentence: 'He are playing.', isCorrect: false, correctedSentence: 'He is playing.', fixOptions: ['He is playing.', 'He am playing.'], fixCorrectIndex: 0, explanationId: 'He berpasangan dengan "is", bukan "are". Yang benar: "He is playing."' },
      { id: 'se_4', sentence: 'I am at school.', isCorrect: true, correctedSentence: 'I am at school.', fixOptions: ['I am at school.', 'I at school.'], fixCorrectIndex: 0, explanationId: 'Tepat sekali! Untuk lokasi sekolah kita menggunakan "at school".' },
      { id: 'se_5', sentence: 'A fish can fly.', isCorrect: false, correctedSentence: 'A fish can swim.', fixOptions: ['A fish can swim.', 'A fish can walk.'], fixCorrectIndex: 0, explanationId: 'Ikan tidak bisa terbang di udara! Yang benar: "A fish can swim."' },
      { id: 'se_6', sentence: 'An elephant can walk.', isCorrect: true, correctedSentence: 'An elephant can walk.', fixOptions: ['An elephant can walk.', 'A elephant can walk.'], fixCorrectIndex: 0, explanationId: 'Betul! Menggunakan "An" karena elephant berawalan bunyi vokal "e".' },
      { id: 'se_7', sentence: 'I can dancing.', isCorrect: false, correctedSentence: 'I can dance.', fixOptions: ['I can dance.', 'I can to dance.'], fixCorrectIndex: 0, explanationId: 'Setelah can harus kata kerja dasar: "I can dance."' },
      { id: 'se_8', sentence: 'Mia is from Japan.', isCorrect: true, correctedSentence: 'Mia is from Japan.', fixOptions: ['Mia is from Japan.', 'Mia from Japan.'], fixCorrectIndex: 0, explanationId: 'Tepat sekali! Mia berasal dari negara Jepang (Japan 🇯🇵).' },
      { id: 'se_9', sentence: 'A elephant can walk.', isCorrect: false, correctedSentence: 'An elephant can walk.', fixOptions: ['An elephant can walk.', 'The elephant a walk.'], fixCorrectIndex: 0, explanationId: 'Kata elephant diawali bunyi vokal, jadi harus memakai "An", bukan "A".' },
      { id: 'se_10', sentence: 'I am from Indonesia.', isCorrect: true, correctedSentence: 'I am from Indonesia.', fixOptions: ['I am from Indonesia.', 'I from Indonesia.'], fixCorrectIndex: 0, explanationId: 'Sempurna! Kalimat menyatakan asal negara ini sudah benar.' }
    ]
  }
};
