import React from 'react';

interface OverlayProps {
  text: string;
}

export const ScanningOverlay: React.FC<OverlayProps> = ({ text }) => {
  return (
    <div className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-center items-center">
      {/* Target Reticle */}
      <div className="relative w-64 h-64 border border-cyan-500/30 rounded-lg">
        {/* Corners */}
        <div className="absolute top-0 left-0 w-12 h-12 border-t-2 border-l-2 border-cyan-400"></div>
        <div className="absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-cyan-400"></div>
        <div className="absolute bottom-0 left-0 w-12 h-12 border-b-2 border-l-2 border-cyan-400"></div>
        <div className="absolute bottom-0 right-0 w-12 h-12 border-b-2 border-r-2 border-cyan-400"></div>
        
        {/* Crosshair */}
        <div className="absolute top-1/2 left-1/2 w-4 h-4 -ml-2 -mt-2 border border-cyan-500/50 rounded-full"></div>
        <div className="absolute top-0 bottom-0 left-1/2 w-px bg-cyan-500/20"></div>
        <div className="absolute left-0 right-0 top-1/2 h-px bg-cyan-500/20"></div>

        {/* Scanning Line */}
        <div className="absolute left-0 right-0 h-0.5 bg-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.6)] animate-scan"></div>
      </div>
      
      <div className="mt-8 bg-black/60 backdrop-blur px-4 py-1 rounded text-cyan-400 font-mono text-sm animate-pulse tracking-widest border border-cyan-900/50">
        {text}
      </div>
    </div>
  );
};