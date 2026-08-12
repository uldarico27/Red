import React, { useState } from 'react';
import { 
  X, 
  HeartHandshake, 
  Building2, 
  UserCheck, 
  ShieldCheck, 
  CheckCircle2, 
  Phone, 
  Mail, 
  MapPin, 
  Award,
  Sparkles
} from 'lucide-react';
import { CollaboratorProfile, ChurchProfile, UserAuthProfile } from '../types';

interface RegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegisterSuccess: (profile: UserAuthProfile) => void;
  initialRole?: 'COLLABORATOR' | 'CHURCH';
}

export const RegistrationModal: React.FC<RegistrationModalProps> = ({
  isOpen,
  onClose,
  onRegisterSuccess,
  initialRole = 'COLLABORATOR'
}) => {
  const [selectedRole, setSelectedRole] = useState<'COLLABORATOR' | 'CHURCH'>(initialRole);

  // Collaborator Form State
  const [colName, setColName] = useState('');
  const [colDocId, setColDocId] = useState('');
  const [colPhone, setColPhone] = useState('');
  const [colEmail, setColEmail] = useState('');
  const [colCity, setColCity] = useState('Bogotá');
  const [colAvailability, setColAvailability] = useState('Disponibilidad flexible 24/7');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([
    'Primeros Auxilios',
    'Transporte con Vehículo'
  ]);

  // Church Form State
  const [churchName, setChurchName] = useState('');
  const [churchDenomination, setChurchDenomination] = useState('Cristiana / Evangélica');
  const [churchLeader, setChurchLeader] = useState('');
  const [churchNit, setChurchNit] = useState('');
  const [churchPhone, setChurchPhone] = useState('');
  const [churchEmail, setChurchEmail] = useState('');
  const [churchAddress, setChurchAddress] = useState('');
  const [churchCity, setChurchCity] = useState('Bogotá');
  const [churchShelterBeds, setChurchShelterBeds] = useState<number>(20);
  const [selectedServices, setSelectedServices] = useState<string[]>([
    'Comedor Solidario',
    'Duchas y Baños',
    'Apoyo Espiritual'
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState(false);

  if (!isOpen) return null;

  const availableSkills = [
    'Primeros Auxilios',
    'Transporte con Vehículo',
    'Preparación de Alimentos',
    'Atención Médica / Enfermería',
    'Apoyo Psicológico / Emocional',
    'Logística y Acopio',
    'Búsqueda y Rescate',
    'Apoyo a Niños y Adultos Mayores'
  ];

  const availableServices = [
    'Comedor Solidario',
    'Duchas y Baños',
    'Camas de Albergue',
    'Wi-Fi y Carga de Celulares',
    'Atención Médica Básica',
    'Entrega de Ropa y Cobijas',
    'Apoyo Espiritual y Oración',
    'Cuidado de Niños'
  ];

  const toggleSkill = (skill: string) => {
    setSelectedSkills(prev => 
      prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
    );
  };

  const toggleService = (service: string) => {
    setSelectedServices(prev => 
      prev.includes(service) ? prev.filter(s => s !== service) : [...prev, service]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      if (selectedRole === 'COLLABORATOR') {
        const newCol: CollaboratorProfile = {
          id: `col-${Date.now()}`,
          role: 'COLLABORATOR',
          name: colName || 'Nuevo Colaborador',
          docId: colDocId || '123456789',
          phone: colPhone || '+57 300 000 0000',
          email: colEmail || 'colaborador@redsolidaria.org',
          city: colCity,
          skills: selectedSkills,
          availability: colAvailability,
          points: 100, // Initial Welcome Bonus
          level: 'Bronce',
          completedRequestsCount: 0,
          fastResponseCount: 0,
          rating: 5.0,
          badges: ['badge-1'],
          createdAt: new Date().toISOString()
        };
        onRegisterSuccess(newCol);
      } else {
        const newChurch: ChurchProfile = {
          id: `church-${Date.now()}`,
          role: 'CHURCH',
          churchName: churchName || 'Iglesia Aliada RED',
          denomination: churchDenomination,
          leaderName: churchLeader || 'Líder Pastoral',
          nit: churchNit || '900.000.000-1',
          phone: churchPhone || '+57 601 000 0000',
          email: churchEmail || 'contacto@iglesia.org',
          address: churchAddress || 'Dirección Registrada',
          city: churchCity,
          shelterCapacity: Number(churchShelterBeds) || 10,
          services: selectedServices,
          createdAt: new Date().toISOString()
        };
        onRegisterSuccess(newChurch);
      }

      setIsSubmitting(false);
      setSuccessMessage(true);
      setTimeout(() => {
        setSuccessMessage(false);
        onClose();
      }, 1500);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-[#E3F2FD] overflow-hidden my-8">
        
        {/* Header */}
        <div className="bg-[#0D47A1] text-white p-6 relative">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center space-x-3">
            <div className="p-3 bg-[#D32F2F] rounded-2xl shadow-md text-white">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight">
                Registro en RED Solidaria
              </h2>
              <p className="text-xs text-blue-100 font-medium uppercase tracking-wider">
                Únete como voluntario o registra tu iglesia para coordinar ayuda
              </p>
            </div>
          </div>

          {/* Role Toggle Tabs */}
          <div className="mt-6 grid grid-cols-2 gap-2 bg-black/20 p-1.5 rounded-2xl border border-white/10">
            <button
              type="button"
              onClick={() => setSelectedRole('COLLABORATOR')}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-2 uppercase ${
                selectedRole === 'COLLABORATOR'
                  ? 'bg-white text-[#0D47A1] shadow-md'
                  : 'text-blue-100 hover:text-white'
              }`}
            >
              <HeartHandshake className="w-4 h-4 text-[#D32F2F]" />
              <span>Colaborador / Voluntario</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedRole('CHURCH')}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-2 uppercase ${
                selectedRole === 'CHURCH'
                  ? 'bg-white text-[#0D47A1] shadow-md'
                  : 'text-blue-100 hover:text-white'
              }`}
            >
              <Building2 className="w-4 h-4 text-[#1565C0]" />
              <span>Iglesia / Organización</span>
            </button>
          </div>
        </div>

        {/* Success Alert Banner */}
        {successMessage ? (
          <div className="p-12 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-black text-[#0D47A1] uppercase">¡Registro Exitoso!</h3>
            <p className="text-xs text-slate-600 max-w-sm mx-auto">
              Tu perfil ha sido verificado en la red. ¡Has ganado +100 puntos de bienvenida por tu compromiso solidario!
            </p>
          </div>
        ) : (
          /* Form Content */
          <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
            
            {selectedRole === 'COLLABORATOR' ? (
              /* COLLABORATOR FORM */
              <div className="space-y-4 text-left">
                <div className="bg-[#E3F2FD] p-3 rounded-xl text-xs text-[#0D47A1] font-bold flex items-center space-x-2">
                  <Award className="w-4 h-4 text-[#D32F2F]" />
                  <span>Bonus de Bienvenida: Al registrarte recibes 100 PTS y la insignia "Primer Rescate".</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Nombre Completo *
                    </label>
                    <input
                      type="text"
                      required
                      value={colName}
                      onChange={e => setColName(e.target.value)}
                      placeholder="Ej. Juan Pérez"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-[#1565C0] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Cédula / Documento ID *
                    </label>
                    <input
                      type="text"
                      required
                      value={colDocId}
                      onChange={e => setColDocId(e.target.value)}
                      placeholder="Ej. 1098765432"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-[#1565C0] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Teléfono / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={colPhone}
                      onChange={e => setColPhone(e.target.value)}
                      placeholder="+57 300 123 4567"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-[#1565C0] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Correo Electrónico *
                    </label>
                    <input
                      type="email"
                      required
                      value={colEmail}
                      onChange={e => setColEmail(e.target.value)}
                      placeholder="correo@ejemplo.org"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-[#1565C0] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Ciudad / Municipio *
                    </label>
                    <input
                      type="text"
                      required
                      value={colCity}
                      onChange={e => setColCity(e.target.value)}
                      placeholder="Bogotá, Cali, Medellín, etc."
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-[#1565C0] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Disponibilidad Horaria
                    </label>
                    <select
                      value={colAvailability}
                      onChange={e => setColAvailability(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-[#1565C0] focus:outline-none"
                    >
                      <option value="Disponibilidad flexible 24/7">Flexible Emergencias 24/7</option>
                      <option value="Fines de semana">Solo Fines de Semana</option>
                      <option value="Noches">Noches y Tardes</option>
                      <option value="Tiempo Completo">Tiempo Completo</option>
                    </select>
                  </div>
                </div>

                {/* Skills Checkboxes */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-2">
                    Habilidades y Formación (Selecciona tus fortalezas):
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {availableSkills.map(skill => {
                      const isChecked = selectedSkills.includes(skill);
                      return (
                        <button
                          key={skill}
                          type="button"
                          onClick={() => toggleSkill(skill)}
                          className={`p-2.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between transition cursor-pointer ${
                            isChecked
                              ? 'bg-blue-50 border-[#1565C0] text-[#0D47A1]'
                              : 'bg-slate-50 border-slate-200 text-slate-600'
                          }`}
                        >
                          <span>{skill}</span>
                          <span className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] ${
                            isChecked ? 'bg-[#1565C0] border-[#1565C0] text-white' : 'border-slate-300'
                          }`}>
                            {isChecked && '✓'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              /* CHURCH FORM */
              <div className="space-y-4 text-left">
                <div className="bg-purple-50 p-3 rounded-xl text-xs text-purple-900 font-bold flex items-center space-x-2 border border-purple-200">
                  <Building2 className="w-4 h-4 text-purple-700" />
                  <span>Registro institucional para iglesias, albergues y centros de donación.</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Nombre de la Iglesia / Organización *
                    </label>
                    <input
                      type="text"
                      required
                      value={churchName}
                      onChange={e => setChurchName(e.target.value)}
                      placeholder="Ej. Iglesia Central de la Paz"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-[#1565C0] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Denominación / Red Pastoral *
                    </label>
                    <input
                      type="text"
                      required
                      value={churchDenomination}
                      onChange={e => setChurchDenomination(e.target.value)}
                      placeholder="Ej. Bautista, Alianza, Pentecostal, Presbiteriana, Interdenominacional"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-[#1565C0] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Pastor o Líder Responsable *
                    </label>
                    <input
                      type="text"
                      required
                      value={churchLeader}
                      onChange={e => setChurchLeader(e.target.value)}
                      placeholder="Ej. Pastor Carlos Restrepo"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-[#1565C0] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      NIT / Registro Legal / Personería *
                    </label>
                    <input
                      type="text"
                      required
                      value={churchNit}
                      onChange={e => setChurchNit(e.target.value)}
                      placeholder="Ej. 800.123.456-1"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-[#1565C0] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Teléfono Institucional & WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={churchPhone}
                      onChange={e => setChurchPhone(e.target.value)}
                      placeholder="+57 601 345 6789"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-[#1565C0] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Correo Institucional *
                    </label>
                    <input
                      type="email"
                      required
                      value={churchEmail}
                      onChange={e => setChurchEmail(e.target.value)}
                      placeholder="iglesia@redsolidaria.org"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-[#1565C0] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Dirección Física *
                    </label>
                    <input
                      type="text"
                      required
                      value={churchAddress}
                      onChange={e => setChurchAddress(e.target.value)}
                      placeholder="Ej. Calle 26 # 19-40"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-[#1565C0] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Ciudad / Municipio *
                    </label>
                    <input
                      type="text"
                      required
                      value={churchCity}
                      onChange={e => setChurchCity(e.target.value)}
                      placeholder="Bogotá, Cali, Medellín"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-[#1565C0] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Capacidad de Camas / Plazas de Albergue (0 si no aplica):
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={churchShelterBeds}
                      onChange={e => setChurchShelterBeds(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-[#1565C0] focus:outline-none font-bold text-[#0D47A1]"
                    />
                  </div>
                </div>

                {/* Services Checkboxes */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-2">
                    Servicios de Apoyo Disponibles en el Templo / Sede:
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {availableServices.map(service => {
                      const isChecked = selectedServices.includes(service);
                      return (
                        <button
                          key={service}
                          type="button"
                          onClick={() => toggleService(service)}
                          className={`p-2.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between transition cursor-pointer ${
                            isChecked
                              ? 'bg-purple-50 border-purple-600 text-purple-900'
                              : 'bg-slate-50 border-slate-200 text-slate-600'
                          }`}
                        >
                          <span>{service}</span>
                          <span className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] ${
                            isChecked ? 'bg-purple-600 border-purple-600 text-white' : 'border-slate-300'
                          }`}>
                            {isChecked && '✓'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Submit Action */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900 uppercase"
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-8 py-3 bg-[#D32F2F] hover:bg-[#B71C1C] text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition flex items-center space-x-2 cursor-pointer disabled:opacity-50"
              >
                <UserCheck className="w-4 h-4" />
                <span>{isSubmitting ? 'REGISTRANDO...' : 'COMPLETAR REGISTRO'}</span>
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};
