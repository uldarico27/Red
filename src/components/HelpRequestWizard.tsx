import React, { useState, useEffect, useRef } from 'react';
import { 
  ShieldAlert, 
  MapPin, 
  Mic, 
  MicOff, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  Loader2, 
  Sparkles, 
  Phone, 
  User, 
  Users, 
  FileText,
  Copy,
  Share2,
  AlertTriangle,
  RefreshCw,
  Send
} from 'lucide-react';
import { NeedCategory, HelpRequest } from '../types';
import L from 'leaflet';

interface HelpRequestWizardProps {
  onSubmitRequest: (request: Partial<HelpRequest>) => Promise<HelpRequest>;
  onCancel: () => void;
  onViewCreatedStatus: (code: string) => void;
}

const NEED_OPTIONS: { id: NeedCategory; label: string; icon: string; bg: string }[] = [
  { id: 'AYUDA URGENTE', label: 'Ayuda Urgente', icon: '🚑', bg: 'bg-red-100 text-red-800 border-red-300' },
  { id: 'ALBERGUE', label: 'Albergue / Refugio', icon: '🛏️', bg: 'bg-purple-100 text-purple-800 border-purple-300' },
  { id: 'ALIMENTOS', label: 'Alimentos / Comida', icon: '🍲', bg: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
  { id: 'AGUA', label: 'Agua Potable', icon: '💧', bg: 'bg-blue-100 text-blue-800 border-blue-300' },
  { id: 'ROPA', label: 'Ropa y Abrigo', icon: '👕', bg: 'bg-amber-100 text-amber-800 border-amber-300' },
  { id: 'ORACION', label: 'Oración / Acompañamiento', icon: '🙏', bg: 'bg-indigo-100 text-indigo-800 border-indigo-300' },
  { id: 'TRANSPORTE', label: 'Transporte / Evacuación', icon: '🚗', bg: 'bg-slate-100 text-slate-800 border-slate-300' },
  { id: 'OTRA', label: 'Otra Necesidad', icon: '🤝', bg: 'bg-teal-100 text-teal-800 border-teal-300' },
];

export const HelpRequestWizard: React.FC<HelpRequestWizardProps> = ({
  onSubmitRequest,
  onCancel,
  onViewCreatedStatus
}) => {
  const [step, setStep] = useState<number>(1);

  // Form State
  const [selectedNeeds, setSelectedNeeds] = useState<NeedCategory[]>([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [peopleCount, setPeopleCount] = useState<number>(1);
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [lat, setLat] = useState<number>(4.6532); // Default Bogotá
  const [lng, setLng] = useState<number>(-74.0836);
  const [isLocating, setIsLocating] = useState(false);

  // Speech to text state
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const recognitionRef = useRef<any>(null);

  // AI & Submission State
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<{
    summary: string;
    category: string;
    urgency: 'ALTA' | 'MEDIA' | 'BAJA';
    recommendedActions: string;
  } | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdRequest, setCreatedRequest] = useState<HelpRequest | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Leaflet map ref
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  // Speech Recognition Setup
  useEffect(() => {
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'es-CO';

      recognitionRef.current.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        if (currentTranscript) {
          setDescription((prev) => (prev ? prev + ' ' + currentTranscript : currentTranscript));
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    } else {
      setSpeechSupported(false);
    }
  }, []);

  const toggleVoiceRecording = () => {
    if (!speechSupported) {
      alert('Tu navegador no soporta reconocimiento de voz nativo, pero puedes escribir directamente.');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current?.start();
        setIsListening(true);
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Initialize Leaflet map in Step 2
  useEffect(() => {
    if (step === 2 && mapContainerRef.current) {
      if (!leafletMapRef.current) {
        const map = L.map(mapContainerRef.current).setView([lat, lng], 13);
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap'
        }).addTo(map);

        const customIcon = L.divIcon({
          className: 'custom-pin',
          html: `<div style="background-color: #D32F2F; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.3);"></div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        });

        const marker = L.marker([lat, lng], { draggable: true, icon: customIcon }).addTo(map);

        marker.on('dragend', () => {
          const newPos = marker.getLatLng();
          setLat(newPos.lat);
          setLng(newPos.lng);
          setAddress(`Ubicación marcada: Lat ${newPos.lat.toFixed(4)}, Lng ${newPos.lng.toFixed(4)}`);
        });

        map.on('click', (e) => {
          setLat(e.latlng.lat);
          setLng(e.latlng.lng);
          marker.setLatLng([e.latlng.lat, e.latlng.lng]);
          setAddress(`Ubicación seleccionada: Lat ${e.latlng.lat.toFixed(4)}, Lng ${e.latlng.lng.toFixed(4)}`);
        });

        leafletMapRef.current = map;
        markerRef.current = marker;
      } else {
        leafletMapRef.current.invalidateSize();
      }
    }
  }, [step]);

  // GPS Location handler
  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      alert('La geolocalización no está soportada en tu navegador.');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const userLat = position.coords.latitude;
        const userLng = position.coords.longitude;
        setLat(userLat);
        setLng(userLng);
        setAddress(`Ubicación GPS actual (Lat: ${userLat.toFixed(4)}, Lng: ${userLng.toFixed(4)})`);
        
        if (leafletMapRef.current && markerRef.current) {
          leafletMapRef.current.setView([userLat, userLng], 15);
          markerRef.current.setLatLng([userLat, userLng]);
        }
        setIsLocating(false);
      },
      (error) => {
        console.error('Error fetching GPS:', error);
        alert('No pudimos obtener tu ubicación automáticamente. Puedes mover el pin en el mapa.');
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Toggle Need Selection
  const toggleNeed = (needId: NeedCategory) => {
    if (selectedNeeds.includes(needId)) {
      setSelectedNeeds(selectedNeeds.filter((n) => n !== needId));
    } else {
      setSelectedNeeds([...selectedNeeds, needId]);
    }
  };

  // Step 3 -> Step 4: AI Analysis
  const handleRunAiAnalysis = async () => {
    if (!name || !phone) {
      alert('Por favor ingresa tu nombre y número de teléfono/WhatsApp de contacto.');
      return;
    }

    setIsAiProcessing(true);
    setStep(4);

    try {
      const res = await fetch('/api/ai/process-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          needs: selectedNeeds,
          description: description,
        })
      });

      const data = await res.json();
      setAiAnalysis({
        summary: data.summary || description || 'Solicitud de emergencia',
        category: data.category || (selectedNeeds[0] || 'AYUDA GENERAL'),
        urgency: data.urgency || (selectedNeeds.includes('AYUDA URGENTE') ? 'ALTA' : 'MEDIA'),
        recommendedActions: data.recommendedActions || 'Contactar de inmediato para coordinar ayuda.'
      });
    } catch (err) {
      console.error('Error running AI analysis:', err);
      setAiAnalysis({
        summary: description || 'Solicitud de ayuda registrada',
        category: selectedNeeds[0] || 'AYUDA GENERAL',
        urgency: selectedNeeds.includes('AYUDA URGENTE') ? 'ALTA' : 'MEDIA',
        recommendedActions: 'Verificar datos de contacto e iniciar atención.'
      });
    } finally {
      setIsAiProcessing(false);
    }
  };

  // Final Submit
  const handleFinalSubmit = async () => {
    setIsSubmitting(true);
    try {
      const requestPayload: Partial<HelpRequest> = {
        needs: selectedNeeds.length > 0 ? selectedNeeds : ['AYUDA URGENTE'],
        name,
        phone,
        peopleCount,
        description,
        lat,
        lng,
        address: address || `Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)}`,
        urgencyLevel: aiAnalysis?.urgency || (selectedNeeds.includes('AYUDA URGENTE') ? 'ALTA' : 'MEDIA'),
        status: 'PENDIENTE',
        aiSummary: aiAnalysis?.summary || description,
        aiCategory: aiAnalysis?.category || selectedNeeds[0],
        recommendedActions: aiAnalysis?.recommendedActions,
      };

      const created = await onSubmitRequest(requestPayload);
      setCreatedRequest(created);
      setStep(5);
    } catch (err) {
      console.error('Failed to submit request:', err);
      alert('Ocurrió un problema al enviar tu solicitud. Intenta nuevamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyCodeToClipboard = () => {
    if (createdRequest?.code) {
      navigator.clipboard.writeText(createdRequest.code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 3000);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      
      {/* Wizard Header Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-[#E3F2FD] overflow-hidden mb-6">
        
        <div className="bg-[#0D47A1] text-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-[#D32F2F] rounded-lg">
                <ShieldAlert className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-black text-white uppercase tracking-tight">Solicitud de Ayuda de Emergencia</h2>
                <p className="text-xs text-blue-100 font-medium uppercase tracking-wide">No requiere registro ni contraseña</p>
              </div>
            </div>
            {step < 5 && (
              <button 
                onClick={onCancel}
                className="text-xs font-bold px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 uppercase"
              >
                Cancelar
              </button>
            )}
          </div>

          {/* Steps Progress Indicator */}
          {step < 5 && (
            <div className="mt-6 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-blue-200">
              <span className={step >= 1 ? 'text-amber-300 font-black' : ''}>1. Necesidades</span>
              <span>&rarr;</span>
              <span className={step >= 2 ? 'text-amber-300 font-black' : ''}>2. Ubicación</span>
              <span>&rarr;</span>
              <span className={step >= 3 ? 'text-amber-300 font-black' : ''}>3. Datos & Voz</span>
              <span>&rarr;</span>
              <span className={step >= 4 ? 'text-amber-300 font-black' : ''}>4. Confirmación</span>
            </div>
          )}
        </div>

        {/* STEP 1: Select Needs */}
        {step === 1 && (
          <div className="p-6 space-y-6">
            <div>
              <h3 className="text-lg font-bold text-[#0D47A1] uppercase">¿Qué tipo de ayuda necesitas?</h3>
              <p className="text-xs text-gray-500">Puedes seleccionar varias opciones si es necesario.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {NEED_OPTIONS.map((option) => {
                const isSelected = selectedNeeds.includes(option.id);
                return (
                  <button
                    key={option.id}
                    onClick={() => toggleNeed(option.id)}
                    className={`p-4 rounded-xl border-2 text-left flex items-start space-x-3 transition cursor-pointer ${
                      isSelected
                        ? 'border-[#D32F2F] bg-red-50/70 shadow-sm'
                        : 'border-[#E5E7EB] hover:border-[#1565C0] bg-white'
                    }`}
                  >
                    <span className="text-2xl">{option.icon}</span>
                    <div className="flex-grow">
                      <p className="font-bold text-sm text-slate-900">{option.label}</p>
                      <span className={`inline-block text-[10px] px-2 py-0.5 rounded-full mt-1 border font-semibold ${option.bg}`}>
                        {option.id}
                      </span>
                    </div>
                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                      isSelected ? 'bg-[#D32F2F] border-[#D32F2F] text-white' : 'border-slate-300'
                    }`}>
                      {isSelected && <CheckCircle2 className="w-4 h-4" />}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 flex justify-end">
              <button
                onClick={() => {
                  if (selectedNeeds.length === 0) {
                    alert('Por favor selecciona al menos una necesidad.');
                    return;
                  }
                  setStep(2);
                }}
                className="px-6 py-3 bg-[#D32F2F] hover:bg-[#B71C1C] text-white font-bold rounded-xl shadow-md transition flex items-center space-x-2 cursor-pointer uppercase tracking-wider text-xs"
              >
                <span>Siguiente: Ubicación</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Location Selection */}
        {step === 2 && (
          <div className="p-6 space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900">¿Dónde te encuentras?</h3>
              <p className="text-xs text-slate-500">
                Tu ubicación exacta se mantiene <span className="font-semibold text-slate-700">protegida</span> y sólo se comparte con la iglesia o rescatista asignado.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={handleUseGPS}
                disabled={isLocating}
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center space-x-2 disabled:opacity-50 cursor-pointer"
              >
                {isLocating ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
                <span>{isLocating ? 'Obteniendo GPS...' : '📍 Usar Mi Ubicación GPS Actual'}</span>
              </button>
            </div>

            {/* Interactive Map Picker */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700">O arrastra el marcador / haz clic en el mapa:</p>
              <div 
                ref={mapContainerRef} 
                className="w-full h-64 rounded-xl border-2 border-slate-300 shadow-inner overflow-hidden relative z-0"
              />
            </div>

            {/* Address text */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Dirección / Referencia del lugar:</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Ej: Calle 45 # 13-22, Frente al parque principal"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-red-500 focus:outline-none"
              />
            </div>

            <div className="pt-4 flex justify-between">
              <button
                onClick={() => setStep(1)}
                className="px-4 py-2.5 border border-slate-300 text-slate-700 font-semibold text-xs rounded-xl hover:bg-slate-50 flex items-center space-x-1"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Atrás</span>
              </button>

              <button
                onClick={() => setStep(3)}
                className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-sm rounded-xl shadow-md transition flex items-center space-x-2 cursor-pointer"
              >
                <span>Siguiente: Datos de Contacto</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Contact & Voice Input */}
        {step === 3 && (
          <div className="p-6 space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Datos de Contacto y Descripción</h3>
              <p className="text-xs text-slate-500">¿A quién podemos contactar para coordinar la entrega de ayuda?</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center space-x-1">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>Tu Nombre / Nombre del Responsable *</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej: María Gómez"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center space-x-1">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>Teléfono o WhatsApp *</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Ej: +57 311 456 7890"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-red-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center space-x-1">
                <Users className="w-3.5 h-3.5 text-slate-400" />
                <span>Número de Personas Afectadas</span>
              </label>
              <input
                type="number"
                min={1}
                max={500}
                value={peopleCount}
                onChange={(e) => setPeopleCount(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-32 px-4 py-2 rounded-xl border border-slate-300 text-sm font-bold focus:ring-2 focus:ring-red-500 focus:outline-none"
              />
            </div>

            {/* Description & Voice Recognition */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-700 flex items-center space-x-1">
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                  <span>Detalles de la Situación</span>
                </label>
                
                {/* Voice button */}
                <button
                  type="button"
                  onClick={toggleVoiceRecording}
                  className={`px-3 py-1 rounded-full text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer ${
                    isListening
                      ? 'bg-red-600 text-white animate-pulse shadow-md'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300'
                  }`}
                >
                  {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-red-600" />}
                  <span>{isListening ? '🎙️ Escuchando... Clic para parar' : '🎙️ Dictar por Voz'}</span>
                </button>
              </div>

              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe qué sucedió, qué edades tienen las personas, o si hay heridos/enfermos..."
                className="w-full p-4 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-red-500 focus:outline-none"
              />
            </div>

            <div className="pt-4 flex justify-between">
              <button
                onClick={() => setStep(2)}
                className="px-4 py-2.5 border border-slate-300 text-slate-700 font-semibold text-xs rounded-xl hover:bg-slate-50 flex items-center space-x-1"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Atrás</span>
              </button>

              <button
                onClick={handleRunAiAnalysis}
                className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-sm rounded-xl shadow-md transition flex items-center space-x-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Analizar y Continuar</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: AI Analysis & Final Confirmation */}
        {step === 4 && (
          <div className="p-6 space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Procesamiento y Confirmación</h3>
              <p className="text-xs text-slate-500">
                Nuestra Inteligencia Artificial analizó tu solicitud para clasificar la urgencia y acelerar la atención.
              </p>
            </div>

            {isAiProcessing ? (
              <div className="py-12 text-center space-y-3">
                <Loader2 className="w-10 h-10 text-red-600 animate-spin mx-auto" />
                <p className="text-sm font-bold text-slate-800">Procesando con Inteligencia Artificial Gemini...</p>
                <p className="text-xs text-slate-500">Detectando nivel de prioridad y categorizando necesidades...</p>
              </div>
            ) : (
              <div className="space-y-4">
                
                {/* AI Summary Box */}
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2">
                  <div className="flex items-center space-x-2">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                      Resumen Inteligente Generado:
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-800">
                    "{aiAnalysis?.summary}"
                  </p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold uppercase ${
                      aiAnalysis?.urgency === 'ALTA'
                        ? 'bg-red-600 text-white'
                        : aiAnalysis?.urgency === 'MEDIA'
                        ? 'bg-amber-500 text-white'
                        : 'bg-blue-600 text-white'
                    }`}>
                      Urgencia: {aiAnalysis?.urgency}
                    </span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-800 font-semibold">
                      Categoría: {aiAnalysis?.category}
                    </span>
                  </div>
                </div>

                {/* Confirm Details Summary */}
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2 text-xs">
                  <p><span className="font-bold text-slate-700">Contacto:</span> {name} ({phone})</p>
                  <p><span className="font-bold text-slate-700">Afectados:</span> {peopleCount} personas</p>
                  <p><span className="font-bold text-slate-700">Ubicación:</span> {address || `Lat ${lat.toFixed(4)}, Lng ${lng.toFixed(4)}`}</p>
                </div>

                <div className="pt-4 flex justify-between">
                  <button
                    onClick={() => setStep(3)}
                    disabled={isSubmitting}
                    className="px-4 py-2.5 border border-slate-300 text-slate-700 font-semibold text-xs rounded-xl hover:bg-slate-50 flex items-center space-x-1"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Modificar</span>
                  </button>

                  <button
                    onClick={handleFinalSubmit}
                    disabled={isSubmitting}
                    className="px-8 py-3.5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-800 text-white font-extrabold text-base rounded-xl shadow-lg transition flex items-center space-x-2 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Enviando solicitud...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        <span>ENVIAR SOLICITUD AHORA</span>
                      </>
                    )}
                  </button>
                </div>

              </div>
            )}
          </div>
        )}

        {/* STEP 5: Success & Unique Code Display */}
        {step === 5 && createdRequest && (
          <div className="p-8 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-black text-slate-900">
                ❤️ ¡TU SOLICITUD HA SIDO ENVIADA!
              </h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Las iglesias y voluntarios más cercanos ya han sido notificados. Guarda tu código de seguimiento:
              </p>
            </div>

            {/* Generated Code Display Box */}
            <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xl max-w-sm mx-auto space-y-3">
              <p className="text-xs uppercase tracking-widest text-slate-400 font-bold">
                Código Único de Solicitud
              </p>
              <p className="text-3xl font-black font-mono text-amber-400 tracking-wider">
                {createdRequest.code}
              </p>
              
              <button
                onClick={copyCodeToClipboard}
                className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg text-slate-200 flex items-center justify-center space-x-1.5 transition border border-slate-700 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedCode ? '¡Código Copiado!' : 'Copiar Código'}</span>
              </button>
            </div>

            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Puedes verificar el estado de tu ayuda en cualquier momento desde la opción <span className="font-bold text-slate-700">"Ver mi Solicitud"</span> usando este código o tu número de teléfono.
            </p>

            <div className="pt-4 flex flex-wrap justify-center gap-3">
              <button
                onClick={() => onViewCreatedStatus(createdRequest.code)}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow transition cursor-pointer"
              >
                Ver Estado de mi Solicitud
              </button>

              <button
                onClick={onCancel}
                className="px-6 py-3 border border-slate-300 text-slate-700 font-bold text-sm rounded-xl hover:bg-slate-100 transition cursor-pointer"
              >
                Volver al Inicio
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
