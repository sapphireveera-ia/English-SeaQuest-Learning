import React, { useState, useRef } from 'react';
import {
  Upload,
  FileText,
  Image as ImageIcon,
  FileCode,
  Sparkles,
  Trash2,
  AlertCircle,
  HelpCircle,
  CheckCircle2,
} from 'lucide-react';
import { parseUploadedFile, ParsedFileInput } from '../../utils/documentParser';
import { Pip } from '../Pip';

interface WizardStep1InputProps {
  initialTopic: string;
  initialText: string;
  initialGrade: string;
  initialDifficulty: 'Mudah' | 'Sedang' | 'Menantang';
  initialTeacherNotes: string;
  onSubmit: (params: {
    text: string;
    topic: string;
    gradeLevel: string;
    difficulty: 'Mudah' | 'Sedang' | 'Menantang';
    teacherNotes: string;
    files: { mimeType: string; data: string; name: string }[];
  }) => void;
  onUseInstantFallback?: (params: {
    topic: string;
    text: string;
    gradeLevel: string;
    difficulty: 'Mudah' | 'Sedang' | 'Menantang';
    teacherNotes: string;
  }) => void;
  isLoading: boolean;
  errorMessage?: string | null;
}

const QUICK_TOPICS = [
  { label: 'Animals (Hewan)', emoji: '🦁' },
  { label: 'Fruits & Vegetables', emoji: '🍎' },
  { label: 'My Family', emoji: '👨‍👩‍👧' },
  { label: 'Daily Routines', emoji: '⏰' },
  { label: 'Colors & Shapes', emoji: '🎨' },
  { label: 'School & Classroom', emoji: '🏫' },
  { label: 'Hobbies & Sports', emoji: '⚽' },
  { label: 'Transportation', emoji: '🚗' },
];

export const WizardStep1Input: React.FC<WizardStep1InputProps> = ({
  initialTopic,
  initialText,
  initialGrade,
  initialDifficulty,
  initialTeacherNotes,
  onSubmit,
  onUseInstantFallback,
  isLoading,
  errorMessage,
}) => {
  const [topic, setTopic] = useState(initialTopic);
  const [text, setText] = useState(initialText);
  const [gradeLevel, setGradeLevel] = useState(initialGrade || 'Kelas 3 SD');
  const [difficulty, setDifficulty] = useState<'Mudah' | 'Sedang' | 'Menantang'>(
    initialDifficulty || 'Sedang'
  );
  const [teacherNotes, setTeacherNotes] = useState(initialTeacherNotes);

  const [uploadedFiles, setUploadedFiles] = useState<ParsedFileInput[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setParseError(null);
    const files = e.target.files;
    if (!files || files.length === 0) return;

    try {
      const parsedList: ParsedFileInput[] = [];
      for (let i = 0; i < files.length; i++) {
        const item = files[i];
        const parsed = await parseUploadedFile(item);
        parsedList.push(parsed);
      }
      setUploadedFiles((prev) => [...prev, ...parsedList]);
    } catch (err: any) {
      setParseError(err.message || 'Gagal membaca file.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() && !text.trim() && uploadedFiles.length === 0) {
      setParseError('Mohon masukkan topik, tempel teks materi, atau unggah file dokumen/gambar.');
      return;
    }

    // Extract text from text/docx files
    const docTexts = uploadedFiles
      .filter((f) => f.type === 'text' && f.textContent)
      .map((f) => `[File: ${f.name}]\n${f.textContent}`)
      .join('\n\n');

    const combinedText = [text, docTexts].filter(Boolean).join('\n\n');

    // Extract image & pdf files for multimodal gemini
    const multimodalFiles = uploadedFiles
      .filter((f) => (f.type === 'image' || f.type === 'pdf') && f.base64Data)
      .map((f) => ({
        mimeType: f.mimeType,
        data: f.base64Data!,
        name: f.name,
      }));

    onSubmit({
      text: combinedText,
      topic,
      gradeLevel,
      difficulty,
      teacherNotes,
      files: multimodalFiles,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 animate-fadeIn">
      {/* Section 1: Sumber Materi */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border-2 border-sky-100 space-y-6">
        <div>
          <h3 className="text-lg font-bold text-sky-950 flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center text-sm font-black">
              1
            </span>
            Masukkan Materi Pelajaran
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Anda bisa mengetik topik, menempel teks materi, atau mengunggah file (PDF, Foto Buku, Word docx).
          </p>
        </div>

        {/* Quick Topics */}
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-2">
            Pilih Cepat Topik Populer (atau ketik topik Anda sendiri):
          </label>
          <div className="flex flex-wrap gap-2">
            {QUICK_TOPICS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => setTopic(item.label)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  topic === item.label
                    ? 'bg-amber-400 text-slate-900 shadow-xs ring-2 ring-amber-300'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                <span>{item.emoji}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <div className="mt-3">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Atau ketik topik sendiri, contoh: At the Supermarket, Parts of Body, Jobs & Professions..."
              className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-sky-500 focus:bg-white transition-all font-medium"
            />
          </div>
        </div>

        {/* File Upload Area */}
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-2">
            Unggah Dokumen atau Foto Materi (PDF, JPG, PNG, DOCX, TXT):
          </label>
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-sky-300 hover:border-sky-500 bg-sky-50/50 hover:bg-sky-50 rounded-2xl p-6 text-center cursor-pointer transition-all group"
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.png,.jpg,.jpeg,.webp,.docx,.txt"
              onChange={handleFileUpload}
              className="hidden"
            />
            <div className="w-12 h-12 mx-auto rounded-2xl bg-white shadow-xs group-hover:scale-110 text-sky-600 flex items-center justify-center transition-transform mb-3">
              <Upload className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-sky-950">
              Klik untuk pilih file atau seret ke sini
            </p>
            <p className="text-xs text-sky-700/80 mt-1">
              Bisa foto halaman buku cetak siswa, silabus, atau rangkuman materi dari guru
            </p>
          </div>

          {/* Uploaded Files List */}
          {uploadedFiles.length > 0 && (
            <div className="mt-3 space-y-2">
              <span className="text-xs font-bold text-slate-600">File Terpilih ({uploadedFiles.length}):</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {uploadedFiles.map((file, idx) => (
                  <div
                    key={`${file.name}_${idx}`}
                    className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  >
                    <div className="flex items-center gap-2 truncate">
                      {file.type === 'image' && <ImageIcon className="w-4 h-4 text-emerald-600 shrink-0" />}
                      {file.type === 'pdf' && <FileText className="w-4 h-4 text-rose-600 shrink-0" />}
                      {file.type === 'text' && <FileCode className="w-4 h-4 text-sky-600 shrink-0" />}
                      <span className="font-semibold text-slate-700 truncate">{file.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveFile(idx)}
                      className="p-1 hover:bg-rose-100 text-rose-500 rounded-lg transition-colors cursor-pointer shrink-0 ml-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Text Paste Area */}
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-2">
            Atau Tempel Teks Materi Langsung:
          </label>
          <textarea
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Contoh: Kosakata: apple, banana, orange. Pola: I like apples. I do not like bananas. Do you like fruit? Yes, I do."
            className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-sky-500 focus:bg-white transition-all font-medium resize-y"
          />
        </div>
      </div>

      {/* Section 2: Sasaran & Pengaturan Tingkat */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border-2 border-sky-100 space-y-6">
        <div>
          <h3 className="text-lg font-bold text-sky-950 flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center text-sm font-black">
              2
            </span>
            Sasaran & Tingkat Murid
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            AI akan menyesuaikan kosakata dan struktur kalimat agar pas dengan usia anak.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              Jenjang / Kelas:
            </label>
            <select
              value={gradeLevel}
              onChange={(e) => setGradeLevel(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm font-semibold text-slate-800 focus:outline-hidden focus:border-sky-500 focus:bg-white transition-all cursor-pointer"
            >
              <option value="Kelas 1-2 SD (Usia 6-8 tahun)">Kelas 1-2 SD (Usia 6-8 tahun)</option>
              <option value="Kelas 3 SD (Usia 8-9 tahun)">Kelas 3 SD (Usia 8-9 tahun) - Standar</option>
              <option value="Kelas 4 SD (Usia 9-10 tahun)">Kelas 4 SD (Usia 9-10 tahun)</option>
              <option value="Kelas 5-6 SD (Usia 10-12 tahun)">Kelas 5-6 SD (Usia 10-12 tahun)</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">
              Tingkat Kesulitan Soal:
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['Mudah', 'Sedang', 'Menantang'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDifficulty(lvl)}
                  className={`py-3 rounded-2xl text-xs font-bold border-2 transition-all cursor-pointer ${
                    difficulty === lvl
                      ? 'bg-amber-400 border-amber-500 text-slate-900 shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1.5">
            Catatan Khusus dari Guru (Opsional):
          </label>
          <input
            type="text"
            value={teacherNotes}
            onChange={(e) => setTeacherNotes(e.target.value)}
            placeholder="Misal: 'Fokuskan pada kata kerja aksi' atau 'Sertakan pola kalimat tanya Can you...?'"
            className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-2xl text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-sky-500 focus:bg-white transition-all font-medium"
          />
        </div>
      </div>

      {/* Error Message & Fast Recovery Option if any */}
      {(parseError || errorMessage) && (
        <div className="p-5 bg-amber-50 border-2 border-amber-300 rounded-3xl space-y-3 animate-fadeIn shadow-xs">
          <div className="flex items-start gap-3 text-sm text-amber-950">
            <AlertCircle className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
            <div>
              <p className="font-black text-sm">Status Pemrosesan Materi:</p>
              <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                {parseError || errorMessage}
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-amber-200/70 flex flex-wrap gap-2.5 items-center">
            <span className="text-xs font-bold text-amber-900">Solusi Instan:</span>
            <button
              type="button"
              onClick={() => {
                onUseInstantFallback?.({
                  topic: topic || 'Materi Bahasa Inggris',
                  text,
                  gradeLevel,
                  difficulty,
                  teacherNotes,
                });
              }}
              className="px-4 py-2.5 bg-[#6FD3CF] hover:bg-[#52C5C1] text-white text-xs font-black rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5 transition-all active:scale-95"
            >
              <span>⚡ Lanjut Cepat (Gunakan Bank Materi Cerdas Otomatis)</span>
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isLoading}
              className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-bold rounded-xl cursor-pointer transition-all active:scale-95 disabled:opacity-50"
            >
              <span>🔄 Coba Analisis AI Lagi</span>
            </button>
          </div>
        </div>
      )}

      {/* Action Submit Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <Pip size="sm" mood="thinking" showSpeechBubble={false} />
          <span className="font-semibold text-[#1F4E6B]">
            Pip siap menyelam membaca materi dan menyusun Bank Materi ramah anak!
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => {
              onUseInstantFallback?.({
                topic: topic || 'Materi Bahasa Inggris',
                text,
                gradeLevel,
                difficulty,
                teacherNotes,
              });
            }}
            className="px-5 py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2"
            title="Lanjut langsung ke Bank Materi tanpa menunggu AI"
          >
            <span>⚡ Lanjut Cepat / Manual</span>
          </button>

          <button
            type="submit"
            disabled={isLoading}
            className="px-8 py-4 bg-[#6FD3CF] hover:bg-[#52C5C1] text-white rounded-2xl text-base font-black shadow-lg shadow-[#6FD3CF]/30 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed btn-bouncy"
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin" />
                <span>Pip sedang menyelam menganalisis materi... 🌊</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Analisis Materi & Buat Bank Materi ✨</span>
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
};
