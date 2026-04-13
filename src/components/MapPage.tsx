import React, { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.heat';
import { Museum } from '../types';
import { MapPin, Phone, Navigation, Landmark, Layers, Loader2 } from 'lucide-react';

// Fix for default marker icons using CDN to avoid build issues
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface MapPageProps {
  museums: Museum[];
  loading: boolean;
  progress: number;
  total: number;
}

// Heatmap Layer Component
function HeatLayer({ museums }: { museums: Museum[] }) {
  const map = useMap();

  useEffect(() => {
    if (!museums.length) return;

    const heatPoints = museums
      .filter(m => m.lat && m.lng)
      .map(m => [m.lat!, m.lng!, 0.5] as [number, number, number]);

    // @ts-ignore - leaflet.heat is not in types
    const heatLayer = L.heatLayer(heatPoints, {
      radius: 25,
      blur: 15,
      maxZoom: 17,
      gradient: { 0.4: 'blue', 0.65: 'lime', 1: 'red' }
    }).addTo(map);

    return () => {
      map.removeLayer(heatLayer);
    };
  }, [map, museums]);

  return null;
}

export default function MapPage({ museums, loading, progress, total }: MapPageProps) {
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const filteredMuseums = museums.filter(m => 
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.district.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-screen flex flex-col bg-slate-50 overflow-hidden">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4 z-20 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
            <Landmark className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-display font-bold text-slate-900">İstanbul Müzeleri</h1>
            <p className="text-xs text-slate-500 font-medium">İnteraktif Kültür Haritası</p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <input
              type="text"
              placeholder="Müze veya ilçe ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-4 pr-4 py-2 bg-slate-100 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 transition-all"
            />
          </div>
          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              showHeatmap 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span className="hidden sm:inline">{showHeatmap ? 'Isı Haritasını Kapat' : 'Isı Haritasını Aç'}</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative">
        {loading && (
          <div className="absolute inset-0 z-[1000] bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
            <div className="w-full max-w-md">
              <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
              <h2 className="text-2xl font-display font-bold text-slate-900 mb-2">Veriler Hazırlanıyor</h2>
              <p className="text-slate-600 mb-6">Müzelerin konumları hesaplanıyor, lütfen bekleyin...</p>
              
              <div className="w-full bg-slate-200 rounded-full h-3 mb-2 overflow-hidden">
                <div 
                  className="bg-blue-600 h-full transition-all duration-300 ease-out"
                  style={{ width: `${(progress / total) * 100}%` }}
                />
              </div>
              <div className="flex justify-between text-xs font-bold text-slate-500">
                <span>{progress} / {total} Müze</span>
                <span>{Math.round((progress / total) * 100)}%</span>
              </div>
            </div>
          </div>
        )}

        <MapContainer
          center={[41.0082, 28.9784]}
          zoom={11}
          className="h-full w-full"
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {/* Custom Zoom Control */}
          <div className="leaflet-top leaflet-right mt-4 mr-4 flex flex-col gap-2 pointer-events-auto">
             {/* We can add custom UI here if needed */}
          </div>

          {showHeatmap && <HeatLayer museums={museums} />}

          {!showHeatmap && filteredMuseums.map((museum, idx) => (
            museum.lat && museum.lng && (
              <Marker 
                key={`${museum.name}-${idx}`} 
                position={[museum.lat, museum.lng]}
              >
                <Tooltip className="custom-tooltip" direction="top" offset={[0, -10]}>
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-900">{museum.name}</span>
                    <span className="text-xs text-slate-500">{museum.district}</span>
                  </div>
                </Tooltip>
                <Popup className="custom-popup">
                  <div className="w-64">
                    <div className="h-24 bg-blue-600 flex items-center justify-center p-4">
                      <Landmark className="w-10 h-10 text-white opacity-20 absolute" />
                      <h3 className="text-white font-display font-bold text-center relative z-10 leading-tight">
                        {museum.name}
                      </h3>
                    </div>
                    <div className="p-4 space-y-3">
                      <div className="flex items-start gap-3">
                        <MapPin className="w-4 h-4 text-blue-600 mt-1 flex-shrink-0" />
                        <div className="text-sm">
                          <p className="font-semibold text-slate-900">{museum.district}</p>
                          <p className="text-slate-600 text-xs leading-relaxed">{museum.address}</p>
                        </div>
                      </div>
                      {museum.phone && (
                        <div className="flex items-center gap-3">
                          <Phone className="w-4 h-4 text-blue-600 flex-shrink-0" />
                          <p className="text-sm text-slate-600">{museum.phone}</p>
                        </div>
                      )}
                      <button 
                        onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${museum.lat},${museum.lng}`, '_blank')}
                        className="w-full mt-2 py-2 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-2"
                      >
                        <Navigation className="w-3 h-3" />
                        Yol Tarifi Al
                      </button>
                    </div>
                  </div>
                </Popup>
              </Marker>
            )
          ))}
        </MapContainer>
      </main>
    </div>
  );
}
