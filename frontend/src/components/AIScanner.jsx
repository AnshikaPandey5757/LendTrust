import React, { useState, useRef, useEffect } from 'react';
import { Camera, RefreshCw, CheckCircle, ShieldAlert, Sparkles, LogIn, Disc } from 'lucide-react';

export default function AIScanner({ itemName, stage, onScanComplete, simulateDamage = false }) {
  const [streamActive, setStreamActive] = useState(false);
  const [scanState, setScanState] = useState('idle'); // idle | streaming | scanning | completed | error
  const [scanLogs, setScanLogs] = useState([]);
  const [capturedPhoto, setCapturedPhoto] = useState(null);
  const [scanResult, setScanResult] = useState(null);
  const [cameraError, setCameraError] = useState(false);

  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const logsTimeline = [
    "Initializing neural processing engine...",
    "Activating high-fidelity optical sensors...",
    "Isolating object contours and dimensions...",
    "Reading item serial number details...",
    "Scanning surface mesh for scratches and cracks...",
    "Comparing visual diffs with baseline reports...",
    "Finalizing condition report structures..."
  ];

  // Start webcam
  const startCamera = async () => {
    setCameraError(false);
    setScanState('streaming');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: 640, height: 480 }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setStreamActive(true);
    } catch (err) {
      console.warn("Webcam access rejected or not available. Falling back to camera simulation.", err);
      setCameraError(true);
      setStreamActive(false);
    }
  };

  // Stop webcam
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    setStreamActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  // Handle Scan Run
  const handleRunScan = async () => {
    setScanState('scanning');
    setScanLogs([]);
    
    // Cycle through logs with artificial delay to show scanning process
    for (let i = 0; i < logsTimeline.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 400));
      setScanLogs(prev => [...prev, logsTimeline[i]]);
    }

    try {
      const res = await fetch('/api/verify-condition', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemName,
          stage,
          imageBase64: capturedPhoto || "",
          simulateDamage
        })
      });
      const data = await res.ok ? await res.json() : null;
      
      if (data) {
        setScanResult(data);
        setScanState('completed');
        onScanComplete(data);
      } else {
        throw new Error("Could not parse condition verification report");
      }
    } catch (err) {
      console.error(err);
      setScanState('error');
    }
  };

  // Capture current camera frame (or mock it)
  const captureFrame = () => {
    if (streamActive && videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 480;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(videoRef.current, 0, 0, 640, 480);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setCapturedPhoto(dataUrl);
      stopCamera();
    } else {
      // Mock captured photo using an unsplash category placeholder
      const mockImages = {
        camera: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=400&q=80",
        projector: "https://images.unsplash.com/photo-1535016120720-40c646be5580?auto=format&fit=crop&w=400&q=80",
        vr: "https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?auto=format&fit=crop&w=400&q=80",
        keyboard: "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=400&q=80"
      };

      const key = Object.keys(mockImages).find(k => itemName.toLowerCase().includes(k)) || "camera";
      setCapturedPhoto(mockImages[key]);
    }
  };

  const getScoreBadge = (score) => {
    if (score >= 9) return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
    if (score >= 7) return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
    return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
  };

  return (
    <div className="w-full bg-brand-panel/60 border border-brand-border/60 rounded-xl overflow-hidden shadow-xl p-5 flex flex-col gap-4">
      
      {/* Title */}
      <div className="flex items-center justify-between border-b border-brand-border/40 pb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4.5 h-4.5 text-brand-accent animate-pulse" />
          <span className="font-outfit font-bold text-sm tracking-wide text-slate-200">
            AI CONDITION CHECK — <span className="uppercase text-brand-primary font-extrabold">{stage}</span>
          </span>
        </div>
        <span className="text-[10px] text-slate-400 px-2 py-0.5 rounded-full border border-slate-700 bg-slate-800">
          Target: {itemName.split(' ')[0]}
        </span>
      </div>

      {/* Viewfinder Area */}
      <div className="relative aspect-video rounded-lg overflow-hidden border border-brand-border bg-black/90 flex items-center justify-center">
        {scanState === 'idle' && (
          <div className="flex flex-col items-center gap-3 text-center px-4">
            <div className="w-14 h-14 rounded-full bg-brand-primary/10 flex items-center justify-center border border-brand-primary/20 text-brand-primary shadow-[0_0_15px_rgba(99,102,241,0.15)]">
              <Camera className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-300">Ready for visual analysis</p>
              <p className="text-[10px] text-slate-500 mt-1 max-w-xs leading-relaxed">
                We will perform a condition check of cracks, dents, scratches, and verify the serial number.
              </p>
            </div>
            <button
              onClick={startCamera}
              className="mt-2 px-4 py-2 rounded-lg bg-gradient-to-r from-brand-primary to-brand-secondary text-white text-xs font-bold hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
            >
              Start Diagnostic Camera
            </button>
          </div>
        )}

        {(scanState === 'streaming' || (scanState === 'idle' && streamActive)) && (
          <div className="w-full h-full relative">
            {cameraError ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/60 p-4">
                <Disc className="w-10 h-10 text-brand-primary animate-spin mb-3" />
                <p className="text-xs font-bold text-brand-primary">Simulated Visual Viewfinder Active</p>
                <p className="text-[10px] text-slate-400 text-center mt-1 max-w-xs leading-relaxed">
                  (Physical camera not detected in sandbox. Clicking capture will load baseline item images for scanning).
                </p>
              </div>
            ) : (
              <video
                ref={videoRef}
                className="w-full h-full object-cover scale-x-[-1]"
                muted
                playsInline
              />
            )}
            
            {/* Viewfinder Grid Overlay */}
            <div className="absolute inset-0 border-[20px] border-black/40 pointer-events-none flex items-center justify-center">
              <div className="w-4/5 h-4/5 border border-dashed border-brand-primary/45 rounded relative">
                <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-brand-primary" />
                <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-brand-primary" />
                <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-brand-primary" />
                <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-brand-primary" />
              </div>
            </div>

            <button
              onClick={captureFrame}
              className="absolute bottom-4 left-1/2 transform -translate-x-1/2 px-4 py-2 rounded-lg bg-brand-accent hover:bg-brand-accent/90 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg active:scale-95 transition-all"
            >
              <Camera className="w-4 h-4" /> Capture Diagnostic Frame
            </button>
          </div>
        )}

        {capturedPhoto && scanState !== 'idle' && scanState !== 'streaming' && (
          <div className="w-full h-full relative">
            <img
              src={capturedPhoto}
              alt="Scan capture"
              className="w-full h-full object-cover"
            />

            {/* Laser Line and Grid glow during active scans */}
            {scanState === 'scanning' && (
              <>
                <div className="absolute inset-0 scanner-grid pointer-events-none" />
                <div className="scanner-laser" />
              </>
            )}

            {/* Processing Logs Card overlay during scanning */}
            {scanState === 'scanning' && (
              <div className="absolute inset-x-4 bottom-4 rounded-lg bg-black/85 border border-emerald-500/25 p-3 flex flex-col gap-1 z-10 max-h-24 overflow-y-auto">
                <p className="text-[10px] text-brand-accent font-bold animate-pulse flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-accent animate-ping" />
                  ANALYZING SURFACE INTEGRITY
                </p>
                {scanLogs.map((log, index) => (
                  <p key={index} className="text-[9px] text-slate-300 font-mono tracking-tight">{`> ${log}`}</p>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Control Actions */}
      {capturedPhoto && scanState === 'completed' && (
        <div className="rounded-lg border border-brand-border bg-slate-900/40 p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-brand-accent" /> Scan Complete
            </span>
            <span className={`text-xs font-extrabold px-2 py-0.5 rounded-md ${getScoreBadge(scanResult.overallScore)}`}>
              Condition: {scanResult.overallScore}/10
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs font-medium border-t border-brand-border/40 pt-3">
            <div>
              <p className="text-[10px] text-slate-500">SERIAL NUMBER</p>
              <p className="text-slate-200 font-mono mt-0.5">{scanResult.serialNumber || 'N/A'}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-500">INTEGRITY STATUS</p>
              <p className={`font-bold mt-0.5 ${scanResult.defects && scanResult.defects.length > 0 ? 'text-brand-danger' : 'text-brand-accent'}`}>
                {scanResult.defects && scanResult.defects.length > 0 ? 'Flagged Defects' : 'Approved (Clean)'}
              </p>
            </div>
          </div>

          {scanResult.defects && scanResult.defects.length > 0 && (
            <div className="border-t border-brand-border/40 pt-3">
              <p className="text-[10px] text-brand-danger font-bold uppercase tracking-wider mb-1">Defects Logged</p>
              <div className="flex flex-col gap-1.5">
                {scanResult.defects.map((def, idx) => (
                  <div key={idx} className="bg-brand-danger/5 border border-brand-danger/25 rounded p-2 text-[11px] text-slate-300">
                    <span className="font-bold text-brand-danger capitalize">[{def.type}]</span> {def.location} - {def.description}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-2 justify-end pt-1">
            <button
              onClick={() => {
                setCapturedPhoto(null);
                setScanResult(null);
                startCamera();
              }}
              className="px-3 py-1.5 rounded border border-slate-700 hover:bg-slate-800 text-slate-300 text-xs font-bold transition-all flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Scan Again
            </button>
          </div>
        </div>
      )}

      {capturedPhoto && scanState === 'scanning' && (
        <div className="text-center py-2">
          <p className="text-xs font-semibold text-brand-accent animate-pulse">Running computer vision models... Please hold still</p>
        </div>
      )}

      {capturedPhoto && (scanState === 'idle' || scanState === 'streaming') && (
        <div className="flex justify-between items-center bg-slate-900/40 rounded-lg p-3 border border-brand-border">
          <span className="text-[11px] text-slate-400">Diagnostic image captured successfully.</span>
          <div className="flex gap-2">
            <button
              onClick={() => {
                setCapturedPhoto(null);
                startCamera();
              }}
              className="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-all"
            >
              Retake
            </button>
            <button
              onClick={handleRunScan}
              className="px-4 py-1.5 rounded bg-brand-primary hover:bg-brand-primary/90 text-white text-xs font-bold flex items-center gap-1 shadow-lg shadow-brand-primary/20 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" /> Analyze with AI
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
