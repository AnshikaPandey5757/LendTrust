import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

export default function SafeExchangeMap({ items, onSelectItem, filterCategory = 'All' }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);

  // Safe Meetup Zones in Powai / Chandigarh University
  const safeMeetupZones = [
    { name: "Chandigarh University Main Gate Security Office", lat: 19.1250, lng: 72.9160, desc: "24/7 CCTV surveillance, campus security personnel present." },
    { name: "Hostel Block C Common Room Lounge", lat: 19.1315, lng: 72.9125, desc: "Access-controlled hostel lounge, student monitors present." },
    { name: "Hiranandani Clubhouse Gate", lat: 19.1190, lng: 72.9080, desc: "Secured apartment complex gates with visitor registration." },
    { name: "Starbucks Powai Galleria", lat: 19.1205, lng: 72.9065, desc: "Busy public coffee shop. Recommended for high-value exchanges." }
  ];

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Initialize map centered at Powai / Chandigarh University
    const map = L.map(mapContainerRef.current, {
      center: [19.1280, 72.9120],
      zoom: 14,
      zoomControl: false // Disable to position custom zoom buttons cleanly
    });

    mapInstanceRef.current = map;

    // Custom Zoom controls
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Dark Map Tiles Layer (inverted OSM via CSS in index.css)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    // Marker Layer Groups
    markersLayerRef.current = L.layerGroup().addTo(map);

    // Draw Safe Exchange Circles and Markers
    safeMeetupZones.forEach(zone => {
      // Circle boundary
      L.circle([zone.lat, zone.lng], {
        color: '#10b981', // Emerald
        fillColor: '#10b981',
        fillOpacity: 0.08,
        radius: 120,
        weight: 1
      }).addTo(map);

      // Safe Shield Pin icon
      const safeIcon = L.divIcon({
        className: 'custom-leaflet-icon',
        html: `<div class="w-8 h-8 rounded-full bg-brand-accent/25 border-2 border-brand-accent flex items-center justify-center shadow-lg animate-pulse-slow font-sans text-xs glow-accent">🛡️</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      L.marker([zone.lat, zone.lng], { icon: safeIcon })
        .addTo(map)
        .bindPopup(`
          <div style="width: 170px;">
            <p style="font-size: 11px; font-weight: 800; color: #10b981; margin: 0; display:flex; align-items:center; gap:4px;">🛡️ SAFE MEETUP ZONE</p>
            <p style="font-size: 12px; font-weight: 700; color: #fff; margin: 4px 0 2px 0;">${zone.name}</p>
            <p style="font-size: 10px; color: #94a3b8; line-height:1.2; margin: 0;">${zone.desc}</p>
          </div>
        `);
    });

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update item pins when listings or categories filter changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer) return;

    // Clear existing item pins
    markersLayer.clearLayers();

    // Filter items
    const filteredItems = filterCategory === 'All' 
      ? items 
      : items.filter(i => i.category.toLowerCase() === filterCategory.toLowerCase());

    filteredItems.forEach(item => {
      if (!item.coordinates) return;

      // Pulse color based on availability
      const borderTheme = item.availability === 'Available' ? 'border-brand-primary' : 'border-slate-500';
      const bgTheme = item.availability === 'Available' ? 'bg-brand-primary/20' : 'bg-slate-800/40';
      const labelBadge = item.availability === 'Available' ? 'bg-brand-primary' : 'bg-slate-600';
      const shadowGlow = item.availability === 'Available' ? 'glow-primary' : '';

      const itemIcon = L.divIcon({
        className: 'custom-leaflet-icon',
        html: `<div class="w-8 h-8 rounded-full ${bgTheme} ${borderTheme} ${shadowGlow} border-2 flex items-center justify-center relative font-sans text-xs select-none">
                 <span class="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full ${labelBadge} border border-slate-900"></span>
                 📦
               </div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      const marker = L.marker([item.coordinates.lat, item.coordinates.lng], { icon: itemIcon });
      
      // Popup Markup
      const popupContent = document.createElement('div');
      popupContent.style.width = '200px';
      popupContent.innerHTML = `
        <div style="border-radius: 6px; overflow: hidden; margin-bottom: 6px;">
          <img src="${item.image}" style="width: 100%; height: 80px; object-fit: cover;" />
        </div>
        <p style="font-size: 13px; font-weight: 700; color: #fff; margin: 0 0 2px 0; truncate: true;">${item.title}</p>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
          <span style="font-size: 11px; font-weight: 800; color: #6366f1;">$${item.rentalFee}/day</span>
          <span style="font-size: 9px; font-weight: bold; background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.2); color: #10b981; padding: 1px 4px; border-radius: 4px;">Trust Score: ${item.ownerTrust}%</span>
        </div>
        <p style="font-size: 10px; color: #94a3b8; margin: 0 0 6px 0; line-height: 1.2;">📍 ${item.location}</p>
        <button id="btn-view-${item.id}" style="width: 100%; padding: 5px 0; background: #6366f1; border: 0; color: #fff; border-radius: 4px; font-size: 11px; font-weight: bold; cursor: pointer; text-align: center;">View Item Details</button>
      `;

      // Event binding for details redirection
      marker.bindPopup(popupContent);
      marker.on('popupopen', () => {
        const btn = document.getElementById(`btn-view-${item.id}`);
        if (btn) {
          btn.addEventListener('click', () => {
            onSelectItem(item.id);
            map.closePopup();
          });
        }
      });

      markersLayer.addLayer(marker);
    });
  }, [items, filterCategory]);

  return (
    <div className="w-full h-full relative group">
      <div ref={mapContainerRef} className="w-full h-full rounded-xl border border-brand-border/60 overflow-hidden" />
      {/* Floating HUD info */}
      <div className="absolute top-3 left-3 bg-brand-panel/90 border border-brand-border/60 rounded-lg p-2 px-3 text-[10px] text-slate-300 font-medium backdrop-blur pointer-events-none z-[1000] flex items-center gap-1.5 shadow-lg">
        <span className="w-2 h-2 rounded-full bg-brand-accent animate-ping" />
        Safe Exchange Circles active (Green radii)
      </div>
    </div>
  );
}
