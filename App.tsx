import React from 'react';
import { Zap, ShieldCheck } from 'lucide-react';

const App: React.FC = () => {
  return (
    <div className="flex flex-col h-full bg-slate-900 text-white p-6 font-sans">
      <div className="flex flex-col items-center justify-center h-full text-center gap-6">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20 animate-pulse">
          <Zap className="w-8 h-8 text-white" />
        </div>
        
        <div>
          <h1 className="text-2xl font-bold tracking-tight mb-2">Phantom Active</h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            Go to a chat on <b>Telegram Web A</b>. You will see a <span className="text-blue-400 font-bold">Ghost Icon</span> in the message input bar.
          </p>
        </div>

        <div className="bg-slate-800/50 rounded-xl p-4 flex items-center gap-3 border border-slate-700">
          <ShieldCheck className="w-5 h-5 text-green-400" />
          <div className="text-left">
            <p className="text-xs font-bold text-slate-200">Secure Injection</p>
            <p className="text-[10px] text-slate-500">Running in isolated context</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
