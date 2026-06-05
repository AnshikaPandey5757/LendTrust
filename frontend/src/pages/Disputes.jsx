import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ShieldAlert, Check, Sparkles, Clipboard, Scale, Brain } from 'lucide-react';

export default function Disputes() {
  const { disputes, resolveDispute, currentUser } = useApp();
  const [selectedDisputeId, setSelectedDisputeId] = useState(null);
  
  // Resolution inputs
  const [refundAmount, setRefundAmount] = useState(0);
  const [payoutAmount, setPayoutAmount] = useState(0);
  const [reason, setReason] = useState('Mutual settlement: repair fee deducted, remaining refunded.');

  // AI Arbitrator state
  const [isArbitrating, setIsArbitrating] = useState(false);
  const [aiVerdict, setAiVerdict] = useState(null);

  const handleAIArbitrate = async () => {
    if (!selectedDispute) return;
    setIsArbitrating(true);
    setAiVerdict(null);
    try {
      const res = await fetch(`/api/disputes/${selectedDispute.id}/arbitrate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (res.ok) {
        const data = await res.json();
        setAiVerdict(data);
        // Auto-fill slider and reason fields with AI suggestion
        setPayoutAmount(data.payoutAmountToLender);
        setRefundAmount(data.refundAmountToBorrower);
        setReason(data.verdictRationale);
      }
    } catch (err) {
      console.error('AI Arbitration failed:', err);
    } finally {
      setIsArbitrating(false);
    }
  };

  const activeDisputes = disputes;
  const selectedDispute = activeDisputes.find(d => d.id === selectedDisputeId) || activeDisputes[0];

  // Initialize resolution parameters when dispute changes
  React.useEffect(() => {
    if (selectedDispute) {
      // Suggest 60% payout to lender for repairs, 40% refund to borrower
      const suggestedPayout = selectedDispute.claimedDamageCost || Math.floor(selectedDispute.deposit * 0.5);
      setPayoutAmount(suggestedPayout);
      setRefundAmount(selectedDispute.deposit - suggestedPayout);
      setSelectedDisputeId(selectedDispute.id);
    }
  }, [selectedDisputeId, disputes.length]);

  const handleSliderChange = (val) => {
    const payout = Number(val);
    setPayoutAmount(payout);
    setRefundAmount(selectedDispute.deposit - payout);
  };

  const handleResolve = async () => {
    if (!selectedDispute) return;
    
    if ((refundAmount + payoutAmount) !== selectedDispute.deposit) {
      alert("Error: Total resolution split must equal the locked deposit: $" + selectedDispute.deposit);
      return;
    }

    const res = await resolveDispute(selectedDispute.id, refundAmount, payoutAmount, reason);
    if (res.success) {
      alert("Dispute resolved successfully. Escrow funds distributed, item is now available.");
      setSelectedDisputeId(null);
    } else {
      alert("Resolution error: " + res.error);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-6 flex flex-col gap-6 select-none animate-fadeIn">
      
      {/* Title */}
      <div className="border-b border-brand-border pb-3 flex items-center justify-between">
        <div>
          <h1 className="font-outfit text-2xl font-extrabold text-white flex items-center gap-2">
            <Scale className="w-6 h-6 text-brand-danger animate-pulse" /> Disputes Arbitration Court
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">Review AI compared condition reports. Settle escrow deposits fairly during damage claims.</p>
        </div>
        
        <span className="text-[10px] text-slate-400 font-bold bg-brand-panel border border-brand-border px-3 py-1 rounded-full">
          Active cases: {activeDisputes.filter(d => d.status === 'Unresolved').length}
        </span>
      </div>

      {activeDisputes.length === 0 ? (
        <div className="py-20 text-center rounded-2xl bg-brand-panel/30 border border-dashed border-slate-700/60 max-w-lg mx-auto w-full">
          <Check className="w-10 h-10 text-brand-accent mx-auto mb-3 animate-bounce" />
          <h3 className="text-xs font-bold text-slate-300">All Systems Clear</h3>
          <p className="text-[10px] text-slate-500 mt-1 max-w-xs mx-auto leading-relaxed">
            No active disputes found in your hyperlocal circle. Lending agreements are completed smoothly!
          </p>
          {/* Hackathon walkthrough note */}
          <div className="bg-brand-escrow/5 border border-brand-escrow/25 rounded-lg p-3 text-[10px] text-brand-escrow max-w-sm mx-auto mt-4 text-left">
            <p className="font-bold">💡 Hackathon Demo Guide:</p>
            <p className="mt-1">To test this screen, go to your **Dashboard**, rent an item, and click **Return Item**. Check the "Simulate Item Damage" box during return. An AI damage flag will trigger a dispute here instantly!</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Case List Sidebar */}
          <div className="lg:col-span-3 flex flex-col gap-3">
            <h4 className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Active Cases</h4>
            <div className="flex flex-col gap-2">
              {activeDisputes.map(disp => (
                <button
                  key={disp.id}
                  onClick={() => setSelectedDisputeId(disp.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex flex-col gap-1.5 shadow-sm ${
                    selectedDispute?.id === disp.id
                      ? 'bg-brand-panel border-brand-danger shadow-[0_0_12px_rgba(244,63,94,0.06)]'
                      : 'bg-brand-panel/60 border-brand-border/40 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex justify-between items-start gap-1">
                    <span className="text-[10px] font-bold text-slate-200 truncate max-w-[130px]">{disp.itemTitle}</span>
                    <span className={`text-[8px] font-bold px-1.5 py-0.2 rounded border ${
                      disp.status === 'Resolved' 
                        ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' 
                        : 'text-brand-danger bg-brand-danger/10 border-brand-danger/20 animate-pulse'
                    }`}>
                      {disp.status}
                    </span>
                  </div>
                  <div className="flex justify-between text-[9px] text-slate-400">
                    <span>Deposit: ${disp.deposit}</span>
                    <span className="font-mono">Case #{disp.id.split('_')[1]?.substring(2,6) || 'N/A'}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Dispute details & comparison portal */}
          {selectedDispute && (
            <div className="lg:col-span-9 flex flex-col gap-5">
              
              {/* Alert Header */}
              <div className="rounded-xl border border-brand-danger/30 bg-brand-danger/5 p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex gap-2.5 items-start">
                  <ShieldAlert className="w-5 h-5 text-brand-danger shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">Discrepancy: AI Verification Alert</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">{selectedDispute.description}</p>
                  </div>
                </div>
                <div className="text-[10px] font-mono text-slate-400 shrink-0">
                  Agreement hash: <span className="font-bold text-slate-300">0x8da...cfb18029d5b</span>
                </div>
              </div>

              {/* Split Screen Pre vs Post reports */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Pre-lending report details */}
                <div className="rounded-xl border border-brand-border bg-brand-panel p-4 flex flex-col gap-3 shadow-md">
                  <div className="flex justify-between items-center border-b border-brand-border/40 pb-2.5">
                    <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">🟢 Pre-Lending Baseline</span>
                    <span className="text-xs font-bold text-slate-200">AI Score: {selectedDispute.preReport?.overallScore || 9}/10</span>
                  </div>

                  <div className="aspect-video w-full rounded bg-slate-950 overflow-hidden relative border border-slate-800">
                    <img src={selectedDispute.preReport?.image || "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=400&q=80"} alt="Pre-scan item" className="w-full h-full object-cover" />
                    <div className="absolute top-2 left-2 px-1.5 py-0.2 rounded bg-black/60 text-[8px] text-emerald-400 font-bold border border-emerald-500/20">Checked Baseline</div>
                  </div>

                  <div>
                    <span className="text-[8px] text-slate-500 font-bold block uppercase tracking-wider">Defects Logged (Baseline)</span>
                    <div className="flex flex-col gap-1 mt-1">
                      {selectedDispute.preReport?.defects?.length === 0 ? (
                        <p className="text-[10px] text-slate-500 italic">No defects registered at checkout.</p>
                      ) : (
                        selectedDispute.preReport?.defects?.map((def, idx) => (
                          <div key={idx} className="bg-slate-900 border border-slate-800 rounded p-1.5 text-[9px] text-slate-400">
                            <span className="font-bold text-slate-200 capitalize">[{def.type}]</span> {def.location} - {def.description}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Post-return report details */}
                <div className="rounded-xl border border-brand-border bg-brand-panel p-4 flex flex-col gap-3 shadow-md">
                  <div className="flex justify-between items-center border-b border-brand-border/40 pb-2.5">
                    <span className="text-[10px] font-bold text-brand-danger flex items-center gap-1">🔴 Post-Return Diagnostics</span>
                    <span className="text-xs font-bold text-slate-200">AI Score: {selectedDispute.postReport?.overallScore || 5}/10</span>
                  </div>

                  <div className="aspect-video w-full rounded bg-slate-950 overflow-hidden relative border border-brand-danger/25">
                    <img src={selectedDispute.postReport?.image || "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=400&q=80"} alt="Post-scan item" className="w-full h-full object-cover grayscale-[30%] brightness-[90%]" />
                    <div className="absolute top-2 left-2 px-1.5 py-0.2 rounded bg-black/70 text-[8px] text-brand-danger font-bold border border-brand-danger/20">FLAGGED NEW DEFECT</div>
                    {/* Visual damage indicator overlay */}
                    <div className="absolute top-1/2 left-1/3 w-6 h-6 border-2 border-red-500 rounded-full animate-ping pointer-events-none" />
                    <div className="absolute top-1/2 left-1/3 w-6 h-6 border-2 border-red-500 rounded-full flex items-center justify-center pointer-events-none bg-red-500/10">
                      <span className="text-[7px] text-white font-bold font-mono">1</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[8px] text-brand-danger font-bold block uppercase tracking-wider">New Defects Logged (Return)</span>
                    <div className="flex flex-col gap-1 mt-1">
                      {selectedDispute.postReport?.defects?.filter(d => 
                        !selectedDispute.preReport?.defects?.some(pd => pd.description === d.description)
                      ).map((def, idx) => (
                        <div key={idx} className="bg-brand-danger/5 border border-brand-danger/20 rounded p-1.5 text-[9px] text-slate-300">
                          <span className="font-bold text-brand-danger capitalize">[{def.type}]</span> {def.location} - {def.description}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

              </div>

              {/* Settle Escrow Panel */}
              <div className="rounded-xl border border-brand-border bg-brand-panel p-5 flex flex-col gap-4 shadow-xl">
                <div className="border-b border-brand-border/40 pb-3 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Clipboard className="w-4 h-4 text-brand-primary" />
                    <h4 className="text-xs font-bold text-slate-200">Arbitration Settlement Sheet</h4>
                  </div>

                  {/* AI Arbitrator Button */}
                  {selectedDispute.status !== 'Resolved' && (
                    <button
                      onClick={handleAIArbitrate}
                      disabled={isArbitrating}
                      className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all border ${
                        isArbitrating
                          ? 'bg-violet-500/10 border-violet-500/20 text-violet-400 cursor-not-allowed'
                          : 'bg-gradient-to-r from-violet-600/20 to-brand-primary/20 border-brand-primary/40 text-brand-primary hover:border-brand-primary/80 hover:scale-[1.02] cursor-pointer'
                      }`}
                    >
                      {isArbitrating ? (
                        <><Sparkles className="w-3.5 h-3.5 animate-spin" /> AI Deliberating...</>
                      ) : (
                        <><Brain className="w-3.5 h-3.5" /> Ask AI Arbitrator</>
                      )}
                    </button>
                  )}
                </div>

                {/* AI Verdict Card */}
                {aiVerdict && (
                  <div className="bg-brand-primary/5 border border-brand-primary/25 rounded-xl p-4 flex flex-col gap-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-brand-primary/15 border border-brand-primary/25 flex items-center justify-center">
                        <Brain className="w-4 h-4 text-brand-primary" />
                      </div>
                      <div>
                        <p className="text-[10px] font-extrabold text-brand-primary uppercase tracking-wider">Gemini AI Arbitration Verdict</p>
                        <p className="text-[9px] text-slate-500">Escrow fields auto-populated below</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-lg p-2.5 text-center">
                        <p className="text-[9px] text-slate-500 mb-0.5">REFUND TO BORROWER</p>
                        <p className="text-lg font-extrabold text-brand-accent">${aiVerdict.refundAmountToBorrower}</p>
                      </div>
                      <div className="bg-brand-danger/5 border border-brand-danger/20 rounded-lg p-2.5 text-center">
                        <p className="text-[9px] text-slate-500 mb-0.5">PAYOUT TO LENDER</p>
                        <p className="text-lg font-extrabold text-brand-danger">${aiVerdict.payoutAmountToLender}</p>
                      </div>
                    </div>

                    <div className="bg-slate-900/60 rounded-lg p-3 text-[10px] text-slate-300 leading-relaxed border border-slate-700/40">
                      <p className="text-[9px] font-bold text-slate-500 mb-1 uppercase">Verdict Rationale</p>
                      {aiVerdict.verdictRationale}
                    </div>
                  </div>
                )}

                {selectedDispute.status === 'Resolved' ? (
                  <div className="bg-emerald-500/5 border border-emerald-500/25 rounded-lg p-4 text-xs flex flex-col gap-2">
                    <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                      <Check className="w-4 h-4" /> This case has been resolved and closed.
                    </div>
                    <div className="grid grid-cols-2 gap-4 border-t border-brand-border/20 pt-3 mt-1 text-slate-300">
                      <div>
                        <span className="text-[10px] text-slate-500">REFUNDED TO BORROWER</span>
                        <p className="font-bold mt-0.5">${selectedDispute.resolution.refundAmountToBorrower}</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500">PAID TO LENDER (REPAIRS)</span>
                        <p className="font-bold mt-0.5">${selectedDispute.resolution.payoutAmountToLender}</p>
                      </div>
                      <div className="col-span-full">
                        <span className="text-[10px] text-slate-500">RESOLUTION RATIONALE</span>
                        <p className="mt-0.5 leading-relaxed font-medium text-slate-400">{selectedDispute.resolution.reason}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between items-center text-xs font-bold text-slate-200">
                        <span>Escrow Split Divider</span>
                        <span className="text-brand-escrow">Deposit Pool: ${selectedDispute.deposit}</span>
                      </div>
                      
                      {/* Slider to divide deposit */}
                      <input
                        type="range"
                        min="0"
                        max={selectedDispute.deposit}
                        value={payoutAmount}
                        onChange={(e) => handleSliderChange(e.target.value)}
                        className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-primary"
                      />

                      <div className="flex justify-between text-[11px] font-bold mt-1 text-slate-400">
                        <span className="flex flex-col">
                          <span className="text-[9px] text-slate-500">REFUND BORROWER ({selectedDispute.borrowerName.split(' ')[0]})</span>
                          <span className="text-brand-accent text-sm mt-0.5">${refundAmount}</span>
                        </span>
                        <span className="flex flex-col items-end">
                          <span className="text-[9px] text-slate-500">PAYOUT LENDER ({selectedDispute.lenderName.split(' ')[0]})</span>
                          <span className="text-brand-danger text-sm mt-0.5">${payoutAmount}</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] text-slate-500 font-bold uppercase">Arbitration Verdict Notes / Reason</label>
                      <input
                        type="text"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="Specify repair cost basis, diagnostic reasoning..."
                        className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-primary"
                      />
                    </div>

                    <button
                      onClick={handleResolve}
                      className="w-full mt-1 py-3 bg-brand-primary hover:bg-brand-primary/95 text-white font-bold text-xs rounded-lg shadow-lg shadow-brand-primary/20 transition-all flex items-center justify-center gap-1 cursor-pointer animate-pulse-slow"
                    >
                      <Check className="w-4 h-4" /> Submit Arbitration Verdict
                    </button>
                  </div>
                )}
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
}
