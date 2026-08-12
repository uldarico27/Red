import React from 'react';
import { 
  ShieldAlert, 
  HeartHandshake, 
  Building2, 
  Search, 
  Video, 
  MapPin, 
  Heart, 
  PhoneCall, 
  Sparkles,
  Users,
  CheckCircle2,
  Clock,
  Radio,
  ArrowRight
} from 'lucide-react';

interface PublicHelpLandingProps {
  onStartEmergencyHelp: () => void;
  onOpenStatusSearch: () => void;
  onSelectRole: (role: string) => void;
  onOpenMap: () => void;
  onOpenOnlinePrayer: () => void;
  stats: {
    totalRequests: number;
    attendedRequests: number;
    activeShelters: number;
    activeChurches: number;
  };
}

export const PublicHelpLanding: React.FC<PublicHelpLandingProps> = ({
  onStartEmergencyHelp,
  onOpenStatusSearch,
  onSelectRole,
  onOpenMap,
  onOpenOnlinePrayer,
  stats
}) => {
  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#1F2937] font-sans flex flex-col">
      
      {/* Top Emergency Bar */}
      <div className="bg-[#D32F2F] text-white text-xs py-2 px-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between font-bold">
          <div className="flex items-center space-x-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-300"></span>
            </span>
            <span className="uppercase tracking-wide">ATENCIÓN INMEDIATA 24/7 SIN REGISTRO NI CONTRASEÑA</span>
          </div>
          <button 
            onClick={onOpenStatusSearch}
            className="hidden sm:flex items-center space-x-1 underline hover:text-amber-200 text-xs font-bold uppercase tracking-wider"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Consultar Solicitud</span>
          </button>
        </div>
      </div>

      {/* Main High Density Dashboard Grid Layout */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex-grow space-y-6">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Main Giant Action Panel (col-span-6) */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="bg-white rounded-3xl p-8 shadow-sm flex flex-col items-center justify-between text-center border border-[#E3F2FD] flex-grow space-y-6">
              
              <div className="space-y-2">
                <div className="inline-flex items-center space-x-2 bg-[#E3F2FD] text-[#1565C0] px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-[#1565C0]" />
                  <span>Plataforma Humanitaria Directa</span>
                </div>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#0D47A1] leading-tight">
                  ¿NECESITAS AYUDA?
                </h2>
                <p className="text-base text-gray-600 max-w-md mx-auto">
                  Estamos aquí para acompañarte y apoyarte sin trámites.
                </p>
              </div>

              {/* Giant Red CTA Button */}
              <button
                onClick={onStartEmergencyHelp}
                id="btn-main-need-help"
                className="group w-full max-w-md bg-[#D32F2F] hover:bg-[#B71C1C] text-white py-10 sm:py-12 rounded-2xl shadow-xl transition-all flex flex-col items-center justify-center gap-3 cursor-pointer border border-red-700"
              >
                <span className="text-5xl group-hover:scale-110 transition-transform">🆘</span>
                <span className="text-2xl sm:text-3xl font-black tracking-wider uppercase">
                  NECESITO AYUDA
                </span>
                <span className="text-xs text-red-100 font-semibold uppercase tracking-wider">
                  Atención Inmediata • Sin Contraseña
                </span>
              </button>

              {/* Quick Secondary Links */}
              <div className="flex flex-wrap items-center justify-center gap-6 pt-2">
                <button 
                  onClick={() => onSelectRole('COLLABORATOR')}
                  className="flex items-center gap-2 text-[#1565C0] font-bold text-sm hover:underline uppercase tracking-wide"
                >
                  <span className="text-lg">🤝</span> QUIERO COLABORAR
                </button>

                <button 
                  onClick={() => onSelectRole('CHURCH')}
                  className="flex items-center gap-2 text-[#1565C0] font-bold text-sm hover:underline uppercase tracking-wide"
                >
                  <span className="text-lg">⛪</span> SOY UNA IGLESIA
                </button>
              </div>

            </div>
          </div>

          {/* Column 2: Oraciones & Mapa (col-span-3) */}
          <div className="lg:col-span-3 flex flex-col gap-6">
            
            {/* Oraciones Card */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#E3F2FD] flex flex-col h-full justify-between space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-[#0D47A1] flex items-center gap-2 uppercase text-xs tracking-wider">
                  <span className="text-base">🙏</span> Oraciones
                </h3>
                <span className="text-[10px] bg-[#E3F2FD] text-[#1565C0] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                  En Vivo
                </span>
              </div>

              {/* Google Meet Live Box */}
              <div className="bg-[#0a0a0a] rounded-xl p-3.5 flex flex-col justify-center items-center relative overflow-hidden text-center space-y-2">
                <div className="absolute top-2 left-2 flex items-center gap-1">
                  <div className="w-2 h-2 bg-[#D32F2F] rounded-full animate-pulse"></div>
                  <span className="text-[9px] text-white font-bold tracking-widest uppercase">EN VIVO</span>
                </div>
                <span className="text-2xl pt-2">🎥</span>
                <div>
                  <p className="text-white text-xs font-bold">Reunión de Esperanza</p>
                  <p className="text-gray-400 text-[10px]">Google Meet Live • 42 unidos</p>
                </div>
                <button 
                  onClick={onOpenOnlinePrayer}
                  className="w-full bg-[#1565C0] hover:bg-[#0D47A1] text-white text-[11px] font-bold py-2 rounded-lg transition uppercase tracking-wider cursor-pointer"
                >
                  UNIRME A GOOGLE MEET
                </button>
              </div>

              <div className="space-y-2 text-left">
                <div className="border-l-2 border-[#1565C0] pl-2.5">
                  <p className="text-[11px] font-medium text-slate-700 italic leading-tight">"Pido oración por mi familia en el sur..."</p>
                </div>
                <div className="border-l-2 border-gray-200 pl-2.5">
                  <p className="text-[11px] font-medium text-gray-500 italic leading-tight">"Gracias por los alimentos recibidos..."</p>
                </div>
              </div>

              <button 
                onClick={onOpenOnlinePrayer}
                className="w-full text-center text-[#1565C0] text-xs font-bold uppercase tracking-wider hover:underline"
              >
                Pedir Oración
              </button>
            </div>

            {/* Mapa de Ayuda Card */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#E3F2FD] flex flex-col justify-between space-y-3">
              <h3 className="font-bold text-[#0D47A1] flex items-center gap-2 uppercase text-xs tracking-wider">
                <span className="text-base">📍</span> Mapa de Ayuda
              </h3>
              
              <div className="h-28 bg-[#E3F2FD] rounded-xl relative overflow-hidden flex items-center justify-center border border-blue-100">
                <div className="absolute w-5 h-5 bg-[#D32F2F] rounded-full opacity-40 animate-ping"></div>
                <div className="absolute w-3 h-3 bg-[#D32F2F] rounded-full border-2 border-white shadow"></div>
                <div className="absolute bottom-2 left-2 bg-white px-2 py-0.5 rounded shadow-sm text-[10px] font-bold text-[#0D47A1]">
                  🔴 Solicitudes activas
                </div>
                <span className="text-[#1565C0] opacity-30 text-4xl">🗺️</span>
              </div>

              <button 
                onClick={onOpenMap}
                className="w-full text-center text-[#1565C0] text-xs font-bold uppercase tracking-wider hover:underline pt-1"
              >
                Ver Mapa Interactivo
              </button>
            </div>

          </div>

          {/* Column 3: Noticias & Puntos de Apoyo (col-span-3) */}
          <div className="lg:col-span-3 flex flex-col gap-6">
            
            {/* Noticias Card (Dark Blue #0D47A1) */}
            <div className="bg-[#0D47A1] rounded-2xl p-5 text-white shadow-lg flex flex-col justify-between space-y-4">
              <h3 className="font-bold flex items-center gap-2 uppercase text-xs tracking-wider">
                <span className="text-base">🗞️</span> Noticias y Alertas
              </h3>

              <div className="space-y-3 text-left">
                <div className="border-b border-white/20 pb-2.5">
                  <span className="text-[9px] font-bold bg-[#D32F2F] text-white px-2 py-0.5 rounded uppercase tracking-wider">
                    Urgente
                  </span>
                  <h4 className="text-xs font-bold mt-1 leading-snug">Punto de Acopio Habilitado: Coliseo Central</h4>
                  <p className="text-[10px] text-white/70 mt-0.5">📍 Insumos de agua y ropa</p>
                </div>

                <div className="pb-1">
                  <h4 className="text-xs font-bold leading-snug text-white/90">Se necesitan voluntarios para entrega</h4>
                  <p className="text-[10px] text-white/70 mt-0.5">Hace 45 min • Zona Norte</p>
                </div>
              </div>

              <button 
                onClick={onOpenMap}
                className="w-full text-center text-white/90 hover:text-white text-xs font-bold uppercase tracking-wider border-t border-white/20 pt-2.5"
              >
                Ver Todas las Noticias
              </button>
            </div>

            {/* Puntos de Apoyo Card */}
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#E3F2FD] flex flex-col justify-between space-y-3">
              <h3 className="font-bold text-[#0D47A1] flex items-center gap-2 uppercase text-xs tracking-wider">
                <span className="text-base">🏨</span> Puntos de Apoyo
              </h3>

              <div className="space-y-2 text-left">
                <div className="flex gap-2.5 items-center p-2 bg-[#F5F7FA] rounded-lg">
                  <span className="text-lg">🍲</span>
                  <div>
                    <p className="text-xs font-bold text-slate-800">Comedor Solidario</p>
                    <p className="text-[10px] text-slate-500">Abierto hasta las 20:00</p>
                  </div>
                </div>

                <div className="flex gap-2.5 items-center p-2 bg-[#F5F7FA] rounded-lg">
                  <span className="text-lg">🛏️</span>
                  <div>
                    <p className="text-xs font-bold text-slate-800">Albergue La Esperanza</p>
                    <p className="text-[10px] text-emerald-700 font-bold">8 camas libres</p>
                  </div>
                </div>

                <div className="flex gap-2.5 items-center p-2 bg-[#F5F7FA] rounded-lg">
                  <span className="text-lg">🚑</span>
                  <div>
                    <p className="text-xs font-bold text-slate-800">Atención Médica Base</p>
                    <p className="text-[10px] text-slate-500">Comité de Emergencias</p>
                  </div>
                </div>
              </div>

              <button 
                onClick={onOpenMap}
                className="w-full text-center text-[#1565C0] text-xs font-bold uppercase tracking-wider hover:underline pt-1"
              >
                Explorar Albergues
              </button>
            </div>

          </div>

        </div>

        {/* Live Impact Counters Row */}
        <div className="bg-white rounded-2xl shadow-sm border border-[#E3F2FD] p-6 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          <div className="space-y-1">
            <p className="text-3xl font-black text-[#0D47A1]">{stats.totalRequests}</p>
            <p className="text-xs font-bold uppercase text-gray-500 tracking-wider">Solicitudes Registradas</p>
          </div>

          <div className="space-y-1">
            <p className="text-3xl font-black text-emerald-600">{stats.attendedRequests}</p>
            <p className="text-xs font-bold uppercase text-gray-500 tracking-wider">Casos Atendidos</p>
          </div>

          <div className="space-y-1">
            <p className="text-3xl font-black text-[#1565C0]">{stats.activeShelters}</p>
            <p className="text-xs font-bold uppercase text-gray-500 tracking-wider">Albergues & Refugios</p>
          </div>

          <div className="space-y-1">
            <p className="text-3xl font-black text-[#D32F2F]">{stats.activeChurches}</p>
            <p className="text-xs font-bold uppercase text-gray-500 tracking-wider">Iglesias Unidas</p>
          </div>
        </div>

        {/* How RED Works Section */}
        <section className="bg-white rounded-2xl p-8 shadow-sm border border-[#E3F2FD] space-y-6">
          <div className="text-center space-y-1">
            <h3 className="text-2xl font-black text-[#0D47A1] uppercase tracking-wide">
              ¿Cómo Funciona RED?
            </h3>
            <p className="text-xs text-gray-600 max-w-xl mx-auto">
              Conectamos de forma ágil a personas en emergencia con iglesias y voluntarios capacitados.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#F5F7FA] p-5 rounded-2xl border border-gray-200 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-[#D32F2F] text-white flex items-center justify-center font-black text-lg">
                1
              </div>
              <h4 className="font-bold text-sm text-[#0D47A1] uppercase">Envías tu Solicitud</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                Selecciona tus necesidades (Albergue, Comida, Agua, Oración), comparte tu ubicación o usa tu voz <span className="font-bold text-slate-800">(🎙️ Dictar por voz)</span>.
              </p>
            </div>

            <div className="bg-[#F5F7FA] p-5 rounded-2xl border border-gray-200 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-[#1565C0] text-white flex items-center justify-center font-black text-lg">
                2
              </div>
              <h4 className="font-bold text-sm text-[#0D47A1] uppercase">Procesamiento IA Gemini</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                Gemini IA clasifica automáticamente la prioridad, genera un resumen claro para los equipos y asigna el caso a la iglesia más cercana.
              </p>
            </div>

            <div className="bg-[#F5F7FA] p-5 rounded-2xl border border-gray-200 space-y-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-black text-lg">
                3
              </div>
              <h4 className="font-bold text-sm text-[#0D47A1] uppercase">Respuesta en Tiempo Real</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                Obtienes un código único <span className="font-mono font-bold text-[#0D47A1]">RED-2026-XXXXX</span> para verificar en tiempo real el estado de tu ayuda.
              </p>
            </div>
          </div>
        </section>

      </main>

      {/* High Density Footer */}
      <footer className="bg-[#FFFFFF] border-t border-[#E5E7EB] px-8 py-4 mt-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center text-[11px] text-gray-500 uppercase tracking-widest font-semibold gap-3">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-[#D32F2F]"></span>
            <span className="font-bold text-[#0D47A1]">© 2026 RED - Conectados para ayudar</span>
          </div>
          <div className="flex flex-wrap gap-6 text-gray-500">
            <span>Privacidad Protegida</span>
            <span>Ayuda Humanitaria</span>
            <span>IA Integrada Activa</span>
          </div>
        </div>
      </footer>

    </div>
  );
};
