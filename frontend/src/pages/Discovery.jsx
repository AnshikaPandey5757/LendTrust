import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import SafeExchangeMap from '../components/SafeExchangeMap';
import { Search, MapPin, Shield, Star, Sparkles, Filter } from 'lucide-react';

export default function Discovery({ onSelectItem }) {
  const { items, currentUser } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [communityScope, setCommunityScope] = useState('All'); // All | CU | Powai

  const categories = ['All', 'Electronics', 'Household', 'Tools', 'Books'];

  // Filtering logic
  const filteredItems = items.filter(item => {
    // 1. Search Query
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    // 2. Category
    const matchesCategory = selectedCategory === 'All' || item.category.toLowerCase() === selectedCategory.toLowerCase();

    // 3. Community Scope
    let matchesCommunity = true;
    if (communityScope === 'CU') {
      matchesCommunity = item.location.toLowerCase().includes('iit');
    } else if (communityScope === 'Powai') {
      matchesCommunity = item.location.toLowerCase().includes('hiranandani') || item.location.toLowerCase().includes('plaza');
    }

    return matchesSearch && matchesCategory && matchesCommunity;
  });

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6 flex flex-col gap-6 select-none animate-fadeIn">
      
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-brand-panel/90 via-brand-panelLight/40 to-slate-900/60 border border-brand-border/60 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xl">
        <div className="flex flex-col gap-1">
          <h1 className="font-outfit text-2xl md:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
            Secure Hyperlocal Sharing <Sparkles className="w-6 h-6 text-brand-primary animate-pulse" />
          </h1>
          <p className="text-xs text-slate-400 max-w-xl">
            Lend and borrow electronics, tools, and gear safely within your college campus or housing society. All transactions are protected by dynamic trust scores and AI condition verification.
          </p>
        </div>

        {/* Search & Location Bar */}
        <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cameras, VR, tools..."
              className="w-full bg-slate-900 border border-slate-700/60 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-primary"
            />
          </div>
          <select
            value={communityScope}
            onChange={(e) => setCommunityScope(e.target.value)}
            className="bg-slate-900 border border-slate-700/60 rounded-xl px-4 py-2 text-xs text-slate-300 font-medium focus:outline-none focus:border-brand-primary"
          >
            <option value="All">🌐 All Locality Radius</option>
            <option value="CU">🏫 Chandigarh University Campus</option>
            <option value="Powai">🏢 Powai Societies</option>
          </select>
        </div>
      </div>

      {/* Main Discover Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Listings Panel */}
        <div className="lg:col-span-7 flex flex-col gap-4 order-2 lg:order-1">
          
          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                  selectedCategory === cat
                    ? 'bg-brand-primary text-white glow-primary border border-brand-primary/20'
                    : 'bg-brand-panel text-slate-400 hover:text-slate-200 border border-brand-border/40 hover:bg-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Directory Listings */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[500px] lg:max-h-[600px] overflow-y-auto pr-1 scrollbar-thin">
            {filteredItems.length === 0 ? (
              <div className="col-span-full py-16 text-center rounded-xl bg-brand-panel/30 border border-dashed border-slate-700">
                <p className="text-xs font-semibold text-slate-400">No nearby items match your filters.</p>
                <p className="text-[10px] text-slate-600 mt-1">Try expanding your location scope or clearing filters.</p>
              </div>
            ) : (
              filteredItems.map(item => {
                const isOwnedByMe = item.ownerId === currentUser?.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => onSelectItem(item.id)}
                    className="group flex flex-col bg-brand-panel border border-brand-border/60 rounded-xl overflow-hidden hover:border-brand-primary/40 hover:-translate-y-0.5 transition-all duration-300 shadow-md cursor-pointer relative"
                  >
                    {/* Item Image */}
                    <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-2 left-2 px-2.5 py-0.5 text-[9px] font-bold rounded-md bg-black/70 border border-white/10 text-slate-300">
                        {item.category}
                      </span>
                      
                      {/* Availability Tag */}
                      <span className={`absolute top-2 right-2 px-2 py-0.5 text-[9px] font-bold rounded-md border ${
                        item.availability === 'Available'
                          ? 'bg-emerald-500/90 text-slate-950 border-emerald-400'
                          : 'bg-slate-800/90 text-slate-400 border-slate-700'
                      }`}>
                        {item.availability}
                      </span>
                    </div>

                    {/* Item Body */}
                    <div className="p-4 flex flex-col gap-2 flex-1 justify-between">
                      <div className="flex flex-col gap-1">
                        <div className="flex justify-between items-start gap-1">
                          <h3 className="text-xs font-bold text-slate-200 group-hover:text-brand-primary transition-colors truncate max-w-[170px]">
                            {item.title}
                          </h3>
                          {isOwnedByMe && (
                            <span className="text-[9px] font-bold text-brand-secondary bg-brand-secondary/15 px-1.5 py-0.2 rounded border border-brand-secondary/20">
                              Yours
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed h-7">
                          {item.description}
                        </p>
                      </div>

                      {/* Item Meta Details */}
                      <div className="flex items-center justify-between border-t border-brand-border/40 pt-2.5 mt-1 text-[10px] font-medium text-slate-400">
                        <span className="flex items-center gap-1 font-bold text-slate-200">
                          <span className="text-xs text-brand-primary font-extrabold">${item.rentalFee}</span>/day
                        </span>
                        <span className="flex items-center gap-1">
                          Dep: <span className="font-bold text-slate-200">${item.deposit}</span>
                        </span>
                        <span className="text-slate-400 flex items-center gap-0.5">
                          📍 {item.location.split(',')[0]}
                        </span>
                      </div>

                      {/* Owner Trust Badge */}
                      <div className="flex items-center justify-between border-t border-brand-border/20 pt-2 text-[9px]">
                        <span className="text-slate-500">Lender: {item.ownerName.split(' ')[0]}</span>
                        <span className="text-brand-accent font-bold flex items-center gap-0.5">
                          <Shield className="w-3 h-3" /> {item.ownerTrust}% Trust
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Map Panel */}
        <div className="lg:col-span-5 aspect-video lg:aspect-auto lg:h-[650px] order-1 lg:order-2">
          <SafeExchangeMap
            items={filteredItems}
            onSelectItem={onSelectItem}
            filterCategory={selectedCategory}
          />
        </div>

      </div>
    </div>
  );
}
