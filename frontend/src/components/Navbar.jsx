import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  Bell,
  Award,
  Home,
  MapPin,
  LayoutDashboard,
  ShieldCheck,
  Scale,
  ChevronDown,
  Check,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EASE_OUT } from './motion/MotionPrimitives';

const NAV_TABS = [
  { id: 'explore', label: 'Home', icon: Home },
  { id: 'map', label: 'Explore Map', icon: MapPin },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'verification', label: 'Trust Center', icon: ShieldCheck },
  { id: 'disputes', label: 'Disputes', icon: Scale },
];

export default function Navbar({ activeTab, setActiveTab }) {
  const { currentUser, users, switchUser, notifications, markNotificationsRead } = useApp();
  const [showNotif, setShowNotif] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotif(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfileMenu(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleNotifClick = () => {
    setShowProfileMenu(false);
    setShowNotif((prev) => {
      if (!prev) markNotificationsRead();
      return !prev;
    });
  };

  const getScoreColor = (score) => {
    if (score >= 90) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25';
    if (score >= 75) return 'text-amber-400 bg-amber-500/10 border-amber-500/25';
    return 'text-rose-400 bg-rose-500/10 border-rose-500/25';
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full glass border-b border-brand-border/50 px-4 sm:px-6 h-[68px] flex items-center">
        <div className="max-w-7xl w-full mx-auto flex items-center justify-between gap-4">
          {/* Logo */}
          <button
            onClick={() => setActiveTab('explore')}
            className="flex items-center gap-2.5 group shrink-0 text-left"
          >
            <motion.div
              whileHover={{ rotate: -6, scale: 1.06 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-primary via-brand-secondary to-emerald-400 p-[1.5px] glow-primary"
            >
              <div className="w-full h-full rounded-[10px] bg-[#0d1426] flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
            </motion.div>
            <div className="leading-tight">
              <span className="font-outfit text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-indigo-100 to-brand-primary bg-clip-text text-transparent">
                LendTrust
              </span>
              <span className="block text-[9px] text-slate-400 tracking-[0.2em] uppercase font-semibold">
                Hyperlocal P2P
              </span>
            </div>
          </button>

          {/* Desktop Navigation Tabs with Sliding Active Indicator */}
          <nav className="hidden md:flex items-center gap-1 p-1 rounded-2xl bg-slate-900/55 border border-white/[0.06]">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-3.5 lg:px-4 py-2 rounded-xl font-outfit text-[13px] font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                    isActive ? 'text-white' : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeNavPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-brand-primary/25 to-brand-secondary/20 border border-brand-primary/40 shadow-[0_0_20px_-6px_rgba(99,102,241,0.55)] -z-10"
                    />
                  )}
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-indigo-300' : 'text-slate-500'}`} />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Right Controls (clean & uncluttered) */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Notifications Bell */}
            <div className="relative" ref={notifRef}>
              <motion.button
                whileTap={{ scale: 0.92 }}
                onClick={handleNotifClick}
                aria-label="Notifications"
                className="p-2.5 rounded-xl bg-slate-900/55 border border-white/[0.06] hover:border-brand-primary/40 text-slate-300 hover:text-white transition-colors relative"
              >
                <Bell className="w-4.5 h-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-danger opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-danger" />
                  </span>
                )}
              </motion.button>

              <AnimatePresence>
                {showNotif && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.2, ease: EASE_OUT }}
                    className="absolute right-0 mt-3 w-80 max-w-[90vw] rounded-2xl glass-heavy border border-brand-border/70 shadow-2xl z-50 overflow-hidden"
                  >
                    <div className="px-4 py-3 border-b border-brand-border/50 flex justify-between items-center">
                      <span className="font-outfit font-bold text-sm text-white">Notifications</span>
                      <span className="text-[10px] font-medium text-brand-accent">All caught up</span>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-brand-border/30">
                      {notifications.length === 0 ? (
                        <div className="px-4 py-8 text-center text-xs text-slate-500">
                          No notifications yet.
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <div
                            key={notif.id}
                            className={`px-4 py-3 hover:bg-slate-800/40 transition-colors ${
                              !notif.read ? 'bg-brand-primary/5' : ''
                            }`}
                          >
                            <div className="flex items-start gap-2.5">
                              <span
                                className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                                  notif.type === 'success'
                                    ? 'bg-brand-accent'
                                    : notif.type === 'danger'
                                    ? 'bg-brand-danger'
                                    : 'bg-brand-primary'
                                }`}
                              />
                              <div>
                                <p className="text-xs font-semibold text-slate-100">{notif.title}</p>
                                <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                                  {notif.description}
                                </p>
                                <p className="text-[10px] text-slate-500 mt-1">
                                  {new Date(notif.timestamp).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile + Demo Role Switcher Dropdown */}
            {currentUser && (
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => {
                    setShowNotif(false);
                    setShowProfileMenu((prev) => !prev);
                  }}
                  className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1.5 rounded-xl bg-slate-900/55 border border-white/[0.06] hover:border-brand-primary/40 transition-all"
                >
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-7 h-7 rounded-lg border border-slate-600/80 bg-slate-800 object-cover"
                  />
                  <div className="hidden lg:block text-left leading-tight">
                    <p className="text-xs font-bold text-slate-100 truncate max-w-[110px]">
                      {currentUser.name.split(' ')[0]}
                    </p>
                    <p className="text-[10px] text-emerald-400 font-semibold">
                      {currentUser.trustScore}% Trust
                    </p>
                  </div>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                      showProfileMenu ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {showProfileMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.2, ease: EASE_OUT }}
                      className="absolute right-0 mt-3 w-72 rounded-2xl glass-heavy border border-brand-border/70 shadow-2xl z-50 overflow-hidden"
                    >
                      {/* Active User Summary */}
                      <div className="p-4 border-b border-brand-border/50 bg-gradient-to-br from-brand-primary/10 to-transparent">
                        <div className="flex items-center gap-3">
                          <img
                            src={currentUser.avatar}
                            alt={currentUser.name}
                            className="w-11 h-11 rounded-xl border border-brand-primary/40 bg-slate-800"
                          />
                          <div className="min-w-0">
                            <p className="font-outfit font-bold text-sm text-white truncate">
                              {currentUser.name}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate">{currentUser.email}</p>
                          </div>
                        </div>
                        <div className="mt-3 flex items-center gap-2">
                          <span
                            className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border ${getScoreColor(
                              currentUser.trustScore
                            )}`}
                          >
                            Trust {currentUser.trustScore}/100
                          </span>
                          <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-brand-secondary/10 border border-brand-secondary/25 text-violet-300 flex items-center gap-1">
                            <Award className="w-3 h-3" /> {currentUser.points || 0} pts
                          </span>
                        </div>
                      </div>

                      {/* Demo Role Switcher */}
                      <div className="p-3">
                        <p className="px-2 pb-2 text-[10px] font-bold uppercase tracking-wider text-brand-escrow flex items-center gap-1.5">
                          <Sparkles className="w-3 h-3" /> Switch Demo Account
                        </p>
                        <div className="flex flex-col gap-1">
                          {users.map((u) => {
                            const selected = u.id === currentUser.id;
                            return (
                              <button
                                key={u.id}
                                onClick={() => {
                                  switchUser(u.id);
                                  setShowProfileMenu(false);
                                }}
                                className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left transition-colors ${
                                  selected
                                    ? 'bg-brand-primary/15 border border-brand-primary/35 text-white'
                                    : 'hover:bg-slate-800/60 border border-transparent text-slate-300'
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <img
                                    src={u.avatar}
                                    alt={u.name}
                                    className="w-7 h-7 rounded-lg bg-slate-800 shrink-0"
                                  />
                                  <div className="min-w-0">
                                    <p className="text-xs font-semibold truncate">{u.name}</p>
                                    <p className="text-[10px] text-slate-400">
                                      Trust {u.trustScore} · {u.points} pts
                                    </p>
                                  </div>
                                </div>
                                {selected && <Check className="w-4 h-4 text-brand-primary shrink-0" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 glass-heavy border-t border-brand-border/60 px-2 py-1.5">
        <div className="grid grid-cols-5 gap-1">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl transition-colors ${
                  isActive ? 'text-white' : 'text-slate-400'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="mobileActiveNav"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-brand-primary/20 border border-brand-primary/35 -z-10"
                  />
                )}
                <Icon className={`w-4 h-4 ${isActive ? 'text-brand-primary' : 'text-slate-400'}`} />
                <span className="text-[10px] font-semibold truncate max-w-full">
                  {tab.label === 'Explore Map' ? 'Map' : tab.label === 'Trust Center' ? 'Trust' : tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
