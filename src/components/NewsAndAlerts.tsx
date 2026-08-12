import React from 'react';
import { Newspaper, MapPin, Calendar, ExternalLink, ShieldAlert } from 'lucide-react';
import { NewsItem } from '../types';

interface NewsAndAlertsProps {
  news: NewsItem[];
  onOpenMap: () => void;
}

export const NewsAndAlerts: React.FC<NewsAndAlertsProps> = ({ news, onOpenMap }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center space-x-2">
            <Newspaper className="w-6 h-6 text-amber-600" />
            <span>Noticias y Alertas de Emergencia</span>
          </h2>
          <p className="text-xs text-slate-500">Información oficial verificada sobre centros de acopio y contingencias.</p>
        </div>

        <button
          onClick={onOpenMap}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow"
        >
          Ver en el Mapa
        </button>
      </div>

      {news.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center space-y-3">
          <Newspaper className="w-10 h-10 text-slate-300 mx-auto" />
          <h4 className="font-bold text-slate-800 text-base">No hay noticias o alertas publicadas</h4>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Las iglesias y administradores publicarán boletines y comunicados oficiales aquí.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {news.map((item) => (
            <div key={item.id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                  item.urgent ? 'bg-red-600 text-white' : 'bg-blue-100 text-blue-800'
                }`}>
                  {item.category}
                </span>
                <span className="text-xs text-slate-400 font-semibold flex items-center space-x-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{item.date}</span>
                </span>
              </div>

              <h3 className="font-bold text-slate-900 text-lg">{item.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>

              <button
                onClick={onOpenMap}
                className="inline-flex items-center space-x-1 text-xs font-bold text-blue-700 hover:underline pt-2"
              >
                <MapPin className="w-3.5 h-3.5 text-red-600" />
                <span>Ver ubicación en el Mapa</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
