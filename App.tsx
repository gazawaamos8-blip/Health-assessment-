import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Camera, RefreshCw, XCircle, Menu, Stethoscope, Activity, Zap, Phone, History, X, SwitchCamera, Search, Grid, Eye, HelpCircle, Beaker } from 'lucide-react';
import { AppState, AnalysisResult, Language, ScanMode, BodyPart, SampleType } from './types';
import { analyzeHealthFromImage } from './services/geminiService';
import { ScanningOverlay } from './components/ScanningOverlay';
import { ResultCard } from './components/ResultCard';
import { MedicalResultCard } from './components/MedicalResultCard';
import { HamburgerMenu } from './components/HamburgerMenu';
import { BodyPartSelector } from './components/BodyPartSelector';
import { SampleSelector } from './components/SampleSelector'; // New Import
import { InfoModal } from './components/InfoModal';
import { translations } from './utils/translations';

type VideoFilter = 'none' | 'microscope' | 'thermal' | 'night';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [language, setLanguage] = useState<Language>('fr');
  
  // Navigation & Features
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [infoModalType, setInfoModalType] = useState<'about' | 'rules' | 'howTo' | null>(null);
  const [scanHistory, setScanHistory] = useState<AnalysisResult[]>([]);
  
  // Camera State
  const [isFlashlightOn, setIsFlashlightOn] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [activeFilter, setActiveFilter] = useState<VideoFilter>('none');
  const [showGrid, setShowGrid] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  
  // Scan Config
  const [scanMode, setScanMode] = useState<ScanMode>('general');
  const [selectedBodyPart, setSelectedBodyPart] = useState<BodyPart>('full_body');
  const [selectedSample, setSelectedSample] = useState<SampleType>('blood'); // New State

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const t = translations[language];

  // Load history
  useEffect(() => {
    const saved = localStorage.getItem('healthScanHistory');
    if (saved) {
      try {
        setScanHistory(JSON.parse(saved));
      } catch (e) { console.error("History parse error", e); }
    }
  }, []);

  const addToHistory = (result: AnalysisResult) => {
    const newHistory = [result, ...scanHistory].slice(0, 20);
    setScanHistory(newHistory);
    localStorage.setItem('healthScanHistory', JSON.stringify(newHistory));
  };

  const handleStart = () => {
    setAppState(AppState.MODE_SELECTION);
  };

  // --- Camera Features ---

  const toggleFlashlight = async () => {
    if (!videoRef.current || !videoRef.current.srcObject) return;
    const stream = videoRef.current.srcObject as MediaStream;
    const track = stream.getVideoTracks()[0];
    try {
        // @ts-ignore
        await track.applyConstraints({ advanced: [{ torch: !isFlashlightOn }] });
        setIsFlashlightOn(!isFlashlightOn);
    } catch (e) {
        alert("Torche non supportée");
    }
  };

  const switchCamera = () => {
    stopCamera();
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
    setTimeout(() => startCamera(facingMode === 'user' ? 'environment' : 'user'), 100);
  };

  const toggleFilter = (filter: VideoFilter) => {
      if (activeFilter === filter) {
          setActiveFilter('none');
          setZoomLevel(1);
      } else {
          setActiveFilter(filter);
          if (filter === 'microscope') setZoomLevel(3);
          else setZoomLevel(1);
      }
  };

  const emergencyCall = () => {
      window.location.href = "tel:112"; 
  };

  const selectMode = (mode: ScanMode) => {
    setScanMode(mode);
    if (mode === 'symptom') {
      setAppState(AppState.BODY_PART_SELECTION);
    } else if (mode === 'lab') {
      setAppState(AppState.SAMPLE_SELECTION);
    } else {
      setSelectedBodyPart('full_body');
      startCamera();
    }
  };

  const selectBodyPart = (part: BodyPart) => {
    setSelectedBodyPart(part);
    startCamera();
  };

  const selectSample = (sample: SampleType) => {
      setSelectedSample(sample);
      startCamera();
  };

  const startCamera = async (overrideFacingMode?: 'user' | 'environment') => {
    try {
      setAppState(AppState.CAMERA);
      const mode = overrideFacingMode || facingMode;
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: mode, 
          width: { ideal: 4096 }, 
          height: { ideal: 2160 },
          frameRate: { ideal: 60 }
        } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(t.errorCam);
      setAppState(AppState.ERROR);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsFlashlightOn(false);
  };

  const captureAndScan = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;

    setAppState(AppState.SCANNING);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Draw image
    ctx.save();
    if (facingMode === 'user') {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
    }
    
    // Apply digital zoom
    if (zoomLevel > 1) {
        const width = canvas.width / zoomLevel;
        const height = canvas.height / zoomLevel;
        const x = (canvas.width - width) / 2;
        const y = (canvas.height - height) / 2;
        ctx.drawImage(video, x, y, width, height, 0, 0, canvas.width, canvas.height);
    } else {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    }
    ctx.restore();
    
    const imageDataUrl = canvas.toDataURL('image/jpeg', 0.90);
    stopCamera();

    try {
      const target = scanMode === 'lab' ? selectedSample : selectedBodyPart;
      const data = await analyzeHealthFromImage(imageDataUrl, language, scanMode, target);
      
      let resultWrapper: AnalysisResult;
      if (scanMode === 'general') {
        resultWrapper = { type: 'general', data };
      } else {
        resultWrapper = { type: 'symptom', data };
      }
      
      setAnalysisResult(resultWrapper);
      addToHistory(resultWrapper);
      setAppState(AppState.RESULTS);
    } catch (err) {
      setErrorMsg(t.errorScan);
      setAppState(AppState.ERROR);
    }
  }, [language, scanMode, selectedBodyPart, selectedSample, t.errorScan, scanHistory, facingMode, zoomLevel, activeFilter]);

  const resetApp = () => {
    stopCamera();
    setAnalysisResult(null);
    setErrorMsg(null);
    setAppState(AppState.IDLE);
    setZoomLevel(1);
    setActiveFilter('none');
  };

  const closeOverlay = () => {
      if (appState === AppState.BODY_PART_SELECTION) setAppState(AppState.MODE_SELECTION);
      else if (appState === AppState.SAMPLE_SELECTION) setAppState(AppState.MODE_SELECTION);
      else if (appState === AppState.MODE_SELECTION) setAppState(AppState.IDLE);
      else if (appState === AppState.HISTORY) setAppState(AppState.IDLE);
      else resetApp();
  };

  const HelpLabel = ({ text }: { text: string }) => (
      showHelp ? (
          <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-cyan-900/90 text-cyan-100 text-[10px] px-2 py-1 rounded whitespace-nowrap border border-cyan-700 animate-in fade-in zoom-in">
              {text}
              <div className="absolute bottom-[-4px] left-1/2 -translate-x-1/2 w-2 h-2 bg-cyan-900 rotate-45"></div>
          </div>
      ) : null
  );

  const getVideoStyle = () => {
      let filter = '';
      let transform = `scale(${zoomLevel})`;
      if (facingMode === 'user') transform += ' scaleX(-1)';

      switch (activeFilter) {
          case 'microscope':
              filter = 'grayscale(100%) contrast(150%) invert(100%) brightness(1.2)'; 
              break;
          case 'thermal':
              filter = 'hue-rotate(180deg) saturate(200%) contrast(120%)';
              break;
          case 'night':
              filter = 'grayscale(100%) sepia(100%) hue-rotate(90deg) brightness(1.5) contrast(1.2)';
              break;
          default:
              filter = 'none';
      }
      return { transform, filter };
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-cyan-500/30 overflow-hidden">
      
      <canvas ref={canvasRef} className="hidden" />

      {/* Hamburger Menu & Top Bar */}
      {appState === AppState.IDLE && (
        <div className="fixed top-0 left-0 right-0 z-40 p-4 flex justify-between items-start">
          <div className="relative">
             <button 
                onClick={() => setIsMenuOpen(true)}
                className="p-3 bg-slate-900/80 backdrop-blur-md rounded-full border border-slate-700 text-white shadow-lg hover:bg-slate-800 transition-colors"
             >
                <Menu className="w-6 h-6" />
             </button>
          </div>
          
          <div className="relative">
             <button 
                onClick={emergencyCall}
                className="p-3 bg-rose-600 rounded-full text-white shadow-lg shadow-rose-900/50 hover:bg-rose-500 animate-pulse"
             >
                <Phone className="w-6 h-6" />
             </button>
             <HelpLabel text={t.desc_sos} />
          </div>
        </div>
      )}

      {/* Menus */}
      <HamburgerMenu 
        isOpen={isMenuOpen} 
        onClose={() => setIsMenuOpen(false)} 
        currentLang={language}
        setLang={(l) => { setLanguage(l); setIsMenuOpen(false); }}
        onOpenInfo={(type) => { setInfoModalType(type); setIsMenuOpen(false); }}
        onOpenHistory={() => { setAppState(AppState.HISTORY); setIsMenuOpen(false); }}
      />
      <InfoModal 
        isOpen={!!infoModalType} 
        onClose={() => setInfoModalType(null)} 
        type={infoModalType} 
        lang={language} 
      />

      {/* --- IDLE STATE --- */}
      {appState === AppState.IDLE && (
        <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center space-y-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black">
          <div className="relative group cursor-pointer" onClick={handleStart}>
            <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
            <div className="relative bg-slate-900 p-8 rounded-full border border-slate-800 shadow-2xl">
              <Activity className="w-20 h-20 text-cyan-500" />
            </div>
          </div>
          <div className="space-y-4 max-w-sm">
            <h1 className="text-4xl font-bold tracking-tight text-white">{t.appTitle}</h1>
            <p className="text-slate-400 text-sm leading-relaxed">{t.appSubtitle}</p>
            <p className="text-xs text-cyan-700 font-mono tracking-widest">{t.creatorCredit.toUpperCase()}</p>
          </div>
          <button 
            onClick={handleStart}
            className="w-full max-w-xs py-4 bg-cyan-700 hover:bg-cyan-600 text-white font-bold rounded-lg shadow-lg shadow-cyan-900/20 transition-all active:scale-95 uppercase tracking-widest text-sm flex items-center justify-center gap-3"
          >
            <Camera className="w-5 h-5" />
            {t.startCamera}
          </button>
        </div>
      )}

      {/* --- HISTORY STATE --- */}
      {appState === AppState.HISTORY && (
          <div className="fixed inset-0 bg-slate-950 z-50 overflow-y-auto p-4 animate-in slide-in-from-left">
              <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                      <History className="w-6 h-6 text-cyan-400" /> {t.history}
                  </h2>
                  <button onClick={closeOverlay} className="p-2 bg-slate-800 rounded-full"><X className="w-5 h-5" /></button>
              </div>
              <div className="space-y-4">
                  {scanHistory.length === 0 ? (
                      <p className="text-slate-500 text-center py-10">Aucun historique disponible.</p>
                  ) : (
                      scanHistory.map((item, idx) => (
                          <div key={idx} className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex justify-between items-center" onClick={() => { setAnalysisResult(item); setAppState(AppState.RESULTS); }}>
                              <div>
                                  <h3 className="font-bold text-white">
                                      {item.type === 'general' ? 'Check-up' : item.data.conditionName}
                                  </h3>
                                  <p className="text-xs text-slate-500">
                                      {new Date(item.data.timestamp || Date.now()).toLocaleDateString()}
                                  </p>
                              </div>
                              <div className="px-3 py-1 bg-cyan-900/30 text-cyan-400 text-xs rounded">Voir</div>
                          </div>
                      ))
                  )}
              </div>
          </div>
      )}

      {/* --- MODE SELECTION --- */}
      {appState === AppState.MODE_SELECTION && (
         <div className="flex flex-col min-h-screen bg-slate-950 p-6 pt-24 animate-in slide-in-from-right duration-300">
            <h2 className="text-2xl font-bold text-white mb-8 text-center uppercase tracking-wider">{t.selectMode}</h2>
            <div className="grid gap-4 max-w-md mx-auto w-full">
                <button 
                    onClick={() => selectMode('general')}
                    className="p-6 bg-slate-900 border border-slate-700 rounded-xl hover:bg-cyan-900/20 hover:border-cyan-500 transition-all text-left group"
                >
                    <div className="flex items-center gap-4 mb-2">
                        <div className="p-3 bg-cyan-500/10 rounded-lg text-cyan-400 group-hover:bg-cyan-500 group-hover:text-white transition-colors">
                            <Activity className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-bold text-white">{t.modeGeneralTitle}</h3>
                    </div>
                    <p className="text-sm text-slate-400 pl-[4.5rem]">{t.modeGeneralDesc}</p>
                </button>

                <button 
                    onClick={() => selectMode('symptom')}
                    className="p-6 bg-slate-900 border border-slate-700 rounded-xl hover:bg-emerald-900/20 hover:border-emerald-500 transition-all text-left group"
                >
                    <div className="flex items-center gap-4 mb-2">
                         <div className="p-3 bg-emerald-500/10 rounded-lg text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                            <Stethoscope className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-bold text-white">{t.modeSymptomTitle}</h3>
                    </div>
                    <p className="text-sm text-slate-400 pl-[4.5rem]">{t.modeSymptomDesc}</p>
                </button>

                 <button 
                    onClick={() => selectMode('lab')}
                    className="p-6 bg-slate-900 border border-slate-700 rounded-xl hover:bg-rose-900/20 hover:border-rose-500 transition-all text-left group"
                >
                    <div className="flex items-center gap-4 mb-2">
                         <div className="p-3 bg-rose-500/10 rounded-lg text-rose-400 group-hover:bg-rose-500 group-hover:text-white transition-colors">
                            <Beaker className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-bold text-white">{t.modeLabTitle}</h3>
                    </div>
                    <p className="text-sm text-slate-400 pl-[4.5rem]">{t.modeLabDesc}</p>
                </button>
            </div>
            <button onClick={closeOverlay} className="mt-auto mx-auto p-4 text-slate-500 hover:text-white bg-slate-900 rounded-full mt-8">
                <XCircle className="w-8 h-8" />
            </button>
         </div>
      )}

      {/* --- BODY PART SELECTION --- */}
      {appState === AppState.BODY_PART_SELECTION && (
        <BodyPartSelector 
            onSelect={selectBodyPart} 
            onCancel={closeOverlay} 
            lang={language} 
        />
      )}

      {/* --- SAMPLE SELECTION --- */}
      {appState === AppState.SAMPLE_SELECTION && (
        <SampleSelector 
            onSelect={selectSample} 
            onCancel={closeOverlay} 
            lang={language} 
        />
      )}

      {/* --- CAMERA & SCANNING --- */}
      {(appState === AppState.CAMERA || appState === AppState.SCANNING) && (
        <div className="relative h-screen w-full bg-black flex flex-col overflow-hidden">
          
          <div className="relative flex-1 overflow-hidden">
             <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              style={getVideoStyle()}
              className={`w-full h-full object-cover transition-all duration-300 ${appState === AppState.SCANNING ? 'opacity-40 blur-sm' : 'opacity-100'}`}
            />
            
            {showGrid && (
                <div className="absolute inset-0 z-20 pointer-events-none opacity-50 grid grid-cols-3 grid-rows-3">
                    {[...Array(9)].map((_, i) => (
                        <div key={i} className="border border-white/30"></div>
                    ))}
                </div>
            )}

            <div className="absolute top-4 right-4 flex flex-col items-end z-30 pointer-events-none space-y-1">
                <span className="text-[10px] font-mono text-cyan-400 bg-black/60 px-2 py-1 rounded border border-cyan-900">{t.systemOnline}</span>
                <span className="text-[10px] font-mono text-emerald-400 bg-black/60 px-2 py-1 rounded border border-emerald-900">{t.qualityHigh}</span>
                <span className="text-[10px] font-mono text-slate-300 bg-black/60 px-2 py-1 rounded">
                    {scanMode === 'general' ? t.modeBiometric : scanMode === 'lab' ? t.modeLab : t.modeMedical}
                </span>
                {activeFilter !== 'none' && (
                    <span className="text-[10px] font-mono text-rose-400 bg-black/60 px-2 py-1 rounded border border-rose-900 animate-pulse">
                        FX: {activeFilter.toUpperCase()}
                    </span>
                )}
            </div>

            <div className="absolute top-20 left-4 z-30 flex flex-col gap-4">
                <div className="relative">
                    <button onClick={toggleFlashlight} className={`p-3 rounded-full transition-colors ${isFlashlightOn ? 'bg-yellow-500 text-black' : 'bg-black/50 text-white hover:bg-slate-800'}`}>
                        <Zap className="w-5 h-5" />
                    </button>
                    <HelpLabel text={t.desc_flash} />
                </div>
                <div className="relative">
                    <button onClick={switchCamera} className="p-3 rounded-full bg-black/50 text-white hover:bg-slate-800 transition-colors">
                        <SwitchCamera className="w-5 h-5" />
                    </button>
                    <HelpLabel text={t.desc_switch} />
                </div>
                <div className="relative">
                     <button onClick={() => setShowGrid(!showGrid)} className={`p-3 rounded-full transition-colors ${showGrid ? 'bg-cyan-600 text-white' : 'bg-black/50 text-white hover:bg-slate-800'}`}>
                        <Grid className="w-5 h-5" />
                    </button>
                    <HelpLabel text={t.desc_grid} />
                </div>
                <div className="relative">
                    <button onClick={() => toggleFilter('microscope')} className={`p-3 rounded-full transition-colors ${activeFilter === 'microscope' ? 'bg-indigo-600 text-white border border-indigo-400' : 'bg-black/50 text-white hover:bg-slate-800'}`}>
                        <Search className="w-5 h-5" />
                    </button>
                     <HelpLabel text={t.desc_micro} />
                </div>
                <div className="relative">
                    <button onClick={() => toggleFilter('thermal')} className={`p-3 rounded-full transition-colors ${activeFilter === 'thermal' ? 'bg-rose-600 text-white' : 'bg-black/50 text-white hover:bg-slate-800'}`}>
                        <Eye className="w-5 h-5" />
                    </button>
                    <HelpLabel text={t.thermal} />
                </div>
                <div className="relative">
                    <button onClick={() => setShowHelp(!showHelp)} className={`p-3 rounded-full transition-colors ${showHelp ? 'bg-amber-500 text-black' : 'bg-black/50 text-white hover:bg-slate-800'}`}>
                        <HelpCircle className="w-5 h-5" />
                    </button>
                </div>
            </div>

             <div className="absolute top-1/2 right-4 -translate-y-1/2 z-30 flex flex-col gap-2 items-center bg-black/40 p-2 rounded-full backdrop-blur">
                <span className="text-[9px] font-bold text-slate-300">5x</span>
                <input 
                    type="range" 
                    min="1" 
                    max="5" 
                    step="0.1" 
                    value={zoomLevel} 
                    onChange={(e) => setZoomLevel(parseFloat(e.target.value))}
                    className="h-32 w-1 appearance-none bg-slate-600 rounded-lg outline-none slider-vertical"
                    style={{ writingMode: 'vertical-lr', direction: 'rtl' }}
                />
                <span className="text-[9px] font-bold text-slate-300">1x</span>
             </div>

            {appState === AppState.SCANNING && <ScanningOverlay text={t.scanning} />}
          </div>

          <div className="h-36 bg-slate-950/80 backdrop-blur border-t border-slate-800 flex items-center justify-center relative z-20 pb-4">
             <button onClick={resetApp} className="absolute left-8 p-3 rounded-full text-slate-400 hover:bg-slate-900 hover:text-white transition-colors">
               <XCircle className="w-8 h-8" />
             </button>
             
             {appState === AppState.CAMERA && (
               <div className="relative">
                   <button onClick={captureAndScan} className="group relative">
                     <div className={`absolute -inset-1 rounded-full blur opacity-40 group-hover:opacity-80 transition duration-300 ${activeFilter === 'microscope' ? 'bg-indigo-500' : 'bg-gradient-to-r from-cyan-400 to-blue-500'}`}></div>
                     <div className="relative w-20 h-20 rounded-full border-4 border-slate-200 bg-white flex items-center justify-center transition-transform active:scale-90 shadow-2xl">
                        <div className="w-16 h-16 bg-slate-100 rounded-full border border-slate-300"></div>
                     </div>
                   </button>
                   <div className="absolute top-24 left-1/2 -translate-x-1/2">
                       <HelpLabel text={t.desc_scan} />
                   </div>
               </div>
             )}
          </div>
        </div>
      )}

      {/* --- RESULTS --- */}
      {appState === AppState.RESULTS && analysisResult && (
        <>
            {analysisResult.type === 'general' ? (
                <ResultCard data={analysisResult.data} onReset={closeOverlay} lang={language} />
            ) : (
                <MedicalResultCard data={analysisResult.data} onClose={closeOverlay} lang={language} />
            )}
        </>
      )}

      {/* --- ERROR --- */}
      {appState === AppState.ERROR && (
        <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center space-y-6 bg-slate-950">
           <div className="p-6 bg-slate-900 rounded-full border border-slate-800">
             <XCircle className="w-12 h-12 text-rose-500" />
           </div>
           <div className="space-y-2">
             <h2 className="text-xl font-bold text-white">System Error</h2>
             <p className="text-slate-400 text-sm">{errorMsg}</p>
           </div>
           <button onClick={resetApp} className="px-8 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-lg flex items-center gap-2 text-sm font-bold tracking-wide uppercase border border-slate-700">
             <RefreshCw className="w-4 h-4" />
             {t.retry}
           </button>
        </div>
      )}
    </div>
  );
};

export default App;