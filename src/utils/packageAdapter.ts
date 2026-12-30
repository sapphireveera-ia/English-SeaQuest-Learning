import { GamePackage, MaterialBank } from '../types/gamePackage';
import {
  SpeakingQuestion,
  WordScrambleQuestion,
  SentenceTrainQuestion,
  ListeningQuestion,
  FillInBlankQuestion,
  DetectiveQuestion,
} from '../types/game';
import { validateAndRepairGameQuestions } from '../services/geminiService';

export interface AdaptedGameData {
  mcq: any[];
  memory: any[];
  speaking: SpeakingQuestion[];
  wordScramble: WordScrambleQuestion[];
  sentenceTrain: SentenceTrainQuestion[];
  listening: ListeningQuestion[];
  fillBlank: FillInBlankQuestion[];
  detective: DetectiveQuestion[];
}

export function adaptPackageForGames(pkg: GamePackage): AdaptedGameData {
  if (!pkg) {
    return {
      mcq: [],
      memory: [],
      speaking: [],
      wordScramble: [],
      sentenceTrain: [],
      listening: [],
      fillBlank: [],
      detective: [],
    };
  }

  const rawGames = pkg.games || ({} as any);
  const materialBank: MaterialBank = pkg.materialBank || {
    title: pkg.title || 'Materi Belajar',
    gradeLevel: pkg.gradeLevel || 'Kelas 3 SD',
    difficulty: pkg.difficulty || 'Sedang',
    explanationLanguage: 'Bahasa Indonesia',
    vocabulary: [],
    sentencePatterns: [],
    sampleSentences: [],
    dialogues: [],
    grammarNotes: [],
  };

  // 1. MCQ (ensure at least 10 items)
  const rawMcq = Array.isArray(rawGames.mcq) && rawGames.mcq.length > 0
    ? rawGames.mcq
    : validateAndRepairGameQuestions('mcq', [], materialBank);

  const mcq = rawMcq.slice(0, 10).map((q: any, idx: number) => ({
    id: q.id || `mcq_${idx + 1}`,
    prompt: q.prompt || 'Pilih jawaban yang benar:',
    emoji: q.emoji || '🐧',
    options: Array.isArray(q.options) && q.options.length >= 3 ? q.options : ['A', 'B', 'C'],
    answerIndex: typeof q.answerIndex === 'number' ? q.answerIndex : 0,
    explanationId: q.explanationId || 'Jawaban ini benar sesuai materi!',
    audioText: q.audioText || q.prompt || '',
  }));

  // 2. Memory Pairs (ensure at least 10 pairs)
  const rawPairs = Array.isArray(rawGames.memory?.pairs) && rawGames.memory.pairs.length > 0
    ? rawGames.memory.pairs
    : Array.isArray(rawGames.memory) && rawGames.memory.length > 0
    ? rawGames.memory
    : validateAndRepairGameQuestions('memory', [], materialBank).pairs;

  const memory = rawPairs.slice(0, 10);

  // 3. Speaking Questions (ensure at least 10 items)
  const rawSpeaking = Array.isArray(rawGames.speaking) && rawGames.speaking.length > 0
    ? rawGames.speaking
    : validateAndRepairGameQuestions('speaking', [], materialBank);

  const speaking: SpeakingQuestion[] = rawSpeaking.slice(0, 10).map((q: any, idx: number) => ({
    id: q.id || `spk_${idx + 1}`,
    gameId: 3,
    worldId: 'can',
    emoji: q.emoji || '🗣️',
    targetText: q.targetText || 'I can swim.',
    pronunciationGuide: q.pronunciationHintId || q.pronunciationGuide || q.targetText || 'ai ken swim',
    indonesianMeaning: q.meaningId || q.indonesianMeaning || 'Saya bisa berenang.',
    explanation: q.explanationId || q.explanation || `Ucapkan: "${q.targetText || 'I can swim'}" dengan jelas!`,
  }));

  // 4. Word Scramble Questions (ensure at least 10 items)
  const rawWordScramble = Array.isArray(rawGames.wordScramble) && rawGames.wordScramble.length > 0
    ? rawGames.wordScramble
    : validateAndRepairGameQuestions('wordScramble', [], materialBank);

  const wordScramble: WordScrambleQuestion[] = rawWordScramble.slice(0, 10).map((q: any, idx: number) => {
    const rawWord = q.answer || q.targetWord || q.word || 'SWIM';
    const cleanWord = String(rawWord).replace(/[^a-zA-Z]/g, '').toUpperCase();
    const word = cleanWord.length >= 2 ? cleanWord : 'SWIM';
    const letters = word.split('');
    let scrambled = [...letters];
    let tries = 0;
    while (tries < 10 && scrambled.join('') === letters.join('') && letters.length > 1) {
      scrambled = [...letters].sort(() => Math.random() - 0.5);
      tries++;
    }
    return {
      id: q.id || `scr_${idx + 1}`,
      gameId: 4,
      worldId: 'doing',
      emoji: q.emoji || '🔤',
      targetWord: word,
      indonesianMeaning: q.meaningId || q.indonesianMeaning || 'Berenang',
      scrambledLetters: scrambled,
      explanation: q.explanationId || q.explanation || `Kata yang benar adalah "${word}".`,
    };
  });

  // 5. Sentence Train Questions (ensure at least 10 items)
  const rawSentenceBuilder = Array.isArray(rawGames.sentenceBuilder) && rawGames.sentenceBuilder.length > 0
    ? rawGames.sentenceBuilder
    : validateAndRepairGameQuestions('sentenceBuilder', [], materialBank);

  const sentenceTrain: SentenceTrainQuestion[] = rawSentenceBuilder.slice(0, 10).map((q: any, idx: number) => {
    let correctSeq: string[] = [];
    if (Array.isArray(q.words) && q.words.length > 0) {
      correctSeq = q.words;
    } else if (typeof q.sentence === 'string' && q.sentence.trim()) {
      correctSeq = q.sentence.trim().split(/\s+/);
    } else {
      correctSeq = ['I', 'can', 'swim'];
    }
    const validOrders = Array.isArray(q.acceptedOrders) && q.acceptedOrders.length > 0
      ? q.acceptedOrders.map((o: any) => (Array.isArray(o) ? o.join(' ') : String(o)))
      : [correctSeq.join(' ')];

    return {
      id: q.id || `sb_${idx + 1}`,
      gameId: 5,
      worldId: 'doing',
      emoji: q.emoji || '⛵',
      scrambledWords: correctSeq,
      validSentences: validOrders,
      indonesianMeaning: q.meaningId || q.indonesianMeaning || 'Saya bisa berenang.',
      explanation: q.explanationId || q.explanation || `Urutan yang tepat: "${correctSeq.join(' ')}"`,
    };
  });

  // 6. Listening Questions (ensure at least 10 items)
  const rawListening = Array.isArray(rawGames.listening) && rawGames.listening.length > 0
    ? rawGames.listening
    : validateAndRepairGameQuestions('listening', [], materialBank);

  const listening: ListeningQuestion[] = rawListening.slice(0, 10).map((q: any, idx: number) => ({
    id: q.id || `lis_${idx + 1}`,
    gameId: 6,
    worldId: 'where',
    spokenAudio: q.audioText || q.spokenAudio || 'I can swim',
    questionDisplay: q.promptDisplay || q.questionDisplay || 'Dengarkan suaranya! Pilih gambar yang cocok:',
    options: (q.options || []).map((opt: any) => ({
      text: typeof opt === 'string' ? opt : (opt?.text || ''),
      emoji: typeof opt === 'string' ? '⭐' : (opt?.emoji || '⭐'),
    })),
    correctIndex: typeof q.answerIndex === 'number' ? q.answerIndex : (q.correctIndex ?? 0),
    explanation: q.explanationId || q.explanation || 'Dengarkan baik-baik suaranya.',
  }));

  // 7. Fill in the Blank Questions (ensure at least 10 items)
  const rawFillBlank = Array.isArray(rawGames.fillBlank) && rawGames.fillBlank.length > 0
    ? rawGames.fillBlank
    : validateAndRepairGameQuestions('fillBlank', [], materialBank);

  const fillBlank: FillInBlankQuestion[] = rawFillBlank.slice(0, 10).map((q: any, idx: number) => {
    const rawOptions = Array.isArray(q.options) && q.options.length >= 2 ? q.options : ['swim', 'swimming'];
    const correctAns = rawOptions[q.answerIndex || 0] || rawOptions[0] || 'swim';
    const full = (q.sentenceWithBlank || 'I can ___ .').replace('___', correctAns);

    const parts = (q.sentenceWithBlank || 'I can ___ .').split('___');
    const sentenceBefore = (parts[0] || '').trim();
    const sentenceAfter = (parts.slice(1).join('___') || '').trim();

    return {
      id: q.id || `fb_${idx + 1}`,
      gameId: 7,
      worldId: 'can',
      emoji: q.emoji || '✏️',
      sentenceBefore,
      sentenceAfter,
      options: rawOptions,
      correctAnswer: correctAns,
      fullSentence: full,
      indonesianMeaning: q.meaningId || q.indonesianMeaning || 'Lengkapi kalimat ini',
      explanation: q.explanationId || q.explanation || `Kata yang tepat untuk melengkapi adalah "${correctAns}".`,
    };
  });

  // 8. Detective Questions (ensure at least 10 items)
  const rawSpotError = Array.isArray(rawGames.spotError) && rawGames.spotError.length > 0
    ? rawGames.spotError
    : validateAndRepairGameQuestions('spotError', [], materialBank);

  const detective: DetectiveQuestion[] = rawSpotError.slice(0, 10).map((q: any, idx: number) => ({
    id: q.id || `se_${idx + 1}`,
    gameId: 8,
    worldId: 'where',
    emoji: q.emoji || '🔍',
    statement: q.sentence || q.statement || 'I can swim.',
    isTrue: Boolean(q.isCorrect ?? q.isTrue ?? true),
    correctionOptions: q.fixOptions || q.correctionOptions || [q.correctedSentence || 'I can swim.', 'I can swimming.'],
    correctionCorrectIndex: typeof q.fixCorrectIndex === 'number' ? q.fixCorrectIndex : (q.correctionCorrectIndex ?? 0),
    explanation: q.explanationId || q.explanation || `Kalimat yang benar adalah: "${q.correctedSentence || 'I can swim.'}"`,
  }));

  return {
    mcq,
    memory,
    speaking,
    wordScramble,
    sentenceTrain,
    listening,
    fillBlank,
    detective,
  };
}
