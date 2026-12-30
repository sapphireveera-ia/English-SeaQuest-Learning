import React, { useState } from 'react';
import { FillInBlankQuestion } from '../../types/game';
import { Pip } from '../Pip';
import { AudioButton } from '../AudioButton';
import { soundManager } from '../../utils/audio';
import confetti from 'canvas-confetti';
import { CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';

interface Game7FillInBlankProps {
  questions: FillInBlankQuestion[];
  onComplete: (score: number, correctCount: number) => void;
  onUpdateScore: (deltaScore: number) => void;
}

const FALLBACK_BLANK_Q: FillInBlankQuestion = {
  id: 'fb_fallback',
  gameId: 7,
  worldId: 'can',
  emoji: '✏️',
  sentenceBefore: 'I can',
  sentenceAfter: '.',
  options: ['swim', 'swimming'],
  correctAnswer: 'swim',
  fullSentence: 'I can swim.',
  indonesianMeaning: 'Saya bisa berenang.',
  explanation: 'Setelah "can", gunakan kata kerja bentuk dasar.',
};

export const Game7FillInBlank: React.FC<Game7FillInBlankProps> = ({
  questions,
  onComplete,
  onUpdateScore,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const safeQuestions = Array.isArray(questions) && questions.length > 0 ? questions : [FALLBACK_BLANK_Q];
  const currentQ = safeQuestions[currentIndex] || safeQuestions[0] || FALLBACK_BLANK_Q;

  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalScore, setTotalScore] = useState(0);

  const handleSelectWord = (word: string) => {
    if (isAnswered) return;
    setSelectedWord(word);
    setIsAnswered(true);

    const isCorrect = word === currentQ.correctAnswer;
    if (isCorrect) {
      soundManager.playCorrect();
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
      onUpdateScore(10);
      setTotalScore((prev) => prev + 10);
      setCorrectCount((prev) => prev + 1);
      soundManager.speakEnglish(currentQ.fullSentence);
    } else {
      soundManager.playEncourage();
    }
  };

  const handleNext = () => {
    soundManager.playClick();
    if (currentIndex + 1 < safeQuestions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedWord(null);
      setIsAnswered(false);
    } else {
      onComplete(totalScore, correctCount);
    }
  };

  return (
    <div className="flex flex-col items-center max-w-2xl mx-auto">
      {/* Target Question Frame */}
      <div className="w-full bg-linear-to-b from-sky-50 to-white rounded-3xl border-2 border-sky-100 p-6 sm:p-8 text-center shadow-xs mb-6">
        <div className="text-6xl sm:text-7xl mb-3 animate-float-gentle select-none">
          {currentQ.emoji}
        </div>

        <p className="text-xs text-sky-700 font-bold uppercase tracking-wider mb-2">
          Arti: &ldquo;{currentQ.indonesianMeaning}&rdquo;
        </p>

        {/* Fill in the blank sentence */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-2xl sm:text-3xl font-black text-slate-800 my-4 leading-relaxed">
          <span>{currentQ.sentenceBefore}</span>
          <div
            className={`min-w-[100px] sm:min-w-[130px] h-12 sm:h-14 px-3 rounded-2xl border-3 flex items-center justify-center text-lg sm:text-2xl font-black transition-all ${
              selectedWord
                ? selectedWord === currentQ.correctAnswer
                  ? 'bg-emerald-100 border-emerald-500 text-emerald-950 scale-105'
                  : 'bg-amber-100 border-amber-500 text-amber-950'
                : 'bg-white border-dashed border-sky-400 text-sky-400'
            }`}
          >
            {selectedWord || '_____'}
          </div>
          <span>{currentQ.sentenceAfter}</span>
        </div>

        {/* Audio helper */}
        <div className="flex justify-center mt-2">
          <AudioButton
            textToSpeak={currentQ.fullSentence}
            label="Dengar Contoh Kalimat"
            size="sm"
            variant="secondary"
          />
        </div>
      </div>

      {/* Choice Buttons */}
      <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-6">
        {(currentQ.options || []).map((word, idx) => {
          let styleClass =
            'bg-white hover:bg-amber-50 border-amber-400 text-amber-950 shadow-md';

          if (isAnswered) {
            if (word === currentQ.correctAnswer) {
              styleClass = 'bg-emerald-100 border-emerald-500 text-emerald-950 ring-2 ring-emerald-400';
            } else if (selectedWord === word) {
              styleClass = 'bg-amber-100 border-amber-500 text-amber-950';
            } else {
              styleClass = 'bg-slate-50 opacity-50';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={isAnswered}
              onClick={() => handleSelectWord(word)}
              className={`w-full sm:w-auto flex-1 min-h-[58px] px-8 py-3.5 rounded-2xl border-3 font-black text-xl sm:text-2xl flex items-center justify-center gap-2 cursor-pointer btn-bouncy select-none transition-all ${styleClass}`}
            >
              <span>{word}</span>
              {isAnswered && word === currentQ.correctAnswer && (
                <CheckCircle2 size={22} className="text-emerald-600" />
              )}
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
              mood={selectedWord === currentQ.correctAnswer ? 'cheering' : 'thinking'}
              showSpeechBubble={false}
            />
            <div className="flex-1">
              <div className="text-xs font-bold text-amber-900 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <Sparkles size={16} className="text-amber-600" />
                <span>
                  {selectedWord === currentQ.correctAnswer
                    ? 'Benar Sekali!'
                    : 'Kalimat yang Tepat:'}
                </span>
              </div>
              <p className="text-base sm:text-lg font-black text-slate-900">
                {currentQ.fullSentence}
              </p>
              <p className="text-xs sm:text-sm font-semibold text-slate-700 mt-1">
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
