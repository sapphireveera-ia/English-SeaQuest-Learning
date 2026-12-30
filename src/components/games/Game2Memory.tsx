import React, { useState, useEffect } from 'react';
import { MemoryPairItem } from '../../types/gamePackage';
import { soundManager } from '../../utils/audio';
import confetti from 'canvas-confetti';
import { Sparkles, ArrowRight } from 'lucide-react';

interface Game2MemoryProps {
  pairs?: MemoryPairItem[];
  allPairs?: any[]; // backwards compatibility
  onComplete: (score: number, correctCount: number) => void;
  onUpdateScore: (deltaScore: number) => void;
}

interface CardItem {
  id: string; // card id
  pairId: string;
  text: string;
  emoji?: string;
  isEnglish: boolean;
  englishSpoken: string;
}

const DEFAULT_FALLBACK_PAIRS: MemoryPairItem[] = [
  { id: 'mem_fb_1', a: { kind: 'text', value: 'Dolphin' }, b: { kind: 'text', value: 'Lumba-lumba', subtext: '🐬' }, speakText: 'Dolphin' },
  { id: 'mem_fb_2', a: { kind: 'text', value: 'Whale' }, b: { kind: 'text', value: 'Paus', subtext: '🐋' }, speakText: 'Whale' },
  { id: 'mem_fb_3', a: { kind: 'text', value: 'Penguin' }, b: { kind: 'text', value: 'Penguin', subtext: '🐧' }, speakText: 'Penguin' },
  { id: 'mem_fb_4', a: { kind: 'text', value: 'Turtle' }, b: { kind: 'text', value: 'Penyu', subtext: '🐢' }, speakText: 'Turtle' },
  { id: 'mem_fb_5', a: { kind: 'text', value: 'Fish' }, b: { kind: 'text', value: 'Ikan', subtext: '🐟' }, speakText: 'Fish' },
  { id: 'mem_fb_6', a: { kind: 'text', value: 'Octopus' }, b: { kind: 'text', value: 'Gurita', subtext: '🐙' }, speakText: 'Octopus' },
  { id: 'mem_fb_7', a: { kind: 'text', value: 'Crab' }, b: { kind: 'text', value: 'Kepiting', subtext: '🦀' }, speakText: 'Crab' },
  { id: 'mem_fb_8', a: { kind: 'text', value: 'Starfish' }, b: { kind: 'text', value: 'Bintang Laut', subtext: '⭐' }, speakText: 'Starfish' },
  { id: 'mem_fb_9', a: { kind: 'text', value: 'Shell' }, b: { kind: 'text', value: 'Kerang', subtext: '🐚' }, speakText: 'Shell' },
  { id: 'mem_fb_10', a: { kind: 'text', value: 'Coral' }, b: { kind: 'text', value: 'Karang', subtext: '🪸' }, speakText: 'Coral' },
];

export const Game2Memory: React.FC<Game2MemoryProps> = ({
  pairs,
  allPairs,
  onComplete,
  onUpdateScore,
}) => {
  const rawPairList = (pairs && pairs.length > 0 ? pairs : allPairs) || [];
  const activePairList: MemoryPairItem[] = rawPairList.length >= 5 ? rawPairList : DEFAULT_FALLBACK_PAIRS;

  const [currentBoard, setCurrentBoard] = useState<1 | 2>(1);
  const [cards, setCards] = useState<CardItem[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [movesCount, setMovesCount] = useState(0);
  const [board1Moves, setBoard1Moves] = useState(0);
  const [isLocked, setIsLocked] = useState(false);

  // Setup cards for the active board
  const setupBoard = (boardNum: 1 | 2) => {
    const pairsForBoard =
      boardNum === 1 ? activePairList.slice(0, 5) : activePairList.slice(5, 10);

    const generatedCards: CardItem[] = [];
    pairsForBoard.forEach((p: any) => {
      const aVal = p.a?.value || p.cardA?.text || 'A';
      const aSub = p.a?.subtext || p.cardA?.emoji;
      const bVal = p.b?.value || p.cardB?.text || 'B';
      const bSub = p.b?.subtext || p.cardB?.emoji;
      const spoken = p.speakText || p.englishSpoken || aVal;

      generatedCards.push({
        id: `${p.id}_A`,
        pairId: p.id,
        text: aVal,
        emoji: aSub,
        isEnglish: true,
        englishSpoken: spoken,
      });
      generatedCards.push({
        id: `${p.id}_B`,
        pairId: p.id,
        text: bVal,
        emoji: bSub,
        isEnglish: false,
        englishSpoken: spoken,
      });
    });

    // Shuffle cards
    const shuffled = [...generatedCards].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setFlippedIndices([]);
    setMatchedPairIds([]);
    setMovesCount(0);
    setIsLocked(false);
  };

  useEffect(() => {
    if (activePairList.length > 0) {
      setupBoard(currentBoard);
    }
  }, [currentBoard, pairs, allPairs]);

  const handleCardClick = (index: number) => {
    if (isLocked) return;
    if (flippedIndices.includes(index)) return;
    const card = cards[index];
    if (matchedPairIds.includes(card.pairId)) return;

    soundManager.playClick();
    if (card.englishSpoken) {
      soundManager.speakEnglish(card.englishSpoken, 0.85);
    }

    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);

    if (newFlipped.length === 2) {
      setIsLocked(true);
      setMovesCount((prev) => prev + 1);

      const firstCard = cards[newFlipped[0]];
      const secondCard = cards[newFlipped[1]];

      if (firstCard.pairId === secondCard.pairId) {
        // Matched!
        setTimeout(() => {
          soundManager.playCorrect();
          confetti({ particleCount: 35, spread: 50, origin: { y: 0.7 } });
          onUpdateScore(10);
          setMatchedPairIds((prev) => [...prev, firstCard.pairId]);
          setFlippedIndices([]);
          setIsLocked(false);
        }, 500);
      } else {
        // Not matched - flip back
        setTimeout(() => {
          soundManager.playEncourage();
          setFlippedIndices([]);
          setIsLocked(false);
        }, 1100);
      }
    }
  };

  const isBoardComplete = matchedPairIds.length === 5;

  const handleNextBoardOrFinish = () => {
    if (currentBoard === 1) {
      setBoard1Moves(movesCount);
      setCurrentBoard(2);
    } else {
      const totalMoves = board1Moves + movesCount;
      const finalScore = totalMoves <= 18 ? 100 : 85;
      onComplete(finalScore, 10);
    }
  };

  return (
    <div className="flex flex-col items-center max-w-2xl mx-auto">
      {/* Board Indicator & Move Counter */}
      <div className="w-full flex items-center justify-between gap-3 mb-4 bg-purple-50 border border-purple-200 rounded-2xl px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="text-xl">🃏</span>
          <span className="font-extrabold text-sm text-purple-950">
            {currentBoard === 1 ? 'Papan 1 dari 2 (5 Pasang)' : 'Papan 2 dari 2 (5 Pasang)'}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-purple-700 font-bold">
            Langkah: <strong className="text-sm font-mono text-purple-950">{movesCount}</strong>
          </span>
          <span className="text-xs bg-purple-200 text-purple-900 font-bold px-2 py-0.5 rounded-full">
            Cocok: {matchedPairIds.length}/5
          </span>
        </div>
      </div>

      {/* 10 Cards Grid (5x2) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 w-full mb-6">
        {cards.map((card, idx) => {
          const isFlipped = flippedIndices.includes(idx);
          const isMatched = matchedPairIds.includes(card.pairId);

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleCardClick(idx)}
              disabled={isMatched || isFlipped || isLocked}
              className={`h-28 sm:h-32 rounded-2xl border-3 flex flex-col items-center justify-center p-2 text-center transition-all cursor-pointer select-none active:scale-95 ${
                isMatched
                  ? 'bg-emerald-100 border-emerald-400 text-emerald-950 opacity-90 shadow-2xs'
                  : isFlipped
                  ? 'bg-amber-100 border-amber-400 text-amber-950 shadow-md ring-2 ring-amber-300'
                  : 'bg-linear-to-b from-indigo-500 to-indigo-700 border-indigo-800 text-white shadow-md hover:from-indigo-600 hover:to-indigo-800'
              }`}
            >
              {isFlipped || isMatched ? (
                <div className="flex flex-col items-center justify-center gap-1">
                  {card.emoji && <span className="text-2xl sm:text-3xl">{card.emoji}</span>}
                  <span className="font-extrabold text-xs sm:text-sm leading-tight px-1">
                    {card.text}
                  </span>
                  {isMatched && (
                    <span className="text-[10px] bg-emerald-200 text-emerald-900 font-bold px-1.5 py-0.2 rounded-md">
                      Cocok!
                    </span>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center gap-1">
                  <span className="text-2xl select-none">✨</span>
                  <span className="text-[11px] font-bold text-indigo-200">Kartu Ajaib</span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Completion of Current Board */}
      {isBoardComplete && (
        <div className="w-full bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-5 text-center animate-in fade-in duration-300">
          <div className="flex items-center justify-center gap-2 text-emerald-900 font-black text-lg mb-2">
            <Sparkles size={22} className="text-emerald-600" />
            <span>Semua Kartu Berhasil Dicocokkan!</span>
          </div>
          <p className="text-xs text-emerald-700 font-medium mb-4">
            Kamu menyelesaikannya dalam {movesCount} langkah.
          </p>
          <button
            type="button"
            onClick={handleNextBoardOrFinish}
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-base border-2 border-amber-500 shadow-md active:translate-y-0.5 cursor-pointer"
          >
            <span>{currentBoard === 1 ? 'Lanjut ke Papan 2' : 'Selesai & Lihat Skor'}</span>
            <ArrowRight size={20} />
          </button>
        </div>
      )}
    </div>
  );
};
