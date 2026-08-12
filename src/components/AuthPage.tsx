import React, { useState } from 'react';
import { 
  Building2, 
  Users, 
  UserCheck, 
  Lock, 
  Mail, 
  Phone, 
  MapPin, 
  HeartHandshake, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck, 
  Key,
  LogIn,
  UserPlus
} from 'lucide-react';
import { UserRole, UserAuthProfile, CollaboratorProfile, ChurchProfile } from '../types';

interface AuthPageProps {
  onLoginSuccess: (profile: UserAuthProfile, role: 'COLLABORATOR' | 'CHURCH') => void;
  onBackToPublic: () => void;
  collaborators: CollaboratorProfile[];
  churches: ChurchProfile[];
  initialRole?: 'COLLABORATOR' | 'CHURCH';
}

export const AuthPage: React.FC<AuthPageProps> = ({
  onLoginSuccess,
  onBackToPublic,
  collaborators,
  churches,
  initialRole = 'COLLABORATOR'
}) => {
  const [mode, setMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [selectedRole, setSelectedRole] = useState<'COLLABORATOR' | 'CHURCH'>(initialRole);

  // Login Form State
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('123456');

  // Register Collaborator State
  const [colName, setColName] = useState('');
  const [colDocId, setColDocId] = useState('');
  const [colPhone, setColPhone] = useState('');
  const [colEmail, setColEmail] = useState('');
  const [colCity, setColCity] = useState('Bogotá');
  const [colSkills, setColSkills] = useState<string[]>(['Primeros Auxilios', 'Transporte']);
  const [colAvailability, setColAvailability] = useState('Fines de Semana');

  // Register Church State
  const [churchName, setChurchName] = useState('');
  const [churchDenomination, setChurchDenomination] = useState('Cristiana Evangélica');
  const [churchLeader, setChurchLeader] = useState('');
  const [churchNit, setChurchNit] = useState('');
  const [churchPhone, setChurchPhone] = useState('');
  const [churchEmail, setChurchEmail] = useState('');
  const [churchAddress, setChurchAddress] = useState('');
  const [churchCity, setChurchCity] = useState('Bogotá');
  const [churchCapacity, setChurchCapacity] = useState(30);

  // Quick Demo Auto-Fill
  const handleQuickLogin = (type: 'CHURCH' | 'COLLABORATOR') => {
    if (type === 'CHURCH') {
      const demoChurch = churches[0] || {
        id: 'church-demo',
        role: 'CHURCH',
        churchName: 'Iglesia Cristiana Central',
        denomination: 'Cristiana Evangélica',
        leaderName: 'Pastor Carlos Mendoza',
        nit: '900.123.456-7',
        phone: '+57 311 987 6543',
        email: 'contacto@sanjuanbautista.org',
        address: 'Calle 45 # 12-34',
        city: 'Bogotá',
        shelterCapacity: 50,
        services: ['Albergue', 'Comedor', 'Atención Médica'],
        createdAt: new Date().toISOString()
      };
      onLoginSuccess(demoChurch, 'CHURCH');
    } else {
      const demoCollab = collaborators[0] || {
        id: 'col-demo',
        role: 'COLLABORATOR',
        name: 'Juan Voluntario',
        docId: '1098765432',
        phone: '+57 310 123 4567',
        email: 'juan@redsolidaria.org',
        city: 'Bogotá',
        skills: ['Primeros Auxilios', 'Transporte'],
        availability: 'Flexible',
        points: 850,
        level: 'Oro',
        completedRequestsCount: 8,
        fastResponseCount: 5,
        rating: 4.9,
        badges: ['badge-1', 'badge-2', 'badge-3'],
        createdAt: new Date().toISOString()
      };
      onLoginSuccess(demoCollab, 'COLLABORATOR');
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginIdentifier.trim()) {
      alert('Ingresa tu correo o teléfono para iniciar sesión.');
      return;
    }

    if (selectedRole === 'CHURCH') {
      const matched = churches.find(
        (c) =>
          c.email.toLowerCase() === loginIdentifier.toLowerCase() ||
          c.phone.replace(/\D/g, '').includes(loginIdentifier.replace(/\D/g, '')) ||
          c.churchName.toLowerCase().includes(loginIdentifier.toLowerCase())
      );

      if (matched) {
        onLoginSuccess(matched, 'CHURCH');
      } else {
        // Create new church session dynamically if not found
        const newChurch: ChurchProfile = {
          id: `church-${Date.now()}`,
          role: 'CHURCH',
          churchName: loginIdentifier.includes('@') ? loginIdentifier.split('@')[0] : loginIdentifier,
          denomination: 'Iglesia Cristiana',
          leaderName: 'Representante Autorizado',
          nit: '800.000.000-1',
          phone: loginIdentifier,
          email: loginIdentifier.includes('@') ? loginIdentifier : `${loginIdentifier}@redsolidaria.org`,
          address: 'Sede Principal',
          city: 'Bogotá',
          shelterCapacity: 40,
          services: ['Albergue', 'Comedor'],
          createdAt: new Date().toISOString()
        };
        onLoginSuccess(newChurch, 'CHURCH');
      }
    } else {
      const matched = collaborators.find(
        (c) =>
          c.email.toLowerCase() === loginIdentifier.toLowerCase() ||
          c.phone.replace(/\D/g, '').includes(loginIdentifier.replace(/\D/g, '')) ||
          c.name.toLowerCase().includes(loginIdentifier.toLowerCase())
      );

      if (matched) {
        onLoginSuccess(matched, 'COLLABORATOR');
      } else {
        const newCollab: CollaboratorProfile = {
          id: `col-${Date.now()}`,
          role: 'COLLABORATOR',
          name: loginIdentifier.includes('@') ? loginIdentifier.split('@')[0] : loginIdentifier,
          docId: '100000000',
          phone: loginIdentifier,
          email: loginIdentifier.includes('@') ? loginIdentifier : `${loginIdentifier}@redsolidaria.org`,
          city: 'Bogotá',
          skills: ['Primeros Auxilios', 'Atención Directa'],
          availability: 'Flexible',
          points: 100,
          level: 'Bronce',
          completedRequestsCount: 0,
          fastResponseCount: 0,
          rating: 5.0,
          badges: ['badge-1'],
          createdAt: new Date().toISOString()
        };
        onLoginSuccess(newCollab, 'COLLABORATOR');
      }
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedRole === 'COLLABORATOR') {
      if (!colName || !colPhone) {
        alert('Por favor completa nombre y teléfono.');
        return;
      }
      const newCollab: CollaboratorProfile = {
        id: `col-${Date.now()}`,
        role: 'COLLABORATOR',
        name: colName,
        docId: colDocId || '1098765432',
        phone: colPhone,
        email: colEmail || `${colPhone}@redsolidaria.org`,
        city: colCity,
        skills: colSkills,
        availability: colAvailability,
        points: 100, // Welcome bonus
        level: 'Bronce',
        completedRequestsCount: 0,
        fastResponseCount: 0,
        rating: 5.0,
        badges: ['badge-1'],
        createdAt: new Date().toISOString()
      };
      onLoginSuccess(newCollab, 'COLLABORATOR');
    } else {
      if (!churchName || !churchPhone) {
        alert('Por favor completa el nombre de la iglesia y teléfono.');
        return;
      }
      const newChurch: ChurchProfile = {
        id: `church-${Date.now()}`,
        role: 'CHURCH',
        churchName: churchName,
        denomination: churchDenomination,
        leaderName: churchLeader || 'Representante Legal',
        nit: churchNit || '900.123.456-1',
        phone: churchPhone,
        email: churchEmail || `${churchPhone}@redsolidaria.org`,
        address: churchAddress || 'Sede Principal',
        city: churchCity,
        shelterCapacity: Number(churchCapacity) || 30,
        services: ['Albergue', 'Comedor', 'Apoyo Espiritual'],
        createdAt: new Date().toISOString()
      };
      onLoginSuccess(newChurch, 'CHURCH');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      
      {/* Top Banner */}
      <div className="text-center space-y-3">
        <button
          onClick={onBackToPublic}
          className="text-xs font-bold text-[#1565C0] hover:underline inline-flex items-center space-x-1 mb-2 cursor-pointer"
        >
          <span>← Volver al Portal de Ayuda Pública</span>
        </button>

        <h1 className="text-3xl font-black text-[#0D47A1] uppercase tracking-tight">
          Portal de Autenticación & Acceso Especializado
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl mx-auto">
          Inicia sesión o regístrate para acceder al panel de gestión de <strong>Iglesias Aliadas</strong> o al panel de <strong>Colaboradores & Gamificación</strong>.
        </p>
      </div>

      {/* Main Auth Container */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
        
        {/* Left Informational Sidebar (col-span-5) */}
        <div className="md:col-span-5 bg-gradient-to-br from-[#0D47A1] via-[#1565C0] to-[#00838F] text-white p-8 space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center font-black text-2xl">
              <ShieldCheck className="w-7 h-7 text-amber-300" />
            </div>

            <div>
              <h3 className="text-xl font-black text-white uppercase tracking-tight">
                {selectedRole === 'CHURCH' ? 'Acceso Iglesia / Comunidad' : 'Acceso Voluntarios RED'}
              </h3>
              <p className="text-xs text-blue-100 mt-1 leading-relaxed">
                {selectedRole === 'CHURCH' 
                  ? 'Plataforma oficial para iglesias registradas. Gestiona capacidad de albergues, atiende solicitudes comunitarias y programa reuniones de oración.' 
                  : 'Suma puntos, desbloquea insignias de héroe solidario y coordina asistencia humanitaria directa en tiempo real.'}
              </p>
            </div>

            <div className="space-y-2 pt-2 text-xs">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Acceso seguro a canales de chat en vivo</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Asignación directa de casos geo-localizados</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Edición y eliminación de registros creados</span>
              </div>
            </div>
          </div>

          {/* Quick Demo Buttons */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-2xl space-y-2">
            <span className="text-[10px] font-black uppercase text-amber-300 block tracking-wider">
              ⚡ Acceso Rápido de Prueba (Modo Demo):
            </span>
            <div className="grid grid-cols-1 gap-2">
              <button
                onClick={() => handleQuickLogin('CHURCH')}
                className="w-full py-2 bg-amber-400 hover:bg-amber-300 text-slate-900 font-extrabold text-xs rounded-xl shadow transition cursor-pointer flex items-center justify-center space-x-1.5"
              >
                <Building2 className="w-4 h-4" />
                <span>Entrar como Iglesia San Juan</span>
              </button>

              <button
                onClick={() => handleQuickLogin('COLLABORATOR')}
                className="w-full py-2 bg-white text-[#0D47A1] font-extrabold text-xs rounded-xl shadow transition cursor-pointer flex items-center justify-center space-x-1.5 hover:bg-blue-50"
              >
                <Users className="w-4 h-4 text-[#1565C0]" />
                <span>Entrar como Voluntario Juan</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Form Area (col-span-7) */}
        <div className="md:col-span-7 p-6 sm:p-8 space-y-6 bg-white">
          
          {/* Mode Switcher Tabs (Login vs Register) */}
          <div className="flex items-center justify-center p-1 bg-slate-100 rounded-2xl">
            <button
              onClick={() => setMode('LOGIN')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer flex items-center justify-center space-x-1.5 ${
                mode === 'LOGIN' ? 'bg-white text-[#0D47A1] shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <LogIn className="w-4 h-4" />
              <span>Iniciar Sesión</span>
            </button>

            <button
              onClick={() => setMode('REGISTER')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer flex items-center justify-center space-x-1.5 ${
                mode === 'REGISTER' ? 'bg-white text-[#0D47A1] shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>Registrarse</span>
            </button>
          </div>

          {/* Role Selector Buttons */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500 uppercase block">Selecciona tu Rol:</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSelectedRole('COLLABORATOR')}
                className={`p-3 rounded-2xl border transition text-left cursor-pointer flex items-center space-x-2.5 ${
                  selectedRole === 'COLLABORATOR' 
                    ? 'border-[#1565C0] bg-blue-50/60 ring-2 ring-[#1565C0]/20' 
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className={`p-2 rounded-xl ${selectedRole === 'COLLABORATOR' ? 'bg-[#1565C0] text-white' : 'bg-slate-100 text-slate-600'}`}>
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Colaborador</p>
                  <p className="text-[10px] text-slate-500">Voluntario individual</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedRole('CHURCH')}
                className={`p-3 rounded-2xl border transition text-left cursor-pointer flex items-center space-x-2.5 ${
                  selectedRole === 'CHURCH' 
                    ? 'border-[#0D47A1] bg-blue-50/60 ring-2 ring-[#0D47A1]/20' 
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className={`p-2 rounded-xl ${selectedRole === 'CHURCH' ? 'bg-[#0D47A1] text-white' : 'bg-slate-100 text-slate-600'}`}>
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Iglesia Cristiana</p>
                  <p className="text-[10px] text-slate-500">Entidad comunitaria</p>
                </div>
              </button>
            </div>
          </div>

          {/* LOGIN FORM */}
          {mode === 'LOGIN' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Correo Electrónico, Teléfono o Nombre de {selectedRole === 'CHURCH' ? 'Iglesia' : 'Voluntario'}:
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder={selectedRole === 'CHURCH' ? 'sanjuan@iglesia.org o +57 311...' : 'juan@redsolidaria.org o 310...'}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#1565C0] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Contraseña:</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#1565C0] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#0D47A1] hover:bg-[#1565C0] text-white font-black text-xs uppercase tracking-wider rounded-xl shadow transition cursor-pointer flex items-center justify-center space-x-2"
              >
                <LogIn className="w-4 h-4" />
                <span>Iniciar Sesión como {selectedRole === 'CHURCH' ? 'Iglesia' : 'Colaborador'}</span>
              </button>
            </form>
          )}

          {/* REGISTER FORM */}
          {mode === 'REGISTER' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-4 pt-2">
              
              {selectedRole === 'COLLABORATOR' ? (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Nombre Completo *</label>
                    <input
                      type="text"
                      required
                      value={colName}
                      onChange={(e) => setColName(e.target.value)}
                      placeholder="Ej: María Rodríguez"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Teléfono Móvil *</label>
                      <input
                        type="text"
                        required
                        value={colPhone}
                        onChange={(e) => setColPhone(e.target.value)}
                        placeholder="+57 300 000 0000"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Ciudad *</label>
                      <input
                        type="text"
                        required
                        value={colCity}
                        onChange={(e) => setColCity(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Correo Electrónico</label>
                    <input
                      type="email"
                      value={colEmail}
                      onChange={(e) => setColEmail(e.target.value)}
                      placeholder="correo@ejemplo.com"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Nombre de la Iglesia *</label>
                    <input
                      type="text"
                      required
                      value={churchName}
                      onChange={(e) => setChurchName(e.target.value)}
                      placeholder="Ej: Iglesia Cristiana Misión Esperanza"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Teléfono de Contacto *</label>
                      <input
                        type="text"
                        required
                        value={churchPhone}
                        onChange={(e) => setChurchPhone(e.target.value)}
                        placeholder="+57 311 000 0000"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Capacidad Albergue (Camas)</label>
                      <input
                        type="number"
                        value={churchCapacity}
                        onChange={(e) => setChurchCapacity(Number(e.target.value))}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Dirección de la Sede *</label>
                    <input
                      type="text"
                      required
                      value={churchAddress}
                      onChange={(e) => setChurchAddress(e.target.value)}
                      placeholder="Calle 10 # 20-30, Barrio Central"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-[#D32F2F] hover:bg-[#B71C1C] text-white font-black text-xs uppercase tracking-wider rounded-xl shadow transition cursor-pointer flex items-center justify-center space-x-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>Completar Registro & Iniciar</span>
              </button>
            </form>
          )}

        </div>

      </div>

    </div>
  );
};
