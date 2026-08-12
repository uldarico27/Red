import React, { useState } from 'react';
import { 
  Search, 
  X, 
  ShieldAlert, 
  Clock, 
  CheckCircle2, 
  Building2, 
  Phone, 
  MapPin, 
  MessageSquare,
  Copy,
  ExternalLink,
  UserCheck,
  Edit3,
  Trash2,
  Save,
  AlertTriangle
} from 'lucide-react';
import { HelpRequest, UrgencyLevel, NeedCategory } from '../types';

interface RequestStatusTrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
  requests: HelpRequest[];
  initialCode?: string;
  onRequestUpdated?: (requestId: string, updatedData: Partial<HelpRequest>) => Promise<void>;
  onRequestDeleted?: (requestId: string) => Promise<void>;
}

export const RequestStatusTrackerModal: React.FC<RequestStatusTrackerModalProps> = ({
  isOpen,
  onClose,
  requests,
  initialCode = '',
  onRequestUpdated,
  onRequestDeleted
}) => {
  const [searchTerm, setSearchTerm] = useState(initialCode);
  const [foundRequest, setFoundRequest] = useState<HelpRequest | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Inline Edit Form State
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editUrgency, setEditUrgency] = useState<UrgencyLevel>('MEDIA');

  if (!isOpen) return null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchTerm.trim().toUpperCase();
    if (!query) return;

    const matched = requests.find(
      (r) => 
        r.code.toUpperCase() === query || 
        r.phone.replace(/\D/g, '').includes(query.replace(/\D/g, ''))
    );

    setFoundRequest(matched || null);
    setHasSearched(true);
    setIsEditing(false);
  };

  const handleStartEdit = () => {
    if (!foundRequest) return;
    setEditName(foundRequest.name);
    setEditPhone(foundRequest.phone);
    setEditAddress(foundRequest.address);
    setEditDescription(foundRequest.description);
    setEditUrgency(foundRequest.urgencyLevel);
    setIsEditing(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!foundRequest || !foundRequest.id) return;

    const updatedPayload: Partial<HelpRequest> = {
      name: editName,
      phone: editPhone,
      address: editAddress,
      description: editDescription,
      urgencyLevel: editUrgency,
      aiSummary: editDescription,
      updatedAt: new Date().toISOString()
    };

    if (onRequestUpdated) {
      await onRequestUpdated(foundRequest.id, updatedPayload);
    }

    setFoundRequest({
      ...foundRequest,
      ...updatedPayload
    });

    setIsEditing(false);
    alert('¡Tu solicitud de ayuda ha sido actualizada exitosamente!');
  };

  const handleDelete = async () => {
    if (!foundRequest || !foundRequest.id) return;

    const confirmDelete = window.confirm(
      `¿Estás seguro de que deseas cancelar o eliminar tu solicitud de ayuda (${foundRequest.code})? Esta acción no se puede deshacer.`
    );

    if (confirmDelete) {
      if (onRequestDeleted) {
        await onRequestDeleted(foundRequest.id);
      }
      setFoundRequest(null);
      setIsEditing(false);
      alert('Tu solicitud ha sido eliminada / cancelada.');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDIENTE':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300 flex items-center space-x-1">
            <Clock className="w-3.5 h-3.5" />
            <span>Pendiente</span>
          </span>
        );
      case 'EN_ATENCION':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-300 flex items-center space-x-1">
            <UserCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>En Atención</span>
          </span>
        );
      case 'ATENDIDA':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center space-x-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Completada</span>
          </span>
        );
      case 'CANCELADA':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-800 border border-gray-300">
            Cancelada
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Modal Header */}
        <div className="bg-[#0D47A1] text-white p-5 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Search className="w-5 h-5 text-amber-300" />
            <h3 className="font-bold text-lg text-white">Consultar / Editar Mi Solicitud</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-blue-800 text-blue-200 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input Form */}
        <div className="p-6 space-y-6">
          <form onSubmit={handleSearch} className="space-y-3">
            <label className="block text-xs font-semibold text-slate-700">
              Ingresa tu Código (ej: RED-2026-00101) o tu número de Teléfono:
            </label>
            <div className="flex space-x-2">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="RED-2026-XXXXX o 311..."
                className="flex-grow px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-600 focus:outline-none uppercase font-mono"
              />
              <button
                type="submit"
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow transition cursor-pointer"
              >
                Buscar
              </button>
            </div>
          </form>

          {/* Search Results */}
          {hasSearched && !foundRequest && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-center space-y-1">
              <p className="text-sm font-bold text-amber-900">No se encontró ninguna solicitud activa con esos datos.</p>
              <p className="text-xs text-amber-700">Verifica que el código esté bien escrito o consulta con tu número telefónico.</p>
            </div>
          )}

          {foundRequest && !isEditing && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
              
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Código</span>
                  <p className="text-lg font-mono font-black text-blue-900">{foundRequest.code}</p>
                </div>
                <div>
                  {getStatusBadge(foundRequest.status)}
                </div>
              </div>

              <div className="space-y-2 text-xs text-slate-700">
                <p><span className="font-bold">Solicitante:</span> {foundRequest.name}</p>
                <p><span className="font-bold">Teléfono:</span> {foundRequest.phone}</p>
                <p><span className="font-bold">Ubicación:</span> {foundRequest.address}</p>
                <p><span className="font-bold">Nivel de Urgencia:</span> <strong className="text-red-600">{foundRequest.urgencyLevel}</strong></p>
                <p><span className="font-bold">Descripción:</span> {foundRequest.description}</p>
              </div>

              {/* Action Toolbar for Requester: Edit & Delete */}
              <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleStartEdit}
                  className="px-4 py-2 bg-[#1565C0] hover:bg-[#0D47A1] text-white font-bold text-xs rounded-xl shadow transition flex items-center space-x-1.5 cursor-pointer uppercase"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Editar Mi Solicitud</span>
                </button>

                <button
                  type="button"
                  onClick={handleDelete}
                  className="px-4 py-2 bg-red-100 text-red-700 hover:bg-red-200 font-bold text-xs rounded-xl transition flex items-center space-x-1.5 cursor-pointer uppercase border border-red-300"
                >
                  <Trash2 className="w-3.5 h-3.5 text-red-600" />
                  <span>Eliminar / Cancelar</span>
                </button>
              </div>

            </div>
          )}

          {/* INLINE EDIT FORM */}
          {foundRequest && isEditing && (
            <form onSubmit={handleSaveEdit} className="bg-white border-2 border-blue-200 rounded-xl p-5 space-y-4 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h4 className="font-bold text-sm text-[#0D47A1] uppercase flex items-center space-x-1.5">
                  <Edit3 className="w-4 h-4 text-blue-600" />
                  <span>Modificar Solicitud {foundRequest.code}</span>
                </h4>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="text-xs text-slate-500 hover:underline"
                >
                  Cancelar
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nombre Completo *</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Teléfono *</label>
                  <input
                    type="text"
                    required
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Urgencia</label>
                  <select
                    value={editUrgency}
                    onChange={(e) => setEditUrgency(e.target.value as UrgencyLevel)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  >
                    <option value="ALTA">🚨 ALTA</option>
                    <option value="MEDIA">⚡ MEDIA</option>
                    <option value="BAJA">🟢 BAJA</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Dirección / Barrio *</label>
                <input
                  type="text"
                  required
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Descripción de la Emergencia *</label>
                <textarea
                  rows={3}
                  required
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center space-x-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Guardar Cambios</span>
                </button>
              </div>

            </form>
          )}

        </div>

      </div>
    </div>
  );
};
