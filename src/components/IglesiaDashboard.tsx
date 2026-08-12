import React, { useState } from 'react';
import { 
  Building2, 
  ShieldAlert, 
  Clock, 
  CheckCircle2, 
  MessageSquare, 
  Video, 
  BedDouble, 
  Plus, 
  Users, 
  MapPin, 
  Phone, 
  ChevronRight,
  Filter,
  Check,
  Calendar,
  Link as LinkIcon,
  Sparkles,
  Edit3,
  Trash2,
  Save,
  X
} from 'lucide-react';
import { HelpRequest, Shelter, OnlinePrayer, NeedCategory } from '../types';

interface IglesiaDashboardProps {
  requests: HelpRequest[];
  shelters: Shelter[];
  onlinePrayers: OnlinePrayer[];
  onUpdateRequestStatus: (requestId: string, status: HelpRequest['status'], churchName?: string) => Promise<void>;
  onCreateShelter: (shelter: Partial<Shelter>) => Promise<void>;
  onUpdateShelter: (shelterId: string, updated: Partial<Shelter>) => Promise<void>;
  onDeleteShelter: (shelterId: string) => Promise<void>;
  onCreateOnlinePrayer: (prayer: Partial<OnlinePrayer>) => Promise<void>;
  onDeleteOnlinePrayer: (prayerId: string) => Promise<void>;
}

export const IglesiaDashboard: React.FC<IglesiaDashboardProps> = ({
  requests,
  shelters,
  onlinePrayers,
  onUpdateRequestStatus,
  onCreateShelter,
  onUpdateShelter,
  onDeleteShelter,
  onCreateOnlinePrayer,
  onDeleteOnlinePrayer
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'requests' | 'shelters' | 'meet'>('requests');
  const [filterCategory, setFilterCategory] = useState<string>('Todas');
  const [churchNameInput, setChurchNameInput] = useState('Iglesia Cristiana Central');

  // New / Edit Shelter Form State
  const [showShelterModal, setShowShelterModal] = useState(false);
  const [editingShelterId, setEditingShelterId] = useState<string | null>(null);
  const [shelterName, setShelterName] = useState('');
  const [shelterAddress, setShelterAddress] = useState('');
  const [shelterPhone, setShelterPhone] = useState('');
  const [shelterTotalBeds, setShelterTotalBeds] = useState(30);
  const [shelterAvailableBeds, setShelterAvailableBeds] = useState(15);
  const [shelterServicesStr, setShelterServicesStr] = useState('Alimentos, Duchas, Wi-Fi');

  // Google Meet Form State
  const [meetTitle, setMeetTitle] = useState('');
  const [meetDesc, setMeetDesc] = useState('');
  const [meetDate, setMeetDate] = useState(new Date().toISOString().split('T')[0]);
  const [meetStartTime, setMeetStartTime] = useState('19:00');
  const [meetEndTime, setMeetEndTime] = useState('20:00');
  const [meetUrl, setMeetUrl] = useState('https://meet.google.com/');
  const [meetIsDailyRecurring, setMeetIsDailyRecurring] = useState(false);
  const [isCreatingMeet, setIsCreatingMeet] = useState(false);

  // Compute Counters
  const urgentCount = requests.filter((r) => r.urgencyLevel === 'ALTA' && r.status !== 'ATENDIDA').length;
  const pendingCount = requests.filter((r) => r.status === 'PENDIENTE').length;
  const inAttentionCount = requests.filter((r) => r.status === 'EN_ATENCION').length;
  const completedCount = requests.filter((r) => r.status === 'ATENDIDA').length;

  // Filter requests
  const filteredRequests = requests.filter((r) => {
    if (filterCategory === 'Todas') return true;
    if (filterCategory === '🚨 Urgentes') return r.urgencyLevel === 'ALTA';
    return (r.needs || []).some((n) => n.toUpperCase().includes(filterCategory.toUpperCase()));
  });

  const handleOpenAddShelter = () => {
    setEditingShelterId(null);
    setShelterName(`Albergue ${churchNameInput}`);
    setShelterAddress('Sede Principal de la Iglesia');
    setShelterPhone('+57 311 987 6543');
    setShelterTotalBeds(40);
    setShelterAvailableBeds(20);
    setShelterServicesStr('Comedor, Duchas, Cobijas, Ropa');
    setShowShelterModal(true);
  };

  const handleOpenEditShelter = (s: Shelter) => {
    setEditingShelterId(s.id || null);
    setShelterName(s.name);
    setShelterAddress(s.address);
    setShelterPhone(s.phone);
    setShelterTotalBeds(s.totalBeds);
    setShelterAvailableBeds(s.availableBeds);
    setShelterServicesStr((s.services || []).join(', '));
    setShowShelterModal(true);
  };

  const handleSaveShelter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shelterName.trim()) {
      alert('Ingresa el nombre del albergue.');
      return;
    }

    const servicesArr = shelterServicesStr.split(',').map((s) => s.trim()).filter(Boolean);

    if (editingShelterId) {
      await onUpdateShelter(editingShelterId, {
        name: shelterName,
        address: shelterAddress,
        phone: shelterPhone,
        totalBeds: Number(shelterTotalBeds),
        availableBeds: Number(shelterAvailableBeds),
        services: servicesArr,
        status: shelterAvailableBeds > 0 ? 'DISPONIBLE' : 'LLENO'
      });
      alert('¡Albergue actualizado exitosamente!');
    } else {
      await onCreateShelter({
        name: shelterName,
        address: shelterAddress,
        phone: shelterPhone,
        lat: 4.65 + (Math.random() - 0.5) * 0.05,
        lng: -74.08 + (Math.random() - 0.5) * 0.05,
        totalBeds: Number(shelterTotalBeds),
        availableBeds: Number(shelterAvailableBeds),
        services: servicesArr,
        status: 'DISPONIBLE',
        churchName: churchNameInput
      });
      alert('¡Nuevo Albergue publicado en la Red!');
    }

    setShowShelterModal(false);
  };

  const handleDeleteShelterClick = async (shelterId: string, name: string) => {
    if (window.confirm(`¿Estás seguro de que deseas eliminar el albergue "${name}"?`)) {
      await onDeleteShelter(shelterId);
      alert('Albergue eliminado.');
    }
  };

  const handleCreateMeetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!meetTitle || !meetUrl) {
      alert('Por favor ingresa un título y enlace de Google Meet válido.');
      return;
    }

    setIsCreatingMeet(true);
    try {
      await onCreateOnlinePrayer({
        title: meetTitle,
        description: meetDesc,
        date: meetDate,
        startTime: meetStartTime,
        endTime: meetEndTime,
        churchName: churchNameInput,
        meetUrl,
        status: 'EN_VIVO',
        participantCount: 1,
        isDailyRecurring: meetIsDailyRecurring
      });

      setMeetTitle('');
      setMeetDesc('');
      alert('¡Reunión de oración en Google Meet programada y publicada exitosamente!');
    } catch (err) {
      console.error(err);
      alert('Error al publicar la reunión de oración.');
    } finally {
      setIsCreatingMeet(false);
    }
  };

  const handleDeletePrayerClick = async (prayerId: string, title: string) => {
    if (window.confirm(`¿Eliminar la reunión de oración "${title}"?`)) {
      await onDeleteOnlinePrayer(prayerId);
      alert('Reunión eliminada.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Iglesia Dashboard Header Card */}
      <div className="bg-gradient-to-r from-[#0D47A1] to-[#1565C0] text-white rounded-2xl p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white">
            <Building2 className="w-8 h-8 text-amber-300" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-2xl font-black text-white">Panel de Gestión para Iglesias</h2>
              <span className="text-[10px] font-bold bg-amber-400 text-blue-950 px-2 py-0.5 rounded-full uppercase">
                Verificado
              </span>
            </div>
            <p className="text-xs text-blue-200 mt-1">
              Coordinación de solicitudes de emergencia, albergues y oración comunitaria en tiempo real.
            </p>
          </div>
        </div>

        {/* Church Name setting input */}
        <div className="bg-white/10 backdrop-blur-md border border-white/20 p-2.5 rounded-xl text-xs space-y-1">
          <span className="text-[10px] text-blue-200 font-bold uppercase">Nombre de tu Iglesia:</span>
          <input
            type="text"
            value={churchNameInput}
            onChange={(e) => setChurchNameInput(e.target.value)}
            className="w-full bg-white text-slate-900 px-3 py-1.5 rounded-lg text-xs font-semibold focus:outline-none"
          />
        </div>
      </div>

      {/* Summary KPI Counters Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-red-100 text-red-600 flex items-center justify-center font-bold">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <p className="text-2xl font-black text-slate-900">{urgentCount}</p>
            <p className="text-xs font-semibold text-slate-500">🚨 Urgentes</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center font-bold">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-black text-slate-900">{pendingCount}</p>
            <p className="text-xs font-semibold text-slate-500">Pendientes</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-black text-slate-900">{inAttentionCount}</p>
            <p className="text-xs font-semibold text-slate-500">En Atención</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-black text-slate-900">{completedCount}</p>
            <p className="text-xs font-semibold text-slate-500">Atendidas</p>
          </div>
        </div>

      </div>

      {/* Navigation Sub-Tabs */}
      <div className="bg-white rounded-xl p-1.5 border border-slate-200 flex space-x-2">
        <button
          onClick={() => setActiveSubTab('requests')}
          className={`flex-1 py-2.5 px-4 rounded-lg text-xs font-bold transition cursor-pointer flex items-center justify-center space-x-2 ${
            activeSubTab === 'requests'
              ? 'bg-[#0D47A1] text-white shadow'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Solicitudes ({requests.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('shelters')}
          className={`flex-1 py-2.5 px-4 rounded-lg text-xs font-bold transition cursor-pointer flex items-center justify-center space-x-2 ${
            activeSubTab === 'shelters'
              ? 'bg-[#0D47A1] text-white shadow'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <BedDouble className="w-4 h-4" />
          <span>Gestión de Albergues ({shelters.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('meet')}
          className={`flex-1 py-2.5 px-4 rounded-lg text-xs font-bold transition cursor-pointer flex items-center justify-center space-x-2 ${
            activeSubTab === 'meet'
              ? 'bg-[#0D47A1] text-white shadow'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Video className="w-4 h-4 text-purple-300" />
          <span>Google Meet Oración</span>
        </button>
      </div>

      {/* SUBTAB 1: REQUESTS LIST */}
      {activeSubTab === 'requests' && (
        <div className="space-y-4">
          
          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 pb-2">
            {['Todas', '🚨 Urgentes', 'Albergue', 'Alimentos', 'Agua', 'Ropa', 'Oración'].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  filterCategory === cat
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Request Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredRequests.map((req) => (
              <div
                key={req.id}
                className={`bg-white rounded-2xl p-5 border shadow-sm transition hover:shadow-md space-y-4 relative ${
                  req.urgencyLevel === 'ALTA'
                    ? 'border-red-300 bg-red-50/30'
                    : 'border-slate-200'
                }`}
              >
                {/* Card Top Row */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono font-bold text-xs text-blue-900 bg-blue-100 px-2.5 py-1 rounded-md">
                      {req.code}
                    </span>
                    <h3 className="font-bold text-slate-900 text-base mt-2">{req.name}</h3>
                    <p className="text-xs text-slate-500 flex items-center space-x-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{req.address}</span>
                    </p>
                  </div>

                  <span className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full ${
                    req.urgencyLevel === 'ALTA'
                      ? 'bg-red-600 text-white'
                      : req.urgencyLevel === 'MEDIA'
                      ? 'bg-amber-500 text-white'
                      : 'bg-blue-600 text-white'
                  }`}>
                    {req.urgencyLevel} URGENCIA
                  </span>
                </div>

                {/* Description & Needs */}
                <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200">
                  {req.aiSummary || req.description}
                </p>

                {/* Status & Actions */}
                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-xs font-mono font-semibold text-slate-800">{req.phone}</span>
                  </div>

                  <div className="flex items-center space-x-2">
                    {req.status === 'PENDIENTE' && (
                      <button
                        onClick={() => onUpdateRequestStatus(req.id!, 'EN_ATENCION', churchNameInput)}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg shadow transition cursor-pointer"
                      >
                        Atender Caso
                      </button>
                    )}

                    {req.status === 'EN_ATENCION' && (
                      <button
                        onClick={() => onUpdateRequestStatus(req.id!, 'ATENDIDA', churchNameInput)}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow transition cursor-pointer flex items-center space-x-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Marcar Atendida</span>
                      </button>
                    )}

                    <a
                      href={`https://wa.me/${req.phone.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold text-xs rounded-lg hover:bg-emerald-100 transition flex items-center space-x-1"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>

              </div>
            ))}
          </div>

        </div>
      )}

      {/* SUBTAB 2: SHELTERS MANAGER */}
      {activeSubTab === 'shelters' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-lg">Albergues & Refugios en la Red</h3>
              <p className="text-xs text-slate-500">Crea, edita o elimina albergues de tu iglesia y actualiza la disponibilidad de camas.</p>
            </div>

            <button
              onClick={handleOpenAddShelter}
              className="px-4 py-2 bg-[#0D47A1] hover:bg-[#1565C0] text-white font-bold text-xs rounded-xl shadow transition cursor-pointer flex items-center space-x-1.5 uppercase tracking-wider"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Albergue</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {shelters.map((shelter) => (
              <div key={shelter.id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4 relative">
                
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900 text-base">{shelter.name}</h4>
                    <p className="text-xs text-slate-500">{shelter.address}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                    shelter.status === 'DISPONIBLE'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {shelter.status}
                  </span>
                </div>

                {/* Capacity Counter Modifier */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">Camas Disponibles:</span>
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => onUpdateShelter(shelter.id!, { availableBeds: Math.max(0, shelter.availableBeds - 1) })}
                        className="w-8 h-8 rounded-lg bg-slate-200 font-bold hover:bg-slate-300 text-slate-800"
                      >
                        -
                      </button>
                      <span className="text-xl font-black text-blue-900">{shelter.availableBeds} / {shelter.totalBeds}</span>
                      <button
                        onClick={() => onUpdateShelter(shelter.id!, { availableBeds: Math.min(shelter.totalBeds, shelter.availableBeds + 1) })}
                        className="w-8 h-8 rounded-lg bg-slate-200 font-bold hover:bg-slate-300 text-slate-800"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">Estado del Refugio:</span>
                    <button
                      onClick={() => onUpdateShelter(shelter.id!, { status: shelter.status === 'DISPONIBLE' ? 'LLENO' : 'DISPONIBLE' })}
                      className="px-3 py-1 bg-blue-600 text-white font-bold text-xs rounded-md shadow cursor-pointer"
                    >
                      Cambiar a {shelter.status === 'DISPONIBLE' ? 'LLENO' : 'DISPONIBLE'}
                    </button>
                  </div>
                </div>

                {/* Services Tags */}
                <div className="flex flex-wrap gap-1.5">
                  {(shelter.services || []).map((srv) => (
                    <span key={srv} className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-semibold">
                      ✓ {srv}
                    </span>
                  ))}
                </div>

                {/* Edit / Delete Buttons */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-end space-x-2">
                  <button
                    onClick={() => handleOpenEditShelter(shelter)}
                    className="px-3 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 font-bold text-xs rounded-lg hover:bg-blue-100 transition flex items-center space-x-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Editar</span>
                  </button>

                  <button
                    onClick={() => handleDeleteShelterClick(shelter.id!, shelter.name)}
                    className="px-3 py-1.5 bg-red-50 text-red-700 border border-red-200 font-bold text-xs rounded-lg hover:bg-red-100 transition flex items-center space-x-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-red-600" />
                    <span>Eliminar</span>
                  </button>
                </div>

              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 3: GOOGLE MEET PRAYER CREATOR & MANAGER */}
      {activeSubTab === 'meet' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          
          {/* Form Create Meet (col-span-7) */}
          <div className="md:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-6">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <Video className="w-5 h-5 text-purple-600" />
                <h3 className="font-bold text-slate-900 text-lg">Programar Reunión de Oración en Google Meet</h3>
              </div>
              <p className="text-xs text-slate-500">
                Crea una sala pública para que los feligreses y colaboradores se unan a orar desde cualquier lugar.
              </p>
            </div>

            <form onSubmit={handleCreateMeetSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Título de la Oración *</label>
                <input
                  type="text"
                  required
                  value={meetTitle}
                  onChange={(e) => setMeetTitle(e.target.value)}
                  placeholder="Ej: Clamor por los Afectados de la Zona Sur"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-purple-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Enlace de Google Meet *</label>
                <div className="flex items-center space-x-2">
                  <LinkIcon className="w-4 h-4 text-slate-400" />
                  <input
                    type="url"
                    required
                    value={meetUrl}
                    onChange={(e) => setMeetUrl(e.target.value)}
                    placeholder="https://meet.google.com/abc-defg-hij"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-purple-600 focus:outline-none font-mono text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Fecha</label>
                  <input
                    type="date"
                    value={meetDate}
                    onChange={(e) => setMeetDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Hora Inicio</label>
                  <input
                    type="time"
                    value={meetStartTime}
                    onChange={(e) => setMeetStartTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Hora Fin</label>
                  <input
                    type="time"
                    value={meetEndTime}
                    onChange={(e) => setMeetEndTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Descripción / Motivos de Oración</label>
                <textarea
                  rows={3}
                  value={meetDesc}
                  onChange={(e) => setMeetDesc(e.target.value)}
                  placeholder="Indica por qué se estará orando..."
                  className="w-full p-3 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-purple-600 focus:outline-none"
                />
              </div>

              {/* Daily Recurring Toggle Option */}
              <div className="bg-purple-50 p-3 rounded-xl border border-purple-200 flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="meetIsDailyRecurring"
                  checked={meetIsDailyRecurring}
                  onChange={(e) => setMeetIsDailyRecurring(e.target.checked)}
                  className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500 cursor-pointer"
                />
                <label htmlFor="meetIsDailyRecurring" className="text-xs font-bold text-purple-950 cursor-pointer select-none">
                  🔁 Repetir todos los días a la misma hora
                  <span className="block text-[10px] font-normal text-purple-700">
                    Si se marca esta opción, la reunión no se eliminará al terminar la fecha, sino que se renovará diariamente.
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isCreatingMeet}
                className="w-full py-3 bg-purple-700 hover:bg-purple-800 text-white font-bold text-sm rounded-xl shadow transition cursor-pointer flex items-center justify-center space-x-2 uppercase tracking-wider"
              >
                <Video className="w-4 h-4" />
                <span>Publicar Reunión en Google Meet</span>
              </button>
            </form>
          </div>

          {/* List of Active Meetings to Manage (col-span-5) */}
          <div className="md:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h4 className="font-bold text-slate-900 text-base">Reuniones Publicadas ({onlinePrayers.length})</h4>
            <div className="space-y-3">
              {onlinePrayers.length === 0 ? (
                <div className="text-center py-8 p-4 bg-slate-50 border border-dashed border-slate-200 rounded-xl space-y-2">
                  <Video className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-xs font-bold text-slate-500">No hay reuniones de Google Meet programadas.</p>
                  <p className="text-[10px] text-slate-400">Completa el formulario de la izquierda para programar una reunión.</p>
                </div>
              ) : (
                onlinePrayers.map((p) => (
                  <div key={p.id} className="p-4 bg-purple-50/50 border border-purple-200 rounded-xl space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h5 className="font-bold text-slate-900 text-xs">{p.title}</h5>
                        <p className="text-[11px] text-purple-700 font-semibold">{p.churchName}</p>
                      </div>
                      <button
                        onClick={() => handleDeletePrayerClick(p.id!, p.title)}
                        className="p-1 text-red-600 hover:bg-red-100 rounded-lg"
                        title="Eliminar reunión"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-[11px] text-slate-600 font-mono">📅 {p.date} | 🕒 {p.startTime} - {p.endTime}</p>
                    {p.isDailyRecurring && (
                      <span className="inline-block text-[9px] font-bold bg-purple-100 text-purple-800 px-2 py-0.5 rounded uppercase">
                        🔁 Repite todos los días
                      </span>
                    )}

                    <a
                      href={p.meetUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center space-x-1.5 text-xs text-purple-800 font-bold hover:underline"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Unirme a Google Meet</span>
                    </a>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      )}

      {/* MODAL ADD / EDIT SHELTER */}
      {showShelterModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-[#0D47A1]">
                {editingShelterId ? 'Editar Albergue' : 'Agregar Nuevo Albergue'}
              </h3>
              <button onClick={() => setShowShelterModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveShelter} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nombre del Albergue *</label>
                <input
                  type="text"
                  required
                  value={shelterName}
                  onChange={(e) => setShelterName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Dirección Completa *</label>
                <input
                  type="text"
                  required
                  value={shelterAddress}
                  onChange={(e) => setShelterAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Teléfono</label>
                  <input
                    type="text"
                    value={shelterPhone}
                    onChange={(e) => setShelterPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Total Camas</label>
                  <input
                    type="number"
                    value={shelterTotalBeds}
                    onChange={(e) => setShelterTotalBeds(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Disponibles</label>
                  <input
                    type="number"
                    value={shelterAvailableBeds}
                    onChange={(e) => setShelterAvailableBeds(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-emerald-700"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Servicios (separados por coma)</label>
                <input
                  type="text"
                  value={shelterServicesStr}
                  onChange={(e) => setShelterServicesStr(e.target.value)}
                  placeholder="Comedor, Duchas, Cobijas, Wi-Fi"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowShelterModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0D47A1] hover:bg-[#1565C0] text-white font-bold text-xs rounded-xl shadow"
                >
                  Guardar Albergue
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};
