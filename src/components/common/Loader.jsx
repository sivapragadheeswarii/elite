import React from 'react';
import { Loader2 } from 'lucide-react';

const Loader = ({ fullPage = false, label = 'Loading trading data...' }) => {
  if (fullPage) {
    return (
      <div className="min-h-screen w-full bg-slate-50 dark:bg-[#080D0A] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-emerald-600 dark:text-emerald-500" />
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 animate-pulse">{label}</p>
      </div>
    );
  }

  return (
    <div className="w-full py-12 flex flex-col items-center justify-center gap-2">
      <Loader2 className="w-8 h-8 animate-spin text-emerald-600 dark:text-emerald-500" />
      <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">{label}</p>
    </div>
  );
};

export default Loader;
