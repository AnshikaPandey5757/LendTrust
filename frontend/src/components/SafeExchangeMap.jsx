import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

export const SAFE_MEETUP_ZONES = [
  {
    id: 'zone_cu_gate',
    name: 'CU Main Gate Security Office',
    shortName: 'Main Gate Security',
    lat: 19.125,
    lng: 72.916,
    hours: 'Open 24/7',
    tag: 'CCTV + Guard',
    desc: '24/7 CCTV surveillance with campus security personnel present for safe handovers.',
  },
  {
    id: 'zone_hostel_c',
    name: 'Hostel Block C Common Lounge',
    shortName: 'Hostel Block C',
    lat: 19.1315,
    lng: 72.9125,
    hours: '6 AM – 11 PM',
    tag: 'Access Controlled',
    desc: 'Access-controlled hostel lounge monitored by student wardens and resident staff.',
  },
  {
    id: 'zone_hiranandani',
    name: 'Hiranandani Clubhouse Gate',
    shortName: 'Hiranandani Gate',
    lat: 19.119,
    lng: 72.908,
    hours: 'Open 24/7',
    tag: 'Visitor Log',
    desc: 'Secured residential society entrance with mandatory visitor registration.',
  },
  {
    id: 'zone_galleria',
    name: 'Starbucks Powai Galleria',
    shortName: 'Powai Galleria',
    lat: 19.1205,
    lng: 72.9065,
    hours: '7 AM – 11 PM',
    tag: 'High-Value Spot',
    desc: 'Busy, well-lit public coffee shop recommended for high-value electronics exchanges.',
  },
];

const SHIELD_SVG = `
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    <path d="m9 12 2 2 4-4"/>
  </svg>
`;

export default function SafeExchangeMap({
  items = [],
  onSelectItem,
  selectedItemId = null,
  onSelectZone,
  selectedZoneId = null,
  showSafeZones = true,
  filterCategory = 'All',
  className = '',
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const itemMarkersLayerRef = useRef(null);
  const safeZonesLayerRef = useRef(null);
  const onSelectItemRef = useRef(onSelectItem);
  const onSelectZoneRef = useRef(onSelectZone);

  onSelectItemRef.current = onSelectItem;
  onSelectZoneRef.current = onSelectZone;

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [19.1265, 72.9115],
      zoom: 14,
      zoomControl: false,
    });

    mapInstanceRef.current = map;

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    safeZonesLayerRef.current = L.layerGroup().addTo(map);
    itemMarkersLayerRef.current = L.layerGroup().addTo(map);

    // Keep tiles crisp when container resizes or tab animates in
    const ro = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    ro.observe(mapContainerRef.current);

    return () => {
      ro.disconnect();
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Render Safe Meetup Zones
  useEffect(() => {
    const layer = safeZonesLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (!showSafeZones) return;

    SAFE_MEETUP_ZONES.forEach((zone) => {
      const isSelected = selectedZoneId === zone.id;

      L.circle([zone.lat, zone.lng], {
        color: '#10b981',
        fillColor: '#10b981',
        fillOpacity: isSelected ? 0.18 : 0.08,
        radius: isSelected ? 170 : 130,
        weight: isSelected ? 2 : 1,
        dashArray: isSelected ? undefined : '4 5',
      }).addTo(layer);

      const safeIcon = L.divIcon({
        className: 'custom-leaflet-icon',
        html: `
          <div style="position:relative;width:36px;height:36px;display:flex;align-items:center;justify-content:center;">
            <span class="safe-pin-ring" style="position:absolute;inset:0;border-radius:9999px;border:1.5px solid #10b981;"></span>
            <div style="width:34px;height:34px;border-radius:9999px;background:${isSelected ? 'rgba(16,185,129,0.28)' : 'rgba(10,18,32,0.92)'};border:2px solid #10b981;display:flex;align-items:center;justify-content:center;box-shadow:0 0 18px rgba(16,185,129,0.45);transition:transform 0.2s ease;">
              ${SHIELD_SVG}
            </div>
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      const marker = L.marker([zone.lat, zone.lng], { icon: safeIcon, zIndexOffset: 200 });
      marker.on('click', () => {
        if (onSelectZoneRef.current) onSelectZoneRef.current(zone);
      });
      marker.addTo(layer);
    });
  }, [showSafeZones, selectedZoneId]);

  // Render Item Price-Pill Markers
  useEffect(() => {
    const layer = itemMarkersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    const filteredItems =
      filterCategory === 'All'
        ? items
        : items.filter((i) => i.category.toLowerCase() === filterCategory.toLowerCase());

    filteredItems.forEach((item, idx) => {
      if (!item.coordinates) return;

      // Tiny deterministic offset if multiple items share exact coords
      const jitterLat = item.coordinates.lat + ((idx % 3) - 1) * 0.00055;
      const jitterLng = item.coordinates.lng + (Math.floor(idx / 3) - 0.5) * 0.0006;

      const isSelected = selectedItemId === item.id;
      const isAvailable = item.availability === 'Available';

      const bg = isSelected
        ? '#6366f1'
        : isAvailable
        ? 'rgba(16, 23, 38, 0.95)'
        : 'rgba(30, 41, 59, 0.85)';
      const border = isSelected
        ? '#a5b4fc'
        : isAvailable
        ? 'rgba(99, 102, 241, 0.85)'
        : 'rgba(100, 116, 139, 0.6)';
      const textColor = isSelected ? '#ffffff' : isAvailable ? '#f8fafc' : '#94a3b8';
      const dotColor = isAvailable ? '#10b981' : '#64748b';
      const scale = isSelected ? 'transform:scale(1.14);' : '';
      const shadow = isSelected
        ? '0 0 24px rgba(99,102,241,0.7)'
        : '0 6px 18px rgba(0,0,0,0.55)';

      const itemIcon = L.divIcon({
        className: 'custom-leaflet-icon',
        html: `
          <div style="display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:9999px;background:${bg};border:1.5px solid ${border};color:${textColor};font-family:'Outfit',sans-serif;font-weight:700;font-size:12px;box-shadow:${shadow};white-space:nowrap;backdrop-filter:blur(8px);cursor:pointer;transition:transform 0.2s ease;${scale}">
            <span style="width:6px;height:6px;border-radius:9999px;background:${dotColor};flex-shrink:0;"></span>
            <span>$${item.rentalFee}</span>
          </div>
        `,
        iconSize: [58, 28],
        iconAnchor: [29, 14],
      });

      const marker = L.marker([jitterLat, jitterLng], {
        icon: itemIcon,
        zIndexOffset: isSelected ? 900 : 400,
      });

      marker.on('click', () => {
        if (onSelectItemRef.current) onSelectItemRef.current(item.id);
      });

      marker.addTo(layer);
    });
  }, [items, filterCategory, selectedItemId]);

  // Smooth flyTo when selected item changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedItemId) return;
    const target = items.find((i) => i.id === selectedItemId);
    if (target?.coordinates) {
      map.flyTo([target.coordinates.lat, target.coordinates.lng], 15, {
        duration: 0.75,
        easeLinearity: 0.25,
      });
    }
  }, [selectedItemId, items]);

  // Smooth flyTo when selected safe zone changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedZoneId) return;
    const zone = SAFE_MEETUP_ZONES.find((z) => z.id === selectedZoneId);
    if (zone) {
      map.flyTo([zone.lat, zone.lng], 16, {
        duration: 0.75,
        easeLinearity: 0.25,
      });
    }
  }, [selectedZoneId]);

  return (
    <div className={`w-full h-full relative ${className}`}>
      <div ref={mapContainerRef} className="w-full h-full" />
    </div>
  );
}
