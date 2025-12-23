import React from 'react';

interface TimerSelectorProps {
  value: number;
  onChange: (value: number) => void;
}

export const TimerSelector = ({ value, onChange }: TimerSelectorProps) => {
  const presets = [5, 10, 30, 60];

  return (
    <div className="flex flex-col gap-3">
      {/* Visual Slider Track */}
      <div className="h-12 bg-slate-800 rounded-xl relative flex items-center px-4 overflow-hidden group">
        <input
          type="range"
          min="1"
          max="60"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />
        <div 
          className="absolute left-0 top-0 bottom-0 bg-blue-500/20 transition-all duration-100"
          style={{ width: `${(value / 60) * 100}%` }}
        />
        <div 
            className="w-1.5 h-6 bg-blue-500 rounded-full absolute transition-all duration-100 shadow-[0_0_15px_rgba(59,130,246,0.5)]"
            style={{ left: `calc(${(value / 60) * 100}% - 6px)` }}
        />
        <div className="flex justify-between w-full text-[10px] text-slate-500 font-mono pointer-events-none z-0">
            <span>1s</span>
            <span>60s</span>
        </div>
      </div>

      {/* Presets */}
      <div className="flex justify-between gap-2">
        {presets.map((preset) => (
          <button
            key={preset}
            onClick={() => onChange(preset)}
            className={`
              flex-1 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 border
              ${value === preset 
                ? 'bg-blue-500/10 border-blue-500/50 text-blue-400' 
                : 'bg-transparent border-slate-800 text-slate-500 hover:border-slate-700 hover:text-slate-300'
              }
            `}
          >
            {preset}s
          </button>
        ))}
      </div>
    </div>
  );
};