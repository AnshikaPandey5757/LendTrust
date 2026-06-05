import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import AIScanner from '../components/AIScanner';
import AgreementPad from '../components/AgreementPad';
import ChatWindow from '../components/ChatWindow';
import { ArrowLeft, Shield, DollarSign, Calendar, MapPin, MessageSquare, ShieldCheck, CreditCard, Check, AlertTriangle } from 'lucide-react';

export default function ItemDetail({ itemId, onBack, onGoToTab }) {
  const { items, currentUser, borrowItem, chats, switchUser } = useApp();
  
  const [checkoutStep, setCheckoutStep] = useState(null); // null | scan | sign | pay | meetup
  const [days, setDays] = useState(3);
  const [preReport, setPreReport] = useState(null);
  const [signatureUrl, setSignatureUrl] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [activeChatId, setActiveChatId] = useState(null);

  const item = items.find(i => i.id === itemId);
  if (!item) return <div>Item not found</div>;

  const isOwner = item.ownerId === currentUser?.id;
  const totalPrice = (item.rentalFee * days) + item.deposit;

  // Open chat with owner
  const handleOpenChat = async () => {
    // Generate standard room id: chat_user1_user2 sorted alphabetically
    const sortedIds = [currentUser.id, item.ownerId].sort();
    const chatRoomId = `chat_${sortedIds[0]}_${sortedIds[1]}`;
    
    // Create chat if doesn't exist by posting a message or just opening it
    setActiveChatId(chatRoomId);
  };

  // Complete pre-lending scan
  const handleScanDone = (report) => {
    setPreReport(report);
  };

  // Finalize borrowing
  const handleCompletePayment = async () => {
    const res = await borrowItem(item.id, days, preReport, signatureUrl);
    if (res.success) {
      setCheckoutStep('meetup');
    } else {
      alert("Checkout failed: " + res.error);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-6 flex flex-col gap-6 select-none animate-fadeIn">
      
      {/* Back Button */}
      <button
        onClick={onBack}
        className="self-start flex items-center gap-1 text-slate-400 hover:text-slate-200 text-xs font-semibold"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Discovery
      </button>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Images & Descriptions */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          
          {/* Main Visual */}
          <div className="relative rounded-2xl border border-brand-border/60 bg-brand-panel/60 overflow-hidden shadow-xl aspect-video">
            <img
              src={item.image}
              alt={item.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-6">
              <div className="flex flex-col gap-1.5">
                <span className="text-[10px] text-brand-primary font-bold uppercase tracking-widest">{item.category}</span>
                <h1 className="font-outfit text-xl md:text-2xl font-extrabold text-white">{item.title}</h1>
              </div>
            </div>
          </div>

          {/* Specifications */}
          <div className="rounded-2xl border border-brand-border/60 bg-brand-panel/40 p-5 flex flex-col gap-3">
            <h3 className="font-outfit font-bold text-sm text-slate-200 uppercase tracking-wider">Item Details</h3>
            <p className="text-xs text-slate-300 leading-relaxed">{item.description}</p>
            
            <div className="grid grid-cols-2 gap-4 border-t border-brand-border/40 pt-4 mt-2 text-xs">
              <div>
                <span className="text-slate-500 block text-[9px]">LEND RANGE RADIUS</span>
                <span className="font-bold text-slate-200 mt-0.5">Within {item.radius} km</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[9px]">PICKUP LOCATION</span>
                <span className="font-bold text-slate-200 mt-0.5">📍 {item.location}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[9px]">REPLACEMENT VALUE</span>
                <span className="font-bold text-slate-200 mt-0.5">${item.replacementValue}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[9px]">SERIAL REGISTRATION</span>
                <span className="font-mono text-slate-400 mt-0.5 text-[10px]">{item.conditionReport.serialNumber}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Checkout and Actions panel */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          
          {/* Main Action Panel */}
          {checkoutStep === null ? (
            <div className="rounded-2xl border border-brand-border bg-brand-panel p-5 flex flex-col gap-4 shadow-xl">
              
              <div className="flex items-center justify-between border-b border-brand-border/40 pb-3">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-500">LENDING RATE</span>
                  <span className="text-xl font-extrabold text-brand-primary">${item.rentalFee} <span className="text-xs font-medium text-slate-400">/ day</span></span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider text-brand-accent">Refundable Deposit</span>
                  <span className="text-sm font-bold text-slate-200">${item.deposit}</span>
                </div>
              </div>

              {/* Trust Score block */}
              <div className="rounded-lg bg-slate-900/60 border border-slate-700/50 p-3 flex justify-between items-center text-xs">
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-brand-accent" />
                  <div>
                    <p className="font-bold text-slate-200">{item.ownerName}</p>
                    <p className="text-[10px] text-slate-400">Community Lender</p>
                  </div>
                </div>
                <span className="text-brand-accent font-bold px-2 py-0.5 rounded bg-brand-accent/10 border border-brand-accent/20">
                  {item.ownerTrust}% Trust
                </span>
              </div>

              {/* Select Duration */}
              {item.availability === 'Available' && !isOwner && (
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] text-slate-400 font-bold">LENDING DURATION</label>
                  <div className="flex items-center justify-between bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs">
                    <span className="text-slate-300 flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-brand-primary" /> Rental Period</span>
                    <div className="flex items-center gap-2">
                      <button onClick={() => setDays(d => Math.max(1, d - 1))} className="px-2 py-0.5 bg-slate-800 rounded font-bold hover:bg-slate-700">-</button>
                      <span className="font-bold text-slate-200">{days} days</span>
                      <button onClick={() => setDays(d => d + 1)} className="px-2 py-0.5 bg-slate-800 rounded font-bold hover:bg-slate-700">+</button>
                    </div>
                  </div>
                </div>
              )}

              {/* Fee Breakdown */}
              {item.availability === 'Available' && !isOwner && (
                <div className="bg-slate-900/40 rounded-lg p-3 text-[11px] flex flex-col gap-1.5 text-slate-400 border border-brand-border/20">
                  <div className="flex justify-between">
                    <span>Lending Fee (${item.rentalFee} x {days} days)</span>
                    <span className="text-slate-200">${item.rentalFee * days}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Platform Insurance / Protection</span>
                    <span className="text-brand-accent font-bold">FREE (Demo)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Security Deposit (Refundable)</span>
                    <span className="text-slate-200">${item.deposit}</span>
                  </div>
                  <div className="flex justify-between border-t border-brand-border/40 pt-2 mt-1 font-bold text-xs">
                    <span className="text-slate-200">Total Checkout</span>
                    <span className="text-brand-primary font-extrabold">${totalPrice}</span>
                  </div>
                </div>
              )}

              {/* Primary Actions */}
              {isOwner ? (
                <div className="py-2 text-center text-xs text-brand-secondary bg-brand-secondary/5 border border-brand-secondary/15 rounded-lg font-bold">
                  You own this item listing
                </div>
              ) : item.availability !== 'Available' ? (
                <div className="flex flex-col gap-2">
                  <div className="py-2 text-center text-xs text-slate-400 bg-slate-800 rounded-lg font-bold">
                    This item is currently {item.availability.toLowerCase()}
                  </div>
                  {/* Switch user shortcut to test borrowing details */}
                  <div className="bg-brand-escrow/5 border border-brand-escrow/25 rounded p-2.5 text-[10px] text-brand-escrow flex flex-col gap-1">
                    <p className="font-bold flex items-center gap-1">💡 Hackathon Sandbox Guide:</p>
                    <p>This item is rented. Switch to the borrower (using role switcher at navbar top) to manage, scan, return, or dispute this item!</p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => setCheckoutStep('scan')}
                    className="w-full py-3 rounded-lg bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-bold text-xs hover:scale-[1.01] transition-transform duration-300 shadow-lg cursor-pointer"
                  >
                    Lock Secure Escrow & Rent
                  </button>
                  
                  <button
                    onClick={handleOpenChat}
                    className="w-full py-2.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-300 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4" /> Chat with {item.ownerName.split(' ')[0]}
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* ACTIVE CHECKOUT WIZARD */
            <div className="rounded-2xl border border-brand-border bg-brand-panel p-5 flex flex-col gap-4 shadow-xl">
              
              {/* Wizard Steps indicator */}
              <div className="flex items-center justify-between border-b border-brand-border/40 pb-2 text-[10px] text-slate-400 font-bold uppercase">
                <span>SECURE CHECKOUT</span>
                <span className="text-brand-primary">
                  {checkoutStep === 'scan' ? 'Step 1 of 4' :
                   checkoutStep === 'sign' ? 'Step 2 of 4' :
                   checkoutStep === 'pay' ? 'Step 3 of 4' : 'Completed!'}
                </span>
              </div>

              {/* Step 1: Pre-lending AI condition scanner */}
              {checkoutStep === 'scan' && (
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-0.5">
                    <h3 className="text-xs font-bold text-slate-200">Step 1: Item Pre-Check Report</h3>
                    <p className="text-[10px] text-slate-400">Perform an AI optical scan of the item to register its initial condition in the escrow ledger.</p>
                  </div>

                  <AIScanner
                    itemName={item.title}
                    stage="pre-lending"
                    onScanComplete={handleScanDone}
                    simulateDamage={false}
                  />

                  <div className="flex justify-between pt-2 border-t border-brand-border/40">
                    <button onClick={() => setCheckoutStep(null)} className="text-xs text-slate-400 hover:text-slate-200">Cancel</button>
                    <button
                      disabled={!preReport}
                      onClick={() => setCheckoutStep('sign')}
                      className={`px-4 py-2 rounded-lg font-bold text-xs transition-all ${
                        preReport
                          ? 'bg-brand-primary text-white shadow shadow-brand-primary/20 hover:scale-105'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      Next: Sign Contract
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Digital lending agreement signing */}
              {checkoutStep === 'sign' && (
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-0.5">
                    <h3 className="text-xs font-bold text-slate-200">Step 2: Digital Lending Agreement</h3>
                    <p className="text-[10px] text-slate-400">Both parties agree to conditions, deposits, and liability rules. Signed contract is encrypted.</p>
                  </div>

                  {/* Contract Scrollbox */}
                  <div className="max-h-36 overflow-y-auto bg-slate-900 border border-slate-700/80 rounded-lg p-3 text-[9px] text-slate-400 font-mono leading-relaxed">
                    <p className="font-bold text-center text-slate-200 text-[10px] mb-2 uppercase">LENDTRUST P2P AGREEMENT</p>
                    <p className="mb-1"><strong>LENDER:</strong> {item.ownerName} (ID: {item.ownerId})</p>
                    <p className="mb-1"><strong>BORROWER:</strong> {currentUser?.name} (ID: {currentUser?.id})</p>
                    <p className="mb-1"><strong>ITEM DESCRIPTION:</strong> {item.title}</p>
                    <p className="mb-1"><strong>REGISTERED SERIAL:</strong> {item.conditionReport.serialNumber}</p>
                    <p className="mb-1"><strong>DURATION:</strong> {days} Days</p>
                    <p className="mb-2"><strong>SECURITY ESCROW DEPOSIT:</strong> ${item.deposit}</p>
                    <p className="mb-2"><strong>TERMS & LIABILITY:</strong></p>
                    <p className="mb-2">1. The Borrower agrees to return the item in the exact baseline condition (AI pre-scan score: {preReport?.overallScore || 9}/10).</p>
                    <p className="mb-2">2. If new cracks, scratches, or faults are detected on return, the repair/replacement cost up to the total deposit will be deducted automatically from the Escrow pool.</p>
                    <p className="mb-1">3. The transaction is backed by cryptographic evidence hashed on submission.</p>
                  </div>

                  <AgreementPad onSign={(url) => setSignatureUrl(url)} />

                  <div className="flex justify-between pt-2 border-t border-brand-border/40">
                    <button onClick={() => setCheckoutStep('scan')} className="text-xs text-slate-400 hover:text-slate-200">Back</button>
                    <button
                      disabled={!signatureUrl}
                      onClick={() => setCheckoutStep('pay')}
                      className={`px-4 py-2 rounded-lg font-bold text-xs transition-all ${
                        signatureUrl
                          ? 'bg-brand-primary text-white shadow hover:scale-105'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      Next: Lock Deposit
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Escrow payment simulation */}
              {checkoutStep === 'pay' && (
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-0.5">
                    <h3 className="text-xs font-bold text-slate-200">Step 3: Escrow Deposit</h3>
                    <p className="text-[10px] text-slate-400">Lock the refundable deposit of <strong>${item.deposit}</strong> + rental fee. Funds are held in neutral escrow.</p>
                  </div>

                  {/* Simulated Payment Sheet */}
                  <div className="border border-brand-border bg-slate-900 rounded-lg p-3 flex flex-col gap-2">
                    <div className="flex justify-between text-xs font-bold text-slate-200">
                      <span>Rent Total:</span>
                      <span>${totalPrice}</span>
                    </div>
                    
                    <div className="flex flex-col gap-1.5 mt-2">
                      <label className="text-[9px] text-slate-500">MOCK CREDIT CARD NUMBER</label>
                      <div className="relative">
                        <CreditCard className="absolute left-2.5 top-2 w-4 h-4 text-slate-500" />
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').substring(0, 16))}
                          placeholder="4111 •••• •••• •••• (Any demo card)"
                          className="w-full bg-slate-950 border border-slate-700/80 rounded pl-9 pr-3 py-1.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-brand-primary"
                        />
                      </div>
                    </div>

                    <div className="text-[9px] text-brand-escrow flex items-start gap-1 mt-1 bg-brand-escrow/5 border border-brand-escrow/20 rounded p-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>Funds will be held securely by LendTrust and refunded immediately upon undamaged verification return.</span>
                    </div>
                  </div>

                  <div className="flex justify-between pt-2 border-t border-brand-border/40">
                    <button onClick={() => setCheckoutStep('sign')} className="text-xs text-slate-400 hover:text-slate-200">Back</button>
                    <button
                      disabled={cardNumber.length < 12}
                      onClick={handleCompletePayment}
                      className={`px-4 py-2 rounded-lg font-bold text-xs transition-all ${
                        cardNumber.length >= 12
                          ? 'bg-brand-accent text-slate-950 shadow-md hover:scale-105'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      Process Payment & Lock Escrow
                    </button>
                  </div>
                </div>
              )}

              {/* Step 4: Safe Meetup Info */}
              {checkoutStep === 'meetup' && (
                <div className="flex flex-col gap-3">
                  <div className="text-center py-4 flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-full bg-brand-accent/10 border border-brand-accent/20 flex items-center justify-center text-brand-accent glow-accent">
                      <Check className="w-6 h-6" />
                    </div>
                    <h3 className="text-xs font-bold text-slate-100">Escrow Secured Successfully!</h3>
                    <p className="text-[10px] text-slate-400">Rental agreement is signed and deposit is locked in vault contract.</p>
                  </div>

                  {/* Location Coordinate Recommendation */}
                  <div className="border border-brand-accent/20 bg-brand-accent/5 rounded-lg p-3 flex flex-col gap-1.5 text-xs text-slate-300">
                    <p className="font-bold text-brand-accent flex items-center gap-1">📍 Recommended Safe Exchange Point:</p>
                    <p className="font-semibold text-slate-200">{item.location.includes('Hostel Block C') ? 'Chandigarh University Hostel Block C Security Desk' : 'Chandigarh University Staff Quarters security cabin'}</p>
                    <p className="text-[10px] text-slate-400 leading-normal border-t border-brand-border/20 pt-1.5 mt-1">
                      Campus security guards are stationed here 24/7 with CCTV coverage. Do not perform physical exchanges in remote or unlit spots.
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setCheckoutStep(null);
                      onGoToTab('dashboard');
                    }}
                    className="w-full py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-all"
                  >
                    Go to My Dashboard
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Floating Chat Integration */}
      {activeChatId && (
        <div className="fixed bottom-6 right-6 w-80 z-50 animate-slideUp">
          <ChatWindow
            chatId={activeChatId}
            onClose={() => setActiveChatId(null)}
          />
        </div>
      )}

    </div>
  );
}
