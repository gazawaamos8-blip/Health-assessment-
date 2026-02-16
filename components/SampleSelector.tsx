import React from 'react';
import { SampleType, Language } from '../types';
import { translations } from '../utils/translations';
import { Droplet, X, Beaker, Apple } from 'lucide-react';

interface SampleSelectorProps {
  onSelect: (sample: SampleType) => void;
  onCancel: () => void;
  lang: Language;
}

export const SampleSelector: React.FC<SampleSelectorProps> = ({ onSelect, onCancel, lang }) => {
  const t = translations[lang];

  const samples: { id: SampleType; label: string; desc: string; icon: any; color: string }[] = [
    { id: 'blood', label: t.sampleBlood, desc: t.descBlood, icon: Droplet, color: 'text-rose-500' },
    { id: 'urine', label: t.sampleUrine, desc: t.descUrine, icon: Beaker, color: 'text-yellow-400' },
    { id: 'stool', label: t.sampleStool, desc: t.descStool, icon: Apple, color: 'text-amber-700' },
    { id: 'saliva', label: t.sampleSaliva, desc: t.descSaliva, icon: Droplet, color: 'text-blue-300' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col animate-in slide-in-from-bottom duration-300">
      <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
        <h2 className="text-lg font-bold text-white uppercase tracking-wide flex items-center gap-2">
            <Beaker className="w-5 h-5 text-cyan-400" />
            {t.selectSample}
        </h2>
        <button onClick={onCancel} className="p-2 bg-slate-800 rounded-full hover:bg-slate-700">
            <X className="w-5 h-5 text-white" />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 flex items-center justify-center">
        <div className="grid grid-cols-1 w-full max-w-sm gap-4">
            {samples.map((sample) => (
                <button
                    key={sample.id}
                    onClick={() => onSelect(sample.id)}
                    className="flex items-center gap-4 p-5 bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-800 hover:border-cyan-500/50 transition-all group relative overflow-hidden"
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/20 pointer-events-none"></div>
                    <div className={`p-4 bg-slate-950 rounded-full border border-slate-800 group-hover:scale-110 transition-transform ${sample.color}`}>
                        <sample.icon className="w-8 h-8" />
                    </div>
                    <div className="text-left flex-1">
                        <span className="block text-lg font-bold text-white mb-1">
                            {sample.label}
                        </span>
                        <span className="text-xs text-slate-400 font-mono">
                            {sample.desc}
                        </span>
                    </div>
                </button>
            ))}
        </div>
      </div>
    </div>
  );
};