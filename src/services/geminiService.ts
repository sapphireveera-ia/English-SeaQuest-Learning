import {
  MaterialBank,
  GamePackageGames,
  McqQuestion,
  MemoryPairItem,
  SpeakingQuestionItem,
  WordScrambleItem,
  SentenceBuilderItem,
  ListeningQuestionItem,
  FillBlankItem,
  SpotErrorItem,
} from '../types/gamePackage';

export const GEMINI_MODEL = 'gemini-3.1-flash-lite';

// Helper to get custom API key from localStorage if set
export function getSavedApiKey(): string {
  try {
    return localStorage.getItem('seaquest_custom_api_key') || localStorage.getItem('owly_custom_api_key') || '';
  } catch {
    return '';
  }
}

export function saveCustomApiKey(key: string): void {
  try {
    localStorage.setItem('seaquest_custom_api_key', key.trim());
  } catch {
    // ignore
  }
}

// 1. Analyze Material API Call
export async function analyzeMaterialService(params: {
  text?: string;
  files?: { mimeType: string; data: string }[];
  topic?: string;
  gradeLevel: string;
  difficulty: 'Mudah' | 'Sedang' | 'Menantang';
  teacherNotes?: string;
}): Promise<MaterialBank> {
  const customKey = getSavedApiKey();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (customKey) {
    headers['x-gemini-api-key'] = customKey;
  }

  const response = await fetch('/api/gemini/analyze-material', {
    method: 'POST',
    headers,
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const errorJson = await response.json().catch(() => ({}));
    const rawError = errorJson.error || `Gagal menganalisis materi (Status: ${response.status}).`;
    
    // Parse if raw error contains JSON
    let cleanMessage = rawError;
    try {
      const parsed = JSON.parse(rawError);
      if (parsed.error && parsed.error.message) {
        cleanMessage = parsed.error.message;
      }
    } catch {
      // not JSON
    }

    if (cleanMessage.includes('503') || cleanMessage.includes('high demand') || cleanMessage.includes('UNAVAILABLE')) {
      cleanMessage = 'Server AI Google sedang mengalami lonjakan antrean tinggi sementara (503). Silakan klik "Coba Lagi Sekarang", atau klik "Lanjut Cepat" untuk menyusun Bank Materi langsung!';
    }

    throw new Error(cleanMessage);
  }

  const data: MaterialBank = await response.json();
  // Ensure default structures
  data.vocabulary = data.vocabulary || [];
  data.sentencePatterns = data.sentencePatterns || [];
  data.sampleSentences = data.sampleSentences || [];
  data.dialogues = data.dialogues || [];
  data.grammarNotes = data.grammarNotes || [];

  return data;
}

// Curated Instant Offline/Fallback Material Bank Generator
export function createInstantFallbackMaterialBank(params: {
  topic?: string;
  text?: string;
  gradeLevel?: string;
  difficulty?: 'Mudah' | 'Sedang' | 'Menantang';
  teacherNotes?: string;
}): MaterialBank {
  const t = (params.topic || '').toLowerCase();
  const rawText = (params.text || '').toLowerCase();
  const grade = params.gradeLevel || 'Kelas 3 SD';
  const diff = params.difficulty || 'Sedang';

  // Topic 1: Animals / Hewan
  if (t.includes('animal') || t.includes('hewan') || rawText.includes('animal') || rawText.includes('cat') || rawText.includes('dog')) {
    return {
      title: 'Animals in the Ocean & Land',
      gradeLevel: grade,
      difficulty: diff,
      explanationLanguage: 'Bahasa Indonesia',
      teacherNotes: params.teacherNotes || '',
      vocabulary: [
        { id: 'v_an_1', english: 'dolphin', indonesian: 'lumba-lumba', pronunciationHintId: 'dol-fin', emoji: '🐬', category: 'Hewan Laut' },
        { id: 'v_an_2', english: 'whale', indonesian: 'paus', pronunciationHintId: 'weyl', emoji: '🐋', category: 'Hewan Laut' },
        { id: 'v_an_3', english: 'penguin', indonesian: 'penguin', pronunciationHintId: 'peng-gwin', emoji: '🐧', category: 'Hewan Laut' },
        { id: 'v_an_4', english: 'turtle', indonesian: 'penyu', pronunciationHintId: 'ter-tel', emoji: '🐢', category: 'Hewan Laut' },
        { id: 'v_an_5', english: 'fish', indonesian: 'ikan', pronunciationHintId: 'fis', emoji: '🐟', category: 'Hewan Laut' },
        { id: 'v_an_6', english: 'octopus', indonesian: 'gurita', pronunciationHintId: 'ok-to-pus', emoji: '🐙', category: 'Hewan Laut' },
        { id: 'v_an_7', english: 'crab', indonesian: 'kepiting', pronunciationHintId: 'kreb', emoji: '🦀', category: 'Hewan Laut' },
        { id: 'v_an_8', english: 'rabbit', indonesian: 'kelinci', pronunciationHintId: 're-bit', emoji: '🐰', category: 'Hewan Darat' },
        { id: 'v_an_9', english: 'lion', indonesian: 'singa', pronunciationHintId: 'lai-en', emoji: '🦁', category: 'Hewan Darat' },
        { id: 'v_an_10', english: 'tiger', indonesian: 'harimau', pronunciationHintId: 'tai-ger', emoji: '🐯', category: 'Hewan Darat' },
      ],
      sentencePatterns: [
        { id: 'p_an_1', pattern: 'A + [animal] + can + [action]', example: 'A dolphin can swim.', meaningId: 'Seekor lumba-lumba bisa berenang.' },
        { id: 'p_an_2', pattern: 'Can a + [animal] + [action]?', example: 'Can a penguin fly?', meaningId: 'Bisakah seekor penguin terbang?' },
        { id: 'p_an_3', pattern: 'I see a + [animal]', example: 'I see a friendly turtle.', meaningId: 'Saya melihat seekor penyu yang ramah.' },
      ],
      sampleSentences: [
        { id: 's_an_1', english: 'A dolphin can swim fast in the sea.', meaningId: 'Seekor lumba-lumba bisa berenang cepat di laut.' },
        { id: 's_an_2', english: 'A penguin cannot fly, but it can dive.', meaningId: 'Seekor penguin tidak bisa terbang, tetapi bisa menyelam.' },
        { id: 's_an_3', english: 'The whale is very big.', meaningId: 'Paus itu sangat besar.' },
        { id: 's_an_4', english: 'The turtle swims near the coral reef.', meaningId: 'Penyu berenang di dekat terumbu karang.' },
      ],
      dialogues: [
        { id: 'd_an_1', speakerA: 'Can a fish swim?', speakerB: 'Yes, it can!', meaningId: 'Bisakah ikan berenang? - Ya, tentu bisa!' },
        { id: 'd_an_2', speakerA: 'What animal do you like?', speakerB: 'I like cute penguins.', meaningId: 'Hewan apa yang kamu sukai? - Saya suka penguin lucu.' },
      ],
      grammarNotes: [
        'Gunakan "can" untuk menyatakan kemampuan dan "cannot / can\'t" untuk ketidakmampuan.',
        'Setelah kata "can", kata kerja tidak boleh ditambahkan akhiran -ing atau -s.',
      ],
    };
  }

  // Topic 2: Fruits & Vegetables
  if (t.includes('fruit') || t.includes('buah') || t.includes('vegetable') || t.includes('sayur') || rawText.includes('apple') || rawText.includes('banana')) {
    return {
      title: 'Delicious Fruits & Vegetables',
      gradeLevel: grade,
      difficulty: diff,
      explanationLanguage: 'Bahasa Indonesia',
      teacherNotes: params.teacherNotes || '',
      vocabulary: [
        { id: 'v_fr_1', english: 'apple', indonesian: 'apel', pronunciationHintId: 'e-pel', emoji: '🍎', category: 'Buah' },
        { id: 'v_fr_2', english: 'banana', indonesian: 'pisang', pronunciationHintId: 'ba-na-na', emoji: '🍌', category: 'Buah' },
        { id: 'v_fr_3', english: 'orange', indonesian: 'jeruk', pronunciationHintId: 'o-renj', emoji: '🍊', category: 'Buah' },
        { id: 'v_fr_4', english: 'grape', indonesian: 'anggur', pronunciationHintId: 'greyp', emoji: '🍇', category: 'Buah' },
        { id: 'v_fr_5', english: 'watermelon', indonesian: 'semangka', pronunciationHintId: 'wo-ter-me-len', emoji: '🍉', category: 'Buah' },
        { id: 'v_fr_6', english: 'strawberry', indonesian: 'stroberi', pronunciationHintId: 'stro-be-ri', emoji: '🍓', category: 'Buah' },
        { id: 'v_fr_7', english: 'mango', indonesian: 'mangga', pronunciationHintId: 'meng-go', emoji: '🥭', category: 'Buah' },
        { id: 'v_fr_8', english: 'carrot', indonesian: 'wortel', pronunciationHintId: 'ke-rot', emoji: '🥕', category: 'Sayur' },
        { id: 'v_fr_9', english: 'tomato', indonesian: 'tomat', pronunciationHintId: 'to-mey-to', emoji: '🍅', category: 'Sayur' },
        { id: 'v_fr_10', english: 'corn', indonesian: 'jagung', pronunciationHintId: 'korn', emoji: '🌽', category: 'Sayur' },
      ],
      sentencePatterns: [
        { id: 'p_fr_1', pattern: 'I like + [fruit]', example: 'I like sweet apples.', meaningId: 'Saya suka apel manis.' },
        { id: 'p_fr_2', pattern: 'Do you like + [fruit]?', example: 'Do you like bananas?', meaningId: 'Apakah kamu suka pisang?' },
        { id: 'p_fr_3', pattern: 'This is a + [fruit]', example: 'This is a red apple.', meaningId: 'Ini adalah buah apel merah.' },
      ],
      sampleSentences: [
        { id: 's_fr_1', english: 'I eat an apple every morning.', meaningId: 'Saya makan sebuah apel setiap pagi.' },
        { id: 's_fr_2', english: 'Watermelon is sweet and juicy.', meaningId: 'Semangka itu manis dan segar.' },
        { id: 's_fr_3', english: 'My brother likes yellow bananas.', meaningId: 'Kakak laki-laki saya suka pisang kuning.' },
        { id: 's_fr_4', english: 'Rabbits love to eat carrots.', meaningId: 'Kelinci suka makan wortel.' },
      ],
      dialogues: [
        { id: 'd_fr_1', speakerA: 'Do you like mangoes?', speakerB: 'Yes, I do! They are sweet.', meaningId: 'Apakah kamu suka mangga? - Ya, saya suka! Rasanya manis.' },
        { id: 'd_fr_2', speakerA: 'What fruit is this?', speakerB: 'It is an orange.', meaningId: 'Buah apa ini? - Ini adalah sebuah jeruk.' },
      ],
      grammarNotes: [
        'Gunakan "an" sebelum kata yang berbunyi huruf vokal (contoh: an apple, an orange).',
        'Gunakan "a" sebelum kata yang berbunyi huruf konsonan (contoh: a banana, a carrot).',
      ],
    };
  }

  // Topic 3: School & Classroom
  if (t.includes('school') || t.includes('sekolah') || t.includes('class') || t.includes('kelas') || rawText.includes('book') || rawText.includes('pencil')) {
    return {
      title: 'Things in the Classroom',
      gradeLevel: grade,
      difficulty: diff,
      explanationLanguage: 'Bahasa Indonesia',
      teacherNotes: params.teacherNotes || '',
      vocabulary: [
        { id: 'v_sc_1', english: 'book', indonesian: 'buku', pronunciationHintId: 'buk', emoji: '📖', category: 'Alat Tulis' },
        { id: 'v_sc_2', english: 'pencil', indonesian: 'pensil', pronunciationHintId: 'pen-sil', emoji: '✏️', category: 'Alat Tulis' },
        { id: 'v_sc_3', english: 'eraser', indonesian: 'penghapus', pronunciationHintId: 'i-rey-ser', emoji: '🧹', category: 'Alat Tulis' },
        { id: 'v_sc_4', english: 'ruler', indonesian: 'penggaris', pronunciationHintId: 'ru-ler', emoji: '📏', category: 'Alat Tulis' },
        { id: 'v_sc_5', english: 'bag', indonesian: 'tas', pronunciationHintId: 'beg', emoji: '🎒', category: 'Perlengkapan' },
        { id: 'v_sc_6', english: 'desk', indonesian: 'meja belajar', pronunciationHintId: 'desk', emoji: '🪑', category: 'Perabot' },
        { id: 'v_sc_7', english: 'chair', indonesian: 'kursi', pronunciationHintId: 'cher', emoji: '🪑', category: 'Perabot' },
        { id: 'v_sc_8', english: 'whiteboard', indonesian: 'papan tulis putih', pronunciationHintId: 'wayt-bord', emoji: '📋', category: 'Kelas' },
        { id: 'v_sc_9', english: 'teacher', indonesian: 'guru', pronunciationHintId: 'ti-cher', emoji: '👩‍🏫', category: 'Orang' },
        { id: 'v_sc_10', english: 'student', indonesian: 'murid', pronunciationHintId: 'styu-dent', emoji: '🧑‍🎓', category: 'Orang' },
      ],
      sentencePatterns: [
        { id: 'p_sc_1', pattern: 'This is my + [item]', example: 'This is my pencil.', meaningId: 'Ini adalah pensil saya.' },
        { id: 'p_sc_2', pattern: 'The + [item] + is on the + [place]', example: 'The book is on the desk.', meaningId: 'Buku itu ada di atas meja.' },
        { id: 'p_sc_3', pattern: 'May I borrow your + [item]?', example: 'May I borrow your ruler?', meaningId: 'Bolehkah saya meminjam penggarismu?' },
      ],
      sampleSentences: [
        { id: 's_sc_1', english: 'I put my books inside the blue bag.', meaningId: 'Saya memasukkan buku-buku saya ke dalam tas biru.' },
        { id: 's_sc_2', english: 'The teacher writes on the whiteboard.', meaningId: 'Guru menulis di papan tulis.' },
        { id: 's_sc_3', english: 'I have two sharp pencils.', meaningId: 'Saya mempunyai dua pensil runcing.' },
        { id: 's_sc_4', english: 'Please sit on your chair.', meaningId: 'Silakan duduk di kursimu.' },
      ],
      dialogues: [
        { id: 'd_sc_1', speakerA: 'Is this your eraser?', speakerB: 'Yes, it is mine. Thank you!', meaningId: 'Apakah ini penghapusmu? - Ya, itu milikku. Terima kasih!' },
        { id: 'd_sc_2', speakerA: 'Where is the book?', speakerB: 'It is on the desk.', meaningId: 'Di mana bukunya? - Buku ada di atas meja.' },
      ],
      grammarNotes: [
        'Gunakan "on" untuk benda yang berada tepat di atas permukaan (contoh: on the desk).',
        'Gunakan "in" untuk benda yang berada di dalam wadah atau tempat (contoh: in the bag).',
      ],
    };
  }

  // Default Universal Fun Adventure Topic
  const customTitle = params.topic ? `English Quest: ${params.topic}` : 'Daily Actions & Abilities';
  return {
    title: customTitle,
    gradeLevel: grade,
    difficulty: diff,
    explanationLanguage: 'Bahasa Indonesia',
    teacherNotes: params.teacherNotes || '',
    vocabulary: [
      { id: 'v_df_1', english: 'swim', indonesian: 'berenang', pronunciationHintId: 'swim', emoji: '🏊', category: 'Aksi' },
      { id: 'v_df_2', english: 'read', indonesian: 'membaca', pronunciationHintId: 'rid', emoji: '📖', category: 'Aksi' },
      { id: 'v_df_3', english: 'sing', indonesian: 'bernyanyi', pronunciationHintId: 'sing', emoji: '🎤', category: 'Aksi' },
      { id: 'v_df_4', english: 'dance', indonesian: 'menari', pronunciationHintId: 'dens', emoji: '💃', category: 'Aksi' },
      { id: 'v_df_5', english: 'run', indonesian: 'berlari', pronunciationHintId: 'ran', emoji: '🏃', category: 'Aksi' },
      { id: 'v_df_6', english: 'jump', indonesian: 'melompat', pronunciationHintId: 'jamp', emoji: '🤸', category: 'Aksi' },
      { id: 'v_df_7', english: 'draw', indonesian: 'menggambar', pronunciationHintId: 'dro', emoji: '🎨', category: 'Aksi' },
      { id: 'v_df_8', english: 'play', indonesian: 'bermain', pronunciationHintId: 'pley', emoji: '⚽', category: 'Aksi' },
      { id: 'v_df_9', english: 'eat', indonesian: 'makan', pronunciationHintId: 'it', emoji: '🍽️', category: 'Aksi' },
      { id: 'v_df_10', english: 'sleep', indonesian: 'tidur', pronunciationHintId: 'slip', emoji: '😴', category: 'Aksi' },
    ],
    sentencePatterns: [
      { id: 'p_df_1', pattern: 'I can + [action]', example: 'I can swim fast.', meaningId: 'Saya bisa berenang cepat.' },
      { id: 'p_df_2', pattern: 'She is + [action]-ing', example: 'She is reading a book.', meaningId: 'Dia sedang membaca sebuah buku.' },
      { id: 'p_df_3', pattern: 'Can you + [action]?', example: 'Can you jump high?', meaningId: 'Bisakah kamu melompat tinggi?' },
    ],
    sampleSentences: [
      { id: 's_df_1', english: 'I can swim like a fish.', meaningId: 'Saya bisa berenang seperti ikan.' },
      { id: 's_df_2', english: 'Pip is reading an English storybook.', meaningId: 'Pip sedang membaca buku cerita bahasa Inggris.' },
      { id: 's_df_3', english: 'They are playing in the playground.', meaningId: 'Mereka sedang bermain di taman bermain.' },
      { id: 's_df_4', english: 'Can you dance to the music?', meaningId: 'Bisakah kamu menari mengikuti musik?' },
    ],
    dialogues: [
      { id: 'd_df_1', speakerA: 'Can you swim?', speakerB: 'Yes, I can!', meaningId: 'Bisakah kamu berenang? - Ya, saya bisa!' },
      { id: 'd_df_2', speakerA: 'What are you doing?', speakerB: 'I am drawing a picture.', meaningId: 'Apa yang sedang kamu lakukan? - Saya sedang menggambar.' },
    ],
    grammarNotes: [
      'Gunakan "can" untuk kemampuan tanpa akhiran -ing (contoh: I can swim, bukan I can swimming).',
      'Gunakan to be (am/is/are) + verb-ing untuk kegiatan yang sedang dilakukan saat ini.',
    ],
  };
}

// 2. Expand Vocabulary with AI
export async function expandMaterialService(
  materialBank: MaterialBank
): Promise<MaterialBank['vocabulary']> {
  const customKey = getSavedApiKey();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (customKey) {
    headers['x-gemini-api-key'] = customKey;
  }

  const response = await fetch('/api/gemini/expand-material', {
    method: 'POST',
    headers,
    body: JSON.stringify({ materialBank, count: 5 }),
  });

  if (!response.ok) {
    const errorJson = await response.json().catch(() => ({}));
    throw new Error(errorJson.error || 'Gagal melengkapi materi dengan AI.');
  }

  return response.json();
}

// 3. Generate Single Game Type Questions with Automatic Retry and Validation
export async function generateGameService(
  materialBank: MaterialBank,
  gameType: keyof GamePackageGames,
  retryCount: number = 0
): Promise<any> {
  const customKey = getSavedApiKey();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (customKey) {
    headers['x-gemini-api-key'] = customKey;
  }

  try {
    const response = await fetch('/api/gemini/generate-game', {
      method: 'POST',
      headers,
      body: JSON.stringify({ materialBank, gameType }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error || `Server error ${response.status}`);
    }

    const rawData = await response.json();
    return validateAndRepairGameQuestions(gameType, rawData, materialBank);
  } catch (err: any) {
    if (retryCount < 2) {
      console.warn(`Retry generation for ${gameType} (Attempt ${retryCount + 1})...`);
      return generateGameService(materialBank, gameType, retryCount + 1);
    }
    throw err;
  }
}

// 4. Client-side Validation and Repair logic (ensures exactly 10 questions per game)
export function validateAndRepairGameQuestions(
  gameType: keyof GamePackageGames,
  data: any,
  materialBank: MaterialBank
): any {
  if (gameType === 'mcq') {
    let items: McqQuestion[] = Array.isArray(data) ? data : data?.questions || [];
    items = items.map((q, idx) => ({
      id: q.id || `mcq_${idx + 1}`,
      prompt: q.prompt || 'Choose the correct answer:',
      emoji: q.emoji || '🦉',
      options: Array.isArray(q.options) && q.options.length >= 3 ? q.options.slice(0, 3) : ['Option A', 'Option B', 'Option C'],
      answerIndex: typeof q.answerIndex === 'number' && q.answerIndex >= 0 && q.answerIndex < 3 ? q.answerIndex : 0,
      explanationId: q.explanationId || 'Jawaban ini sesuai materi.',
      audioText: q.audioText || q.prompt,
    }));
    return padOrTrimQuestions(items, 10, (idx) => {
      const v = materialBank?.vocabulary?.[idx % Math.max(materialBank?.vocabulary?.length || 1, 1)] || {
        english: 'swim',
        indonesian: 'berenang',
        emoji: '🏊',
      };
      const otherV = materialBank?.vocabulary?.[(idx + 1) % Math.max(materialBank?.vocabulary?.length || 1, 1)] || {
        indonesian: 'berlari',
      };
      const thirdV = materialBank?.vocabulary?.[(idx + 2) % Math.max(materialBank?.vocabulary?.length || 1, 1)] || {
        indonesian: 'melompat',
      };
      return {
        id: `mcq_pad_${idx}_${Date.now()}`,
        prompt: `Apa arti dari "${v.english}"?`,
        emoji: v.emoji || '🐧',
        options: [v.indonesian, otherV.indonesian || 'buku', thirdV.indonesian || 'meja'],
        answerIndex: 0,
        explanationId: `"${v.english}" artinya adalah ${v.indonesian}.`,
        audioText: v.english,
      };
    });
  }

  if (gameType === 'memory') {
    let pairs: MemoryPairItem[] = Array.isArray(data?.pairs)
      ? data.pairs
      : Array.isArray(data)
      ? data
      : [];
    pairs = pairs.map((p, idx): MemoryPairItem => ({
      id: p.id || `mem_${idx + 1}`,
      a: {
        kind: p.a?.kind === 'emoji' ? 'emoji' : 'text',
        value: p.a?.value || 'Word',
        subtext: p.a?.subtext,
      },
      b: {
        kind: p.b?.kind === 'emoji' ? 'emoji' : 'text',
        value: p.b?.value || 'Arti',
        subtext: p.b?.subtext,
      },
      speakText: p.speakText || p.a?.value || 'Word',
    }));

    const validPairs = padOrTrimQuestions<MemoryPairItem>(pairs, 10, (idx) => {
      const v = materialBank.vocabulary[idx % Math.max(materialBank.vocabulary.length, 1)] || {
        english: 'read',
        indonesian: 'membaca',
        emoji: '📖',
      };
      return {
        id: `mem_pad_${idx}_${Date.now()}`,
        a: { kind: 'text' as const, value: v.english },
        b: { kind: 'text' as const, value: v.indonesian, subtext: v.emoji },
        speakText: v.english,
      };
    });
    return { pairs: validPairs };
  }

  if (gameType === 'speaking') {
    let items: SpeakingQuestionItem[] = Array.isArray(data) ? data : data?.questions || [];
    items = items.map((q, idx) => ({
      id: q.id || `spk_${idx + 1}`,
      targetText: q.targetText || 'I can swim.',
      meaningId: q.meaningId || 'Saya bisa berenang.',
      pronunciationHintId: q.pronunciationHintId || 'ai ken swim',
      emoji: q.emoji || '🗣️',
      acceptedVariants: Array.isArray(q.acceptedVariants) && q.acceptedVariants.length > 0
        ? q.acceptedVariants
        : [q.targetText?.toLowerCase() || 'i can swim'],
    }));
    return padOrTrimQuestions(items, 10, (idx) => {
      const v = materialBank.vocabulary[idx % Math.max(materialBank.vocabulary.length, 1)] || {
        english: 'swim',
        indonesian: 'berenang',
        pronunciationHintId: 'swim',
        emoji: '🏊',
      };
      return {
        id: `spk_pad_${idx}_${Date.now()}`,
        targetText: v.english,
        meaningId: v.indonesian,
        pronunciationHintId: v.pronunciationHintId || v.english,
        emoji: v.emoji || '⭐',
        acceptedVariants: [v.english.toLowerCase()],
      };
    });
  }

  if (gameType === 'wordScramble') {
    let items: WordScrambleItem[] = Array.isArray(data) ? data : data?.questions || [];
    items = items.map((q, idx) => {
      const rawAns = q.answer || (q as any).targetWord || (q as any).word || 'SWIM';
      const clean = String(rawAns).replace(/[^a-zA-Z]/g, '').toUpperCase().trim();
      return {
        id: q.id || `scr_${idx + 1}`,
        answer: clean.length >= 2 ? clean : 'SWIM',
        meaningId: q.meaningId || (q as any).indonesianMeaning || 'Berenang',
        emoji: q.emoji || '🔤',
      };
    });
    return padOrTrimQuestions(items, 10, (idx) => {
      const validVocab = (materialBank?.vocabulary || []).filter(
        (v) => v.english && !v.english.includes(' ') && v.english.replace(/[^a-zA-Z]/g, '').length >= 3
      );
      const v = validVocab[idx % Math.max(validVocab.length, 1)] || materialBank?.vocabulary?.[idx % Math.max(materialBank?.vocabulary?.length || 1, 1)] || {
        english: 'jump',
        indonesian: 'melompat',
        emoji: '🤸',
      };
      const cleanWord = v.english.split(' ')[0].replace(/[^a-zA-Z]/g, '').toUpperCase() || 'JUMP';
      return {
        id: `scr_pad_${idx}_${Date.now()}`,
        answer: cleanWord.length >= 2 ? cleanWord : 'JUMP',
        meaningId: v.indonesian,
        emoji: v.emoji || '🔤',
      };
    });
  }

  if (gameType === 'sentenceBuilder') {
    let items: SentenceBuilderItem[] = Array.isArray(data) ? data : data?.questions || [];
    items = items.map((q, idx) => {
      const words = Array.isArray(q.words) && q.words.length > 0 ? q.words : ['I', 'can', 'swim'];
      const acceptedOrders = Array.isArray(q.acceptedOrders) && q.acceptedOrders.length > 0
        ? q.acceptedOrders
        : [words];
      return {
        id: q.id || `sb_${idx + 1}`,
        meaningId: q.meaningId || 'Saya bisa berenang.',
        words,
        acceptedOrders,
        emoji: q.emoji || '🚂',
      };
    });
    return padOrTrimQuestions(items, 10, (idx) => {
      const sample = materialBank?.sampleSentences?.[idx % Math.max(materialBank?.sampleSentences?.length || 1, 1)];
      const pattern = materialBank?.sentencePatterns?.[idx % Math.max(materialBank?.sentencePatterns?.length || 1, 1)];
      const v = materialBank?.vocabulary?.[idx % Math.max(materialBank?.vocabulary?.length || 1, 1)];
      const rawText = sample?.english || pattern?.example || (v ? `I like the ${v.english}` : 'I can swim');
      const cleanWords = rawText.replace(/[.,?!]/g, '').split(/\s+/).filter(Boolean);
      const meaning = sample?.meaningId || pattern?.meaningId || (v ? `Saya suka ${v.indonesian}.` : 'Saya bisa berenang.');

      return {
        id: `sb_pad_${idx}_${Date.now()}`,
        meaningId: meaning,
        words: cleanWords.length >= 2 ? cleanWords : ['I', 'can', 'swim'],
        acceptedOrders: [cleanWords.length >= 2 ? cleanWords : ['I', 'can', 'swim']],
        emoji: v?.emoji || '⛵',
      };
    });
  }

  if (gameType === 'listening') {
    let items: ListeningQuestionItem[] = Array.isArray(data) ? data : data?.questions || [];
    items = items.map((q, idx) => ({
      id: q.id || `lis_${idx + 1}`,
      audioText: q.audioText || 'She is reading.',
      promptDisplay: q.promptDisplay || 'Dengarkan suaranya! Pilih gambar yang cocok:',
      options: Array.isArray(q.options) && q.options.length >= 3
        ? q.options.slice(0, 4)
        : [{ text: 'Membaca', emoji: '📖' }, { text: 'Tidur', emoji: '😴' }, { text: 'Makan', emoji: '🍽️' }],
      answerIndex: typeof q.answerIndex === 'number' && q.answerIndex >= 0 ? q.answerIndex : 0,
      explanationId: q.explanationId || 'Dengarkan baik-baik pengucapannya.',
    }));
    return padOrTrimQuestions(items, 10, (idx) => {
      const v = materialBank?.vocabulary?.[idx % Math.max(materialBank?.vocabulary?.length || 1, 1)] || {
        english: 'read',
        indonesian: 'membaca',
        emoji: '📖',
      };
      const otherV = materialBank?.vocabulary?.[(idx + 1) % Math.max(materialBank?.vocabulary?.length || 1, 1)] || {
        indonesian: 'tidur',
        emoji: '😴',
      };
      const thirdV = materialBank?.vocabulary?.[(idx + 2) % Math.max(materialBank?.vocabulary?.length || 1, 1)] || {
        indonesian: 'makan',
        emoji: '🍽️',
      };
      return {
        id: `lis_pad_${idx}_${Date.now()}`,
        audioText: v.english,
        promptDisplay: 'Dengarkan suaranya! Pilih arti kata yang cocok:',
        options: [
          { text: v.indonesian, emoji: v.emoji || '⭐' },
          { text: otherV.indonesian, emoji: otherV.emoji || '😴' },
          { text: thirdV.indonesian, emoji: thirdV.emoji || '🍽️' },
        ],
        answerIndex: 0,
        explanationId: `"${v.english}" artinya adalah ${v.indonesian}.`,
      };
    });
  }

  if (gameType === 'fillBlank') {
    let items: FillBlankItem[] = Array.isArray(data) ? data : data?.questions || [];
    items = items.map((q, idx) => ({
      id: q.id || `fb_${idx + 1}`,
      sentenceWithBlank: q.sentenceWithBlank?.includes('___') ? q.sentenceWithBlank : `${q.sentenceWithBlank || 'I can'} ___ .`,
      options: Array.isArray(q.options) && q.options.length >= 2 ? q.options.slice(0, 3) : ['swim', 'swimming'],
      answerIndex: typeof q.answerIndex === 'number' && q.answerIndex >= 0 ? q.answerIndex : 0,
      meaningId: q.meaningId || 'Saya bisa berenang.',
      explanationId: q.explanationId || 'Gunakan bentuk kata yang tepat.',
      emoji: q.emoji || '✏️',
    }));
    return padOrTrimQuestions(items, 10, (idx) => {
      const v = materialBank?.vocabulary?.[idx % Math.max(materialBank?.vocabulary?.length || 1, 1)] || {
        english: 'swim',
        indonesian: 'berenang',
        emoji: '🏊',
      };
      return {
        id: `fb_pad_${idx}_${Date.now()}`,
        sentenceWithBlank: `I like to ___ .`,
        options: [v.english, `${v.english}ed`, `${v.english}s`],
        answerIndex: 0,
        meaningId: `Saya suka ${v.indonesian}.`,
        explanationId: `Pilih "${v.english}" untuk melengkapi kalimat.`,
        emoji: v.emoji || '✏️',
      };
    });
  }

  if (gameType === 'spotError') {
    let items: SpotErrorItem[] = Array.isArray(data) ? data : data?.questions || [];
    items = items.map((q, idx) => ({
      id: q.id || `se_${idx + 1}`,
      sentence: q.sentence || 'I can swimming.',
      isCorrect: Boolean(q.isCorrect),
      correctedSentence: q.correctedSentence || 'I can swim.',
      fixOptions: Array.isArray(q.fixOptions) && q.fixOptions.length >= 2
        ? q.fixOptions.slice(0, 2)
        : ['I can swim.', 'I can swimming.'],
      fixCorrectIndex: typeof q.fixCorrectIndex === 'number' ? q.fixCorrectIndex : 0,
      explanationId: q.explanationId || 'Perhatikan tata bahasa kalimat ini.',
      emoji: q.emoji || '🔍',
    }));
    return padOrTrimQuestions(items, 10, (idx) => {
      const v = materialBank?.vocabulary?.[idx % Math.max(materialBank?.vocabulary?.length || 1, 1)] || {
        english: 'swim',
        indonesian: 'berenang',
        emoji: '🏊',
      };
      const isCorrect = idx % 2 === 0;
      const validSentence = `I can ${v.english}.`;
      const faultySentence = `I can ${v.english}ing.`;
      return {
        id: `se_pad_${idx}_${Date.now()}`,
        sentence: isCorrect ? validSentence : faultySentence,
        isCorrect,
        correctedSentence: validSentence,
        fixOptions: [validSentence, faultySentence],
        fixCorrectIndex: 0,
        explanationId: isCorrect
          ? 'Kalimat ini sudah benar dan tepat tata bahasanya.'
          : `Setelah "can", gunakan kata kerja dasar "${v.english}" tanpa akhiran -ing.`,
        emoji: v.emoji || '🔍',
      };
    });
  }

  return data;
}

function padOrTrimQuestions<T>(list: T[], targetCount: number, factory: (index: number) => T): T[] {
  if (list.length >= targetCount) {
    return list.slice(0, targetCount);
  }
  const result = [...list];
  while (result.length < targetCount) {
    result.push(factory(result.length));
  }
  return result;
}
