import { useEffect, useRef } from 'react';
import L from 'leaflet';

export default function LeafletMap({ path = null, liveLocation = null, height = '250px' }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const polylineRef = useRef(null);
  const markersRef = useRef([]);
  const liveMarkerRef = useRef(null);

  // Initialize Map
  useEffect(() => {
    if (!containerRef.current) return;

    // Initialize Map
    const map = L.map(containerRef.current, {
      zoomControl: false,
      attributionControl: false
    }).setView([23.2188, 77.4078], 13); // Default MANIT Bhopal

    // CartoDB Voyager Map Tiles (free, fits cream/sage color palette)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 19
    }).addTo(map);

    // Zoom control at bottom right
    L.control.zoom({
      position: 'bottomright'
    }).addTo(map);

    mapRef.current = map;

    // Trigger window resize to ensure map fits container properly
    setTimeout(() => {
      map.invalidateSize();
    }, 100);

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Update Route Polyline
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear previous polyline
    if (polylineRef.current) {
      polylineRef.current.remove();
      polylineRef.current = null;
    }

    // Clear previous markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    if (!path || path.length === 0) return;

    // Draw route
    const latLngs = path.map(pt => [pt.lat, pt.lng]);
    const polyline = L.polyline(latLngs, {
      color: '#2D5E42', // Moss green
      weight: 4,
      opacity: 0.95,
      lineJoin: 'round'
    }).addTo(map);

    polylineRef.current = polyline;

    // Add Start Marker A (Custom CSS/HTML Icon)
    const startPt = latLngs[0];
    const startIcon = L.divIcon({
      className: 'custom-marker-a',
      html: `
        <div class="flex items-center justify-center w-7 h-7 rounded-full bg-forest text-paper border-2 border-cream font-display text-xs font-bold shadow-md transform -translate-y-1/2">
          A
        </div>
      `,
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    });
    const startMarker = L.marker(startPt, { icon: startIcon }).addTo(map);
    markersRef.current.push(startMarker);

    // Add End Marker B
    if (latLngs.length > 1) {
      const endPt = latLngs[latLngs.length - 1];
      const endIcon = L.divIcon({
        className: 'custom-marker-b',
        html: `
          <div class="flex items-center justify-center w-7 h-7 rounded-full bg-sun text-forest border-2 border-cream font-display text-xs font-bold shadow-md transform -translate-y-1/2">
            B
          </div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14]
      });
      const endMarker = L.marker(endPt, { icon: endIcon }).addTo(map);
      markersRef.current.push(endMarker);
    }

    // Fit map bounds to show full route path
    try {
      map.fitBounds(polyline.getBounds(), {
        padding: [30, 30],
        maxZoom: 16
      });
    } catch (e) {
      // Fallback center
      map.setView(latLngs[0], 14);
    }
  }, [path]);

  // Update Live Tracking Position
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (liveMarkerRef.current) {
      liveMarkerRef.current.remove();
      liveMarkerRef.current = null;
    }

    if (!liveLocation) return;

    const loc = [liveLocation.lat, liveLocation.lng];

    const liveIcon = L.divIcon({
      className: 'live-dot-icon',
      html: `
        <div class="relative flex h-6 w-6 justify-center items-center">
          <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-70"></span>
          <span class="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-paper shadow-md"></span>
        </div>
      `,
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });

    const liveMarker = L.marker(loc, { icon: liveIcon }).addTo(map);
    liveMarkerRef.current = liveMarker;

    // Center map on user live location if not rendering a route line
    if (!path || path.length === 0) {
      map.setView(loc, map.getZoom() < 14 ? 16 : map.getZoom(), {
        animate: true
      });
    }
  }, [liveLocation, path]);

  return (
    <div 
      ref={containerRef} 
      style={{ height }} 
      className="w-full rounded-card border border-black/10 overflow-hidden shadow-inner bg-cream/45"
    />
  );
}
