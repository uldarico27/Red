import React, { useState } from 'react';
import { 
  Heart, 
  MapPin, 
  ShieldAlert, 
  Search, 
  Video, 
  Building2, 
  Users, 
  Newspaper, 
  Menu, 
  X,
  MessageSquare,
  LogIn,
  LogOut,
  UserCheck
} from 'lucide-react';
import { UserRole, UserAuthProfile } from '../types';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenStatusSearch: () => void;
  onStartEmergencyRequest: () => void;
  userRole: UserRole;
  currentUserProfile: UserAuthProfile | null;
  onLogout: () => void;
  onOpenAuth: (role?: 'COLLABORATOR' | 'CHURCH') => void;
  livePrayerCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenStatusSearch,
  onStartEmergencyRequest,
  userRole,
  currentUserProfile,
  onLogout,
  onOpenAuth,
  livePrayerCount = 1
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Define Navigation Items dynamically according to Role
  let navItems = [];

  if (userRole === 'CHURCH') {
    navItems = [
      { id: 'iglesia', label: '⛪ Panel Iglesia', icon: Building2 },
      { id: 'albergues', label: '🛏️ Albergues', icon: Building2 },
      { id: 'chat', label: '💬 Chat RED', icon: MessageSquare, badge: 'En Vivo' },
      { id: 'map', label: '🗺️ Mapa', icon: MapPin },
      { id: 'online-prayer', label: '👥 Oraciones', icon: Video, live: livePrayerCount > 0 },
      { id: 'noticias', label: '📰 Noticias', icon: Newspaper },
    ];
  } else if (userRole === 'COLLABORATOR') {
    navItems = [
      { id: 'colaborador', label: '🤝 Panel Colaborador', icon: Users },
      { id: 'chat', label: '💬 Chat RED', icon: MessageSquare, badge: 'En Vivo' },
      { id: 'map', label: '🗺️ Mapa Interactivo', icon: MapPin },
      { id: 'albergues', label: '🛏️ Albergues', icon: Building2 },
      { id: 'online-prayer', label: '👥 Oraciones', icon: Video, live: livePrayerCount > 0 },
      { id: 'noticias', label: '📰 Noticias', icon: Newspaper },
    ];
  } else {
    // PUBLIC / NEEDY USER ONLY
    navItems = [
      { id: 'landing', label: 'Inicio', icon: Heart },
      { id: 'request-wizard', label: '🆘 Pedir Ayuda', icon: ShieldAlert, badge: 'Sin registro' },
      { id: 'map', label: 'Mapa Interactivo', icon: MapPin },
      { id: 'albergues', label: 'Albergues', icon: Building2 },
      { id: 'noticias', label: 'Noticias & Alertas', icon: Newspaper },
      { id: 'online-prayer', label: 'Oraciones', icon: Video, live: livePrayerCount > 0 },
    ];
  }

  return (
    <header className="sticky top-0 z-50 bg-[#FFFFFF] text-[#1F2937] shadow-sm border-b border-[#E5E7EB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <div 
            className="flex items-center space-x-3 cursor-pointer group"
            onClick={() => { 
              setActiveTab(userRole === 'CHURCH' ? 'iglesia' : userRole === 'COLLABORATOR' ? 'colaborador' : 'landing'); 
              setMobileMenuOpen(false); 
            }}
            id="nav-logo"
          >
            <div className="w-10 h-10 rounded-lg bg-[#D32F2F] flex items-center justify-center text-white font-black text-xl shadow-md group-hover:scale-105 transition-transform">
              <Heart className="w-6 h-6 fill-current text-white animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="font-black text-2xl tracking-tight text-[#0D47A1]">RED</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#D32F2F] text-white uppercase tracking-wider">
                  Solidaria
                </span>
              </div>
              <p className="text-[10px] text-[#1565C0] font-semibold tracking-tight uppercase">
                Conectados para ayudar.
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-1" id="nav-desktop">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-item-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center space-x-1.5 px-3 py-2 text-xs font-bold transition-all relative uppercase ${
                    isActive
                      ? 'text-[#1565C0] border-b-2 border-[#1565C0]'
                      : 'text-gray-500 hover:text-[#1565C0]'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#1565C0]' : 'text-gray-400'}`} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="ml-1 px-1.5 py-0.2 text-[9px] font-bold bg-[#E3F2FD] text-[#1565C0] rounded-full uppercase">
                      {item.badge}
                    </span>
                  )}
                  {item.live && (
                    <span className="ml-1 flex h-2 w-2 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D32F2F] opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D32F2F]"></span>
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center space-x-3">
            
            {userRole === 'PUBLIC' ? (
              <>
                <button
                  onClick={onOpenStatusSearch}
                  id="btn-search-status-desktop"
                  className="flex items-center space-x-1.5 px-3.5 py-2 rounded-full text-xs font-bold text-[#1565C0] border border-[#1565C0] hover:bg-[#E3F2FD] transition cursor-pointer"
                  title="Buscar mi solicitud por código"
                >
                  <Search className="w-3.5 h-3.5 text-[#1565C0]" />
                  <span>VER MI SOLICITUD</span>
                </button>

                <button
                  onClick={() => onOpenAuth('COLLABORATOR')}
                  id="btn-nav-auth"
                  className="flex items-center space-x-1.5 px-3.5 py-2 rounded-full text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer border border-slate-300 uppercase"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#0D47A1]" />
                  <span>Soy Iglesia / Colaborador</span>
                </button>

                <button
                  onClick={onStartEmergencyRequest}
                  id="btn-nav-emergency"
                  className="flex items-center space-x-1.5 px-4 py-2 rounded-full text-xs font-black bg-[#D32F2F] hover:bg-[#B71C1C] text-white shadow-md hover:shadow-lg transition transform active:scale-95 uppercase tracking-wider cursor-pointer"
                >
                  <ShieldAlert className="w-4 h-4 animate-bounce" />
                  <span>PEDIR AYUDA</span>
                </button>
              </>
            ) : (
              /* LOGGED IN USER BADGE */
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-full text-xs">
                  {userRole === 'CHURCH' ? (
                    <Building2 className="w-4 h-4 text-[#0D47A1]" />
                  ) : (
                    <UserCheck className="w-4 h-4 text-emerald-600" />
                  )}
                  <div className="text-left leading-tight">
                    <p className="font-bold text-slate-900 text-xs">
                      {userRole === 'CHURCH' 
                        ? (currentUserProfile as any)?.churchName || 'Iglesia Aliada' 
                        : (currentUserProfile as any)?.name || 'Colaborador'}
                    </p>
                    <p className="text-[9px] text-blue-700 font-extrabold uppercase">
                      {userRole === 'CHURCH' ? 'Entidad Verificada' : `Voluntario (${(currentUserProfile as any)?.level || 'Bronce'})`}
                    </p>
                  </div>
                </div>

                <button
                  onClick={onLogout}
                  className="flex items-center space-x-1 px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 font-bold text-xs rounded-full border border-red-300 transition cursor-pointer"
                  title="Cerrar Sesión"
                >
                  <LogOut className="w-3.5 h-3.5 text-red-600" />
                  <span>Salir</span>
                </button>
              </div>
            )}

          </div>

          {/* Mobile Menu Trigger */}
          <div className="flex lg:hidden items-center space-x-2">
            {userRole === 'PUBLIC' && (
              <button
                onClick={onStartEmergencyRequest}
                className="px-3 py-1.5 text-xs font-bold bg-[#D32F2F] text-white rounded-full flex items-center space-x-1 shadow"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>AYUDA</span>
              </button>
            )}

            {userRole !== 'PUBLIC' && (
              <button
                onClick={onLogout}
                className="px-3 py-1.5 text-xs font-bold bg-red-100 text-red-700 rounded-full flex items-center space-x-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Salir</span>
              </button>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-[#E3F2FD] text-[#0D47A1] hover:bg-blue-100 focus:outline-none"
              id="btn-mobile-menu-toggle"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-[#E5E7EB] px-4 pt-2 pb-4 space-y-2">
          {userRole === 'PUBLIC' ? (
            <div className="grid grid-cols-2 gap-2 mb-3">
              <button
                onClick={() => { onStartEmergencyRequest(); setMobileMenuOpen(false); }}
                className="w-full py-2.5 bg-[#D32F2F] hover:bg-[#B71C1C] text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-2 shadow"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>PEDIR AYUDA</span>
              </button>
              <button
                onClick={() => { onOpenAuth('COLLABORATOR'); setMobileMenuOpen(false); }}
                className="w-full py-2.5 bg-[#0D47A1] text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 shadow"
              >
                <LogIn className="w-4 h-4" />
                <span>INGRESAR / REGISTRO</span>
              </button>
            </div>
          ) : (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-800">
                {userRole === 'CHURCH' ? (currentUserProfile as any)?.churchName : (currentUserProfile as any)?.name}
              </span>
              <button onClick={onLogout} className="text-xs font-bold text-red-600 hover:underline">
                Cerrar Sesión
              </button>
            </div>
          )}

          <div className="divide-y divide-gray-100">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between py-2.5 px-3 rounded-md text-xs font-bold uppercase ${
                    isActive ? 'bg-[#E3F2FD] text-[#0D47A1]' : 'text-gray-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <Icon className="w-4 h-4 text-[#1565C0]" />
                    <span>{item.label}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};
