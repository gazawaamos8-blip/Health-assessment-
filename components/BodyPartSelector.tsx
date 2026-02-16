import React from 'react';
import { BodyPart, Language } from '../types';
import { translations } from '../utils/translations';
import { User, Eye, Smile, Activity, X } from 'lucide-react';

interface BodyPartSelectorProps {
  onSelect: (part: BodyPart) => void;
  onCancel: () => void;
  lang: Language;
}

export const BodyPartSelector: React.FC<BodyPartSelectorProps> = ({ onSelect, onCancel, lang }) => {
  const t = translations[lang];

  const parts: { id: BodyPart; label: string; desc: string; icon: any }[] = [
    { id: 'head', label: t.partHead, desc: t.descHead, icon: Smile },
    { id: 'eyes', label: t.partEyes, desc: t.descEyes, icon: Eye },
    { id: 'skin', label: t.partSkin, desc: t.descSkin, icon: Activity },
    { id: 'throat', label: t.partThroat, desc: t.descThroat, icon: Activity },
    { id: 'chest', label: t.partChest, desc: t.descChest, icon: User },
    { id: 'stomach', label: t.partStomach, desc: t.descStomach, icon: User },
    { id: 'arms', label: t.partArms, desc: t.descArms, icon: User },
    { id: 'legs', label: t.partLegs, desc: t.descLegs, icon: User },
    { id: 'full_body', label: t.partFull, desc: t.descFull, icon: User },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col animate-in slide-in-from-bottom duration-300">
      <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
        <h2 className="text-lg font-bold text-white uppercase tracking-wide">{t.selectBodyPart}</h2>
        <button onClick={onCancel} className="p-2 bg-slate-800 rounded-full hover:bg-slate-700">
            <X className="w-5 h-5 text-white" />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-2 gap-3">
            {parts.map((part) => (
                <button
                    key={part.id}
                    onClick={() => onSelect(part.id)}
                    className="flex flex-col items-center justify-center gap-2 p-4 bg-slate-900 border border-slate-800 rounded-xl hover:bg-cyan-900/20 hover:border-cyan-500 transition-all group h-full"
                >
                    <div className="p-3 bg-slate-800 rounded-full group-hover:bg-cyan-500/20 transition-colors mb-1">
                        <part.icon className="w-8 h-8 text-slate-400 group-hover:text-cyan-400" />
                    </div>
                    <span className="text-sm font-bold text-white text-center">
                        {part.label}
                    </span>
                    <span className="text-[10px] text-slate-500 text-center leading-tight group-hover:text-slate-400 px-1">
                        {part.desc}
                    </span>
                </button>
            ))}
        </div>
      </div>
    </div>
  );
};