import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Shield, Check, Phone, Mail, FileText, Camera, BookOpen, AlertCircle, Award, Sparkles } from 'lucide-react';

export default function TrustProfile() {
  const { currentUser, submitVerification } = useApp();

  const [activeStep, setActiveStep] = useState(null); // null | govId | selfie | college
  const [govIdType, setGovIdType] = useState('Aadhaar Card');
  const [collegeName, setCollegeName] = useState('Chandigarh University');
  const [rollNo, setRollNo] = useState('');
  
  // Selfie simulation states
  const [selfieState, setSelfieState] = useState('idle'); // idle | viewing | snapping | matched
  const [selfiePhoto, setSelfiePhoto] = useState(null);
  const [selfieProgress, setSelfieProgress] = useState(0);

  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // Trigger selfie matching simulation
  const startSelfieCamera = async () => {
    setSelfieState('viewing');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 400, height: 400, facingMode: 'user' }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      console.warn("Selfie camera permission denied or unavailable. Fallback active.");
      // Just simulate streaming
      setSelfieState('viewing');
    }
  };

  const handleSnapSelfie = async () => {
    setSelfieState('snapping');
    setSelfieProgress(0);

    // Stop actual camera stream if active
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }

    // Capture simulated selfie image (Dicebear avatar)
    setSelfiePhoto(`https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser.name}`);

    // Simulation log intervals
    const interval = setInterval(() => {
      setSelfieProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          setSelfieState('matched');
          // Complete verification in database
          submitVerification('selfie');
          return 100;
        }
        return p + 20;
      });
    }, 300);
  };

  const handleGovIdSubmit = async (e) => {
    e.preventDefault();
    await submitVerification('govId', { govIdType });
    setActiveStep(null);
  };

  const handleCollegeSubmit = async (e) => {
    e.preventDefault();
    if (!rollNo) return;
    await submitVerification('college', { collegeName, rollNo });
    setActiveStep(null);
  };

  // SVG parameters for Trust Meter Circle
  const radius = 55;
  const circumference = 2 * Math.PI * radius;
  const score = currentUser?.trustScore || 50;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const getScoreTheme = (s) => {
    if (s >= 90) return { stroke: 'stroke-emerald-500', text: 'text-emerald-400', label: 'Gold Trust Tier' };
    if (s >= 75) return { stroke: 'stroke-amber-500', text: 'text-amber-400', label: 'Silver Trust Tier' };
    return { stroke: 'stroke-rose-500', text: 'text-rose-400', label: 'Basic Account' };
  };

  const theme = getScoreTheme(score);

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 select-none animate-fadeIn">
      
      {/* LEFT PANEL: TRUST METER & SCORES */}
      <div className="lg:col-span-4 flex flex-col gap-5">
        
        {/* SVG Trust Gauge */}
        <div className="rounded-2xl border border-brand-border bg-brand-panel p-6 flex flex-col items-center gap-4 text-center shadow-xl">
          <h3 className="font-outfit font-extrabold text-xs text-slate-400 uppercase tracking-wider">Live Trust Score</h3>
          
          <div className="relative w-36 h-36 flex items-center justify-center">
            {/* SVG Circle Gauge */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r={radius}
                className="stroke-slate-800 fill-none"
                strokeWidth="10"
              />
              <circle
                cx="72"
                cy="72"
                r={radius}
                className={`${theme.stroke} fill-none transition-all duration-1000 ease-out`}
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className={`text-3xl font-extrabold font-outfit ${theme.text}`}>{score}</span>
              <span className="text-[10px] text-slate-500 font-bold uppercase">/ 100</span>
            </div>
          </div>

          <div>
            <h4 className={`text-sm font-bold ${theme.text} flex items-center justify-center gap-1`}>
              <Sparkles className="w-4 h-4" /> {theme.label}
            </h4>
            <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed">
              Higher trust levels unlock deposit waivers (0% deposit), premium electronics listings, and fast approvals.
            </p>
          </div>
        </div>

        {/* Verification History Log */}
        <div className="rounded-2xl border border-brand-border/60 bg-brand-panel/40 p-5 flex flex-col gap-3">
          <h4 className="font-outfit font-bold text-xs text-slate-300 uppercase tracking-wide flex items-center gap-1">
            <Award className="w-4 h-4 text-brand-secondary" /> Trust Activity Log
          </h4>
          <div className="flex flex-col gap-2 max-h-48 overflow-y-auto scrollbar-thin">
            {currentUser?.verificationHistory?.map((hist, idx) => (
              <div key={idx} className="flex justify-between items-center text-[10px] border-b border-brand-border/20 last:border-0 pb-1.5 pt-0.5">
                <div>
                  <p className="font-bold text-slate-200">{hist.action}</p>
                  <p className="text-[9px] text-slate-500 font-mono mt-0.5">{hist.date}</p>
                </div>
                <span className={`font-bold ${hist.points > 0 ? 'text-brand-accent' : 'text-brand-danger'}`}>
                  {hist.points > 0 ? `+${hist.points}` : hist.points} pts
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* RIGHT PANEL: CHECKLIST */}
      <div className="lg:col-span-8 flex flex-col gap-4">
        <div className="bg-brand-panel border border-brand-border/60 rounded-2xl p-5 shadow-xl">
          
          <div className="border-b border-brand-border pb-3 mb-4">
            <h3 className="font-outfit font-extrabold text-sm text-slate-200 uppercase tracking-wide">Identity Credentials Verification</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Submit college enrollments or government IDs. Fully secure & encrypted on LendTrust vaults.</p>
          </div>

          <div className="flex flex-col gap-3">
            
            {/* 1. Phone Verification (Standard) */}
            <div className="flex items-center justify-between bg-slate-900/60 border border-slate-700/40 p-3 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Phone OTP Authentication</h4>
                  <p className="text-[9px] text-slate-500">Verified via one-time SMS text passcode.</p>
                </div>
              </div>
              <span className="text-[10px] font-bold text-brand-accent bg-brand-accent/10 px-2 py-0.5 rounded flex items-center gap-0.5">
                <Check className="w-3.5 h-3.5" /> Verified (+10)
              </span>
            </div>

            {/* 2. Email Address (Standard) */}
            <div className="flex items-center justify-between bg-slate-900/60 border border-slate-700/40 p-3 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Institutional Email Address</h4>
                  <p className="text-[9px] text-slate-500">Verified via email link verification.</p>
                </div>
              </div>
              <span className="text-[10px] font-bold text-brand-accent bg-brand-accent/10 px-2 py-0.5 rounded flex items-center gap-0.5">
                <Check className="w-3.5 h-3.5" /> Verified (+5)
              </span>
            </div>

            {/* 3. Government ID Verification */}
            <div className="flex flex-col gap-2.5 bg-slate-900/60 border border-slate-700/40 p-3 rounded-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
                    currentUser?.verification?.govId?.verified 
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                      : 'bg-brand-primary/10 border-brand-primary/20 text-brand-primary'
                  }`}>
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">Government Identity Card</h4>
                    <p className="text-[9px] text-slate-500">Aadhaar Card, Passport, or Driver's License verification.</p>
                  </div>
                </div>
                {currentUser?.verification?.govId?.verified ? (
                  <span className="text-[10px] font-bold text-brand-accent bg-brand-accent/10 px-2 py-0.5 rounded flex items-center gap-0.5">
                    <Check className="w-3.5 h-3.5" /> {currentUser.verification.govId.type} Verified (+30)
                  </span>
                ) : (
                  <button
                    onClick={() => setActiveStep(activeStep === 'govId' ? null : 'govId')}
                    className="px-3 py-1 bg-brand-primary hover:bg-brand-primary/95 text-white font-bold text-xs rounded transition-all cursor-pointer"
                  >
                    Verify ID
                  </button>
                )}
              </div>

              {activeStep === 'govId' && (
                <form onSubmit={handleGovIdSubmit} className="border-t border-brand-border/40 pt-3 mt-1 flex flex-col gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] text-slate-500 font-bold">SELECT CARD TYPE</label>
                    <select
                      value={govIdType}
                      onChange={(e) => setGovIdType(e.target.value)}
                      className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none"
                    >
                      <option>Aadhaar Card</option>
                      <option>Driver's License</option>
                      <option>Passport ID</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] text-slate-500 font-bold">MOCK SCAN FRONT FACE</label>
                    <div className="border border-dashed border-slate-700 rounded px-3 py-4 text-center text-xs text-slate-500 cursor-pointer hover:border-brand-primary/40 bg-slate-950/40">
                      📸 Drag front card photo or click to upload
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="self-end px-4 py-1.5 rounded bg-brand-primary hover:bg-brand-primary/90 text-white font-bold text-xs"
                  >
                    Submit ID Verification
                  </button>
                </form>
              )}
            </div>

            {/* 4. Selfie / Webcam Verification */}
            <div className="flex flex-col gap-2.5 bg-slate-900/60 border border-slate-700/40 p-3 rounded-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
                    currentUser?.verification?.selfie?.verified 
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                      : 'bg-brand-primary/10 border-brand-primary/20 text-brand-primary'
                  }`}>
                    <Camera className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">Face Recognition Selfie Match</h4>
                    <p className="text-[9px] text-slate-500">Live webcam selfie comparison matching government ID parameters.</p>
                  </div>
                </div>
                {currentUser?.verification?.selfie?.verified ? (
                  <span className="text-[10px] font-bold text-brand-accent bg-brand-accent/10 px-2 py-0.5 rounded flex items-center gap-0.5">
                    <Check className="w-3.5 h-3.5" /> Face Matched (+20)
                  </span>
                ) : (
                  <button
                    onClick={() => setActiveStep(activeStep === 'selfie' ? null : 'selfie')}
                    className="px-3 py-1 bg-brand-primary hover:bg-brand-primary/95 text-white font-bold text-xs rounded transition-all cursor-pointer"
                  >
                    Verify Selfie
                  </button>
                )}
              </div>

              {activeStep === 'selfie' && (
                <div className="border-t border-brand-border/40 pt-3 mt-1 flex flex-col items-center gap-3">
                  
                  {/* Circle Viewfinder for Webcam Selfie */}
                  <div className="relative w-40 h-40 rounded-full border-4 border-dashed border-brand-primary bg-slate-950 overflow-hidden flex items-center justify-center">
                    {selfieState === 'idle' && (
                      <button
                        onClick={startSelfieCamera}
                        className="p-2.5 rounded-full bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700"
                      >
                        <Camera className="w-6 h-6" />
                      </button>
                    )}

                    {selfieState === 'viewing' && (
                      <div className="w-full h-full relative flex items-center justify-center">
                        {/* Mock camera spinner if sandbox fails */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-[10px] text-slate-500 p-2 text-center bg-brand-panelLight/40">
                          <Camera className="w-8 h-8 text-brand-primary animate-pulse mb-1" />
                          Diagnostic Front camera feed ready
                        </div>
                        <video ref={videoRef} className="w-full h-full object-cover scale-x-[-1] hidden" muted playsInline />
                        <button
                          onClick={handleSnapSelfie}
                          className="absolute bottom-2 px-3 py-1 bg-brand-accent hover:bg-brand-accent/90 text-slate-950 font-bold text-[10px] rounded-full shadow"
                        >
                          Snap Selfie
                        </button>
                      </div>
                    )}

                    {selfieState === 'snapping' && (
                      <div className="text-center p-2 flex flex-col items-center gap-1.5">
                        <span className="text-[10px] font-bold text-brand-primary animate-pulse">FACIAL MAPPING...</span>
                        <div className="w-20 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div className="bg-brand-primary h-full transition-all duration-300" style={{ width: `${selfieProgress}%` }} />
                        </div>
                      </div>
                    )}

                    {selfieState === 'matched' && (
                      <img src={selfiePhoto} alt="Selfie matched" className="w-full h-full object-cover scale-x-[-1] animate-scaleUp" />
                    )}
                  </div>

                  {selfieState === 'matched' && (
                    <div className="text-center">
                      <p className="text-xs font-bold text-brand-accent flex items-center justify-center gap-1">
                        <Check className="w-4 h-4" /> Facial biometric details match government ID!
                      </p>
                      <button
                        onClick={() => setActiveStep(null)}
                        className="mt-2.5 px-4 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
                      >
                        Done
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 5. College ID / Residence enrollment */}
            <div className="flex flex-col gap-2.5 bg-slate-900/60 border border-slate-700/40 p-3 rounded-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
                    currentUser?.verification?.college?.verified 
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                      : 'bg-brand-primary/10 border-brand-primary/20 text-brand-primary'
                  }`}>
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">Campus College Verification</h4>
                    <p className="text-[9px] text-slate-500">Hostel blocks enrollment, college student ID, or society unit verification.</p>
                  </div>
                </div>
                {currentUser?.verification?.college?.verified ? (
                  <span className="text-[10px] font-bold text-brand-accent bg-brand-accent/10 px-2 py-0.5 rounded flex items-center gap-0.5 truncate max-w-[200px]">
                    <Check className="w-3.5 h-3.5 shrink-0" /> {currentUser.verification.college.collegeName} ({currentUser.verification.college.rollNo}) Verified (+30)
                  </span>
                ) : (
                  <button
                    onClick={() => setActiveStep(activeStep === 'college' ? null : 'college')}
                    className="px-3 py-1 bg-brand-primary hover:bg-brand-primary/95 text-white font-bold text-xs rounded transition-all cursor-pointer"
                  >
                    Verify College
                  </button>
                )}
              </div>

              {activeStep === 'college' && (
                <form onSubmit={handleCollegeSubmit} className="border-t border-brand-border/40 pt-3 mt-1 flex flex-col gap-3 max-w-sm">
                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] text-slate-500 font-bold">COLLEGE / SOCIETY NAME</label>
                    <select
                      value={collegeName}
                      onChange={(e) => setCollegeName(e.target.value)}
                      className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none"
                    >
                      <option>Chandigarh University</option>
                      <option>Bandra Residency Society</option>
                      <option>Hostel Block C</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] text-slate-500 font-bold">ROLL NUMBER / DOOR UNIT ID</label>
                    <input
                      type="text"
                      required
                      value={rollNo}
                      onChange={(e) => setRollNo(e.target.value)}
                      placeholder="e.g. 22B1049 or B-302"
                      className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-slate-300 placeholder-slate-600 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] text-slate-500 font-bold">UPLOAD ENROLLMENT PROOF / ID CARD</label>
                    <div className="border border-dashed border-slate-700 rounded px-3 py-3 text-center text-xs text-slate-500 cursor-pointer bg-slate-950/40">
                      📎 Attach file or drop document PDF
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="self-end px-4 py-1.5 rounded bg-brand-primary hover:bg-brand-primary/90 text-white font-bold text-xs"
                  >
                    Verify Enrollment
                  </button>
                </form>
              )}
            </div>

          </div>
        </div>
      </div>

    </div>
  );
}
