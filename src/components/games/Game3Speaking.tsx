import React, { useState, useEffect, useRef } from 'react';
import { SpeakingQuestion } from '../../types/game';
import { Pip } from '../Pip';
import { AudioButton } from '../AudioButton';
import { soundManager } from '../../utils/audio';
import {
  evaluateSpeech,
  isSpeechRecognitionSupported,
  createSpeechRecognizer,
  requestMicrophonePermission,
  SpeechScoreResult,
} from '../../utils/speechRecognition';
import confetti from 'canvas-confetti';
import {
  Mic,
  Check,
  RotateCcw,
  SkipForward,
  ArrowRight,
  CheckCircle2,
  UserCheck,
  AlertCircle,
  ShieldAlert,
} from 'lucide-react';

interface Game3SpeakingProps {
  questions: SpeakingQuestion[];
  onComplete: (score: number, correctCount: number) => void;
  onUpdateScore: (deltaScore: number) => void;
}

const FALLBACK_SPEAKING_Q: SpeakingQuestion = {
  id: 'spk_fallback',
  gameId: 3,
  worldId: 'can',
  emoji: '🗣️',
  targetText: 'I can swim.',
  pronunciationGuide: 'ai ken swim',
  indonesianMeaning: 'Saya bisa berenang.',
  explanation: 'Ucapkan: "I can swim" dengan jelas!',
};

export const Game3Speaking: React.FC<Game3SpeakingProps> = ({
  questions,
  onComplete,
  onUpdateScore,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [speechResult, setSpeechResult] = useState<SpeechScoreResult | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [isCompletedQuestion, setIsCompletedQuestion] = useState(false);
  const [totalScore, setTotalScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  // Status and error messages
  const [micStatusMessage, setMicStatusMessage] = useState<string | null>(null);
  const [micErrorCode, setMicErrorCode] = useState<string | null>(null);
  const [browserSupported, setBrowserSupported] = useState(true);
  const [isRequestingPermission, setIsRequestingPermission] = useState(false);

  const safeQuestions = Array.isArray(questions) && questions.length > 0 ? questions : [FALLBACK_SPEAKING_Q];
  const recognizerRef = useRef<any>(null);
  const currentQ = safeQuestions[currentIndex] || safeQuestions[0] || FALLBACK_SPEAKING_Q;

  useEffect(() => {
    setBrowserSupported(isSpeechRecognitionSupported());
  }, []);

  // Cleanup on question change or unmount
  useEffect(() => {
    return () => {
      if (recognizerRef.current) {
        try {
          recognizerRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, [currentIndex]);

  const handleRequestPermissionDirectly = async () => {
    setIsRequestingPermission(true);
    setMicStatusMessage('Membuka permintaan izin mikrofon...');
    const res = await requestMicrophonePermission();
    setIsRequestingPermission(false);

    if (res.granted) {
      soundManager.playClick();
      setMicErrorCode(null);
      setMicStatusMessage('✅ Mikrofon berhasil diizinkan! Silakan tekan tombol mic untuk mulai bicara.');
    } else {
      setMicErrorCode('not-allowed');
      setMicStatusMessage(
        '⚠️ Izin mikrofon belum aktif. Pastikan memilih "Izinkan" (Allow) pada browser atau klik ikon gembok di bilah URL.'
      );
    }
  };

  const startListening = async () => {
    if (isListening || isCompletedQuestion) return;

    soundManager.playClick();
    setMicStatusMessage('Menyiapkan mikrofon...');
    setMicErrorCode(null);

    // Try requesting / verifying audio device permission first to prompt browser if needed
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
      }
    } catch (permErr: any) {
      console.warn('Microphone permission not granted:', permErr);
      setMicErrorCode('not-allowed');
      setMicStatusMessage(
        'Izin mikrofon belum diaktifkan di browser. Klik "Aktifkan Izin Mic" di bawah atau gunakan tombol Guru Menilai!'
      );
      return;
    }

    const recognizer = createSpeechRecognizer();
    if (!recognizer) {
      setMicErrorCode('not-supported');
      setMicStatusMessage(
        'Fitur Speech Recognition otomatis memerlukan browser Google Chrome. Kamu tetap bisa dinilai oleh Guru Les di bawah!'
      );
      return;
    }

    recognizerRef.current = recognizer;
    setIsListening(true);
    setSpeechResult(null);
    setMicStatusMessage('🔴 Pip sedang mendengarkan suaramu... Bicara sekarang! 🗣️');

    recognizer.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setIsListening(false);
      setMicStatusMessage(null);
      handleTranscript(transcript);
    };

    recognizer.onerror = (event: any) => {
      setIsListening(false);
      const err = event.error;
      console.warn('Speech error occurred:', err);
      setMicErrorCode(err);

      if (err === 'not-allowed') {
        setMicStatusMessage(
          'Izin mikrofon terblokir. Buka pengaturan izin browser dan ubah mikrofon menjadi "Izinkan" (Allow).'
        );
      } else if (err === 'no-speech') {
        setMicStatusMessage(
          'Pip belum sempat mendengar suaramu. Coba tekan mic lagi dan bicara lebih dekat ke laptop/tablet ya!'
        );
      } else if (err === 'audio-capture') {
        setMicStatusMessage(
          'Perangkat mikrofon tidak ditemukan. Pastikan mic laptop/tablet terpasang.'
        );
      } else if (err === 'network') {
        setMicStatusMessage(
          'Koneksi speech terputus. Jangan khawatir, guru bisa langsung menilai pengucapanmu di bawah!'
        );
      } else {
        setMicStatusMessage(
          'Suara belum terdeteksi jelas. Silakan coba lagi atau gunakan tombol Guru di bawah!'
        );
      }
    };

    recognizer.onend = () => {
      setIsListening(false);
    };

    try {
      recognizer.start();
    } catch (e: any) {
      setIsListening(false);
      setMicErrorCode('start-failed');
      setMicStatusMessage(
        'Gagal memulai deteksi suara. Coba tekan mic sekali lagi atau gunakan tombol Guru di bawah!'
      );
    }
  };

  const handleTranscript = (transcript: string) => {
    const result = evaluateSpeech(transcript, currentQ.targetText);
    setSpeechResult(result);
    const newAttempts = attempts + 1;
    setAttempts(newAttempts);

    if (result.tier === 'excellent') {
      soundManager.playCorrect();
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
      onUpdateScore(10);
      setTotalScore((prev) => prev + 10);
      setCorrectCount((prev) => prev + 1);
      setIsCompletedQuestion(true);
    } else if (result.tier === 'almost' && newAttempts >= 2) {
      soundManager.playCorrect();
      onUpdateScore(8);
      setTotalScore((prev) => prev + 8);
      setCorrectCount((prev) => prev + 1);
      setIsCompletedQuestion(true);
    } else {
      soundManager.playEncourage();
      if (newAttempts >= 3) {
        setIsCompletedQuestion(true);
      }
    }
  };

  // Teacher manual assessment button
  const handleTeacherGrade = (isCorrect: boolean) => {
    soundManager.playClick();
    if (isCorrect) {
      soundManager.playCorrect();
      confetti({ particleCount: 40, spread: 50, origin: { y: 0.6 } });
      onUpdateScore(10);
      setTotalScore((prev) => prev + 10);
      setCorrectCount((prev) => prev + 1);
      setSpeechResult({
        rawTranscript: currentQ.targetText,
        normalizedTranscript: currentQ.targetText,
        normalizedTarget: currentQ.targetText,
        score: 100,
        tier: 'excellent',
        wordMatches: currentQ.targetText.split(' ').map((w) => ({ word: w, matched: true })),
      });
      setIsCompletedQuestion(true);
    } else {
      soundManager.playEncourage();
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      setSpeechResult({
        rawTranscript: 'Coba ulangi ya',
        normalizedTranscript: '',
        normalizedTarget: currentQ.targetText,
        score: 40,
        tier: 'retry',
        wordMatches: currentQ.targetText.split(' ').map((w) => ({ word: w, matched: false })),
      });
      if (newAttempts >= 3) {
        setIsCompletedQuestion(true);
      }
    }
  };

  const handleSkip = () => {
    soundManager.playClick();
    setIsCompletedQuestion(true);
  };

  const handleNext = () => {
    soundManager.playClick();
    if (currentIndex + 1 < safeQuestions.length) {
      setCurrentIndex((prev) => prev + 1);
      setAttempts(0);
      setSpeechResult(null);
      setMicStatusMessage(null);
      setMicErrorCode(null);
      setIsCompletedQuestion(false);
    } else {
      onComplete(totalScore, correctCount);
    }
  };

  return (
    <div className="flex flex-col items-center max-w-2xl mx-auto">
      {/* Target Word / Sentence Card */}
      <div className="w-full bg-linear-to-b from-amber-50/80 via-white to-amber-50/50 rounded-3xl border-3 border-amber-300 p-6 sm:p-8 text-center shadow-md mb-6">
        <div className="text-6xl sm:text-7xl mb-3 animate-float-gentle select-none">
          {currentQ.emoji}
        </div>

        {/* Target English sentence */}
        <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mb-1">
          {currentQ.targetText}
        </h3>

        {/* Pronunciation Guide (Cara Baca) */}
        <div className="inline-block bg-amber-100 text-amber-900 border border-amber-300 rounded-xl px-4 py-1 text-sm font-bold mb-2">
          🗣️ Cara baca: <span className="font-mono text-base">{currentQ.pronunciationGuide}</span>
        </div>

        {/* Indonesian meaning */}
        <p className="text-sm font-semibold text-slate-600 mb-4">
          Arti: &ldquo;{currentQ.indonesianMeaning}&rdquo;
        </p>

        {/* Listen Button */}
        <div className="flex justify-center">
          <AudioButton
            textToSpeak={currentQ.targetText}
            label="Dengar Contoh Pengucapan"
            size="md"
            variant="primary"
          />
        </div>
      </div>

      {/* Main Microphone Button Area */}
      <div className="flex flex-col items-center gap-3 mb-5 w-full">
        <button
          type="button"
          onClick={startListening}
          disabled={isListening || isCompletedQuestion}
          className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 flex flex-col items-center justify-center transition-all cursor-pointer active:scale-95 shadow-lg select-none ${
            isListening
              ? 'bg-rose-500 border-rose-600 text-white animate-pulse ring-8 ring-rose-200'
              : isCompletedQuestion
              ? 'bg-emerald-100 border-emerald-400 text-emerald-800'
              : 'bg-linear-to-b from-sky-400 to-sky-500 hover:from-sky-500 hover:to-sky-600 border-sky-600 text-white hover:scale-105'
          }`}
        >
          {isListening ? (
            <>
              <Mic size={36} className="animate-bounce" />
              <span className="text-[10px] font-black uppercase mt-1">Mendengar...</span>
            </>
          ) : isCompletedQuestion ? (
            <>
              <CheckCircle2 size={36} />
              <span className="text-[10px] font-black uppercase mt-1">Selesai</span>
            </>
          ) : (
            <>
              <Mic size={38} />
              <span className="text-[11px] font-black uppercase mt-1">Tekan & Bicara</span>
            </>
          )}
        </button>

        {/* Pulsing sound wave while recording */}
        {isListening && (
          <div className="flex items-center gap-1.5 h-6">
            <span className="w-1.5 h-4 bg-rose-500 rounded-full wave-bar" style={{ animationDelay: '0ms' }} />
            <span className="w-1.5 h-6 bg-rose-500 rounded-full wave-bar" style={{ animationDelay: '150ms' }} />
            <span className="w-1.5 h-8 bg-rose-500 rounded-full wave-bar" style={{ animationDelay: '300ms' }} />
            <span className="w-1.5 h-5 bg-rose-500 rounded-full wave-bar" style={{ animationDelay: '450ms' }} />
            <span className="w-1.5 h-3 bg-rose-500 rounded-full wave-bar" style={{ animationDelay: '600ms' }} />
          </div>
        )}

        <div className="text-xs text-slate-500 font-semibold">
          Percobaan: {attempts}/3 {!isCompletedQuestion && '· Bersuara dengan lantang dan percaya diri ya!'}
        </div>
      </div>

      {/* Mic Status & Diagnostic Messages */}
      {micStatusMessage && (
        <div
          className={`w-full rounded-2xl p-3.5 mb-4 text-center text-xs sm:text-sm font-semibold border flex items-center justify-center gap-2 ${
            micErrorCode
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : isListening
              ? 'bg-sky-50 border-sky-200 text-sky-900 animate-pulse'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {micErrorCode ? (
            <AlertCircle size={18} className="shrink-0 text-rose-600" />
          ) : isListening ? (
            <span className="text-base shrink-0">🎙️</span>
          ) : null}
          <span>{micStatusMessage}</span>
        </div>
      )}

      {/* Permission Request Helper Button if error or permission needed */}
      {(micErrorCode === 'not-allowed' || !browserSupported) && (
        <div className="w-full bg-amber-50 border border-amber-300 rounded-2xl p-3.5 mb-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <ShieldAlert size={20} className="text-amber-700 shrink-0" />
            <span className="text-xs text-amber-950 font-bold">
              Butuh mengaktifkan izin mikrofon di browser?
            </span>
          </div>
          <button
            type="button"
            onClick={handleRequestPermissionDirectly}
            disabled={isRequestingPermission}
            className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-xs rounded-xl border border-amber-500 shadow-xs cursor-pointer active:scale-95 shrink-0"
          >
            {isRequestingPermission ? 'Membuka Izin...' : '🔑 Buka Izin Mikrofon'}
          </button>
        </div>
      )}

      {/* Recognition Results & Feedback */}
      {speechResult && (
        <div className="w-full bg-sky-50 border-2 border-sky-300 rounded-2xl p-4 mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-800">
              Hasil Suaramu:
            </span>
            <span
              className={`text-xs font-black px-2.5 py-0.5 rounded-full ${
                speechResult.tier === 'excellent'
                  ? 'bg-emerald-100 text-emerald-800'
                  : speechResult.tier === 'almost'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-rose-100 text-rose-800'
              }`}
            >
              Kecocokan: {speechResult.score}%
            </span>
          </div>

          {/* Word Matching Badges */}
          <div className="flex flex-wrap items-center gap-1.5 mb-3">
            {speechResult.wordMatches.map((w, idx) => (
              <span
                key={idx}
                className={`text-sm sm:text-base font-bold px-2.5 py-1 rounded-xl border ${
                  w.matched
                    ? 'bg-emerald-100 border-emerald-400 text-emerald-950'
                    : 'bg-amber-100 border-amber-300 text-amber-900 line-through decoration-amber-600'
                }`}
              >
                {w.word}
              </span>
            ))}
          </div>

          {/* Pip feedback quote */}
          <p className="text-xs sm:text-sm font-semibold text-sky-950">
            {speechResult.tier === 'excellent'
              ? '🌟 Hebat! Pengucapanmu sangat jelas dan fasih!'
              : speechResult.tier === 'almost'
              ? '👍 Hampir tepat! Perhatikan kata yang berwarna kuning ya!'
              : '💪 Suara bagus! Dengarkan tombol contoh dan coba sekali lagi yuk!'}
          </p>
        </div>
      )}

      {/* Teacher Grading Mode Card (Always available so teaching is seamless) */}
      {!isCompletedQuestion && (
        <div className="w-full bg-indigo-50/70 border-2 border-indigo-200 rounded-2xl p-4 mb-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-black text-indigo-950 flex items-center gap-1.5">
              <UserCheck size={16} className="text-indigo-600" />
              <span>Penilaian Langsung oleh Guru Les:</span>
            </span>
            <span className="text-[11px] text-indigo-700 font-semibold hidden sm:inline">
              (Dengarkan anak berucap, lalu tekan tombol)
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleTeacherGrade(true)}
              className="flex-1 min-h-[50px] py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm shadow-md active:translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer btn-bouncy"
            >
              <Check size={18} />
              <span>✅ Pengucapan Benar!</span>
            </button>
            <button
              type="button"
              onClick={() => handleTeacherGrade(false)}
              className="flex-1 min-h-[50px] py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-black text-sm shadow-md active:translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer btn-bouncy"
            >
              <RotateCcw size={18} />
              <span>🔁 Coba Ulangi</span>
            </button>
          </div>
        </div>
      )}

      {/* Navigation / Skip Bar */}
      <div className="w-full flex items-center justify-between gap-3 pt-2">
        {!isCompletedQuestion ? (
          <button
            type="button"
            onClick={handleSkip}
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-700 font-bold px-3 py-2 rounded-xl hover:bg-slate-100 cursor-pointer"
          >
            <SkipForward size={14} />
            <span>Lewati Soal Ini</span>
          </button>
        ) : (
          <div />
        )}

        {isCompletedQuestion && (
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-sm border-2 border-amber-500 shadow-md active:translate-y-0.5 cursor-pointer ml-auto"
          >
            <span>{currentIndex + 1 < questions.length ? 'Soal Berikutnya' : 'Lihat Hasil'}</span>
            <ArrowRight size={18} />
          </button>
        )}
      </div>
    </div>
  );
};
