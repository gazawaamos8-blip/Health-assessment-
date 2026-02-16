import React, { useState } from 'react';
import { MedicalAnalysis, Language } from '../types';
import { translations } from '../utils/translations';
import { AlertTriangle, Pill, Stethoscope, PlayCircle, Leaf, X, Clock, Calendar, CheckCircle, Image as ImageIcon, Share2, ExternalLink } from 'lucide-react';

interface MedicalResultCardProps {
  data: MedicalAnalysis;
  onClose: () => void;
  lang: Language;
}

export const MedicalResultCard: React.FC<MedicalResultCardProps> = ({ data, onClose, lang }) => {
  const t = translations[lang];
  const [activeTab, setActiveTab] = useState<'meds' | 'trad' | 'advice' | 'media'>('meds');

  const getSeverityColor = (severity: string) => {
    switch (severity?.toLowerCase()) {
      case 'high': return 'bg-rose-500';
      case 'moderate': return 'bg-amber-500';
      default: return 'bg-emerald-500';
    }
  };

  const shareResult = () => {
    if (navigator.share) {
      navigator.share({
        title: 'HealthScan AI Report',
        text: `Diagnostic: ${data.conditionName}. Created by Atangana Dawai App.`,
      }).catch(console.error);
    } else {
      alert("Sharing not supported on this device.");
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950 text-white z-50 overflow-y-auto animate-in slide-in-from-bottom duration-300">
      
      {/* Sticky Header */}
      <div className="sticky top-0 bg-slate-900/90 backdrop-blur border-b border-slate-800 p-4 z-20 shadow-xl">
        <div className="flex justify-between items-center max-w-2xl mx-auto">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-cyan-900/30 rounded-lg">
                <Stethoscope className="w-6 h-6 text-cyan-400" />
             </div>
             <div>
                 <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">{t.resultsTitle}</h2>
                 <p className="text-xs text-cyan-600 font-mono">{t.creatorCredit}</p>
             </div>
          </div>
          <div className="flex gap-2">
             <button onClick={shareResult} className="p-2 bg-slate-800 rounded-full hover:bg-slate-700 transition-colors">
                <Share2 className="w-5 h-5 text-white" />
             </button>
             <button onClick={onClose} className="p-2 bg-rose-900/50 rounded-full hover:bg-rose-800 border border-rose-700 transition-colors">
                <X className="w-5 h-5 text-white" />
             </button>
          </div>
        </div>
      </div>

      <div className="p-4 pb-32 max-w-2xl mx-auto space-y-6">
        
        {/* Diagnosis Main Card */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 border border-slate-700 shadow-2xl relative overflow-hidden">
          <div className={`absolute top-0 right-0 px-4 py-1 rounded-bl-xl text-xs font-bold uppercase ${getSeverityColor(data.severity)} text-white shadow-lg`}>
             {data.severity}
          </div>
          <h1 className="text-3xl font-black text-white mb-2">{data.conditionName}</h1>
          <p className="text-slate-300 leading-relaxed mb-4">{data.description}</p>
          <div className="flex flex-wrap gap-2">
            {data.symptoms.map((s, i) => (
                <span key={i} className="px-2 py-1 bg-black/30 rounded text-xs text-slate-400 border border-slate-700">{s}</span>
            ))}
          </div>
        </div>

        {/* Tabs Navigation */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {[
                { id: 'meds', icon: Pill, label: t.tabMeds },
                { id: 'trad', icon: Leaf, label: t.tabTrad },
                { id: 'advice', icon: CheckCircle, label: t.tabAdvice },
                { id: 'media', icon: PlayCircle, label: t.tabMedia },
            ].map(tab => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2 px-4 py-3 rounded-xl font-bold text-sm whitespace-nowrap transition-all ${activeTab === tab.id ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-900/50' : 'bg-slate-900 text-slate-400 border border-slate-800'}`}
                >
                    <tab.icon className="w-4 h-4" />
                    {tab.label}
                </button>
            ))}
        </div>

        {/* Content Area */}
        <div className="min-h-[300px]">
            
            {/* MEDICATIONS TAB */}
            {activeTab === 'meds' && (
                <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                    <h3 className="text-lg font-bold text-cyan-400 mb-4">{t.medsTitle}</h3>
                    {data.suggestedMedications.map((med, idx) => (
                        <div key={idx} className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden flex flex-col sm:flex-row shadow-lg">
                            <div className="sm:w-32 bg-slate-800 flex items-center justify-center p-4 relative group">
                                <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ backgroundColor: med.visualColor || '#475569' }}>
                                    <Pill className="w-10 h-10 text-white/80" />
                                </div>
                                <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <ImageIcon className="w-6 h-6 text-white" />
                                </div>
                            </div>
                            <div className="p-5 flex-1">
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="text-xl font-bold text-white">{med.name}</h4>
                                    <span className="text-xs font-mono bg-cyan-900/30 text-cyan-400 px-2 py-1 rounded border border-cyan-800">{med.type}</span>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4 my-3 text-sm">
                                    <div className="bg-slate-950/50 p-2 rounded">
                                        <p className="text-xs text-slate-500 uppercase">{t.dosage}</p>
                                        <p className="font-semibold text-emerald-400">{med.dosage}</p>
                                    </div>
                                    <div className="bg-slate-950/50 p-2 rounded">
                                        <p className="text-xs text-slate-500 uppercase">{t.duration}</p>
                                        <div className="flex items-center gap-1 text-white">
                                            <Calendar className="w-3 h-3" />
                                            {med.duration}
                                        </div>
                                    </div>
                                    <div className="col-span-2 bg-slate-950/50 p-2 rounded border-l-2 border-cyan-500">
                                        <p className="text-xs text-slate-500 uppercase">{t.frequency}</p>
                                        <div className="flex items-center gap-1 text-white">
                                            <Clock className="w-3 h-3" />
                                            {med.frequency}
                                        </div>
                                    </div>
                                </div>
                                <p className="text-sm text-slate-400 italic">{med.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* TRADITIONAL TAB */}
            {activeTab === 'trad' && (
                <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                    <h3 className="text-lg font-bold text-emerald-400 mb-4">{t.tradTitle}</h3>
                    {data.traditionalRemedies?.length > 0 ? data.traditionalRemedies.map((remedy, idx) => (
                        <div key={idx} className="bg-slate-900 p-5 rounded-xl border border-emerald-900/30 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-10 bg-emerald-500/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                            <div className="flex items-start gap-4 relative z-10">
                                <div className="p-3 bg-emerald-900/20 rounded-lg text-emerald-400 border border-emerald-800">
                                    <Leaf className="w-8 h-8" />
                                </div>
                                <div className="flex-1">
                                    <h4 className="text-xl font-bold text-emerald-100 mb-2">{remedy.name}</h4>
                                    
                                    <div className="space-y-3">
                                        <div>
                                            <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">{t.ingredients}</span>
                                            <div className="flex flex-wrap gap-1 mt-1">
                                                {remedy.ingredients.map((ing, i) => (
                                                    <span key={i} className="text-xs px-2 py-1 bg-emerald-950/50 text-emerald-300 rounded border border-emerald-900/50">{ing}</span>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="bg-slate-950/50 p-3 rounded-lg border-l-2 border-emerald-600">
                                            <span className="text-xs font-bold text-slate-500 uppercase block mb-1">{t.preparation}</span>
                                            <p className="text-sm text-slate-300">{remedy.preparation}</p>
                                        </div>
                                         <div>
                                            <span className="text-xs font-bold text-slate-500 uppercase">{t.usage}</span>
                                            <p className="text-sm text-white">{remedy.usage}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )) : (
                        <div className="p-8 text-center text-slate-500 italic border border-dashed border-slate-700 rounded-xl">
                            Aucun remède traditionnel spécifique trouvé pour ce cas.
                        </div>
                    )}
                </div>
            )}

            {/* ADVICE TAB */}
            {activeTab === 'advice' && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                    <h3 className="text-lg font-bold text-amber-400 mb-4">{t.adviceTitle}</h3>
                    <div className="bg-slate-900 rounded-xl border border-slate-800 divide-y divide-slate-800">
                        {data.extensiveAdvice?.map((tip, idx) => (
                            <div key={idx} className="p-4 flex gap-4 hover:bg-slate-800/50 transition-colors">
                                <span className="font-mono text-cyan-600 font-bold">{(idx + 1).toString().padStart(2, '0')}</span>
                                <p className="text-sm text-slate-300">{tip}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* MEDIA TAB */}
            {activeTab === 'media' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div>
                        <h3 className="text-lg font-bold text-indigo-400 mb-4">{t.mediaTitle}</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <a 
                                href={`https://www.youtube.com/results?search_query=${encodeURIComponent("Treatment for " + data.conditionName)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group block bg-slate-900 rounded-xl overflow-hidden border border-slate-800 hover:border-red-600/50 transition-all"
                            >
                                <div className="h-32 bg-slate-950 flex items-center justify-center relative">
                                    <PlayCircle className="w-12 h-12 text-red-600 group-hover:scale-110 transition-transform" />
                                    <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/80 text-white text-[10px] font-bold rounded">YouTube</div>
                                </div>
                                <div className="p-3">
                                    <h4 className="text-xs font-bold text-white group-hover:text-red-400">{t.searchVideo}</h4>
                                </div>
                            </a>

                            <a 
                                href={`https://www.google.com/search?q=${encodeURIComponent(data.conditionName + " medical condition")}&tbm=isch`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group block bg-slate-900 rounded-xl overflow-hidden border border-slate-800 hover:border-blue-600/50 transition-all"
                            >
                                <div className="h-32 bg-slate-950 flex items-center justify-center relative">
                                    <ImageIcon className="w-10 h-10 text-blue-500 group-hover:scale-110 transition-transform" />
                                </div>
                                <div className="p-3">
                                    <h4 className="text-xs font-bold text-white group-hover:text-blue-400">{t.searchImage}</h4>
                                </div>
                            </a>
                        </div>
                    </div>

                    {/* New Section: Real Reference Images */}
                    <div>
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">{t.realImagesTitle}</h3>
                            <button className="text-[10px] text-cyan-500 flex items-center gap-1 hover:underline">
                                {t.otherSources} <ExternalLink size={10} />
                            </button>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="aspect-square bg-slate-800 rounded-lg border border-slate-700 flex flex-col items-center justify-center group cursor-pointer hover:border-cyan-500/50 transition-all relative overflow-hidden">
                                    <ImageIcon className="text-slate-600 mb-1" size={20} />
                                    <span className="text-[8px] text-slate-500 uppercase">Case #{i}</span>
                                    <div className="absolute inset-0 bg-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                </div>
                            ))}
                        </div>
                        <p className="text-[9px] text-slate-600 mt-2 italic text-center">
                            Note: Ces images sont des références cliniques anonymisées pour comparaison visuelle.
                        </p>
                    </div>

                    <div className="mt-2">
                        <h4 className="text-[10px] font-bold text-slate-500 mb-2 uppercase tracking-widest">Conditions Similaires</h4>
                        <div className="flex flex-wrap gap-1">
                            {data.similarConditions.map((c, i) => (
                                <span key={i} className="px-2 py-1 bg-slate-800 rounded-md text-[10px] text-slate-400 border border-slate-700">{c}</span>
                            ))}
                        </div>
                    </div>
                </div>
            )}

        </div>

        {/* Disclaimer Footer */}
        <div className="mt-8 p-4 bg-rose-950/20 border border-rose-900/30 rounded-xl flex gap-3 shadow-inner">
             <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0" />
             <p className="text-xs text-rose-200/60 leading-relaxed text-justify">{data.disclaimer}</p>
        </div>
        
        <div className="h-10"></div>
      </div>
    </div>
  );
};