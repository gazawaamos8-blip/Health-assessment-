import React from 'react';
import { Language } from '../types';
import { translations } from '../utils/translations';
import { X, Globe, Info, Shield, BookOpen, HelpCircle, History, Zap, Activity, MessageCircle } from 'lucide-react';

interface HamburgerMenuProps {
  isOpen: boolean;
  onClose: () => void;
  currentLang: Language;
  setLang: (lang: Language) => void;
  onOpenInfo: (type: 'about' | 'rules' | 'howTo') => void;
  onOpenHistory: () => void;
}

export const HamburgerMenu: React.FC<HamburgerMenuProps> = ({ isOpen, onClose, currentLang, setLang, onOpenInfo, onOpenHistory }) => {
  const t = translations[currentLang];

  const openWhatsApp = () => {
    window.open('https://wa.me/237694841595', '_blank');
  };

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      <div className={`fixed top-0 left-0 h-full w-80 bg-slate-900 border-r border-slate-700 z-50 transform transition-transform duration-300 ease-out shadow-2xl ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        
        <div className="flex justify-between items-center p-6 border-b border-slate-800 bg-slate-950">
          <div className="flex items-center gap-3">
              <div className="p-2 bg-cyan-500/10 rounded-lg">
                <Activity className="w-6 h-6 text-cyan-500" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white tracking-wider uppercase">{t.appTitle}</h2>
                <p className="text-[10px] text-cyan-500 font-mono">{t.creatorCredit}</p>
              </div>
          </div>
          <button onClick={onClose} className="p-2 bg-slate-800 rounded-full hover:bg-slate-700 text-slate-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-8 overflow-y-auto max-h-[calc(100vh-100px)]">
          
           {/* Features */}
           <div className="space-y-3">
             <div className="flex items-center gap-2 text-cyan-400 mb-2">
              <Zap className="w-5 h-5" />
              <span className="font-semibold uppercase text-sm tracking-wide">TOOLS</span>
            </div>
            <MenuButton icon={History} label={t.history} onClick={() => { onClose(); onOpenHistory(); }} />
            
            {/* WhatsApp Assistant Button */}
            <button 
                onClick={openWhatsApp}
                className="w-full flex items-center gap-3 p-3 rounded-lg bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 transition-all group"
            >
                <MessageCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <div className="text-left">
                  <span className="font-bold block text-sm">{t.whatsappAssistant}</span>
                  <span className="text-[10px] text-emerald-600 font-mono">694841595</span>
                </div>
            </button>
          </div>

          {/* Language Selector */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-cyan-400 mb-2">
              <Globe className="w-5 h-5" />
              <span className="font-semibold uppercase text-sm tracking-wide">{t.language}</span>
            </div>
            <div className="grid grid-cols-1 gap-2">
              {['fr', 'en', 'zh'].map((lang) => (
                  <button 
                    key={lang}
                    onClick={() => setLang(lang as Language)}
                    className={`p-3 rounded-lg border text-left transition-all ${currentLang === lang ? 'bg-cyan-900/30 border-cyan-500 text-white' : 'border-slate-700 text-slate-400 hover:border-slate-500'}`}
                  >
                    {lang === 'fr' ? '🇫🇷 Français' : lang === 'en' ? '🇺🇸 English' : '🇨🇳 中文'}
                  </button>
              ))}
            </div>
          </div>

          {/* Info Links */}
          <div className="space-y-3">
             <div className="flex items-center gap-2 text-cyan-400 mb-2">
              <Info className="w-5 h-5" />
              <span className="font-semibold uppercase text-sm tracking-wide">APP INFO</span>
            </div>
            
            <div className="space-y-2">
                <MenuButton icon={Shield} label={t.about} onClick={() => onOpenInfo('about')} />
                <MenuButton icon={HelpCircle} label={t.howTo} onClick={() => onOpenInfo('howTo')} />
                <MenuButton icon={BookOpen} label={t.rules} onClick={() => onOpenInfo('rules')} />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 text-center">
            <p className="text-xs text-slate-500">HealthScan AI v4.5</p>
            <p className="text-xs text-cyan-600 font-bold mt-1">Atangana Dawai</p>
          </div>

        </div>
      </div>
    </>
  );
};

const MenuButton = ({ icon: Icon, label, onClick }: { icon: any, label: string, onClick: () => void }) => (
    <button 
        onClick={onClick}
        className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-colors border border-transparent hover:border-slate-700"
    >
        <Icon className="w-5 h-5" />
        <span className="font-medium">{label}</span>
    </button>
);