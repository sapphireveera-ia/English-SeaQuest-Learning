import React, { useState } from 'react';
import {
  GamePackage,
  GamePackageGames,
  MaterialBank,
  WizardStep,
} from '../../types/gamePackage';
import {
  analyzeMaterialService,
  createInstantFallbackMaterialBank,
  validateAndRepairGameQuestions,
} from '../../services/geminiService';
import { WizardStep1Input } from './WizardStep1Input';
import { WizardStep2Review } from './WizardStep2Review';
import { WizardStep3Generate } from './WizardStep3Generate';
import { WizardStep4Preview } from './WizardStep4Preview';
import { soundManager } from '../../utils/audio';
import { ArrowLeft, Check, Sparkles } from 'lucide-react';
import { BRAND } from '../../config/brand';

interface CreatePackageWizardProps {
  initialPackage?: GamePackage | null;
  onCancel: () => void;
  onSavePackage: (pkg: GamePackage, andPlay: boolean) => void;
}

const STEP_LABELS: { step: WizardStep; label: string; icon: string }[] = [
  { step: 1, label: 'Masukkan Materi', icon: '📄' },
  { step: 2, label: 'Bank Materi & Kosakata', icon: '📝' },
  { step: 3, label: 'Susun 8 Game', icon: '🎮' },
  { step: 4, label: 'Preview & Simpan', icon: '✨' },
];

export const CreatePackageWizard: React.FC<CreatePackageWizardProps> = ({
  initialPackage,
  onCancel,
  onSavePackage,
}) => {
  const [currentStep, setCurrentStep] = useState<WizardStep>(
    initialPackage ? 2 : 1
  );

  // Material Bank State
  const [materialBank, setMaterialBank] = useState<MaterialBank>(() => {
    if (initialPackage?.materialBank) {
      return initialPackage.materialBank;
    }
    return {
      title: 'Materi Bahasa Inggris',
      gradeLevel: 'Kelas 3 SD',
      difficulty: 'Sedang',
      explanationLanguage: 'Bahasa Indonesia',
      vocabulary: [],
      sentencePatterns: [],
      sampleSentences: [],
      dialogues: [],
      grammarNotes: [],
    };
  });

  // Generated Games State
  const [generatedGames, setGeneratedGames] = useState<GamePackageGames | null>(
    () => initialPackage?.games || null
  );

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  // Step 1: Submit and analyze with Gemini
  const handleAnalyzeMaterial = async (params: {
    text: string;
    topic: string;
    gradeLevel: string;
    difficulty: 'Mudah' | 'Sedang' | 'Menantang';
    teacherNotes: string;
    files: { mimeType: string; data: string; name: string }[];
  }) => {
    setIsAnalyzing(true);
    setAnalyzeError(null);
    soundManager.playClick();

    try {
      const extractedBank = await analyzeMaterialService(params);
      setMaterialBank(extractedBank);
      setCurrentStep(2);
      soundManager.playCorrect();
    } catch (err: any) {
      console.warn('Analyze failed, setting error with instant fallback option:', err);
      setAnalyzeError(err.message || 'Gagal menganalisis materi. Anda dapat mencoba lagi atau menggunakan Lanjut Cepat.');
      soundManager.playEncourage();
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Instant Fallback / Quick Start
  const handleUseInstantFallback = (params: {
    topic: string;
    text: string;
    gradeLevel: string;
    difficulty: 'Mudah' | 'Sedang' | 'Menantang';
    teacherNotes: string;
  }) => {
    soundManager.playClick();
    const fallbackBank = createInstantFallbackMaterialBank({
      topic: params.topic,
      text: params.text,
      gradeLevel: params.gradeLevel,
      difficulty: params.difficulty,
      teacherNotes: params.teacherNotes,
    });
    setMaterialBank(fallbackBank);
    setCurrentStep(2);
    setAnalyzeError(null);
    soundManager.playCorrect();
  };

  // Step 3: Games generated (keeps state in sync without unmounting step 3 prematurely)
  const handleGamesGenerated = (games: GamePackageGames) => {
    setGeneratedGames(games);
  };

  // Final Package Object Construction
  const constructPackageObject = (): GamePackage => {
    const pkgId = initialPackage?.id || `pkg_${Date.now()}`;
    const allGames: GamePackageGames = {
      mcq: Array.isArray(generatedGames?.mcq) && generatedGames.mcq.length > 0
        ? generatedGames.mcq
        : validateAndRepairGameQuestions('mcq', [], materialBank),
      memory: Array.isArray(generatedGames?.memory?.pairs) && generatedGames.memory.pairs.length > 0
        ? generatedGames.memory
        : Array.isArray((generatedGames as any)?.memory) && (generatedGames as any).memory.length > 0
        ? { pairs: (generatedGames as any).memory }
        : validateAndRepairGameQuestions('memory', [], materialBank),
      speaking: Array.isArray(generatedGames?.speaking) && generatedGames.speaking.length > 0
        ? generatedGames.speaking
        : validateAndRepairGameQuestions('speaking', [], materialBank),
      wordScramble: Array.isArray(generatedGames?.wordScramble) && generatedGames.wordScramble.length > 0
        ? generatedGames.wordScramble
        : validateAndRepairGameQuestions('wordScramble', [], materialBank),
      sentenceBuilder: Array.isArray(generatedGames?.sentenceBuilder) && generatedGames.sentenceBuilder.length > 0
        ? generatedGames.sentenceBuilder
        : validateAndRepairGameQuestions('sentenceBuilder', [], materialBank),
      listening: Array.isArray(generatedGames?.listening) && generatedGames.listening.length > 0
        ? generatedGames.listening
        : validateAndRepairGameQuestions('listening', [], materialBank),
      fillBlank: Array.isArray(generatedGames?.fillBlank) && generatedGames.fillBlank.length > 0
        ? generatedGames.fillBlank
        : validateAndRepairGameQuestions('fillBlank', [], materialBank),
      spotError: Array.isArray(generatedGames?.spotError) && generatedGames.spotError.length > 0
        ? generatedGames.spotError
        : validateAndRepairGameQuestions('spotError', [], materialBank),
    };
    return {
      id: pkgId,
      title: materialBank.title || 'Paket Game Belajar Bahasa Inggris',
      gradeLevel: materialBank.gradeLevel || 'Kelas 3 SD',
      difficulty: materialBank.difficulty || 'Sedang',
      createdAt: initialPackage?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      materialBank,
      games: allGames,
    };
  };

  const handleSaveOnly = () => {
    const pkg = constructPackageObject();
    soundManager.playLevelComplete();
    onSavePackage(pkg, false);
  };

  const handleSaveAndPlay = () => {
    const pkg = constructPackageObject();
    soundManager.playLevelComplete();
    onSavePackage(pkg, true);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {/* Top Wizard Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <button
          type="button"
          onClick={() => {
            if (window.confirm('Batalkan pembuatan paket dan kembali ke Beranda?')) {
              onCancel();
            }
          }}
          className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Beranda Guru
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xl">🐧</span>
          <span className="text-sm font-black text-[#1F4E6B]">
            {BRAND.APP_NAME} &bull; Generator Paket Laut
          </span>
        </div>
      </div>

      {/* 4-Step Indicator Bar */}
      <div className="mb-8 bg-white rounded-3xl p-4 shadow-xs border-2 border-sky-100">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {STEP_LABELS.map((item) => {
            const isCompleted = currentStep > item.step;
            const isCurrent = currentStep === item.step;

            return (
              <div
                key={item.step}
                className={`p-3 rounded-2xl flex items-center gap-3 transition-all ${
                  isCurrent
                    ? 'bg-amber-400/90 text-slate-950 font-black shadow-sm ring-2 ring-amber-300'
                    : isCompleted
                    ? 'bg-emerald-50 text-emerald-900 border border-emerald-200 font-bold'
                    : 'bg-slate-50 text-slate-400 font-semibold'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs shrink-0 ${
                    isCurrent
                      ? 'bg-slate-900 text-white font-extrabold'
                      : isCompleted
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : item.step}
                </div>
                <div className="truncate">
                  <span className="text-[11px] block text-slate-500 font-medium leading-none">
                    Langkah {item.step}
                  </span>
                  <span className="text-xs truncate">{item.label}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Components */}
      {currentStep === 1 && (
        <WizardStep1Input
          initialTopic=""
          initialText=""
          initialGrade={materialBank.gradeLevel}
          initialDifficulty={materialBank.difficulty}
          initialTeacherNotes={materialBank.teacherNotes || ''}
          onSubmit={handleAnalyzeMaterial}
          onUseInstantFallback={handleUseInstantFallback}
          isLoading={isAnalyzing}
          errorMessage={analyzeError}
        />
      )}

      {currentStep === 2 && (
        <WizardStep2Review
          materialBank={materialBank}
          onChangeMaterialBank={setMaterialBank}
          onBack={() => setCurrentStep(1)}
          onNext={() => setCurrentStep(3)}
        />
      )}

      {currentStep === 3 && (
        <WizardStep3Generate
          materialBank={materialBank}
          currentGames={generatedGames}
          onGamesGenerated={handleGamesGenerated}
          onBack={() => setCurrentStep(2)}
          onNext={() => setCurrentStep(4)}
        />
      )}

      {currentStep === 4 && (
        <WizardStep4Preview
          gamePackage={constructPackageObject()}
          onUpdatePackage={(pkg) => {
            setMaterialBank(pkg.materialBank);
            setGeneratedGames(pkg.games);
          }}
          onBack={() => setCurrentStep(3)}
          onSaveOnly={handleSaveOnly}
          onSaveAndPlay={handleSaveAndPlay}
        />
      )}
    </div>
  );
};
