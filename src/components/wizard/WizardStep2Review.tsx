import React, { useState } from 'react';
import {
  MaterialBank,
  VocabularyItem,
  SentencePattern,
  SampleSentence,
} from '../../types/gamePackage';
import {
  Sparkles,
  Plus,
  Trash2,
  Edit2,
  ArrowRight,
  ArrowLeft,
  Volume2,
  BookOpen,
  MessageSquare,
  FileCheck,
  Check,
} from 'lucide-react';
import { soundManager } from '../../utils/audio';
import { expandMaterialService } from '../../services/geminiService';

interface WizardStep2ReviewProps {
  materialBank: MaterialBank;
  onChangeMaterialBank: (updated: MaterialBank) => void;
  onBack: () => void;
  onNext: () => void;
}

export const WizardStep2Review: React.FC<WizardStep2ReviewProps> = ({
  materialBank,
  onChangeMaterialBank,
  onBack,
  onNext,
}) => {
  const [activeTab, setActiveTab] = useState<'vocab' | 'patterns' | 'sentences' | 'grammar'>('vocab');
  const [isExpandingAi, setIsExpandingAi] = useState(false);
  const [expandError, setExpandError] = useState<string | null>(null);

  // New item draft states
  const [newEnglish, setNewEnglish] = useState('');
  const [newIndonesian, setNewIndonesian] = useState('');
  const [newPronunciation, setNewPronunciation] = useState('');
  const [newEmoji, setNewEmoji] = useState('⭐');
  const [showAddVocabModal, setShowAddVocabModal] = useState(false);

  // New pattern draft
  const [newPattern, setNewPattern] = useState('');
  const [newPatternExample, setNewPatternExample] = useState('');
  const [newPatternMeaning, setNewPatternMeaning] = useState('');

  // New sentence draft
  const [newSentenceEng, setNewSentenceEng] = useState('');
  const [newSentenceMeaning, setNewSentenceMeaning] = useState('');

  // 1. Vocabulary Handlers
  const handleAddVocab = () => {
    if (!newEnglish.trim() || !newIndonesian.trim()) return;
    const newItem: VocabularyItem = {
      id: `v_manual_${Date.now()}`,
      english: newEnglish.trim(),
      indonesian: newIndonesian.trim(),
      pronunciationHintId: newPronunciation.trim() || newEnglish.trim(),
      emoji: newEmoji.trim() || '⭐',
      category: 'Umum',
    };
    onChangeMaterialBank({
      ...materialBank,
      vocabulary: [...materialBank.vocabulary, newItem],
    });
    setNewEnglish('');
    setNewIndonesian('');
    setNewPronunciation('');
    setNewEmoji('⭐');
    setShowAddVocabModal(false);
    soundManager.playCorrect();
  };

  const handleDeleteVocab = (id: string) => {
    soundManager.playClick();
    onChangeMaterialBank({
      ...materialBank,
      vocabulary: materialBank.vocabulary.filter((v) => v.id !== id),
    });
  };

  const handleExpandAi = async () => {
    setIsExpandingAi(true);
    setExpandError(null);
    try {
      soundManager.playClick();
      const newItems = await expandMaterialService(materialBank);
      if (Array.isArray(newItems) && newItems.length > 0) {
        onChangeMaterialBank({
          ...materialBank,
          vocabulary: [...materialBank.vocabulary, ...newItems],
        });
        soundManager.playCorrect();
      }
    } catch (err: any) {
      setExpandError(err.message || 'Gagal melengkapi materi dengan AI.');
    } finally {
      setIsExpandingAi(false);
    }
  };

  // 2. Pattern Handlers
  const handleAddPattern = () => {
    if (!newPattern.trim() || !newPatternExample.trim()) return;
    const item: SentencePattern = {
      id: `p_${Date.now()}`,
      pattern: newPattern.trim(),
      example: newPatternExample.trim(),
      meaningId: newPatternMeaning.trim(),
    };
    onChangeMaterialBank({
      ...materialBank,
      sentencePatterns: [...materialBank.sentencePatterns, item],
    });
    setNewPattern('');
    setNewPatternExample('');
    setNewPatternMeaning('');
    soundManager.playCorrect();
  };

  const handleDeletePattern = (id: string) => {
    soundManager.playClick();
    onChangeMaterialBank({
      ...materialBank,
      sentencePatterns: materialBank.sentencePatterns.filter((p) => p.id !== id),
    });
  };

  // 3. Sentence Handlers
  const handleAddSentence = () => {
    if (!newSentenceEng.trim()) return;
    const item: SampleSentence = {
      id: `s_${Date.now()}`,
      english: newSentenceEng.trim(),
      meaningId: newSentenceMeaning.trim(),
    };
    onChangeMaterialBank({
      ...materialBank,
      sampleSentences: [...materialBank.sampleSentences, item],
    });
    setNewSentenceEng('');
    setNewSentenceMeaning('');
    soundManager.playCorrect();
  };

  const handleDeleteSentence = (id: string) => {
    soundManager.playClick();
    onChangeMaterialBank({
      ...materialBank,
      sampleSentences: materialBank.sampleSentences.filter((s) => s.id !== id),
    });
  };

  // 4. Grammar Note Handlers
  const handleDeleteGrammar = (index: number) => {
    soundManager.playClick();
    onChangeMaterialBank({
      ...materialBank,
      grammarNotes: materialBank.grammarNotes.filter((_, idx) => idx !== index),
    });
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Banner with Title & Stats */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border-2 border-indigo-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200">
              {materialBank.gradeLevel}
            </span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
              Kesulitan: {materialBank.difficulty}
            </span>
          </div>
          <input
            type="text"
            value={materialBank.title}
            onChange={(e) =>
              onChangeMaterialBank({ ...materialBank, title: e.target.value })
            }
            className="text-xl sm:text-2xl font-black text-slate-800 bg-transparent border-b border-dashed border-indigo-300 hover:border-indigo-500 focus:border-indigo-600 focus:outline-hidden w-full"
            title="Klik untuk mengubah judul paket"
          />
          <p className="text-xs text-slate-500 mt-1">
            Tinjau kosakata dan kalimat di bawah ini. Anda dapat mengedit, menambah, atau meminta AI melengkapinya!
          </p>
        </div>

        <div className="flex items-center gap-2 bg-indigo-50/80 px-4 py-2.5 rounded-2xl border border-indigo-200/80 shrink-0 text-xs">
          <div className="text-center px-2">
            <span className="block font-black text-lg text-indigo-900 leading-tight">
              {materialBank.vocabulary.length}
            </span>
            <span className="text-slate-500 font-semibold">Kosakata</span>
          </div>
          <div className="w-px h-8 bg-indigo-200" />
          <div className="text-center px-2">
            <span className="block font-black text-lg text-indigo-900 leading-tight">
              {materialBank.sentencePatterns.length}
            </span>
            <span className="text-slate-500 font-semibold">Pola Kalimat</span>
          </div>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('vocab')}
          className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
            activeTab === 'vocab'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Daftar Kosakata ({materialBank.vocabulary.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('patterns')}
          className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
            activeTab === 'patterns'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Pola Kalimat ({materialBank.sentencePatterns.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('sentences')}
          className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
            activeTab === 'sentences'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
          }`}
        >
          <FileCheck className="w-4 h-4" />
          <span>Contoh Kalimat ({materialBank.sampleSentences.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('grammar')}
          className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
            activeTab === 'grammar'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
          }`}
        >
          <span>💡 Catatan Tata Bahasa ({materialBank.grammarNotes.length})</span>
        </button>
      </div>

      {/* Tab 1: Vocabulary */}
      {activeTab === 'vocab' && (
        <div className="bg-white rounded-3xl p-6 shadow-sm border-2 border-slate-100 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h4 className="text-base font-bold text-slate-800">Bank Kosakata untuk Game</h4>
              <p className="text-xs text-slate-500">
                Kosakata ini akan dipakai di Quiz, Memory Match, Word Scramble, dan Speaking.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAddVocabModal(true)}
                className="px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold border border-indigo-200 flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Tambah Kosakata
              </button>

              <button
                type="button"
                onClick={handleExpandAi}
                disabled={isExpandingAi}
                className="px-4 py-2 bg-amber-400 hover:bg-amber-500 text-slate-900 rounded-xl text-xs font-extrabold shadow-xs flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
              >
                {isExpandingAi ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                    <span>Menambahkan...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-900" />
                    <span>Lengkapi +5 Kata dengan AI</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {expandError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700">
              {expandError}
            </div>
          )}

          {/* Vocabulary Grid / Table */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {materialBank.vocabulary.map((vocab) => (
              <div
                key={vocab.id}
                className="p-3.5 bg-slate-50 hover:bg-indigo-50/50 border border-slate-200 hover:border-indigo-200 rounded-2xl transition-all flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3 truncate">
                  <span className="text-2xl select-none shrink-0">{vocab.emoji || '⭐'}</span>
                  <div className="truncate">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 text-sm">{vocab.english}</span>
                      <button
                        type="button"
                        onClick={() => soundManager.speakEnglish(vocab.english)}
                        title="Dengarkan pengucapan"
                        className="p-1 text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="text-xs text-slate-600 flex items-center gap-1.5 mt-0.5">
                      <span>{vocab.indonesian}</span>
                      <span className="text-indigo-500 font-mono text-[11px]">
                        ({vocab.pronunciationHintId})
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteVocab(vocab.id)}
                  title="Hapus kosakata"
                  className="p-1.5 opacity-60 group-hover:opacity-100 hover:bg-rose-100 text-rose-500 rounded-lg transition-all cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {materialBank.vocabulary.length < 8 && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                Tip: Setidaknya 8-10 kosakata direkomendasikan agar variasi soal di 8 stasiun game lebih kaya. Klik <strong>"Lengkapi +5 Kata dengan AI"</strong> untuk menambah otomatis.
              </span>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Patterns */}
      {activeTab === 'patterns' && (
        <div className="bg-white rounded-3xl p-6 shadow-sm border-2 border-slate-100 space-y-4">
          <div>
            <h4 className="text-base font-bold text-slate-800">Pola Kalimat (Sentence Patterns)</h4>
            <p className="text-xs text-slate-500">
              Digunakan pada Kereta Kata (Sentence Builder) dan Lengkapi Kalimat.
            </p>
          </div>

          <div className="space-y-3">
            {materialBank.sentencePatterns.map((pat) => (
              <div
                key={pat.id}
                className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 inline-block px-2 py-0.5 rounded-md border border-indigo-200 mb-1">
                    {pat.pattern}
                  </div>
                  <div className="text-sm font-semibold text-slate-800">
                    Contoh: &ldquo;{pat.example}&rdquo;
                  </div>
                  <div className="text-xs text-slate-500">Arti: {pat.meaningId}</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeletePattern(pat.id)}
                  className="p-1.5 hover:bg-rose-100 text-rose-500 rounded-lg transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Quick Add Pattern */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <h5 className="text-xs font-bold text-slate-700">Tambah Pola Kalimat Baru:</h5>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Pola (misal: She is + [action-ing])"
                value={newPattern}
                onChange={(e) => setNewPattern(e.target.value)}
                className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800"
              />
              <input
                type="text"
                placeholder="Contoh (misal: She is dancing.)"
                value={newPatternExample}
                onChange={(e) => setNewPatternExample(e.target.value)}
                className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800"
              />
              <input
                type="text"
                placeholder="Arti (misal: Dia sedang menari.)"
                value={newPatternMeaning}
                onChange={(e) => setNewPatternMeaning(e.target.value)}
                className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800"
              />
            </div>
            <button
              type="button"
              onClick={handleAddPattern}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Tambah Pola
            </button>
          </div>
        </div>
      )}

      {/* Tab 3: Sample Sentences */}
      {activeTab === 'sentences' && (
        <div className="bg-white rounded-3xl p-6 shadow-sm border-2 border-slate-100 space-y-4">
          <div>
            <h4 className="text-base font-bold text-slate-800">Contoh Kalimat</h4>
            <p className="text-xs text-slate-500">
              Digunakan pada Game Speaking, Listening, dan Penyelam Detektif.
            </p>
          </div>

          <div className="space-y-2.5">
            {materialBank.sampleSentences.map((s) => (
              <div
                key={s.id}
                className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2 truncate">
                  <button
                    type="button"
                    onClick={() => soundManager.speakEnglish(s.english)}
                    className="p-1 text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                  <div>
                    <span className="font-semibold text-slate-800 text-sm">{s.english}</span>
                    <span className="text-xs text-slate-500 ml-2">({s.meaningId})</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteSentence(s.id)}
                  className="p-1.5 hover:bg-rose-100 text-rose-500 rounded-lg transition-colors cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Quick Add Sentence */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
            <h5 className="text-xs font-bold text-slate-700">Tambah Contoh Kalimat:</h5>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Kalimat Inggris (misal: The cat can climb.)"
                value={newSentenceEng}
                onChange={(e) => setNewSentenceEng(e.target.value)}
                className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800"
              />
              <input
                type="text"
                placeholder="Arti Indonesia (misal: Kucing itu bisa memanjat.)"
                value={newSentenceMeaning}
                onChange={(e) => setNewSentenceMeaning(e.target.value)}
                className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800"
              />
            </div>
            <button
              type="button"
              onClick={handleAddSentence}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Tambah Kalimat
            </button>
          </div>
        </div>
      )}

      {/* Tab 4: Grammar Notes */}
      {activeTab === 'grammar' && (
        <div className="bg-white rounded-3xl p-6 shadow-sm border-2 border-slate-100 space-y-4">
          <div>
            <h4 className="text-base font-bold text-slate-800">Catatan Tata Bahasa Ramah Anak</h4>
            <p className="text-xs text-slate-500">
              Digunakan untuk penjelasan saat anak menjawab salah di game Pip Quiz & Penyelam Detektif.
            </p>
          </div>

          <div className="space-y-2">
            {materialBank.grammarNotes.map((note, idx) => (
              <div
                key={idx}
                className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-2xl flex items-center justify-between gap-3 text-xs text-amber-950 font-medium"
              >
                <span>💡 {note}</span>
                <button
                  type="button"
                  onClick={() => handleDeleteGrammar(idx)}
                  className="p-1 hover:bg-rose-100 text-rose-500 rounded-lg transition-colors cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal: Tambah Kosakata Manual */}
      {showAddVocabModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border-4 border-indigo-100 space-y-4">
            <h4 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Plus className="w-5 h-5 text-indigo-600" />
              Tambah Kosakata Baru
            </h4>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Kata Bahasa Inggris:
                </label>
                <input
                  type="text"
                  placeholder="misal: butterfly"
                  value={newEnglish}
                  onChange={(e) => setNewEnglish(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Arti Bahasa Indonesia:
                </label>
                <input
                  type="text"
                  placeholder="misal: kupu-kupu"
                  value={newIndonesian}
                  onChange={(e) => setNewIndonesian(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Cara Baca (Indonesia):
                  </label>
                  <input
                    type="text"
                    placeholder="misal: baterflai"
                    value={newPronunciation}
                    onChange={(e) => setNewPronunciation(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Emoji:
                  </label>
                  <input
                    type="text"
                    placeholder="🦋"
                    value={newEmoji}
                    onChange={(e) => setNewEmoji(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-center text-lg"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddVocabModal(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleAddVocab}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Simpan Kosakata
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-200">
        <button
          type="button"
          onClick={onBack}
          className="w-full sm:w-auto px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Langkah 1
        </button>

        <button
          type="button"
          onClick={onNext}
          className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-base font-extrabold shadow-lg shadow-indigo-200 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-3"
        >
          <span>Lanjut: Buat 8 Game Otomatis (80 Soal)</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
