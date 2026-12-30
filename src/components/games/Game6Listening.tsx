import React, { useState, useEffect } from 'react';
import { ListeningQuestion } from '../../types/game';
import { Pip } from '../Pip';
import { AudioButton } from '../AudioButton';
import { soundManager } from '../../utils/audio';
import confetti from 'canvas-confetti';
import { Headphones, CheckCircle2, ArrowRight } from 'lucide-react';

interface Game6ListeningProps {
  questions: ListeningQuestion[];
  onComplete: (score: number, correctCount: number) => void;
  onUpdateScore: (deltaScore: number) => void;
}

const FALLBACK_LISTENING_Q: ListeningQuestion = {
  id: 'lis_fallback',
  gameId: 6,
  worldId: 'where',
  spokenAudio: 'I can swim',
  questionDisplay: 'Dengarkan suaranya! Pilih gambar yang cocok:',
  options: [
    { text: 'Berenang', emoji: '🏊' },
    { text: 'Tidur', emoji: '😴' },
    { text: 'Makan', emoji: '🍽️' },
  ],
  correctIndex: 0,
  explanation: '"I can swim" artinya saya bisa berenang.',
};

export const Game6Listening: React.FC<Game6ListeningProps> = ({
  questions,
  onComplete,
  onUpdateScore,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const safeQuestions = Array.isArray(questions) && questions.length > 0 ? questions : [FALLBACK_LISTENING_Q];
  const currentQ = safeQuestions[currentIndex] || safeQuestions[0] || FALLBACK_LISTENING_Q;

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalScore, setTotalScore] = useState(0);

  // Automatically play audio when question loads
  useEffect(() => {
    const timer = setTimeout(() => {
      soundManager.speakEnglish(currentQ.spokenAudio, 0.8);
    }, 400);
    return () => clearTimeout(timer);
  }, [currentIndex, currentQ.spokenAudio]);

  const handleSelectOption = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);

    const isCorrect = index === currentQ.correctIndex;
    if (isCorrect) {
      soundManager.playCorrect();
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
      onUpdateScore(10);
      setTotalScore((prev) => prev + 10);
      setCorrectCount((prev) => prev + 1);
    } else {
      soundManager.playEncourage();
    }
  };

  const handleNext = () => {
    soundManager.playClick();
    if (currentIndex + 1 < safeQuestions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      onComplete(totalScore, correctCount);
    }
  };

  return (
    <div className="flex flex-col items-center max-w-2xl mx-auto">
      {/* Listening Audio Player Card */}
      <div className="w-full bg-linear-to-b from-sky-50 via-white to-sky-50 rounded-3xl border-3 border-sky-300 p-6 sm:p-8 text-center shadow-md mb-6">
        <div className="w-16 h-16 rounded-full bg-sky-100 border-2 border-sky-300 flex items-center justify-center text-3xl mx-auto mb-3 shadow-xs">
          🎧
        </div>

        <h3 className="text-xl sm:text-2xl font-black text-sky-950 mb-2">
          {currentQ.questionDisplay}
        </h3>

        <p className="text-xs text-slate-500 font-semibold mb-4">
          Tekan tombol di bawah untuk mendengarkan kembali suaranya tanpa batas:
        </p>

        {/* Big Replay Audio Button */}
        <div className="flex justify-center">
          <AudioButton
            textToSpeak={currentQ.spokenAudio}
            label="🔊 Putar Ulang Suara"
            size="lg"
            variant="primary"
          />
        </div>
      </div>

      {/* Options Grid (supports emojis or text) */}
      <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-6">
        {(currentQ.options || []).map((option, idx) => {
          let stateStyle = 'bg-white shadow-xs';
          let icon = null;

          if (isAnswered) {
            if (idx === currentQ.correctIndex) {
              stateStyle = 'bg-emerald-100 border-emerald-500 text-emerald-950 ring-2 ring-emerald-400';
              icon = <CheckCircle2 className="text-emerald-600 shrink-0" size={24} />;
            } else if (selectedOption === idx) {
              stateStyle = 'bg-amber-100 border-amber-400 text-amber-950';
            } else {
              stateStyle = 'bg-slate-50 opacity-60';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={isAnswered}
              onClick={() => handleSelectOption(idx)}
              className={`min-h-[72px] sm:min-h-[110px] p-4 rounded-2xl border-3 font-bold flex flex-col items-center justify-center text-center transition-all cursor-pointer btn-bouncy select-none ${
                idx === 0
                  ? 'border-amber-300 hover:bg-amber-50'
                  : idx === 1
                  ? 'border-sky-300 hover:bg-sky-50'
                  : 'border-emerald-300 hover:bg-emerald-50'
              } ${stateStyle}`}
            >
              {option.emoji && (
                <span className="text-4xl sm:text-5xl mb-1.5 select-none animate-float-gentle">
                  {option.emoji}
                </span>
              )}
              <span className="text-sm sm:text-base font-extrabold">{option.text}</span>
              {icon}
            </button>
          );
        })}
      </div>

      {/* Answer Feedback Card */}
      {isAnswered && (
        <div className="w-full bg-amber-50/90 border-2 border-amber-300 rounded-2xl p-4 sm:p-5 animate-in fade-in duration-200">
          <div className="flex items-start gap-3">
            <Pip
              size="sm"
              mood={selectedOption === currentQ.correctIndex ? 'cheering' : 'thinking'}
              showSpeechBubble={false}
            />
            <div className="flex-1">
              <div className="text-xs font-bold text-amber-900 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <CheckCircle2 size={16} className="text-emerald-600" />
                <span>
                  Suara yang tadi diucapkan: &ldquo;{currentQ.spokenAudio}&rdquo;
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-800">
                {currentQ.explanation}
              </p>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-sm border-2 border-amber-500 shadow-md active:translate-y-0.5 cursor-pointer"
            >
              <span>{currentIndex + 1 < questions.length ? 'Soal Berikutnya' : 'Lihat Hasil'}</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
