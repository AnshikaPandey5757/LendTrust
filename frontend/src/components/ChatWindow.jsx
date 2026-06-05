import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Send, MapPin, Sparkles, CheckCircle2 } from 'lucide-react';

export default function ChatWindow({ chatId, onClose }) {
  const { currentUser, chats, sendMessage } = useApp();
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef(null);

  // Retrieve active chat details
  const activeChat = chats.find(c => c.id === chatId);
  
  // Find other party
  const getOtherPartyName = () => {
    if (!activeChat) return "Community Member";
    // For demo, identify party who is not current user
    const otherId = activeChat.parties.find(p => p !== currentUser.id);
    if (otherId === 'user_anshika') return "Anshika Pandey";
    if (otherId === 'user_karan') return "Karan Malhotra";
    return "Rohan Sharma";
  };

  const otherName = getOtherPartyName();

  const quickReplies = [
    "Hey! Is this item still available?",
    "Can we meet at the College Main Gate?",
    "Perfect, I just signed the digital agreement.",
    "Ready for the AI condition scan check now.",
    "I'm running 5 minutes late, see you soon!"
  ];

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeChat?.messages]);

  // Reply simulation
  const simulateReply = (userMsg) => {
    const msgLower = userMsg.toLowerCase();
    let replyText = "Awesome! Let me know if you have any other questions.";

    if (msgLower.includes('available')) {
      replyText = "Yes, it is fully available! Feel free to request it on the app so we can lock in the escrow deposit.";
    } else if (msgLower.includes('gate') || msgLower.includes('meet') || msgLower.includes('where')) {
      replyText = "The College Main Gate is perfect. CCTV cameras are right there, so it's very safe. Let me know when you arrive!";
    } else if (msgLower.includes('agreement') || msgLower.includes('signed')) {
      replyText = "Got it! I see the contract hash. I'm ready to hand it over as soon as the escrow payment confirms.";
    } else if (msgLower.includes('scan') || msgLower.includes('condition') || msgLower.includes('ai')) {
      replyText = "Excellent. I've uploaded the pre-lending scan report. Let's make sure to check it together at pickup.";
    } else if (msgLower.includes('late') || msgLower.includes('time')) {
      replyText = "No worries at all! Drive safe, see you in a bit.";
    }

    setTimeout(async () => {
      // POST mock reply from sender
      const targetSenderId = activeChat.parties.find(p => p !== currentUser.id);
      await fetch(`/api/chats/${chatId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: targetSenderId,
          text: replyText
        })
      });
      // Trigger context updates
      sendMessage(chatId, ""); // empty text triggers poll refetch in context
    }, 1500);
  };

  const handleSend = async (textToSend) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    // Send original message
    await sendMessage(chatId, text);
    setInputText('');
    
    // Simulate auto response
    simulateReply(text);
  };

  if (!activeChat) return null;

  return (
    <div className="w-full flex flex-col h-[400px] bg-brand-panel border border-brand-border/60 rounded-xl overflow-hidden shadow-2xl">
      
      {/* Header */}
      <div className="px-4 py-3 bg-brand-panelLight border-b border-brand-border/60 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-brand-accent animate-pulse" />
          <div>
            <h4 className="text-xs font-bold text-slate-100">{otherName}</h4>
            <span className="text-[9px] text-slate-400">Hyperlocal encrypted connection</span>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="text-xs text-slate-400 hover:text-slate-200">
            Close
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 scrollbar-thin">
        {activeChat.messages.map((msg, index) => {
          const isMe = msg.senderId === currentUser.id;
          return (
            <div key={index} className={`flex flex-col max-w-[75%] ${isMe ? 'self-end items-end' : 'self-start items-start'}`}>
              <div className={`p-2.5 rounded-xl text-xs leading-relaxed ${
                isMe 
                  ? 'bg-brand-primary text-white rounded-br-none shadow-[0_4px_10px_rgba(99,102,241,0.2)]' 
                  : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'
              }`}>
                {msg.text}
              </div>
              <span className="text-[9px] text-slate-500 mt-1 font-mono">
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggestion Chips */}
      <div className="px-3 py-2 border-t border-brand-border/40 bg-slate-900/40 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none">
        {quickReplies.map((reply, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(reply)}
            className="px-2.5 py-1 rounded-full border border-slate-700 hover:border-brand-primary/50 bg-slate-800/60 text-[10px] text-slate-300 font-medium transition-colors"
          >
            {reply}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="p-3 border-t border-brand-border/60 bg-brand-panelLight flex gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder={`Message ${otherName.split(' ')[0]}...`}
          className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-primary"
        />
        <button
          onClick={() => handleSend()}
          className="p-2 bg-brand-primary text-white rounded-lg hover:bg-brand-primary/95 transition-all flex items-center justify-center cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
