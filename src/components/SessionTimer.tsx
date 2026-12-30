import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Clock } from 'lucide-react';

interface SessionTimerProps {
  initialSeconds?: number; // default 60 * 60 = 3600 (60 mins)
  activeGameId?: number | null;
}

export const SessionTimer: React.FC<SessionTimerProps> = ({
  initialSeconds = 3600,
  activeGameId,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(true);

  useEffect(() => {
    let timer: any = null;
    if (isRunning && secondsLeft > 0) {
      timer = setInterval(() => {
        setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isRunning, secondsLeft]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const elapsedMinutes = Math.floor((initialSeconds - secondsLeft) / 60);

  const resetTimer = () => {
    setSecondsLeft(initialSeconds);
    setIsRunning(false);
  };

  return (
    <div className="bg-sky-100/90 border border-sky-200 rounded-2xl px-3 py-2 flex items-center justify-between gap-3 text-xs text-sky-950 shadow-2xs">
      <div className="flex items-center gap-2">
        <Clock size={16} className="text-sky-600 shrink-0" />
        <div>
          <span className="font-bold font-mono text-sm text-sky-900">
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </span>
          <span className="text-[11px] text-sky-700 ml-1.5 hidden sm:inline">
            (Sisa waktu sesi les)
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        {activeGameId && (
          <span className="hidden md:inline text-[11px] bg-sky-200/80 px-2 py-0.5 rounded-full font-medium text-sky-800">
            Saran: ~7 menit/game
          </span>
        )}
        <button
          type="button"
          onClick={() => setIsRunning(!isRunning)}
          title={isRunning ? 'Jeda Timer' : 'Lanjutkan Timer'}
          className="p-1 rounded-lg bg-white hover:bg-sky-50 text-sky-800 border border-sky-300 shadow-2xs cursor-pointer active:scale-95"
        >
          {isRunning ? <Pause size={14} /> : <Play size={14} />}
        </button>
        <button
          type="button"
          onClick={resetTimer}
          title="Reset Timer 60 Menit"
          className="p-1 rounded-lg bg-white hover:bg-sky-50 text-sky-800 border border-sky-300 shadow-2xs cursor-pointer active:scale-95"
        >
          <RotateCcw size={14} />
        </button>
      </div>
    </div>
  );
};
