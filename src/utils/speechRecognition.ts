// Speech Recognition & Pronunciation Matching Helper

export interface SpeechScoreResult {
  rawTranscript: string;
  normalizedTranscript: string;
  normalizedTarget: string;
  score: number; // 0 to 100
  tier: 'excellent' | 'almost' | 'retry';
  wordMatches: {
    word: string;
    matched: boolean;
  }[];
}

// Normalizes speech input (removes punctuation, unifies contractions)
export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/’/g, "'")
    .replace(/can't/g, 'cant')
    .replace(/cannot/g, 'cant')
    .replace(/i'm/g, 'im')
    .replace(/[.,/#!$%^&*;:{}=\-_`~()?]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Levenshtein distance calculation
function levenshtein(a: string, b: string): number {
  const matrix: number[][] = [];
  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }
  return matrix[b.length][a.length];
}

export function evaluateSpeech(transcript: string, target: string): SpeechScoreResult {
  const normTranscript = normalizeText(transcript);
  const normTarget = normalizeText(target);

  if (!normTranscript) {
    return {
      rawTranscript: transcript,
      normalizedTranscript: normTranscript,
      normalizedTarget: normTarget,
      score: 0,
      tier: 'retry',
      wordMatches: target.split(' ').map((w) => ({ word: w, matched: false })),
    };
  }

  // Exact match
  if (normTranscript === normTarget) {
    return {
      rawTranscript: transcript,
      normalizedTranscript: normTranscript,
      normalizedTarget: normTarget,
      score: 100,
      tier: 'excellent',
      wordMatches: target.split(' ').map((w) => ({ word: w, matched: true })),
    };
  }

  // Word-by-word comparison
  const targetWords = normTarget.split(' ').filter(Boolean);
  const transWords = normTranscript.split(' ').filter(Boolean);

  let matchedWordsCount = 0;
  const wordMatches = target.split(' ').map((originalWord) => {
    const cleanWord = normalizeText(originalWord);
    // check if this clean word is present or closely matches in transcript
    const isMatched = transWords.some((tw) => {
      if (tw === cleanWord) return true;
      const maxLen = Math.max(tw.length, cleanWord.length);
      const dist = levenshtein(tw, cleanWord);
      return dist <= (maxLen > 4 ? 2 : 1);
    });

    if (isMatched) matchedWordsCount++;
    return {
      word: originalWord,
      matched: isMatched,
    };
  });

  const wordRatio = targetWords.length > 0 ? (matchedWordsCount / targetWords.length) * 100 : 0;
  const maxLen = Math.max(normTranscript.length, normTarget.length);
  const charDist = levenshtein(normTranscript, normTarget);
  const charRatio = Math.max(0, (1 - charDist / maxLen) * 100);

  // Blended score
  const finalScore = Math.round(wordRatio * 0.7 + charRatio * 0.3);

  let tier: 'excellent' | 'almost' | 'retry' = 'retry';
  if (finalScore >= 80) {
    tier = 'excellent';
  } else if (finalScore >= 55) {
    tier = 'almost';
  }

  return {
    rawTranscript: transcript,
    normalizedTranscript: normTranscript,
    normalizedTarget: normTarget,
    score: finalScore,
    tier,
    wordMatches,
  };
}

// Browser SpeechRecognition constructor helper
interface IWindow extends Window {
  SpeechRecognition?: any;
  webkitSpeechRecognition?: any;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const win = window as IWindow;
  return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
}

export async function requestMicrophonePermission(): Promise<{ granted: boolean; error?: string }> {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    return { granted: false, error: 'Browser ini tidak mendukung API perangkat audio.' };
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    // Stop all tracks immediately once verified so mic is freed for recognition
    stream.getTracks().forEach((track) => track.stop());
    return { granted: true };
  } catch (err: any) {
    return {
      granted: false,
      error: err.name || err.message || 'Izin mikrofon belum diberikan',
    };
  }
}

export function createSpeechRecognizer(): any | null {
  if (typeof window === 'undefined') return null;
  const win = window as IWindow;
  const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
  if (!SpeechRec) return null;
  try {
    const recognizer = new SpeechRec();
    recognizer.continuous = false;
    recognizer.interimResults = false;
    recognizer.maxAlternatives = 1;
    recognizer.lang = 'en-US';
    return recognizer;
  } catch {
    return null;
  }
}
