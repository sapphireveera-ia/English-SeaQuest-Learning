import React from 'react';
import { Trophy, ChevronRight, Plus } from 'lucide-react';
import { Team } from '../types/game';

interface TeamScoreboardProps {
  teams: Team[];
  activeTeamIndex: number;
  onSelectTeam: (index: number) => void;
  onAddScore: (teamIndex: number, delta: number) => void;
  onNextTurn: () => void;
}

export const TeamScoreboard: React.FC<TeamScoreboardProps> = ({
  teams,
  activeTeamIndex,
  onSelectTeam,
  onAddScore,
  onNextTurn,
}) => {
  return (
    <div className="bg-white/95 rounded-3xl border-3 border-indigo-200 p-4 sm:p-5 shadow-lg max-w-5xl mx-auto mb-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-indigo-100">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-amber-400 border-2 border-amber-500 flex items-center justify-center text-xl shadow-xs">
            🏆
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-indigo-950 flex items-center gap-2">
              Papan Skor Kelas & Tim (Layar Proyektor)
            </h2>
            <p className="text-xs text-indigo-700 font-medium">
              Giliran menjawab: <span className="font-extrabold underline">{teams[activeTeamIndex]?.name}</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onNextTurn}
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold text-sm shadow-md active:translate-y-0.5 cursor-pointer"
        >
          <span>Ganti Giliran Tim</span>
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Grid of Teams */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {teams.map((team, idx) => {
          const isActive = idx === activeTeamIndex;
          return (
            <div
              key={team.id}
              onClick={() => onSelectTeam(idx)}
              className={`relative rounded-2xl p-3 sm:p-4 border-3 transition-all cursor-pointer select-none ${
                team.bgColor
              } ${team.borderColor} ${
                isActive
                  ? 'ring-4 ring-indigo-500 ring-offset-2 scale-102 shadow-md'
                  : 'opacity-85 hover:opacity-100 hover:scale-101'
              }`}
            >
              {isActive && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full shadow-xs whitespace-nowrap">
                  🎯 GILIRAN
                </span>
              )}

              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-2xl sm:text-3xl">{team.avatar}</span>
                <span className="text-xl sm:text-2xl font-black font-mono text-slate-800">
                  {team.score}
                </span>
              </div>

              <div className="font-bold text-sm sm:text-base text-slate-900 truncate">
                {team.name}
              </div>

              {/* Quick Point Adjust Buttons for Teacher */}
              <div className="mt-3 flex items-center justify-between gap-1 pt-2 border-t border-black/10">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddScore(idx, 10);
                  }}
                  title="Tambah 10 poin"
                  className="flex-1 py-1 bg-white hover:bg-emerald-50 text-emerald-700 font-black rounded-lg border border-emerald-300 text-xs shadow-2xs flex items-center justify-center gap-0.5 active:scale-95"
                >
                  <Plus size={12} />
                  <span>10</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddScore(idx, 5);
                  }}
                  title="Tambah 5 poin bonus"
                  className="flex-1 py-1 bg-white hover:bg-amber-50 text-amber-700 font-black rounded-lg border border-amber-300 text-xs shadow-2xs flex items-center justify-center gap-0.5 active:scale-95"
                >
                  <Plus size={12} />
                  <span>5</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
