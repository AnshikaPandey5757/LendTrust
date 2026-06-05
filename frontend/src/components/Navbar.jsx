import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Shield, Bell, Award, User, RefreshCw, AlertCircle } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab }) {
  const { currentUser, users, switchUser, notifications, markNotificationsRead } = useApp();
  const [showNotif, setShowNotif] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleNotifClick = () => {
    setShowNotif(!showNotif);
    if (!showNotif) {
      markNotificationsRead();
    }
  };

  const getScoreColor = (score) => {
    if (score >= 90) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    if (score >= 75) return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
  };

  return (
    <nav className="sticky top-0 z-40 w-full glass border-b border-brand-border/40 py-3 px-6 select-none">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Logo */}
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('explore')}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center glow-primary">
            <Shield className="w-5.5 h-5.5 text-white" />
          </div>
          <div>
            <span className="font-outfit text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-brand-primary bg-clip-text text-transparent">LendTrust</span>
            <span className="block text-[10px] text-slate-400 tracking-widest uppercase">Hyperlocal P2P</span>
          </div>
        </div>

        {/* Navigation tabs */}
        <div className="hidden md:flex items-center gap-1 font-outfit text-sm">
          {[
            { id: 'explore', label: 'Discovery Map' },
            { id: 'dashboard', label: 'My Dashboard' },
            { id: 'verification', label: 'Trust Center' },
            { id: 'disputes', label: 'Disputes Court' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                activeTab === tab.id
                  ? 'text-white bg-brand-primary/10 border border-brand-primary/20 shadow-[0_0_12px_rgba(99,102,241,0.08)]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-4">
          
          {/* Hackathon Demo Swapper */}
          <div className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-brand-escrow/30 bg-brand-escrow/5 text-xs text-brand-escrow font-medium">
            <AlertCircle className="w-3.5 h-3.5 animate-pulse" />
            <span className="hidden sm:inline">Role:</span>
            <select
              value={currentUser?.id || ''}
              onChange={(e) => switchUser(e.target.value)}
              className="bg-transparent font-bold cursor-pointer focus:outline-none text-brand-escrow"
            >
              {users.map(u => (
                <option key={u.id} value={u.id} className="bg-brand-panel text-slate-100">
                  {u.name.split(' ')[0]} ({u.trustScore}★)
                </option>
              ))}
            </select>
          </div>

          {/* Points */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800/30 text-xs">
            <Award className="w-4 h-4 text-brand-secondary" />
            <span className="text-slate-400">Points:</span>
            <span className="font-bold text-slate-100">{currentUser?.points || 0}</span>
          </div>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={handleNotifClick}
              className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors relative"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-danger animate-pulse" />
              )}
            </button>

            {showNotif && (
              <div className="absolute right-0 mt-3 w-80 rounded-xl glass-heavy border border-brand-border/60 shadow-2xl z-50 py-2">
                <div className="px-4 py-2 border-b border-brand-border/40 flex justify-between items-center">
                  <span className="font-outfit font-bold text-sm">Notifications</span>
                  <span className="text-[10px] text-slate-400">Marked as read</span>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-slate-500">No notifications yet.</div>
                  ) : (
                    notifications.map(notif => (
                      <div
                        key={notif.id}
                        className={`px-4 py-3 border-b border-brand-border/20 last:border-0 hover:bg-slate-800/30 transition-colors ${
                          !notif.read ? 'bg-brand-primary/5' : ''
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <div className={`w-2 h-2 rounded-full mt-1.5 ${
                            notif.type === 'success' ? 'bg-brand-accent' :
                            notif.type === 'danger' ? 'bg-brand-danger' : 'bg-brand-primary'
                          }`} />
                          <div>
                            <p className="text-xs font-semibold text-slate-200">{notif.title}</p>
                            <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{notif.description}</p>
                            <p className="text-[9px] text-slate-500 mt-1">
                              {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile Badge */}
          {currentUser && (
            <div className="flex items-center gap-3 border-l border-slate-700 pl-4">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-8 h-8 rounded-full border border-slate-600 bg-slate-800"
              />
              <div className="hidden lg:block text-left">
                <p className="text-xs font-bold text-slate-200 truncate max-w-[120px]">{currentUser.name}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border ${getScoreColor(currentUser.trustScore)}`}>
                    Trust: {currentUser.trustScore}/100
                  </span>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </nav>
  );
}
