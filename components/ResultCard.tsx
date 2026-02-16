import React from 'react';
import { HealthMetrics, Language } from '../types';
import { translations } from '../utils/translations';
import { Activity, User, Ruler, Heart, Battery, ShieldCheck, AlertCircle, Weight, Zap, Brain } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface ResultCardProps {
  data: HealthMetrics;
  onReset: () => void;
  lang: Language;
}

export const ResultCard: React.FC<ResultCardProps> = ({ data, onReset, lang }) => {
  const t = translations[lang];
  
  const chartData = [
    { name: 'Score', value: data.healthScore },
    { name: 'Remaining', value: 100 - data.healthScore },
  ];
  
  // Health score color dynamic
  let scoreColor = '#22d3ee'; // Cyan default
  if (data.healthScore > 80) scoreColor = '#10b981'; // Emerald
  else if (data.healthScore < 50) scoreColor = '#f59e0b'; // Amber

  const COLORS = [scoreColor, '#1e293b'];

  return (
    <div className="h-full w-full overflow-y-auto bg-slate-950 text-white animate-in fade-in slide-in-from-bottom-10 duration-500">
      
      {/* Top Bar */}
      <div className="sticky top-0 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 p-4 z-10 flex justify-between items-center">
        <h2 className="text-lg font-bold tracking-widest uppercase text-slate-200">{t.resultsTitle}</h2>
        <div className="text-[10px] font-mono text-cyan-500 px-2 py-1 bg-cyan-950/30 rounded border border-cyan-900">
          ID: {Math.random().toString(36).substr(2, 6).toUpperCase()}
        </div>
      </div>

      <div className="max-w-xl mx-auto p-4 space-y-6 pb-24">
        
        {/* Main Score Card */}
        <div className="flex flex-row items-center bg-slate-900 rounded-xl border border-slate-800 p-4 shadow-lg">
          <div className="h-32 w-32 relative shrink-0">
             <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={60}
                  startAngle={90}
                  endAngle={-270}
                  dataKey="value"
                  stroke="none"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-white">{data.healthScore}</span>
              <span className="text-[9px] text-slate-500 uppercase">/100</span>
            </div>
          </div>
          
          <div className="ml-6 flex-1">
            <h3 className="text-sm text-slate-400 uppercase tracking-wide mb-1">{t.scoreLabel}</h3>
            <p className="text-sm text-slate-200 leading-snug italic">"{data.summary}"</p>
          </div>
        </div>

        {/* Primary Vitals Grid */}
        <div className="grid grid-cols-2 gap-3">
          <MetricBox icon={<Ruler className="text-blue-400" />} label={t.height} value={`${data.heightCm} cm`} />
          <MetricBox icon={<Weight className="text-emerald-400" />} label={t.weight} value={`${data.weightKg} kg`} />
          <MetricBox icon={<Activity className="text-rose-400" />} label={t.heartRate} value={data.heartRateEstimate} />
          <MetricBox icon={<Zap className="text-yellow-400" />} label={t.bmi} value={data.bmi.toString()} />
        </div>

        {/* Secondary Details List */}
        <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden">
          <div className="bg-slate-800/50 p-3 border-b border-slate-800">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t.detailedAnalysis}</h3>
          </div>
          
          <div className="divide-y divide-slate-800">
            <DetailRow icon={<User size={16} className="text-slate-400" />} label={t.age} value={`${data.estimatedAge}`} />
            <DetailRow icon={<User size={16} className="text-slate-400" />} label={t.gender} value={data.gender} />
            <DetailRow icon={<Brain size={16} className="text-purple-400" />} label={t.stress} value={data.stressLevel} />
            <DetailRow icon={<ShieldCheck size={16} className="text-cyan-400" />} label={t.skin} value={data.skinHealth} />
            <DetailRow icon={<Battery size={16} className="text-green-400" />} label={t.vitality} value={data.vitality} />
            <DetailRow icon={<User size={16} className="text-slate-400" />} label={t.posture} value={data.posture} />
            <DetailRow icon={<User size={16} className="text-slate-400" />} label={t.bodyType} value={data.bodyType} />
          </div>
        </div>

        {/* Disclaimer */}
        <div className="flex gap-3 bg-slate-900/50 border border-slate-800 p-4 rounded-lg">
          <AlertCircle className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
          <p className="text-[10px] text-slate-500 leading-relaxed text-justify">
            {t.disclaimer}
          </p>
        </div>

        {/* Action Button */}
        <button 
          onClick={onReset}
          className="w-full bg-cyan-700 hover:bg-cyan-600 text-white font-bold py-4 rounded-lg shadow-lg shadow-cyan-900/20 transition-all active:scale-95 uppercase tracking-widest text-sm"
        >
          {t.newScan}
        </button>
      </div>
    </div>
  );
};

const MetricBox = ({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) => (
  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex flex-col justify-between h-24">
    <div className="flex justify-between items-start">
      <span className="text-[10px] text-slate-500 uppercase font-semibold">{label}</span>
      {React.cloneElement(icon as React.ReactElement, { size: 16 })}
    </div>
    <span className="text-lg font-bold text-slate-200">{value}</span>
  </div>
);

const DetailRow = ({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) => (
  <div className="flex items-center justify-between p-4 hover:bg-slate-800/30 transition-colors">
    <div className="flex items-center gap-3">
      {icon}
      <span className="text-sm text-slate-400">{label}</span>
    </div>
    <span className="text-sm font-medium text-white">{value}</span>
  </div>
);