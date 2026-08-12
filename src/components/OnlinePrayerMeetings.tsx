import React, { useState } from 'react';
import { 
  Video, 
  Heart, 
  Users, 
  Calendar, 
  Clock, 
  ExternalLink, 
  Building2, 
  Plus, 
  Radio, 
  Sparkles,
  MessageSquare,
  Check
} from 'lucide-react';
import { OnlinePrayer, PrayerRequest } from '../types';

interface OnlinePrayerMeetingsProps {
  onlinePrayers: OnlinePrayer[];
  prayerRequests: PrayerRequest[];
  onJoinPrayerCount: (prayerId: string) => Promise<void>;
  onSubmitPrayerRequest: (title: string, reason: string, locationText: string) => Promise<void>;
}

export const OnlinePrayerMeetings: React.FC<OnlinePrayerMeetingsProps> = ({
  onlinePrayers,
  prayerRequests,
  onJoinPrayerCount,
  onSubmitPrayerRequest
}) => {
  // Modal for submitting new prayer request
  const [showAddPrayerModal, setShowAddPrayerModal] = useState(false);
  const [title, setTitle] = useState('');
  const [reason, setReason] = useState('');
  const [locationText, setLocationText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [prayedIds, setPrayedIds] = useState<string[]>([]);

  const handlePrayClick = async (id: string) => {
    if (prayedIds.includes(id)) return;
    setPrayedIds([...prayedIds, id]);
    await onJoinPrayerCount(id);
  };

  const handleAddPrayerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !reason) return;

    setIsSubmitting(true);
    try {
      await onSubmitPrayerRequest(title, reason, locationText);
      setTitle('');
      setReason('');
      setLocationText('');
      setShowAddPrayerModal(false);
      alert('¡Tu petición de oración ha sido compartida con la comunidad!');
    } catch (err) {
      console.error(err);
      alert('Error al enviar la petición.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Hero Banner for Google Meet Online Prayer */}
      <div className="bg-[#0D47A1] text-white rounded-3xl p-8 shadow-sm space-y-6 relative overflow-hidden border border-[#E3F2FD]">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-bold text-blue-100 border border-white/20 uppercase tracking-wider">
              <Radio className="w-4 h-4 text-[#D32F2F] animate-pulse" />
              <span>Google Meet Live Prayer Network</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight uppercase tracking-tight">
              Reuniones de Oración en Vivo por Google Meet
            </h2>
            <p className="text-sm text-blue-100/90 leading-relaxed">
              Únete a comunidades de fe e iglesias unidas en cadena de oración. Puedes ingresar desde cualquier celular o computador sin costo.
            </p>
          </div>

          <button
            onClick={() => setShowAddPrayerModal(true)}
            className="px-6 py-3.5 bg-[#D32F2F] hover:bg-[#B71C1C] text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition flex items-center space-x-2 cursor-pointer border border-red-500"
          >
            <Plus className="w-4 h-4" />
            <span>Pedir Oración para mi Familia</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: GOOGLE MEET SESSIONS GRID */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-black text-[#0D47A1] flex items-center space-x-2 uppercase tracking-wide">
            <Video className="w-5 h-5 text-[#1565C0]" />
            <span>Salas de Oración Activas en Google Meet</span>
          </h3>
        </div>

        {onlinePrayers.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center space-y-3">
            <Video className="w-10 h-10 text-slate-300 mx-auto" />
            <h4 className="font-bold text-slate-800 text-sm uppercase">No hay reuniones de Google Meet activas</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Las iglesias y líderes espirituales programarán nuevas reuniones en vivo pronto.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {onlinePrayers.map((meet) => {
              const isLive = meet.status === 'EN_VIVO';
              return (
                <div 
                  key={meet.id} 
                  className={`bg-white rounded-2xl p-6 border shadow-sm transition space-y-4 relative ${
                    isLive ? 'border-[#1565C0] bg-blue-50/30 ring-2 ring-[#1565C0]/20' : 'border-[#E5E7EB]'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center space-x-1 ${
                      isLive ? 'bg-[#D32F2F] text-white animate-pulse' : 'bg-gray-200 text-gray-800'
                    }`}>
                      {isLive && <span className="w-2 h-2 rounded-full bg-white animate-ping mr-1"></span>}
                      <span>{isLive ? '🔴 EN VIVO AHORA' : 'PRÓXIMAMENTE'}</span>
                    </span>

                    <span className="text-xs text-slate-500 font-bold flex items-center space-x-1 uppercase">
                      <Users className="w-3.5 h-3.5 text-[#1565C0]" />
                      <span>{meet.participantCount} unidas</span>
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h4 className="font-extrabold text-[#0D47A1] text-lg leading-snug">{meet.title}</h4>
                    <p className="text-xs text-[#1565C0] font-bold flex items-center space-x-1 uppercase">
                      <Building2 className="w-3.5 h-3.5" />
                      <span>{meet.churchName}</span>
                    </p>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed bg-[#F5F7FA] p-3 rounded-xl border border-slate-200">
                    {meet.description}
                  </p>

                  <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{meet.date}</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{meet.startTime} - {meet.endTime}</span>
                      </span>
                      {meet.isDailyRecurring && (
                        <span className="text-[10px] font-bold bg-purple-100 text-purple-800 px-2 py-0.5 rounded uppercase">
                          🔁 Todos los días
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Direct Google Meet Link Button */}
                  <a
                    href={meet.meetUrl}
                    target="_blank"
                    rel="noreferrer"
                    id={`btn-join-meet-${meet.id}`}
                    className="w-full py-3 bg-[#1565C0] hover:bg-[#0D47A1] text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow transition flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    <Video className="w-4 h-4 text-blue-200" />
                    <span>🙏 UNIRME A LA REUNIÓN EN GOOGLE MEET</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* SECTION 2: COMMUNITY PRAYER REQUESTS LIST */}
      <div className="space-y-4 pt-4 border-t border-slate-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
              <Heart className="w-5 h-5 text-red-600" />
              <span>Muro Comunitaria de Oración</span>
            </h3>
            <p className="text-xs text-slate-500">Únete en oración haciendo un clic en el botón de apoyo.</p>
          </div>

          <button
            onClick={() => setShowAddPrayerModal(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg shadow transition"
          >
            + Publicar Petición
          </button>
        </div>

        {prayerRequests.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center space-y-2">
            <Heart className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-xs font-bold text-slate-600">No hay peticiones de oración registradas en el muro.</p>
            <p className="text-[10px] text-slate-400">Haz clic en 'Pedir Oración' o '+ Publicar Petición' para compartir la primera.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {prayerRequests.map((prayer) => {
              const hasPrayed = prayedIds.includes(prayer.id!);
              return (
                <div key={prayer.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <div className="flex items-start justify-between">
                    <h4 className="font-bold text-slate-900 text-sm">{prayer.title}</h4>
                    {prayer.urgent && (
                      <span className="text-[9px] font-bold bg-red-600 text-white px-2 py-0.5 rounded-full">
                        URGENTE
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200">
                    {prayer.reason}
                  </p>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-[11px] font-semibold text-purple-800 bg-purple-50 px-2.5 py-1 rounded-md">
                      🙏 {prayer.countPraying + (hasPrayed ? 1 : 0)} personas orando
                    </span>

                    <button
                      onClick={() => handlePrayClick(prayer.id!)}
                      disabled={hasPrayed}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1 cursor-pointer ${
                        hasPrayed
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-red-600 hover:bg-red-700 text-white shadow'
                      }`}
                    >
                      {hasPrayed ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>¡Te has unido!</span>
                        </>
                      ) : (
                        <>
                          <Heart className="w-3.5 h-3.5 fill-current" />
                          <span>Me uno en Oración</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal for Submitting New Prayer Request */}
      {showAddPrayerModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 shadow-2xl border border-slate-200 max-w-md w-full space-y-4">
            <h3 className="font-bold text-lg text-slate-900">Enviar Petición de Oración</h3>
            
            <form onSubmit={handleAddPrayerSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Título / Por quién oramos *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej: Por la familia Pérez en recuperación"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Motivo o Detalle *</label>
                <textarea
                  rows={3}
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Explica brevemente la necesidad de oración..."
                  className="w-full p-3 rounded-xl border border-slate-300 text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Ciudad o Lugar (Opcional)</label>
                <input
                  type="text"
                  value={locationText}
                  onChange={(e) => setLocationText(e.target.value)}
                  placeholder="Ej: Cali, Valle del Cauca"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddPrayerModal(false)}
                  className="px-4 py-2 border border-slate-300 text-xs font-semibold text-slate-700 rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-purple-700 text-white text-xs font-bold rounded-xl shadow"
                >
                  Publicar Petición
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
