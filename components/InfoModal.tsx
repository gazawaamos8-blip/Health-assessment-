import React from 'react';
import { X, Shield, BookOpen, HelpCircle } from 'lucide-react';
import { translations } from '../utils/translations';
import { Language } from '../types';

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'about' | 'rules' | 'howTo' | null;
  lang: Language;
}

export const InfoModal: React.FC<InfoModalProps> = ({ isOpen, onClose, type, lang }) => {
  if (!isOpen || !type) return null;

  const t = translations[lang];

  let title = "";
  let content = "";
  let Icon = Shield;

  switch (type) {
    case 'about':
      title = t.about;
      content = t.aboutContent;
      Icon = Shield;
      break;
    case 'rules':
      title = t.rules;
      content = t.rulesContent;
      Icon = BookOpen;
      break;
    case 'howTo':
      title = t.howTo;
      content = t.howToContent;
      Icon = HelpCircle;
      break;
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose}></div>
      
      {/* Container principal avec Flexbox et hauteur max */}
      <div className="relative bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl p-6 shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col max-h-[85vh]">
        
        {/* Header (Fixe) */}
        <div className="flex justify-between items-center mb-4 shrink-0 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3 text-cyan-400">
            <Icon className="w-6 h-6" />
            <h2 className="text-xl font-bold uppercase tracking-wide">{title}</h2>
          </div>
          <button onClick={onClose} className="p-2 bg-slate-800 rounded-full hover:bg-slate-700 transition-colors">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Contenu Défilable (Scroll) */}
        <div className="overflow-y-auto flex-1 pr-2 custom-scrollbar">
          <div className="prose prose-invert prose-sm max-w-none">
            <p className="whitespace-pre-line text-slate-300 leading-relaxed text-base text-justify">
              {content}
            </p>
          </div>
        </div>

        {/* Footer (Fixe) */}
        <div className="mt-4 pt-4 border-t border-slate-800 flex justify-center shrink-0">
            <button 
                onClick={onClose}
                className="px-6 py-2 bg-cyan-900/50 hover:bg-cyan-900 text-cyan-200 rounded-lg text-sm font-semibold transition-colors w-full sm:w-auto"
            >
                CLOSE
            </button>
        </div>

      </div>
    </div>
  );
};