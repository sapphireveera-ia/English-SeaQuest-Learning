import React, { useState, useEffect, useRef } from 'react';
import {
  MaterialBank,
  GamePackageGames,
} from '../../types/gamePackage';
import {
  generateGameService,
  validateAndRepairGameQuestions,
} from '../../services/geminiService';
import { Pip } from '../Pip';
import { soundManager } from '../../utils/audio';
import {
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  Play,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Gamepad2,
} from 'lucide-react';

interface WizardStep3GenerateProps {
  materialBank: MaterialBank;
  currentGames: GamePackageGames | null;
  onGamesGenerated: (games: GamePackageGames) => void;
  onBack: () => void;
  onNext: () => void;
}

type GameStatus = 'idle' | 'generating' | 'done' | 'error';

interface GameItemConfig {
  type: keyof GamePackageGames;
  stationNum: number;
  name: string;
  icon: string;
  desc: string;
}

const GAME_CONFIGS: GameItemConfig[] = [
  {
    type: 'mcq',
    stationNum: 1,
    name: 'Pip Quiz',
    icon: '🐧',
    desc: '10 Soal Pilihan Ganda 3 Opsi',
  },
  {
    type: 'memory',
    stationNum: 2,
    name: 'Kerang Ajaib',
    icon: '🐚',
    desc: '10 Pasang Kartu Kerang Memori',
  },
  {
    type: 'speaking',
    stationNum: 3,
    name: 'Nyanyian Paus',
    icon: '🐋',
    desc: '10 Soal Latihan Suara & Pengucapan',
  },
  {
    type: 'wordScramble',
    stationNum: 4,
    name: 'Gelembung Huruf',
    icon: '🫧',
    desc: '10 Kata Susun Gelembung Huruf',
  },
  {
    type: 'sentenceBuilder',
    stationNum: 5,
    name: 'Kapal Kata',
    icon: '⛵',
    desc: '10 Balok Geladak Kapal Sesuai Pola',
  },
  {
    type: 'listening',
    stationNum: 6,
    name: 'Sonar Pip',
    icon: '📡',
    desc: '10 Soal Sinyal Suara Bawah Laut',
  },
  {
    type: 'fillBlank',
    stationNum: 7,
    name: 'Peti Harta Karun',
    icon: '🧰',
    desc: '10 Kalimat Rumpang Buka Peti Mutiara',
  },
  {
    type: 'spotError',
    stationNum: 8,
    name: 'Penyelam Detektif',
    icon: '🔍',
    desc: '10 Kasus Kalimat Benar vs Janggal',
  },
];

export const WizardStep3Generate: React.FC<WizardStep3GenerateProps> = ({
  materialBank,
  currentGames,
  onGamesGenerated,
  onBack,
  onNext,
}) => {
  const [selectedGames, setSelectedGames] = useState<Record<string, boolean>>({
    mcq: true,
    memory: true,
    speaking: true,
    wordScramble: true,
    sentenceBuilder: true,
    listening: true,
    fillBlank: true,
    spotError: true,
  });

  const [statuses, setStatuses] = useState<Record<string, GameStatus>>(() => {
    const initial: Record<string, GameStatus> = {};
    GAME_CONFIGS.forEach((g) => {
      initial[g.type] = currentGames && currentGames[g.type] ? 'done' : 'idle';
    });
    return initial;
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);
  const [activeGameGenerating, setActiveGameGenerating] = useState<string | null>(null);

  // Storage for in-progress generated games
  const generatedRef = useRef<Partial<GamePackageGames>>(currentGames || {});

  const toggleGameSelect = (type: string) => {
    if (isGeneratingAll) return;
    setSelectedGames((prev) => ({ ...prev, [type]: !prev[type] }));
  };

  // Generate single game with retry and fallback
  const generateSingleGame = async (type: keyof GamePackageGames): Promise<boolean> => {
    setStatuses((prev) => ({ ...prev, [type]: 'generating' }));
    setErrors((prev) => ({ ...prev, [type]: '' }));
    setActiveGameGenerating(type);

    try {
      const data = await generateGameService(materialBank, type);
      generatedRef.current[type] = data;
      setStatuses((prev) => ({ ...prev, [type]: 'done' }));
      soundManager.playCorrect();
      onGamesGenerated({ ...generatedRef.current } as GamePackageGames);
      return true;
    } catch (err: any) {
      console.warn(`Fallback triggered for ${type}:`, err);
      // Client-side fallback guarantees 10 valid questions so the teacher is never blocked!
      try {
        const repaired = validateAndRepairGameQuestions(type, [], materialBank);
        generatedRef.current[type] = repaired;
        setStatuses((prev) => ({ ...prev, [type]: 'done' }));
        onGamesGenerated({ ...generatedRef.current } as GamePackageGames);
        return true;
      } catch (fallbackErr: any) {
        setStatuses((prev) => ({ ...prev, [type]: 'error' }));
        setErrors((prev) => ({ ...prev, [type]: err.message || 'Gagal membuat soal' }));
        return false;
      }
    }
  };

  // Helper to ensure all 8 games exist with 10 questions each
  const ensureAllGamesPopulated = (): GamePackageGames => {
    const fullGames: any = { ...generatedRef.current };
    GAME_CONFIGS.forEach((g) => {
      const current = fullGames[g.type];
      let needsRepair = false;
      if (!current) {
        needsRepair = true;
      } else if (g.type === 'memory') {
        const pairs = Array.isArray(current?.pairs) ? current.pairs : (Array.isArray(current) ? current : []);
        if (pairs.length === 0) needsRepair = true;
      } else if (Array.isArray(current) && current.length === 0) {
        needsRepair = true;
      }
      if (needsRepair) {
        fullGames[g.type] = validateAndRepairGameQuestions(g.type, [], materialBank);
      }
    });
    generatedRef.current = fullGames;
    return fullGames as GamePackageGames;
  };

  // Generate all selected games sequentially
  const handleStartGenerate = async () => {
    setIsGeneratingAll(true);
    soundManager.playClick();

    const typesToGenerate = GAME_CONFIGS.filter((g) => selectedGames[g.type]).map(
      (g) => g.type
    );

    for (const type of typesToGenerate) {
      await generateSingleGame(type);
    }

    const fullGames = ensureAllGamesPopulated();
    setStatuses(() => {
      const allDone: Record<string, GameStatus> = {};
      GAME_CONFIGS.forEach((g) => {
        allDone[g.type] = 'done';
      });
      return allDone;
    });

    setIsGeneratingAll(false);
    setActiveGameGenerating(null);
    soundManager.playLevelComplete();
    onGamesGenerated(fullGames);
  };

  const isAllCompleted = () => {
    const activeConfigs = GAME_CONFIGS.filter((g) => selectedGames[g.type]);
    return activeConfigs.every((g) => statuses[g.type] === 'done');
  };

  const handleProceedToNext = () => {
    soundManager.playClick();
    const fullGames = ensureAllGamesPopulated();
    onGamesGenerated(fullGames);
    onNext();
  };

  const completedCount = GAME_CONFIGS.filter(
    (g) => selectedGames[g.type] && statuses[g.type] === 'done'
  ).length;
  const totalSelectedCount = GAME_CONFIGS.filter((g) => selectedGames[g.type]).length;
  const progressPercent =
    totalSelectedCount > 0 ? Math.round((completedCount / totalSelectedCount) * 100) : 0;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border-2 border-indigo-100 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4 text-center md:text-left">
          <Pip
            size="md"
            mood={isGeneratingAll ? 'diving' : isAllCompleted() ? 'cheering' : 'thinking'}
            showSpeechBubble={false}
          />
          <div>
            <h3 className="text-xl font-black text-[#1F4E6B]">
              {isAllCompleted()
                ? 'Semua 8 Game Laut Berhasil Dibuat! 🎉'
                : isGeneratingAll
                ? 'Pip Sedang Menyelam Menyusun 8 Game... 🐧🌊'
                : 'Pilih & Buat 8 Game Bawah Laut Otomatis'}
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-lg font-semibold">
              Setiap zona game bawah laut memiliki tepat 10 soal (total 80 soal) yang siap dimainkan dalam sesi 60 menit.
            </p>
          </div>
        </div>

        {/* Start Button or Progress Circle */}
        <div className="shrink-0 w-full md:w-auto">
          {!isGeneratingAll && !isAllCompleted() && (
            <button
              type="button"
              onClick={handleStartGenerate}
              className="w-full md:w-auto px-8 py-4 bg-[#6FD3CF] hover:bg-[#52C5C1] text-white rounded-2xl text-base font-black shadow-lg shadow-[#6FD3CF]/30 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-3 btn-bouncy"
            >
              <Sparkles className="w-5 h-5" />
              <span>Mulai Selam & Buat {totalSelectedCount} Game!</span>
            </button>
          )}

          {(isGeneratingAll || isAllCompleted()) && (
            <div className="bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-4 text-center min-w-56">
              <div className="flex items-center justify-between text-xs font-bold text-indigo-900 mb-1.5">
                <span>Progres Game</span>
                <span>
                  {completedCount} / {totalSelectedCount} Selesai ({progressPercent}%)
                </span>
              </div>
              <div className="w-full h-3 bg-indigo-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-linear-to-r from-indigo-500 to-amber-400 rounded-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Grid of 8 Games */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {GAME_CONFIGS.map((game) => {
          const isSelected = selectedGames[game.type];
          const status = statuses[game.type];
          const isCurrentActive = activeGameGenerating === game.type;

          return (
            <div
              key={game.type}
              className={`p-4 rounded-3xl border-2 transition-all relative flex flex-col justify-between ${
                status === 'done'
                  ? 'bg-emerald-50/60 border-emerald-300'
                  : isCurrentActive
                  ? 'bg-amber-50/80 border-amber-400 shadow-md ring-2 ring-amber-300 animate-pulse'
                  : isSelected
                  ? 'bg-white border-slate-200 hover:border-indigo-300'
                  : 'bg-slate-50/60 border-slate-200 opacity-60'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 rounded-2xl bg-white shadow-xs border border-slate-200 flex items-center justify-center text-xl select-none">
                    {game.icon}
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    Stasiun {game.stationNum}
                  </span>
                </div>

                <h4 className="font-bold text-slate-800 text-sm">{game.name}</h4>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{game.desc}</p>
              </div>

              {/* Status Badge & Action */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                {status === 'done' && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> 10 Soal Siap!
                  </span>
                )}

                {status === 'generating' && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Menyusun...
                  </span>
                )}

                {status === 'idle' && (
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      disabled={isGeneratingAll}
                      onChange={() => toggleGameSelect(game.type)}
                      className="w-4 h-4 rounded-md text-indigo-600 accent-indigo-600 cursor-pointer"
                    />
                    <span>Sertakan</span>
                  </label>
                )}

                {status === 'error' && (
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-bold text-rose-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> Gagal
                    </span>
                    <button
                      type="button"
                      onClick={() => generateSingleGame(game.type)}
                      className="p-1 hover:bg-rose-100 text-rose-700 rounded-lg cursor-pointer"
                      title="Coba Buat Lagi"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {status === 'done' && (
                  <button
                    type="button"
                    onClick={() => generateSingleGame(game.type)}
                    title="Buat ulang game ini saja"
                    className="p-1 text-slate-400 hover:text-indigo-600 rounded-lg transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-200">
        <button
          type="button"
          onClick={onBack}
          disabled={isGeneratingAll}
          className="w-full sm:w-auto px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Bank Materi
        </button>

        <button
          type="button"
          onClick={handleProceedToNext}
          disabled={isGeneratingAll}
          className="w-full sm:w-auto px-8 py-4 bg-[#6FD3CF] hover:bg-[#52C5C1] text-white rounded-2xl text-base font-black shadow-lg shadow-[#6FD3CF]/30 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed btn-bouncy"
        >
          <span>Lanjut ke Preview & Uji Coba</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
