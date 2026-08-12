import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { HelpRequest, Shelter, NewsItem } from '../types';
import { 
  Filter, 
  Layers, 
  MapPin, 
  Building2, 
  ShieldAlert, 
  Newspaper, 
  Search, 
  Compass, 
  Phone, 
  MessageSquare,
  ExternalLink,
  X,
  CheckCircle2
} from 'lucide-react';

interface InteractiveMapProps {
  requests: HelpRequest[];
  shelters: Shelter[];
  news: NewsItem[];
  onSelectRequest?: (req: HelpRequest) => void;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  requests,
  shelters,
  news,
  onSelectRequest
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<L.Map | null>(null);

  // Layer toggles
  const [showRequests, setShowRequests] = useState(true);
  const [showShelters, setShowShelters] = useState(true);
  const [showNews, setShowNews] = useState(true);

  // Search & Selected Point State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDetail, setSelectedDetail] = useState<{
    type: 'REQUEST' | 'SHELTER' | 'NEWS';
    data: any;
  } | null>(null);

  // ResizeObserver to automatically invalidate map size whenever container resizes
  useEffect(() => {
    if (!mapContainerRef.current) return;
    const observer = new ResizeObserver(() => {
      if (leafletMapRef.current) {
        leafletMapRef.current.invalidateSize();
      }
    });
    observer.observe(mapContainerRef.current);
    return () => observer.disconnect();
  }, []);

  // Invalidate size when layout changes (e.g. side panel toggle)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (leafletMapRef.current) {
        leafletMapRef.current.invalidateSize();
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [selectedDetail]);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!leafletMapRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [4.6532, -74.0836],
        zoom: 12,
        zoomControl: true,
        scrollWheelZoom: true
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
        minZoom: 3
      }).addTo(map);

      leafletMapRef.current = map;

      // Force recalculation of container size after DOM mount
      setTimeout(() => {
        map.invalidateSize();
      }, 200);
      requestAnimationFrame(() => {
        map.invalidateSize();
      });
    }

    const map = leafletMapRef.current;

    // Clear existing markers
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker) {
        map.removeLayer(layer);
      }
    });

    // Custom Icon Generator
    const createPin = (color: string, iconSymbol: string) => {
      return L.divIcon({
        className: 'custom-leaflet-marker',
        html: `<div style="background-color: ${color}; width: 32px; height: 32px; border-radius: 50%; border: 3px solid white; display: flex; align-items: center; justify-content: center; font-size: 14px; box-shadow: 0 4px 12px rgba(0,0,0,0.35); transition: transform 0.2s;">${iconSymbol}</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });
    };

    // Filter Items by searchQuery
    const query = searchQuery.toLowerCase().trim();

    // Render Requests
    if (showRequests) {
      requests.forEach((req) => {
        if (req.lat && req.lng) {
          if (query && !req.address.toLowerCase().includes(query) && !req.name.toLowerCase().includes(query) && !req.code.toLowerCase().includes(query)) {
            return;
          }

          const isUrgent = req.urgencyLevel === 'ALTA';
          const icon = createPin(isUrgent ? '#D32F2F' : '#1565C0', isUrgent ? '🆘' : '📍');

          const marker = L.marker([req.lat, req.lng], { icon }).addTo(map);

          marker.on('click', () => {
            setSelectedDetail({ type: 'REQUEST', data: req });
            if (onSelectRequest) onSelectRequest(req);
          });

          marker.bindPopup(`
            <div style="font-family: system-ui, sans-serif; padding: 4px; min-width: 200px;">
              <span style="background: ${isUrgent ? '#D32F2F' : '#1565C0'}; color: white; padding: 2px 6px; font-size: 9px; font-weight: bold; border-radius: 4px; text-transform: uppercase;">
                ${req.code} • ${req.urgencyLevel}
              </span>
              <h4 style="margin: 6px 0 2px 0; font-weight: bold; font-size: 14px; color: #111;">${req.name}</h4>
              <p style="font-size: 11px; color: #555; margin: 0 0 6px 0;">${req.aiSummary || req.description}</p>
              <div style="display: flex; gap: 4px;">
                <a href="https://wa.me/${req.phone.replace(/\D/g, '')}" target="_blank" style="flex: 1; text-align: center; background: #25D366; color: white; font-weight: bold; font-size: 11px; padding: 6px; border-radius: 6px; text-decoration: none;">
                  WhatsApp
                </a>
                <a href="https://www.google.com/maps/search/?api=1&query=${req.lat},${req.lng}" target="_blank" style="flex: 1; text-align: center; background: #1565C0; color: white; font-weight: bold; font-size: 11px; padding: 6px; border-radius: 6px; text-decoration: none;">
                  Ruta GPS
                </a>
              </div>
            </div>
          `);
        }
      });
    }

    // Render Shelters
    if (showShelters) {
      shelters.forEach((shelter) => {
        if (shelter.lat && shelter.lng) {
          if (query && !shelter.address.toLowerCase().includes(query) && !shelter.name.toLowerCase().includes(query)) {
            return;
          }

          const icon = createPin('#7E22CE', '🛏️');
          const marker = L.marker([shelter.lat, shelter.lng], { icon }).addTo(map);

          marker.on('click', () => {
            setSelectedDetail({ type: 'SHELTER', data: shelter });
          });

          marker.bindPopup(`
            <div style="font-family: system-ui, sans-serif; padding: 4px; min-width: 200px;">
              <span style="background: #7E22CE; color: white; padding: 2px 6px; font-size: 9px; font-weight: bold; border-radius: 4px; text-transform: uppercase;">
                Albergue Activo
              </span>
              <h4 style="margin: 6px 0 2px 0; font-weight: bold; font-size: 14px; color: #111;">${shelter.name}</h4>
              <p style="font-size: 12px; font-weight: bold; color: #1565C0; margin: 2px 0;">
                Camas Libres: ${shelter.availableBeds} de ${shelter.totalBeds}
              </p>
              <p style="font-size: 11px; color: #555; margin: 0 0 6px 0;">${shelter.address}</p>
              <a href="https://www.google.com/maps/search/?api=1&query=${shelter.lat},${shelter.lng}" target="_blank" style="display: block; text-align: center; background: #7E22CE; color: white; font-weight: bold; font-size: 11px; padding: 6px; border-radius: 6px; text-decoration: none;">
                Como llegar (GPS)
              </a>
            </div>
          `);
        }
      });
    }

    // Render News
    if (showNews) {
      news.forEach((item) => {
        if (item.lat && item.lng) {
          if (query && !item.title.toLowerCase().includes(query) && !item.description.toLowerCase().includes(query)) {
            return;
          }

          const icon = createPin('#D97706', '📰');
          const marker = L.marker([item.lat, item.lng], { icon }).addTo(map);

          marker.on('click', () => {
            setSelectedDetail({ type: 'NEWS', data: item });
          });

          marker.bindPopup(`
            <div style="font-family: system-ui, sans-serif; padding: 4px; min-width: 200px;">
              <span style="background: #D97706; color: white; padding: 2px 6px; font-size: 9px; font-weight: bold; border-radius: 4px;">
                ALERTA OFICIAL
              </span>
              <h4 style="margin: 6px 0 2px 0; font-weight: bold; font-size: 13px;">${item.title}</h4>
              <p style="font-size: 11px; color: #555; margin: 0;">${item.description}</p>
            </div>
          `);
        }
      });
    }

  }, [requests, shelters, news, showRequests, showShelters, showNews, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
      
      {/* Map Control Header */}
      <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[#0D47A1] uppercase tracking-tight flex items-center space-x-2">
              <MapPin className="w-6 h-6 text-[#D32F2F]" />
              <span>Mapa de Geo-Geolocalización RED</span>
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Mapa completo e interactivo de emergencias, albergues y centros de acopio en tiempo real.
            </p>
          </div>

          {/* Layer Toggles */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <button
              onClick={() => setShowRequests(!showRequests)}
              className={`px-3 py-2 rounded-xl border transition cursor-pointer flex items-center space-x-1.5 uppercase ${
                showRequests ? 'bg-red-50 text-[#D32F2F] border-red-300 font-black shadow-sm' : 'bg-slate-100 text-slate-400 border-slate-200'
              }`}
            >
              <span>🆘 Solicitudes</span>
            </button>

            <button
              onClick={() => setShowShelters(!showShelters)}
              className={`px-3 py-2 rounded-xl border transition cursor-pointer flex items-center space-x-1.5 uppercase ${
                showShelters ? 'bg-purple-50 text-purple-800 border-purple-300 font-black shadow-sm' : 'bg-slate-100 text-slate-400 border-slate-200'
              }`}
            >
              <span>🛏️ Albergues</span>
            </button>

            <button
              onClick={() => setShowNews(!showNews)}
              className={`px-3 py-2 rounded-xl border transition cursor-pointer flex items-center space-x-1.5 uppercase ${
                showNews ? 'bg-amber-50 text-amber-900 border-amber-300 font-black shadow-sm' : 'bg-slate-100 text-slate-400 border-slate-200'
              }`}
            >
              <span>📰 Alertas</span>
            </button>
          </div>
        </div>

        {/* Map Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filtrar mapa por dirección, barrio, nombre o código..."
            className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-2xl text-xs focus:ring-2 focus:ring-[#1565C0] focus:outline-none"
          />
        </div>
      </div>

      {/* Map Container + Detail Side Panel Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 relative">
        
        {/* Leaflet Map Div */}
        <div className={`${selectedDetail ? 'lg:col-span-8' : 'lg:col-span-12'} transition-all`}>
          <div 
            ref={mapContainerRef} 
            className="w-full h-[600px] rounded-3xl border-2 border-slate-300 shadow-md overflow-hidden relative z-0"
          />
        </div>

        {/* Detail Inspector Drawer */}
        {selectedDetail && (
          <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 shadow-lg p-5 space-y-4 max-h-[600px] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-[10px] font-black px-2.5 py-1 rounded-full uppercase bg-[#E3F2FD] text-[#0D47A1]">
                Detalle Seleccionado
              </span>
              <button 
                onClick={() => setSelectedDetail(null)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedDetail.type === 'REQUEST' && (
              <div className="space-y-4 text-left">
                <div>
                  <span className="font-mono text-xs font-black text-[#D32F2F] bg-red-50 px-2.5 py-1 rounded-md">
                    {selectedDetail.data.code}
                  </span>
                  <h3 className="font-bold text-slate-900 text-lg mt-2">{selectedDetail.data.name}</h3>
                  <p className="text-xs text-slate-500 flex items-center space-x-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-red-500" />
                    <span>{selectedDetail.data.address}</span>
                  </p>
                </div>

                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Resumen de IA:</span>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {selectedDetail.data.aiSummary || selectedDetail.data.description}
                  </p>
                </div>

                <div className="space-y-2">
                  <a
                    href={`https://wa.me/${selectedDetail.data.phone.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow transition flex items-center justify-center space-x-2"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Escribir por WhatsApp</span>
                  </a>

                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${selectedDetail.data.lat},${selectedDetail.data.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2.5 bg-[#1565C0] hover:bg-[#0D47A1] text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow transition flex items-center justify-center space-x-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Abrir Ruta en Google Maps</span>
                  </a>
                </div>
              </div>
            )}

            {selectedDetail.type === 'SHELTER' && (
              <div className="space-y-4 text-left">
                <div>
                  <span className="text-xs font-black text-purple-800 bg-purple-50 px-2.5 py-1 rounded-md uppercase">
                    Albergue / Refugio
                  </span>
                  <h3 className="font-bold text-slate-900 text-lg mt-2">{selectedDetail.data.name}</h3>
                  <p className="text-xs text-slate-500 flex items-center space-x-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-purple-600" />
                    <span>{selectedDetail.data.address}</span>
                  </p>
                </div>

                <div className="p-4 bg-purple-50 rounded-2xl border border-purple-200 text-purple-900 space-y-1">
                  <span className="text-xs font-bold uppercase block">Disponibilidad de Camas:</span>
                  <p className="text-2xl font-black font-mono">
                    {selectedDetail.data.availableBeds} / {selectedDetail.data.totalBeds} Libres
                  </p>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Servicios Ofrecidos:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedDetail.data.services.map((s: string) => (
                      <span key={s} className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-1 rounded-md">
                        ✓ {s}
                      </span>
                    ))}
                  </div>
                </div>

                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${selectedDetail.data.lat},${selectedDetail.data.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow transition flex items-center justify-center space-x-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Navegar al Albergue</span>
                </a>
              </div>
            )}

            {selectedDetail.type === 'NEWS' && (
              <div className="space-y-4 text-left">
                <span className="text-xs font-black text-amber-800 bg-amber-50 px-2.5 py-1 rounded-md uppercase">
                  Alerta Oficial
                </span>
                <h3 className="font-bold text-slate-900 text-base">{selectedDetail.data.title}</h3>
                <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 leading-relaxed">
                  {selectedDetail.data.description}
                </p>
              </div>
            )}

          </div>
        )}

      </div>

      {/* Map Legend */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4 text-xs font-semibold text-slate-700">
        <span className="font-bold text-[#0D47A1] uppercase tracking-wider">Leyenda del Mapa:</span>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-[#D32F2F]" />
            <span>Solicitud Urgente (Urgencia Alta)</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-[#1565C0]" />
            <span>Solicitud Estándar</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-[#7E22CE]" />
            <span>Albergue / Refugio</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-[#D97706]" />
            <span>Alerta Informativa</span>
          </div>
        </div>
      </div>

    </div>
  );
};
