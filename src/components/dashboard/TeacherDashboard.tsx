import React, { useState, useRef } from 'react';
import { GamePackage } from '../../types/gamePackage';
import { Pip } from '../Pip';
import { soundManager } from '../../utils/audio';
import {
  Plus,
  Play,
  BookOpen,
  Settings,
  HelpCircle,
  Download,
  Upload,
  Trash2,
  Edit2,
  Calendar,
  Sparkles,
  Award,
  Volume2,
  VolumeX,
  Search,
  CheckCircle2,
} from 'lucide-react';
import { BRAND, OCEAN_GAMES } from '../../config/brand';

interface TeacherDashboardProps {
  packages: GamePackage[];
  onSelectPackageToPlay: (pkg: GamePackage) => void;
  onCreateNewPackage: () => void;
  onEditPackage: (pkg: GamePackage) => void;
  onDeletePackage: (id: string) => void;
  onImportPackage: (pkg: GamePackage) => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  packages,
  onSelectPackageToPlay,
  onCreateNewPackage,
  onEditPackage,
  onDeletePackage,
  onImportPackage,
  onOpenSettings,
  onOpenHelp,
  soundEnabled,
  onToggleSound,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState<string>('all');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportPackage = (pkg: GamePackage) => {
    soundManager.playClick();
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(pkg, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    const sanitizedTitle = pkg.title
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '_')
      .slice(0, 30);
    downloadAnchor.setAttribute('download', `seaquest_paket_${sanitizedTitle}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed: GamePackage = JSON.parse(text);
        if (!parsed.title || !parsed.games) {
          alert('Format file JSON paket game tidak valid.');
          return;
        }
        parsed.id = `pkg_imported_${Date.now()}`;
        parsed.createdAt = new Date().toISOString();
        onImportPackage(parsed);
        soundManager.playCorrect();
      } catch (err: any) {
        alert('Gagal mengimpor file: ' + err.message);
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  const filteredPackages = packages.filter((pkg) => {
    const matchSearch =
      pkg.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pkg.gradeLevel.toLowerCase().includes(searchQuery.toLowerCase());
    const matchDiff =
      filterDifficulty === 'all' || pkg.difficulty === filterDifficulty;
    return matchSearch && matchDiff;
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#BFE6FF]/40 via-white to-[#D5F5F3]/30 text-[#1F4E6B] flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-sky-100 shadow-xs px-4 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#8ECDF5] to-[#9BE8E4] border-2 border-[#6FD3CF] flex items-center justify-center text-2xl shadow-xs">
              🐧
            </div>
            <div>
              <div className="text-xl font-black text-[#1F4E6B] tracking-tight flex items-center gap-2">
                {BRAND.APP_NAME}
                <span className="text-xs bg-[#BFE6FF] text-[#1F4E6B] font-extrabold px-2.5 py-0.5 rounded-full border border-[#8ECDF5]">
                  Untuk Guru SD
                </span>
              </div>
              <p className="text-xs text-slate-500 font-semibold">
                {BRAND.TAGLINE}
              </p>
            </div>
          </div>

          {/* Quick Settings & Help */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleSound}
              className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                soundEnabled
                  ? 'bg-sky-50 text-[#1F4E6B] border-sky-200 hover:bg-sky-100'
                  : 'bg-slate-100 text-slate-400 border-slate-200'
              }`}
              title={soundEnabled ? 'Matikan Suara' : 'Nyalakan Suara'}
            >
              {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={onOpenHelp}
              className="px-3.5 py-2.5 bg-[#BFE6FF]/60 hover:bg-[#BFE6FF] text-[#1F4E6B] border border-[#8ECDF5] rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Panduan Guru</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="p-2.5 bg-slate-100 hover:bg-slate-200 text-[#1F4E6B] rounded-xl transition-all cursor-pointer"
              title="Pengaturan"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 space-y-8">
        {/* Ocean Hero Section */}
        <div className="bg-gradient-to-r from-[#8ECDF5] via-[#9BE8E4] to-[#BFE6FF] rounded-3xl p-6 sm:p-10 text-[#1F4E6B] shadow-lg relative overflow-hidden border-2 border-white/60">
          <div className="absolute top-2 right-12 text-6xl opacity-35 select-none pointer-events-none animate-bubble-float">
            🫧
          </div>
          <div className="absolute bottom-2 left-24 text-5xl opacity-30 select-none pointer-events-none animate-bubble-float">
            🐟
          </div>
          <div className="absolute top-6 right-1/4 text-3xl opacity-40 select-none pointer-events-none">
            ✨
          </div>

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-5 text-center md:text-left">
              <Pip size="lg" mood="cheering" className="shrink-0 drop-shadow-md" />
              <div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight">
                  Halo Guru Hebat! 🐧🌊
                </h1>
                <p className="text-[#1F4E6B]/90 text-sm sm:text-base font-semibold mt-1.5 max-w-xl leading-relaxed">
                  Unggah materi apa saja atau ketik topik, lalu <strong>Pip si penguin penjelajah</strong> otomatis menyusun <strong>8 zona game dengan 80 soal</strong> yang siap dimainkan murid di laptop, tablet, atau proyektor!
                </p>
              </div>
            </div>

            <div className="shrink-0 w-full md:w-auto">
              <button
                type="button"
                onClick={onCreateNewPackage}
                className="w-full md:w-auto px-8 py-5 bg-[#FFE9A8] hover:bg-[#FFDF80] text-[#1F4E6B] font-black text-lg rounded-2xl shadow-xl shadow-amber-950/10 hover:shadow-2xl hover:-translate-y-1 active:translate-y-0 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-3 border-2 border-[#E5C358]"
              >
                <Plus className="w-6 h-6 stroke-[3]" />
                <span>Buat Paket Game Baru</span>
              </button>
            </div>
          </div>
        </div>

        {/* 3 Main Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1: Buat Paket Baru */}
          <div
            onClick={onCreateNewPackage}
            className="p-6 bg-white rounded-3xl border-2 border-[#8ECDF5] hover:border-[#6FD3CF] shadow-xs hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#BFE6FF] text-[#1F4E6B] flex items-center justify-center text-2xl group-hover:scale-110 transition-transform mb-3">
                ➕
              </div>
              <h3 className="text-lg font-black text-[#1F4E6B] group-hover:text-[#6FD3CF] transition-colors">
                Buat Paket Game Baru
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Wizard 4 langkah: Unggah file materi (PDF/Foto/Word) atau ketik topik, AI langsung buatkan 80 soal bertema laut!
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-black text-[#6FD3CF]">
              <span>Mulai Generator Pip</span>
              <span>&rarr;</span>
            </div>
          </div>

          {/* Card 2: Paket Game Saya */}
          <div
            onClick={() => {
              const el = document.getElementById('paket-game-section');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="p-6 bg-white rounded-3xl border-2 border-sky-100 hover:border-sky-300 shadow-xs hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-sky-100 text-[#1F4E6B] flex items-center justify-center text-2xl group-hover:scale-110 transition-transform mb-3">
                📚
              </div>
              <h3 className="text-lg font-black text-[#1F4E6B] group-hover:text-sky-600 transition-colors">
                Paket Game Saya ({packages.length})
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Koleksi paket petualangan laut yang sudah Anda simpan. Siap dimainkan, diedit, atau diekspor ke file JSON.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-black text-sky-700">
              <span>Lihat Semua Paket</span>
              <span>&rarr;</span>
            </div>
          </div>

          {/* Card 3: Mainkan Paket Contoh */}
          {packages.length > 0 && (
            <div
              onClick={() => onSelectPackageToPlay(packages[0])}
              className="p-6 bg-gradient-to-br from-[#EBF7FF] to-[#D5F5F3] rounded-3xl border-2 border-[#9BE8E4] hover:border-[#6FD3CF] shadow-xs hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#9BE8E4] text-[#1F4E6B] flex items-center justify-center text-2xl group-hover:scale-110 transition-transform mb-3">
                  ▶️
                </div>
                <h3 className="text-lg font-black text-[#1F4E6B] group-hover:text-[#6FD3CF] transition-colors">
                  Mainkan Paket Contoh
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Langsung uji coba 8 zona petualangan lengkap bersama Pip: Can You Do It, Daily Routines, & Where Are You!
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-sky-200/60 flex items-center justify-between text-xs font-black text-[#1F4E6B]">
                <span>Mulai Menyelam Sekarang</span>
                <span>&rarr;</span>
              </div>
            </div>
          )}
        </div>

        {/* Section: Paket Game Saya */}
        <section id="paket-game-section" className="space-y-4 pt-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-black text-[#1F4E6B] flex items-center gap-2">
                <span>📚</span> Paket Game Saya
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Pilih paket game untuk dimainkan di kelas atau buat paket baru
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              {/* Import button */}
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleImportFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2.5 bg-white hover:bg-slate-50 text-[#1F4E6B] border border-sky-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Impor Paket (.json)</span>
              </button>

              <button
                type="button"
                onClick={onCreateNewPackage}
                className="px-4 py-2.5 bg-[#6FD3CF] hover:bg-[#52C5C1] text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>Buat Baru</span>
              </button>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="bg-white rounded-2xl p-3 border border-sky-100 flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari judul materi, topik, atau kelas..."
                className="w-full pl-9 pr-4 py-2 text-xs bg-sky-50/50 border border-sky-200 rounded-xl text-[#1F4E6B] placeholder-slate-400 focus:outline-hidden focus:border-[#6FD3CF]"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 text-xs">
              <span className="text-slate-500 font-semibold">Tingkat:</span>
              <select
                value={filterDifficulty}
                onChange={(e) => setFilterDifficulty(e.target.value)}
                className="px-3 py-2 bg-sky-50/50 border border-sky-200 rounded-xl text-xs font-bold text-[#1F4E6B] focus:outline-hidden"
              >
                <option value="all">Semua Kesulitan</option>
                <option value="Mudah">Mudah</option>
                <option value="Sedang">Sedang</option>
                <option value="Menantang">Menantang</option>
              </select>
            </div>
          </div>

          {/* Package Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredPackages.map((pkg) => (
              <div
                key={pkg.id}
                className="bg-white rounded-3xl border-2 border-sky-100 hover:border-[#6FD3CF] shadow-xs hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group"
              >
                <div className="p-6 space-y-4">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#BFE6FF] text-[#1F4E6B] border border-[#8ECDF5]">
                        {pkg.gradeLevel}
                      </span>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFE9A8] text-amber-900 border border-[#E5C358]">
                        {pkg.difficulty}
                      </span>
                      {pkg.isBuiltIn && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#C9F2DD] text-emerald-800">
                          Bawaan Pip
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Stats */}
                  <div>
                    <h3 className="text-lg font-black text-[#1F4E6B] leading-snug line-clamp-2">
                      {pkg.title}
                    </h3>
                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-2 font-semibold">
                      <span>{pkg.materialBank?.vocabulary?.length || 0} Kosakata</span>
                      <span>&bull;</span>
                      <span className="text-emerald-700 font-bold">8 Game (80 Soal)</span>
                    </div>
                  </div>

                  {/* 8 Ocean Game Station Badges */}
                  <div className="pt-2">
                    <div className="grid grid-cols-4 gap-1.5 text-center text-xs">
                      {OCEAN_GAMES.map((g) => (
                        <div
                          key={g.id}
                          className="p-1.5 rounded-xl bg-sky-50 text-[#1F4E6B] border border-sky-100 font-semibold truncate"
                          title={g.name}
                        >
                          <span className="block text-sm">{g.icon}</span>
                          <span className="text-[10px] font-extrabold truncate block">
                            {g.shortName}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="px-6 py-4 bg-sky-50/50 border-t border-sky-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectPackageToPlay(pkg)}
                    className="flex-1 py-3 px-4 bg-[#6FD3CF] hover:bg-[#52C5C1] active:scale-95 text-white font-black text-sm rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer btn-bouncy"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Mainkan</span>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEditPackage(pkg)}
                      title="Edit materi dan soal"
                      className="p-2.5 hover:bg-sky-100 text-slate-600 hover:text-[#1F4E6B] rounded-xl transition-colors cursor-pointer"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleExportPackage(pkg)}
                      title="Unduh file paket JSON"
                      className="p-2.5 hover:bg-sky-100 text-slate-600 hover:text-[#1F4E6B] rounded-xl transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                    </button>

                    {!pkg.isBuiltIn && (
                      <button
                        type="button"
                        onClick={() => {
                          if (deleteConfirmId === pkg.id) {
                            onDeletePackage(pkg.id);
                            setDeleteConfirmId(null);
                          } else {
                            setDeleteConfirmId(pkg.id);
                          }
                        }}
                        title={deleteConfirmId === pkg.id ? 'Klik sekali lagi untuk menghapus' : 'Hapus paket'}
                        className={`p-2.5 rounded-xl transition-colors cursor-pointer ${
                          deleteConfirmId === pkg.id
                            ? 'bg-rose-600 text-white animate-pulse'
                            : 'hover:bg-rose-100 text-slate-400 hover:text-rose-600'
                        }`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredPackages.length === 0 && (
            <div className="p-12 text-center bg-white rounded-3xl border-2 border-dashed border-sky-200">
              <Pip size="md" mood="thinking" className="mx-auto mb-3" />
              <h3 className="text-base font-bold text-[#1F4E6B]">Tidak ada paket yang cocok</h3>
              <p className="text-xs text-slate-400 mt-1">
                Coba ubah kata kunci pencarian atau buat paket petualangan laut baru bersama Pip!
              </p>
              <button
                type="button"
                onClick={onCreateNewPackage}
                className="mt-4 px-5 py-2.5 bg-[#6FD3CF] hover:bg-[#52C5C1] text-white rounded-xl text-xs font-black transition-all cursor-pointer inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4 stroke-[3]" /> Buat Paket Game Baru
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
