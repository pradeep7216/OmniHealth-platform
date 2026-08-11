import React, { useState, useEffect } from 'react';
import { Droplet, Plus, RefreshCw } from 'lucide-react';

export default function HydrationTracker() {
  const targetMl = 4000;
  const [intakeMl, setIntakeMl] = useState(() => {
    const savedDate = localStorage.getItem('hydration_date');
    const today = new Date().toISOString().split('T')[0];
    if (savedDate === today) {
      const saved = localStorage.getItem('hydration_ml');
      return saved !== null ? Number(saved) : 0;
    }
    return 0;
  });

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    localStorage.setItem('hydration_date', today);
    localStorage.setItem('hydration_ml', intakeMl);
  }, [intakeMl]);

  const addIntake = (amount) => {
    setIntakeMl((prev) => Math.min(prev + amount, 6000));
  };

  const resetIntake = () => {
    setIntakeMl(0);
  };

  const percentage = Math.min(Math.round((intakeMl / targetMl) * 100), 100);

  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-700/60 space-y-4 w-full bg-[#0b1329] shadow-xl text-white">
      {/* Header matching Medicine Schedules style */}
      <div className="flex items-center justify-between gap-2 flex-wrap sm:flex-nowrap">
        <div className="flex items-center space-x-2 shrink-0">
          <Droplet className="h-5 w-5 text-sky-400 fill-current" />
          <h3 className="text-sm font-extrabold text-white">Hydration Tracker</h3>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <span className="bg-[#1e293b] text-sky-300 border border-slate-700 text-xs font-extrabold px-3 py-1.5 rounded-full shadow-sm">
            4.0L Target
          </span>
          <button
            onClick={resetIntake}
            type="button"
            className="p-1.5 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors cursor-pointer"
            title="Reset Daily Log"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Inner Card matching Medicine Schedule card inner box */}
      <div className="bg-[#0f172a] p-4 rounded-2xl border border-slate-700/60 space-y-3.5 text-xs text-white">
        <div className="flex items-center justify-between gap-4">
          {/* Activity Ring */}
          <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-slate-800"
                strokeWidth="4"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-sky-400 transition-all duration-500 ease-out"
                strokeDasharray={`${percentage}, 100`}
                strokeWidth="4"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute text-center">
              <span className="text-[11px] font-black text-white">{percentage}%</span>
            </div>
          </div>

          {/* Intake Stats */}
          <div className="flex-1">
            <div className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Daily Hydration Log</div>
            <div className="text-base font-extrabold text-white leading-tight">
              {intakeMl} <span className="text-[11px] text-slate-400 font-bold">/ {targetMl} mL</span>
            </div>
            <div className="text-[10px] text-sky-400 font-extrabold mt-0.5">
              {intakeMl >= targetMl ? '🎉 Daily Target Achieved!' : `${targetMl - intakeMl} mL remaining today`}
            </div>
          </div>
        </div>

        {/* Quick Log Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <button
            onClick={() => addIntake(250)}
            type="button"
            className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full bg-[#0284c7] hover:bg-[#0369a1] text-white font-extrabold text-xs shadow-md hover:shadow-sky-500/20 active:scale-95 transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 shrink-0 stroke-[3] text-white" />
            <span className="whitespace-nowrap text-white font-extrabold">+250 mL Glass</span>
          </button>
          <button
            onClick={() => addIntake(500)}
            type="button"
            className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full bg-[#0284c7] hover:bg-[#0369a1] text-white font-extrabold text-xs shadow-md hover:shadow-sky-500/20 active:scale-95 transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 shrink-0 stroke-[3] text-white" />
            <span className="whitespace-nowrap text-white font-extrabold">+500 mL Bottle</span>
          </button>
        </div>
      </div>
    </div>
  );
}
