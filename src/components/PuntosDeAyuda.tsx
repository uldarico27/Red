import React, { useState } from 'react';
import { Building2, BedDouble, Phone, MapPin, Navigation, ExternalLink, Check, ShieldAlert } from 'lucide-react';
import { Shelter } from '../types';

interface PuntosDeAyudaProps {
  shelters: Shelter[];
  onOpenMap: () => void;
}

export const PuntosDeAyuda: React.FC<PuntosDeAyudaProps> = ({ shelters, onOpenMap }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = shelters.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center space-x-2">
            <Building2 className="w-6 h-6 text-purple-700" />
            <span>Albergues y Puntos de Apoyo</span>
          </h2>
          <p className="text-xs text-slate-500">Refugios temporales, comedores comunitarios y puntos de acopio de insumos.</p>
        </div>

        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Buscar refugio por dirección o nombre..."
          className="px-4 py-2 border border-slate-300 rounded-xl text-xs w-full sm:w-64 focus:outline-none"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 border border-slate-200 text-center space-y-3">
          <Building2 className="w-10 h-10 text-slate-300 mx-auto" />
          <h4 className="font-bold text-slate-800 text-base">No hay albergues o puntos de apoyo registrados</h4>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Las iglesias aliadas pueden registrar refugios y comedores comunitarios desde su panel institucional.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((shelter) => (
            <div key={shelter.id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4 hover:shadow-md transition">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-lg">{shelter.name}</h3>
                  <p className="text-xs text-slate-500 flex items-center space-x-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{shelter.address}</span>
                  </p>
                </div>

                <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                  shelter.status === 'DISPONIBLE' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                }`}>
                  {shelter.status}
                </span>
              </div>

              <div className="bg-purple-50 p-4 rounded-xl border border-purple-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase text-purple-700">Disponibilidad de Camas</span>
                  <p className="text-xl font-black text-purple-950">{shelter.availableBeds} libres de {shelter.totalBeds}</p>
                </div>

                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shelter.name + ' ' + shelter.address)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-2 bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs rounded-lg shadow transition flex items-center space-x-1"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>CÓMO LLEGAR</span>
                </a>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(shelter.services || []).map((srv) => (
                  <span key={srv} className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-semibold">
                    ✓ {srv}
                  </span>
                ))}
              </div>

              {shelter.phone && (
                <p className="text-xs text-slate-600 font-semibold flex items-center space-x-1 pt-2 border-t border-slate-100">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>Teléfono de contacto: {shelter.phone}</span>
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
