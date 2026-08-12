import React, { useState } from 'react';
import { 
  Users, 
  MapPin, 
  ShieldAlert, 
  MessageSquare, 
  Phone, 
  CheckCircle2, 
  Search, 
  Filter,
  HeartHandshake,
  UserCheck,
  Trophy,
  Award,
  Zap,
  Star,
  Crown,
  Sparkles,
  ArrowRight,
  ChevronRight,
  TrendingUp,
  Flame
} from 'lucide-react';
import { HelpRequest, Badge, CollaboratorProfile, UserAuthProfile } from '../types';

interface CollaboratorPanelProps {
  requests: HelpRequest[];
  onTakeRequest: (requestId: string, collaboratorName: string) => Promise<void>;
  onOpenMap: () => void;
  onOpenRegisterModal: (role?: 'COLLABORATOR' | 'CHURCH') => void;
  onOpenChat: () => void;
  currentUserProfile: UserAuthProfile | null;
  badges: Badge[];
  collaborators: CollaboratorProfile[];
}

export const CollaboratorPanel: React.FC<CollaboratorPanelProps> = ({
  requests,
  onTakeRequest,
  onOpenMap,
  onOpenRegisterModal,
  onOpenChat,
  currentUserProfile,
  badges,
  collaborators
}) => {
  const [activeTab, setActiveTab] = useState<'REQUESTS' | 'GAMIFICATION' | 'LEADERBOARD'>('REQUESTS');
  const [searchCity, setSearchCity] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');

  // Derive current user state
  const isCollaborator = currentUserProfile && currentUserProfile.role === 'COLLABORATOR';
  const myProfile: CollaboratorProfile = isCollaborator 
    ? (currentUserProfile as CollaboratorProfile)
    : (collaborators[0] || {
        id: 'guest',
        role: 'COLLABORATOR',
        name: 'Voluntario Invitado',
        docId: '',
        phone: '',
        email: '',
        city: 'Colombia',
        skills: ['Apoyo General'],
        availability: 'Flexible',
        points: 0,
        level: 'Bronce',
        completedRequestsCount: 0,
        fastResponseCount: 0,
        rating: 5.0,
        badges: [],
        createdAt: new Date().toISOString()
      });

  const pendingRequests = requests.filter((r) => r.status === 'PENDIENTE' || r.status === 'EN_ATENCION');

  const filteredRequests = pendingRequests.filter((r) => {
    if (searchCity && !r.address.toLowerCase().includes(searchCity.toLowerCase())) return false;
    if (selectedCategory !== 'Todas') {
      return (r.needs || []).some((n) => n.toUpperCase().includes(selectedCategory.toUpperCase()));
    }
    return true;
  });

  // Calculate sorted leaderboard
  const sortedLeaderboard = [...collaborators].sort((a, b) => b.points - a.points);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#0D47A1] via-[#1565C0] to-[#00838F] text-white rounded-3xl p-6 sm:p-8 shadow-md border border-[#E3F2FD] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-2xl bg-[#D32F2F] text-white flex items-center justify-center font-black text-2xl shadow-lg border-2 border-white/20">
            <Trophy className="w-8 h-8 text-amber-300 animate-bounce" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">
                Panel de Gamificación & Colaboradores
              </h2>
              <span className="bg-amber-400 text-slate-900 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                Nivel {myProfile.level}
              </span>
            </div>
            <p className="text-xs text-blue-100 font-medium mt-1">
              Gana puntos por rapidez de respuesta, valoraciones 5⭐ y asistencia humanitaria directa.
            </p>
          </div>
        </div>

        {/* User Quick Stats Widget */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl flex items-center space-x-4">
          <div className="text-right">
            <span className="text-[10px] text-blue-200 font-bold uppercase tracking-wider block">Puntos Acumulados</span>
            <span className="text-2xl font-black text-amber-300 font-mono tracking-tight">{myProfile.points} PTS</span>
          </div>
          <div className="h-8 w-px bg-white/20" />
          <div className="text-left">
            <span className="text-[10px] text-blue-200 font-bold uppercase tracking-wider block">Insignias</span>
            <span className="text-lg font-black text-white">{myProfile.badges?.length || 0} / {badges.length}</span>
          </div>
        </div>
      </div>

      {/* Primary Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab('REQUESTS')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition flex items-center space-x-2 cursor-pointer ${
              activeTab === 'REQUESTS' 
                ? 'bg-[#1565C0] text-white shadow' 
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <ShieldAlert className="w-4 h-4 text-red-300" />
            <span>Solicitudes Pendientes ({filteredRequests.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('GAMIFICATION')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition flex items-center space-x-2 cursor-pointer ${
              activeTab === 'GAMIFICATION' 
                ? 'bg-[#1565C0] text-white shadow' 
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Award className="w-4 h-4 text-amber-400" />
            <span>Mis Puntos e Insignias</span>
          </button>

          <button
            onClick={() => setActiveTab('LEADERBOARD')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition flex items-center space-x-2 cursor-pointer ${
              activeTab === 'LEADERBOARD' 
                ? 'bg-[#1565C0] text-white shadow' 
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Crown className="w-4 h-4 text-yellow-500" />
            <span>Ranking de Colaboradores</span>
          </button>
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
          <button
            onClick={onOpenChat}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center space-x-1.5 cursor-pointer uppercase"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Chat en Tiempo Real</span>
          </button>

          <button
            onClick={() => onOpenRegisterModal('COLLABORATOR')}
            className="px-4 py-2.5 bg-[#D32F2F] hover:bg-[#B71C1C] text-white font-bold text-xs rounded-xl shadow transition flex items-center space-x-1.5 cursor-pointer uppercase"
          >
            <UserCheck className="w-4 h-4" />
            <span>{isCollaborator ? 'Mi Perfil' : 'Registrarme'}</span>
          </button>
        </div>
      </div>

      {/* TAB 1: PENDING HELP REQUESTS */}
      {activeTab === 'REQUESTS' && (
        <div className="space-y-6">
          {/* Filters Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchCity}
                onChange={(e) => setSearchCity(e.target.value)}
                placeholder="Buscar por barrio o ciudad..."
                className="px-3 py-2 border border-slate-300 rounded-xl text-xs w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-[#1565C0]"
              />
            </div>

            <button
              onClick={onOpenMap}
              className="px-4 py-2 bg-[#1565C0] hover:bg-[#0D47A1] text-white font-bold text-xs rounded-xl shadow transition flex items-center space-x-1.5 cursor-pointer uppercase"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Ver Ubicaciones en el Mapa</span>
            </button>
          </div>

          {/* Grid of Requests */}
          {filteredRequests.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center space-y-3">
              <ShieldAlert className="w-10 h-10 text-slate-300 mx-auto" />
              <h4 className="font-bold text-slate-800 text-base">No hay solicitudes de ayuda pendientes</h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Todas las solicitudes de emergencia registradas han sido atendidas o no coinciden con tus filtros.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredRequests.map((req) => (
                <div key={req.id} className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4 hover:shadow-md transition">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="font-mono text-xs font-black text-[#0D47A1] bg-[#E3F2FD] px-2.5 py-1 rounded-lg">
                        {req.code}
                      </span>
                      <h3 className="font-bold text-slate-900 text-base mt-2">{req.name}</h3>
                      <p className="text-xs text-slate-500 flex items-center space-x-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-red-500" />
                        <span>{req.address}</span>
                      </p>
                    </div>

                    <span className={`text-[10px] font-black px-2.5 py-1 rounded-full text-white uppercase ${
                      req.urgencyLevel === 'ALTA' ? 'bg-[#D32F2F]' : 'bg-amber-500'
                    }`}>
                      {req.urgencyLevel}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 bg-slate-50 p-3.5 rounded-2xl border border-slate-200 line-clamp-3">
                    {req.aiSummary || req.description}
                  </p>

                  {/* Gamification reward tag */}
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-2 flex items-center justify-between text-[11px] text-amber-900 font-bold">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                      Recompensa por Atender:
                    </span>
                    <span className="text-[#0D47A1] font-mono font-black">+100 PTS</span>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <a
                      href={`https://wa.me/${req.phone.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold text-emerald-600 hover:underline flex items-center space-x-1"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>

                    <button
                      onClick={() => onTakeRequest(req.id!, myProfile.name)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow transition cursor-pointer flex items-center space-x-1 uppercase"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Atender Caso</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: GAMIFICATION & BADGES SYSTEM */}
      {activeTab === 'GAMIFICATION' && (
        <div className="space-y-6">
          
          {/* Rules & Points breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-[#0D47A1] flex items-center justify-center font-bold">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-900 text-sm">Atención de Solicitud</h4>
              <p className="text-xs text-slate-500">
                Gana <strong className="text-[#0D47A1]">+100 PTS</strong> por cada caso de ayuda humanitaria coordinado o resuelto.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                <Zap className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-900 text-sm">Respuesta Rápida</h4>
              <p className="text-xs text-slate-500">
                Gana <strong className="text-amber-700">+50 PTS extra</strong> al aceptar y responder casos en menos de 30 minutos.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <Star className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-900 text-sm">Valoración 5 Estrellas</h4>
              <p className="text-xs text-slate-500">
                Gana <strong className="text-emerald-700">+25 PTS bonus</strong> cuando la familia atendida confirme su satisfacción.
              </p>
            </div>
          </div>

          {/* Level Progress */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-[#0D47A1] uppercase">Nivel de Rango: {myProfile.level}</h3>
                <p className="text-xs text-slate-500">Te faltan {1000 - myProfile.points} puntos para alcanzar el rango Diamante.</p>
              </div>
              <span className="text-2xl font-mono font-black text-[#0D47A1]">{myProfile.points} / 1000 PTS</span>
            </div>

            <div className="w-full bg-slate-100 h-4 rounded-full overflow-hidden p-0.5 border border-slate-200">
              <div 
                className="bg-gradient-to-r from-blue-600 via-emerald-500 to-amber-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (myProfile.points / 1000) * 100)}%` }}
              />
            </div>
          </div>

          {/* Badges Gallery */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-lg font-black text-[#0D47A1] uppercase flex items-center space-x-2">
              <Award className="w-5 h-5 text-amber-500" />
              <span>Insignias Desbloqueables</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {badges.map((badge) => {
                const isUnlocked = myProfile.badges?.includes(badge.id) || myProfile.points >= badge.minPoints;
                return (
                  <div 
                    key={badge.id}
                    className={`p-4 rounded-2xl border transition flex items-start space-x-3.5 ${
                      isUnlocked 
                        ? 'bg-amber-50/50 border-amber-300 shadow-sm' 
                        : 'bg-slate-50 border-slate-200 opacity-60'
                    }`}
                  >
                    <div className="text-3xl p-2 bg-white rounded-xl shadow-sm border border-slate-100">
                      {badge.icon}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-slate-900 text-sm">{badge.name}</h4>
                        <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase ${
                          isUnlocked ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                        }`}>
                          {isUnlocked ? 'Desbloqueada' : `${badge.minPoints} PTS`}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{badge.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

      {/* TAB 3: LEADERBOARD RANKING */}
      {activeTab === 'LEADERBOARD' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-xl font-black text-[#0D47A1] uppercase tracking-tight flex items-center space-x-2">
                <Crown className="w-6 h-6 text-yellow-500" />
                <span>Tabla de Clasificación de Colaboradores</span>
              </h3>
              <p className="text-xs text-slate-500">Reconocimiento a los voluntarios y líderes más activos de la red solidaria.</p>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {sortedLeaderboard.map((col, index) => {
              const isTop3 = index < 3;
              return (
                <div 
                  key={col.id} 
                  className={`py-4 px-4 rounded-2xl flex items-center justify-between gap-4 transition ${
                    index === 0 ? 'bg-amber-50/60 border border-amber-200' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-sm ${
                      index === 0 ? 'bg-yellow-400 text-slate-900 shadow' :
                      index === 1 ? 'bg-slate-300 text-slate-800' :
                      index === 2 ? 'bg-amber-600 text-white' :
                      'bg-slate-100 text-slate-600'
                    }`}>
                      #{index + 1}
                    </div>

                    <div>
                      <h4 className="font-bold text-slate-900 text-sm flex items-center space-x-2">
                        <span>{col.name}</span>
                        <span className="text-[10px] bg-[#E3F2FD] text-[#0D47A1] font-bold px-2 py-0.5 rounded-full uppercase">
                          {col.city}
                        </span>
                      </h4>
                      <div className="flex items-center space-x-3 text-xs text-slate-500 mt-0.5">
                        <span className="flex items-center space-x-1 text-amber-600 font-bold">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span>{col.rating}</span>
                        </span>
                        <span>• {col.completedRequestsCount} Casos Atendidos</span>
                        <span>• Nivel {col.level}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-lg font-black font-mono text-[#0D47A1] block">
                      {col.points} PTS
                    </span>
                    <span className="text-[10px] text-slate-400 font-semibold uppercase">
                      {col.badges?.length || 0} Insignias
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};
