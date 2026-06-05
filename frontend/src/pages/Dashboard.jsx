import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import AIScanner from '../components/AIScanner';
import { Calendar, DollarSign, PlusCircle, CheckCircle, HelpCircle, Package, ArrowUpRight, ArrowDownLeft, ShieldAlert, Award, Sparkles } from 'lucide-react';

export default function Dashboard({ onSelectItem, onGoToTab }) {
  const { currentUser, items, transactions, returnItem, listNewItem, refreshData } = useApp();
  
  const [activeSubTab, setActiveSubTab] = useState('rentals'); // rentals | list-item | points-shop
  const [returnTx, setReturnTx] = useState(null); // transaction being returned
  const [returnScanResult, setReturnScanResult] = useState(null);
  const [simulateDamage, setSimulateDamage] = useState(false);

  // Form State for listing new item
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [rentalFee, setRentalFee] = useState('');
  const [deposit, setDeposit] = useState('');
  const [replacementValue, setReplacementValue] = useState('');
  const [radius, setRadius] = useState('3');
  const [location, setLocation] = useState(currentUser?.location || 'Chandigarh University Staff Quarters, Campus');
  const [selectedImagePreset, setSelectedImagePreset] = useState('camera');

  const [isValuing, setIsValuing] = useState(false);
  const [aiRationale, setAiRationale] = useState('');

  const handleSuggestPricing = async () => {
    if (!title) return;
    setIsValuing(true);
    setAiRationale('');
    try {
      const res = await fetch('/api/items/suggest-price', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, category })
      });
      if (res.ok) {
        const data = await res.json();
        setRentalFee(data.rentalFee);
        setDeposit(data.deposit);
        setReplacementValue(data.replacementValue);
        setAiRationale(data.rationale);
      }
    } catch (err) {
      console.error("AI Pricing Suggestion failed:", err);
    } finally {
      setIsValuing(false);
    }
  };

  const imagePresets = {
    camera: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80",
    projector: "https://images.unsplash.com/photo-1535016120720-40c646be5580?auto=format&fit=crop&w=800&q=80",
    vr: "https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?auto=format&fit=crop&w=800&q=80",
    keyboard: "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=800&q=80",
    backpack: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
    drills: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80"
  };

  // Filter transactions relating to user
  const myLentTxs = transactions.filter(t => t.lenderId === currentUser?.id);
  const myBorrowedTxs = transactions.filter(t => t.borrowerId === currentUser?.id);

  // List item submit handler
  const handleListItem = async (e) => {
    e.preventDefault();
    if (!title || !description || !rentalFee || !deposit) {
      alert("Please fill in all required fields.");
      return;
    }

    const payload = {
      title,
      description,
      category,
      rentalFee: Number(rentalFee),
      deposit: Number(deposit),
      replacementValue: Number(replacementValue || deposit * 5),
      radius: Number(radius),
      location,
      image: imagePresets[selectedImagePreset] || imagePresets.camera,
      tags: [category.toLowerCase(), selectedImagePreset]
    };

    const res = await listNewItem(payload);
    if (res.success) {
      // Clear form
      setTitle('');
      setDescription('');
      setRentalFee('');
      setDeposit('');
      setReplacementValue('');
      setActiveSubTab('rentals');
    } else {
      alert("Error listing item: " + res.error);
    }
  };

  // Return scanner callback
  const handleReturnScanDone = (report) => {
    setReturnScanResult(report);
  };

  // Submit return
  const handleCompleteReturn = async () => {
    if (!returnScanResult) return;
    const res = await returnItem(returnTx.id, returnScanResult);
    if (res.success) {
      setReturnTx(null);
      setReturnScanResult(null);
      setSimulateDamage(false);
      // Wait a moment for notifications to register
      setTimeout(() => {
        refreshData();
      }, 500);
    } else {
      alert("Error returning item: " + res.error);
    }
  };

  // Points Store items
  const pointsItems = [
    { id: "gold_badge", name: "Premium Gold Trust Badge", cost: 150, desc: "Adds a shiny gold badge on your profile. Increases approval rate by 40%." },
    { id: "insurance_waiver", name: "Damage Waiver Insurance", cost: 100, desc: "Waives protection fee on your next 3 borrowing rentals." },
    { id: "boost_listing", name: "Featured Listing Booster", cost: 50, desc: "Bumps your item to the top of discovery maps for 7 days." }
  ];

  const handleRedeemPoints = (reward) => {
    if (currentUser.points < reward.cost) {
      alert("Insufficient trust points! Lend items or complete clean returns to earn more.");
      return;
    }
    currentUser.points -= reward.cost;
    currentUser.verificationHistory.push({
      action: `Redeemed: ${reward.name}`,
      points: -reward.cost,
      date: new Date().toISOString().split('T')[0]
    });
    alert(`Successfully redeemed ${reward.name}! -${reward.cost} points.`);
    refreshData();
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-6 flex flex-col gap-6 select-none animate-fadeIn">
      
      {/* Subnav Panel */}
      <div className="flex justify-between items-center border-b border-brand-border/40 pb-3">
        <div className="flex items-center gap-1 bg-brand-panel p-1 rounded-xl border border-brand-border/40">
          {[
            { id: 'rentals', label: 'Active Rentals' },
            { id: 'list-item', label: 'List New Item' },
            { id: 'points-shop', label: 'Trust Rewards Shop' }
          ].map(sub => (
            <button
              key={sub.id}
              onClick={() => setActiveSubTab(sub.id)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeSubTab === sub.id
                  ? 'bg-slate-800 text-slate-100 border border-slate-700/60'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {sub.label}
            </button>
          ))}
        </div>

        <div className="text-xs text-slate-400 flex items-center gap-2">
          <Award className="w-4.5 h-4.5 text-brand-secondary" />
          Available Trust Pool: <span className="font-extrabold text-white text-sm">{currentUser?.points || 0} pts</span>
        </div>
      </div>

      {/* SUBTAB 1: RENTALS TRACKER */}
      {activeSubTab === 'rentals' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Section 1: Items Borrowed (My Rentals) */}
          <div className="flex flex-col gap-4">
            <h3 className="font-outfit font-extrabold text-sm text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <ArrowDownLeft className="w-4 h-4 text-brand-primary" /> Rented Items (As Borrower)
            </h3>

            <div className="flex flex-col gap-3">
              {myBorrowedTxs.length === 0 ? (
                <div className="p-8 text-center bg-brand-panel/20 border border-brand-border/40 rounded-xl text-xs text-slate-500">
                  No active borrowed items. Find something on the Discover Map!
                </div>
              ) : (
                myBorrowedTxs.map(tx => (
                  <div key={tx.id} className="bg-brand-panel border border-brand-border/60 rounded-xl p-4 flex flex-col gap-3 shadow-md relative">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-xs font-bold text-slate-200">{tx.itemTitle}</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">Lender: {tx.lenderName}</p>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                        tx.status === 'Completed' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' :
                        tx.status === 'Disputed' ? 'text-brand-danger bg-brand-danger/10 border-brand-danger/20' :
                        'text-brand-escrow bg-brand-escrow/10 border-brand-escrow/20 animate-pulse'
                      }`}>
                        {tx.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 bg-slate-900/60 rounded-lg p-2.5 text-[10px] border border-slate-700/30">
                      <div>
                        <span className="text-slate-500 block text-[8px]">TOTAL PRICE</span>
                        <span className="font-bold text-slate-200 mt-0.5">${tx.totalPrice}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[8px]">ESCROW POOL</span>
                        <span className="font-bold text-brand-escrow mt-0.5">${tx.deposit} Held</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[8px]">RETURN DEADLINE</span>
                        <span className="font-bold text-slate-200 mt-0.5 font-mono">{tx.rentalEndDate}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-brand-border/40 pt-2.5">
                      <span className="text-[9px] text-slate-500 font-mono tracking-tight">Contract Hash: {tx.lendingAgreementHash.substring(0, 14)}...</span>
                      
                      {tx.status === 'Active' && (
                        <button
                          onClick={() => setReturnTx(tx)}
                          className="px-3.5 py-1.5 bg-brand-primary hover:bg-brand-primary/95 text-white font-bold text-xs rounded transition-all shadow shadow-brand-primary/20 cursor-pointer"
                        >
                          Initiate Return
                        </button>
                      )}

                      {tx.status === 'Disputed' && (
                        <button
                          onClick={() => onGoToTab('disputes')}
                          className="px-3.5 py-1.5 bg-brand-danger/10 border border-brand-danger/30 hover:bg-brand-danger/20 text-brand-danger font-bold text-xs rounded transition-all cursor-pointer"
                        >
                          Review Dispute
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Section 2: Items Lent (My Listings Out) */}
          <div className="flex flex-col gap-4">
            <h3 className="font-outfit font-extrabold text-sm text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <ArrowUpRight className="w-4 h-4 text-brand-secondary" /> Lent Out Items (As Lender)
            </h3>

            <div className="flex flex-col gap-3">
              {myLentTxs.length === 0 ? (
                <div className="p-8 text-center bg-brand-panel/20 border border-brand-border/40 rounded-xl text-xs text-slate-500">
                  You haven't lent out any items yet. Add a listing to earn trust points!
                </div>
              ) : (
                myLentTxs.map(tx => (
                  <div key={tx.id} className="bg-brand-panel border border-brand-border/60 rounded-xl p-4 flex flex-col gap-3 shadow-md relative">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-xs font-bold text-slate-200">{tx.itemTitle}</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">Borrower: {tx.borrowerName}</p>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                        tx.status === 'Completed' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' :
                        tx.status === 'Disputed' ? 'text-brand-danger bg-brand-danger/10 border-brand-danger/20' :
                        'text-brand-escrow bg-brand-escrow/10 border-brand-escrow/20'
                      }`}>
                        {tx.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 bg-slate-900/60 rounded-lg p-2.5 text-[10px] border border-slate-700/30">
                      <div>
                        <span className="text-slate-500 block text-[8px]">PAYOUT (FEE)</span>
                        <span className="font-bold text-brand-accent mt-0.5">+${tx.rentalFee * tx.days}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[8px]">SECURITY ESCROW</span>
                        <span className="font-bold text-brand-escrow mt-0.5">${tx.deposit} Held</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[8px]">EXPECTED RETURN</span>
                        <span className="font-bold text-slate-200 mt-0.5 font-mono">{tx.rentalEndDate}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-brand-border/40 pt-2.5">
                      <span className="text-[9px] text-slate-500 font-mono">Contract Hash: {tx.lendingAgreementHash.substring(0, 14)}...</span>
                      {tx.status === 'Disputed' && (
                        <button
                          onClick={() => onGoToTab('disputes')}
                          className="px-3.5 py-1.5 bg-brand-danger/10 border border-brand-danger/30 hover:bg-brand-danger/20 text-brand-danger font-bold text-xs rounded transition-all cursor-pointer"
                        >
                          Resolve Dispute
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      )}

      {/* SUBTAB 2: LIST ITEM FORM */}
      {activeSubTab === 'list-item' && (
        <form onSubmit={handleListItem} className="max-w-xl mx-auto w-full bg-brand-panel border border-brand-border rounded-2xl p-6 shadow-xl flex flex-col gap-4">
          <div className="border-b border-brand-border pb-3">
            <h3 className="font-outfit font-extrabold text-sm text-slate-200 uppercase tracking-wide">Register New Item Listing</h3>
            <p className="text-[10px] text-slate-400">Share items securely. Safe escrow handles deposits; platform rewards you with trust points.</p>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-400 font-bold">ITEM NAME (TITLE) *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Sony Alpha A7 III DSLR Camera"
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-slate-400 font-bold">CATEGORY *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-brand-primary"
              >
                <option>Electronics</option>
                <option>Household</option>
                <option>Tools</option>
                <option>Books</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-slate-400 font-bold">LEND RANGE (RADIUS IN KM)</label>
              <input
                type="number"
                value={radius}
                onChange={(e) => setRadius(e.target.value)}
                placeholder="3"
                className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-brand-primary"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-400 font-bold">DESCRIPTION & SPECS *</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mention accessories included, battery level, state, and specific rules..."
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-primary resize-none"
            />
          </div>

          {/* AI Price Advisor Button */}
          <div className="flex flex-col gap-2">
            <button
              type="button"
              disabled={!title || isValuing}
              onClick={handleSuggestPricing}
              className={`w-full py-2.5 rounded-lg border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                title && !isValuing
                  ? 'bg-gradient-to-r from-violet-600/20 to-brand-primary/20 border-brand-primary/40 text-brand-primary hover:border-brand-primary/80 hover:scale-[1.01]'
                  : 'bg-slate-800/40 border-slate-700/40 text-slate-500 cursor-not-allowed'
              }`}
            >
              {isValuing ? (
                <>
                  <Sparkles className="w-3.5 h-3.5 animate-spin" />
                  Gemini AI is analyzing market value...
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  ✨ AI Suggest Optimal Price & Deposit
                </>
              )}
            </button>

            {aiRationale && (
              <div className="bg-brand-primary/5 border border-brand-primary/20 rounded-lg p-3 text-[10px] text-slate-300 leading-relaxed flex items-start gap-2 animate-fadeIn">
                <Sparkles className="w-3.5 h-3.5 text-brand-primary shrink-0 mt-0.5" />
                <span>{aiRationale}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-slate-400 font-bold">RENTAL FEE / DAY ($) *</label>
              <input
                type="number"
                required
                value={rentalFee}
                onChange={(e) => setRentalFee(e.target.value)}
                placeholder="15"
                className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-brand-primary"
              />
            </div>
            
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-slate-400 font-bold">ESCROW DEPOSIT ($) *</label>
              <input
                type="number"
                required
                value={deposit}
                onChange={(e) => setDeposit(e.target.value)}
                placeholder="100"
                className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-brand-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] text-slate-400 font-bold">REPLACEMENT VALUE ($)</label>
              <input
                type="number"
                value={replacementValue}
                onChange={(e) => setReplacementValue(e.target.value)}
                placeholder="500"
                className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-brand-primary"
              />
            </div>
          </div>

          {/* Preset Images */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-400 font-bold">SELECT DEMO PRESET IMAGE</label>
            <div className="grid grid-cols-6 gap-2">
              {Object.keys(imagePresets).map(preset => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSelectedImagePreset(preset)}
                  className={`relative aspect-square rounded-lg border overflow-hidden transition-all ${
                    selectedImagePreset === preset 
                      ? 'border-brand-primary scale-95 ring-2 ring-brand-primary/20' 
                      : 'border-slate-700 grayscale hover:grayscale-0'
                  }`}
                >
                  <img src={imagePresets[preset]} alt={preset} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-400 font-bold">EXCHANGE MEETS CO-ORDINATES *</label>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-brand-primary"
            />
          </div>

          <button
            type="submit"
            className="w-full mt-2 py-3 bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-bold text-xs rounded-lg hover:scale-[1.01] active:scale-[0.99] transition-all duration-300 flex items-center justify-center gap-1 shadow-lg cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" /> Create Listing (+15 pts reward)
          </button>
        </form>
      )}

      {/* SUBTAB 3: REWARDS STORE */}
      {activeSubTab === 'points-shop' && (
        <div className="max-w-4xl mx-auto w-full flex flex-col gap-6">
          
          <div className="text-center max-w-md mx-auto flex flex-col gap-1">
            <h3 className="font-outfit font-extrabold text-lg text-white">Trust Points Rewards Store</h3>
            <p className="text-xs text-slate-400 leading-normal">
              Accumulate points from successful lending and safe returns. Redeem them for perks, fee waivers, or cosmetic badges.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {pointsItems.map(reward => {
              const canAfford = currentUser?.points >= reward.cost;
              return (
                <div key={reward.id} className="bg-brand-panel border border-brand-border/60 rounded-xl p-5 flex flex-col justify-between gap-4 shadow-lg hover:border-brand-secondary/35 transition-colors">
                  <div className="flex flex-col gap-2">
                    <div className="w-10 h-10 rounded-lg bg-brand-secondary/10 flex items-center justify-center border border-brand-secondary/20 text-brand-secondary">
                      <Sparkles className="w-5 h-5 animate-pulse" />
                    </div>
                    <h4 className="text-xs font-bold text-slate-100">{reward.name}</h4>
                    <p className="text-[10px] text-slate-400 leading-relaxed">{reward.desc}</p>
                  </div>

                  <div className="flex flex-col gap-2 border-t border-brand-border/40 pt-3 mt-1">
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span className="text-[9px] text-slate-500">COST:</span>
                      <span className="text-brand-secondary flex items-center gap-0.5"><Award className="w-3.5 h-3.5" /> {reward.cost} pts</span>
                    </div>

                    <button
                      onClick={() => handleRedeemPoints(reward)}
                      disabled={!canAfford}
                      className={`w-full py-2 rounded text-xs font-bold transition-all ${
                        canAfford
                          ? 'bg-brand-secondary hover:bg-brand-secondary/95 text-white shadow shadow-brand-secondary/20 cursor-pointer'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      Redeem Reward
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* RETURN ITEM DIAGNOSTIC MODAL */}
      {returnTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
          <div className="max-w-md w-full bg-brand-panel border border-brand-border/80 rounded-2xl p-5 flex flex-col gap-4 shadow-2xl animate-scaleUp">
            
            <div className="flex justify-between items-start border-b border-brand-border pb-3">
              <div>
                <h3 className="text-xs font-bold text-slate-200">Return Diagnostic Verification</h3>
                <p className="text-[10px] text-slate-400">Complete AI condition post-check for "{returnTx.itemTitle}"</p>
              </div>
              <button onClick={() => { setReturnTx(null); setReturnScanResult(null); }} className="text-xs text-slate-500 hover:text-slate-300">
                Cancel
              </button>
            </div>

            {/* Simulated Dispute Toggle */}
            <div className="bg-brand-danger/5 border border-brand-danger/25 rounded-lg p-3 text-xs flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-brand-danger flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 shrink-0" /> SIMULATE ITEM DAMAGE?
                </span>
                <input
                  type="checkbox"
                  checked={simulateDamage}
                  onChange={(e) => setSimulateDamage(e.target.checked)}
                  className="w-4 h-4 cursor-pointer accent-brand-danger"
                />
              </div>
              <p className="text-[9px] text-slate-400 mt-1 leading-normal">
                Check this box to simulate returning a damaged item (e.g. cracked camera lens/scratched casing). This will flag defects, lock the deposit in escrow, and trigger a mock dispute in the Disputes Court!
              </p>
            </div>

            <AIScanner
              itemName={returnTx.itemTitle}
              stage="post-return"
              onScanComplete={handleReturnScanDone}
              simulateDamage={simulateDamage}
            />

            <div className="flex justify-end gap-2 border-t border-brand-border/40 pt-3">
              <button
                onClick={() => { setReturnTx(null); setReturnScanResult(null); }}
                className="px-3.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all"
              >
                Back
              </button>
              
              <button
                disabled={!returnScanResult}
                onClick={handleCompleteReturn}
                className={`px-5 py-1.5 rounded text-xs font-bold flex items-center gap-1 transition-all ${
                  returnScanResult
                    ? 'bg-brand-primary hover:bg-brand-primary/95 text-white shadow shadow-brand-primary/20 cursor-pointer'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <CheckCircle className="w-4 h-4" /> Submit Condition Check
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
