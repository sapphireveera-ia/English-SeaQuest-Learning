import React, { useState } from 'react';
import {
  GamePackage,
  GamePackageGames,
} from '../../types/gamePackage';
import { soundManager } from '../../utils/audio';
import {
  Volume2,
  CheckCircle2,
  Download,
  Play,
  Save,
  ArrowLeft,
  Sparkles,
  Edit2,
  X,
  Check,
} from 'lucide-react';

interface WizardStep4PreviewProps {
  gamePackage: GamePackage;
  onUpdatePackage: (pkg: GamePackage) => void;
  onBack: () => void;
  onSaveOnly: () => void;
  onSaveAndPlay: () => void;
}

export const WizardStep4Preview: React.FC<WizardStep4PreviewProps> = ({
  gamePackage,
  onUpdatePackage,
  onBack,
  onSaveOnly,
  onSaveAndPlay,
}) => {
  const [activeTab, setActiveTab] = useState<keyof GamePackageGames>('mcq');
  const [editingQuestionIdx, setEditingQuestionIdx] = useState<number | null>(null);

  const downloadJson = () => {
    soundManager.playClick();
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(gamePackage, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    const sanitizedTitle = gamePackage.title
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '_')
      .slice(0, 30);
    downloadAnchor.setAttribute('download', `seaquest_paket_${sanitizedTitle}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const tabs: { type: keyof GamePackageGames; label: string; icon: string }[] = [
    { type: 'mcq', label: '1. Pip Quiz', icon: '🐧' },
    { type: 'memory', label: '2. Kerang Ajaib', icon: '🐚' },
    { type: 'speaking', label: '3. Nyanyian Paus', icon: '🐋' },
    { type: 'wordScramble', label: '4. Gelembung Huruf', icon: '🫧' },
    { type: 'sentenceBuilder', label: '5. Kapal Kata', icon: '⛵' },
    { type: 'listening', label: '6. Sonar Pip', icon: '📡' },
    { type: 'fillBlank', label: '7. Peti Karun', icon: '🧰' },
    { type: 'spotError', label: '8. Penyelam Detektif', icon: '🔍' },
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border-2 border-indigo-100 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> 80 Soal Siap!
            </span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
              {gamePackage.gradeLevel}
            </span>
          </div>
          <h3 className="text-2xl font-black text-slate-800">{gamePackage.title}</h3>
          <p className="text-xs text-slate-500 mt-1">
            Periksa soal di tiap stasiun sebelum disimpan atau langsung dimainkan bersama murid!
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={downloadJson}
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold border border-slate-300 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" /> Cadangan JSON
          </button>
        </div>
      </div>

      {/* Tabs for 8 Games */}
      <div className="flex gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.type}
            type="button"
            onClick={() => {
              setActiveTab(tab.type);
              setEditingQuestionIdx(null);
            }}
            className={`px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === tab.type
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Questions Preview List */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border-2 border-slate-100 space-y-4">
        {/* Game 1: MCQ Preview */}
        {activeTab === 'mcq' && (
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-700 mb-2">
              Daftar 10 Soal Pip Quiz (Pilihan Ganda):
            </h4>
            {(gamePackage.games?.mcq || []).map((q, idx) => (
              <div
                key={q.id || idx}
                className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3 truncate">
                  <span className="w-7 h-7 rounded-xl bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="text-2xl select-none shrink-0">{q.emoji || '🐧'}</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 text-sm">{q.prompt}</span>
                      {q.audioText && (
                        <button
                          type="button"
                          onClick={() => soundManager.speakEnglish(q.audioText!)}
                          title="Dengarkan pengucapan"
                          className="p-1 text-slate-400 hover:text-indigo-600 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {(q.options || []).map((opt, optIdx) => (
                        <span
                          key={optIdx}
                          className={`text-xs px-2.5 py-1 rounded-xl font-medium border ${
                            optIdx === q.answerIndex
                              ? 'bg-emerald-100 text-emerald-900 border-emerald-300 font-bold'
                              : 'bg-white text-slate-600 border-slate-200'
                          }`}
                        >
                          {optIdx === q.answerIndex && '✅ '}
                          {opt}
                        </span>
                      ))}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1.5 italic">
                      💡 {q.explanationId}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Game 2: Memory Pairs Preview */}
        {activeTab === 'memory' && (
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-700 mb-2">
              Daftar 10 Pasang Kartu Ajaib:
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(gamePackage.games?.memory?.pairs || (Array.isArray(gamePackage.games?.memory) ? gamePackage.games.memory : [])).map((pair, idx) => (
                <div
                  key={pair.id || idx}
                  className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-700 font-bold text-[11px] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="font-bold text-slate-800">{pair.a?.value || (pair as any).cardA?.text || 'A'}</span>
                    <span className="text-slate-400">↔️</span>
                    <span className="font-semibold text-indigo-700">{pair.b?.value || (pair as any).cardB?.text || 'B'}</span>
                  </div>
                  {pair.speakText && (
                    <button
                      type="button"
                      onClick={() => soundManager.speakEnglish(pair.speakText!)}
                      className="p-1 text-slate-400 hover:text-indigo-600 cursor-pointer shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Game 3: Speaking Preview */}
        {activeTab === 'speaking' && (
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-700 mb-2">
              Daftar 10 Soal Suara Emas (Speaking):
            </h4>
            {(gamePackage.games?.speaking || []).map((q, idx) => (
              <div
                key={q.id || idx}
                className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-700 font-bold text-[11px] flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="text-2xl select-none">{q.emoji || '🗣️'}</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">{q.targetText}</span>
                      <button
                        type="button"
                        onClick={() => soundManager.speakEnglish(q.targetText)}
                        className="p-1 text-slate-400 hover:text-indigo-600 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="text-slate-600 mt-0.5">
                      Arti: {q.meaningId} &bull; Cara baca:{' '}
                      <span className="font-mono text-indigo-600 font-bold">
                        &quot;{q.pronunciationHintId}&quot;
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Game 4: Word Scramble Preview */}
        {activeTab === 'wordScramble' && (
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-700 mb-2">
              Daftar 10 Kata Huruf Acak:
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(gamePackage.games?.wordScramble || []).map((q, idx) => (
                <div
                  key={q.id || idx}
                  className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-700 font-bold text-[11px] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="text-xl select-none">{q.emoji || '🔤'}</span>
                    <div>
                      <span className="font-black text-slate-800 tracking-wider">
                        {q.answer.toUpperCase()}
                      </span>
                      <span className="text-slate-500 ml-2">({q.meaningId})</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => soundManager.speakEnglish(q.answer)}
                    className="p-1 text-slate-400 hover:text-indigo-600 cursor-pointer shrink-0"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Game 5: Sentence Builder Preview */}
        {activeTab === 'sentenceBuilder' && (
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-700 mb-2">
              Daftar 10 Gerbong Kereta Kata:
            </h4>
            {(gamePackage.games?.sentenceBuilder || []).map((q, idx) => (
              <div
                key={q.id || idx}
                className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-700 font-bold text-[11px] flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="text-xl select-none">{q.emoji || '🚂'}</span>
                  <div>
                    <div className="flex flex-wrap gap-1.5 mb-1">
                      {(q.words || []).map((w, wIdx) => (
                        <span
                          key={wIdx}
                          className="px-2 py-0.5 bg-indigo-100 text-indigo-900 rounded-md font-bold text-xs"
                        >
                          {w}
                        </span>
                      ))}
                    </div>
                    <div className="text-slate-500">Arti: {q.meaningId}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => soundManager.speakEnglish((q.words || []).join(' '))}
                  className="p-1 text-slate-400 hover:text-indigo-600 cursor-pointer shrink-0"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Game 6: Listening Preview */}
        {activeTab === 'listening' && (
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-700 mb-2">
              Daftar 10 Soal Telinga Super (Listening):
            </h4>
            {(gamePackage.games?.listening || []).map((q, idx) => (
              <div
                key={q.id || idx}
                className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-700 font-bold text-[11px] flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">{q.audioText}</span>
                      <button
                        type="button"
                        onClick={() => soundManager.speakEnglish(q.audioText)}
                        className="p-1 text-slate-400 hover:text-indigo-600 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {(q.options || []).map((opt, optIdx) => (
                        <span
                          key={optIdx}
                          className={`px-2 py-0.5 rounded-lg border text-[11px] font-medium ${
                            optIdx === q.answerIndex
                              ? 'bg-emerald-100 text-emerald-900 border-emerald-300 font-bold'
                              : 'bg-white text-slate-600 border-slate-200'
                          }`}
                        >
                          {optIdx === q.answerIndex && '✅ '}
                          {opt.emoji} {opt.text}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Game 7: Fill in the Blank Preview */}
        {activeTab === 'fillBlank' && (
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-700 mb-2">
              Daftar 10 Soal Lengkapi Kalimat:
            </h4>
            {(gamePackage.games?.fillBlank || []).map((q, idx) => (
              <div
                key={q.id || idx}
                className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-700 font-bold text-[11px] flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="text-xl select-none">{q.emoji || '✏️'}</span>
                  <div>
                    <span className="font-bold text-slate-900 text-sm">
                      {q.sentenceWithBlank}
                    </span>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {(q.options || []).map((opt, optIdx) => (
                        <span
                          key={optIdx}
                          className={`px-2 py-0.5 rounded-lg border text-[11px] font-medium ${
                            optIdx === q.answerIndex
                              ? 'bg-emerald-100 text-emerald-900 border-emerald-300 font-bold'
                              : 'bg-white text-slate-600 border-slate-200'
                          }`}
                        >
                          {optIdx === q.answerIndex && '✅ '}
                          {opt}
                        </span>
                      ))}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Arti: {q.meaningId} &bull; 💡 {q.explanationId}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Game 8: Penyelam Detektif Preview */}
        {activeTab === 'spotError' && (
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-700 mb-2">
              Daftar 10 Kasus Penyelam Detektif:
            </h4>
            {(gamePackage.games?.spotError || []).map((q, idx) => (
              <div
                key={q.id || idx}
                className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-700 font-bold text-[11px] flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="text-xl select-none">{q.emoji || '🔍'}</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">
                        &ldquo;{q.sentence}&rdquo;
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          q.isCorrect
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {q.isCorrect ? '✅ Kalimat Benar' : '⚠️ Kalimat Janggal/Salah'}
                      </span>
                    </div>
                    {!q.isCorrect && (
                      <p className="text-indigo-700 font-semibold mt-0.5">
                        Perbaikan: &ldquo;{q.correctedSentence}&rdquo;
                      </p>
                    )}
                    <p className="text-[11px] text-slate-500 mt-0.5">💡 {q.explanationId}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Navigation & Action Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-200">
        <button
          type="button"
          onClick={onBack}
          className="w-full sm:w-auto px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali
        </button>

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={onSaveOnly}
            className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-800 border-2 border-slate-300 rounded-2xl text-sm font-bold shadow-xs active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4 text-slate-600" />
            <span>Simpan Paket Saja</span>
          </button>

          <button
            type="button"
            onClick={onSaveAndPlay}
            className="w-full sm:w-auto px-8 py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl text-base font-extrabold shadow-lg shadow-emerald-200 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-3"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>Simpan & Langsung Mainkan!</span>
          </button>
        </div>
      </div>
    </div>
  );
};
