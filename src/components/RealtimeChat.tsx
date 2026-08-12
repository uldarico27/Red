import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  MessageSquare, 
  Users, 
  ShieldAlert, 
  Search, 
  UserCheck, 
  Lock, 
  Sparkles,
  Building2,
  CheckCheck,
  AlertCircle,
  Hash
} from 'lucide-react';
import { ChatMessage, ChatRoom, UserAuthProfile } from '../types';
import { db } from '../lib/firebase';
import { collection, onSnapshot, addDoc, query, orderBy, where } from 'firebase/firestore';

interface RealtimeChatProps {
  currentUserProfile: UserAuthProfile | null;
  onOpenRegisterModal: () => void;
  chatRooms: ChatRoom[];
  initialMessages: ChatMessage[];
}

export const RealtimeChat: React.FC<RealtimeChatProps> = ({
  currentUserProfile,
  onOpenRegisterModal,
  chatRooms,
  initialMessages
}) => {
  const [activeRoomId, setActiveRoomId] = useState<string>(chatRooms[0]?.id || 'room-1');
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [inputText, setInputText] = useState('');
  const [isUrgentMsg, setIsUrgentMsg] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeRoom = chatRooms.find(r => r.id === activeRoomId) || chatRooms[0];

  // Real-time Firestore sync for messages in active room
  useEffect(() => {
    const messagesRef = collection(db, 'chat_messages');
    const unsub = onSnapshot(messagesRef, (snapshot) => {
      if (!snapshot.empty) {
        const loaded = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as ChatMessage[];
        const filtered = loaded.filter(m => m.roomId === activeRoomId);
        if (filtered.length > 0) {
          setMessages(loaded);
        }
      }
    }, (err) => console.warn('Chat snapshot fallback to local state:', err));

    return () => unsub();
  }, [activeRoomId]);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeRoomId]);

  const activeRoomMessages = messages.filter(m => m.roomId === activeRoomId);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !currentUserProfile) return;

    const senderName = currentUserProfile.role === 'CHURCH' 
      ? currentUserProfile.churchName 
      : currentUserProfile.name;

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      roomId: activeRoomId,
      senderId: currentUserProfile.id,
      senderName: senderName,
      senderRole: currentUserProfile.role,
      text: inputText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      urgent: isUrgentMsg
    };

    try {
      await addDoc(collection(db, 'chat_messages'), newMsg);
    } catch (err) {
      console.warn('Saved chat message locally:', err);
      setMessages(prev => [...prev, newMsg]);
    }

    setInputText('');
    setIsUrgentMsg(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header Banner */}
      <div className="bg-[#0D47A1] text-white rounded-3xl p-6 shadow-sm border border-[#E3F2FD] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-[#D32F2F] text-white flex items-center justify-center font-black text-xl shadow-md">
            <MessageSquare className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-2xl font-black uppercase tracking-tight text-white">
                Chat en Tiempo Real RED
              </h2>
              <span className="bg-[#D32F2F] text-white text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                Seguro & En Vivo
              </span>
            </div>
            <p className="text-xs text-blue-100 font-medium uppercase tracking-wider mt-1">
              Comunicación encriptada e instantánea para colaboradores e iglesias autorizadas
            </p>
          </div>
        </div>

        {/* User Identity Box */}
        {currentUserProfile ? (
          <div className="bg-white/10 backdrop-blur-md border border-white/20 p-3 rounded-2xl flex items-center space-x-3">
            <div className="w-9 h-9 rounded-full bg-[#1565C0] text-white flex items-center justify-center font-bold text-sm border-2 border-amber-300">
              {currentUserProfile.role === 'CHURCH' ? '⛪' : '🤝'}
            </div>
            <div className="text-left">
              <p className="text-xs font-black text-white">
                {currentUserProfile.role === 'CHURCH' ? currentUserProfile.churchName : currentUserProfile.name}
              </p>
              <p className="text-[10px] text-amber-300 font-bold uppercase tracking-wider">
                {currentUserProfile.role === 'CHURCH' ? 'Iglesia Aliada Registrada' : `Voluntario • ${currentUserProfile.level || 'Bronce'}`}
              </p>
            </div>
          </div>
        ) : (
          <button
            onClick={onOpenRegisterModal}
            className="px-5 py-2.5 bg-[#D32F2F] hover:bg-[#B71C1C] text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition flex items-center space-x-2 cursor-pointer border border-red-400"
          >
            <UserCheck className="w-4 h-4" />
            <span>Registrarme para Chatear</span>
          </button>
        )}
      </div>

      {/* Main Chat Layout */}
      <div className="bg-white rounded-3xl border border-[#E3F2FD] shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[550px]">
        
        {/* Left Column: Channels List (col-span-4) */}
        <div className="lg:col-span-4 border-r border-[#E5E7EB] bg-[#F5F7FA] p-4 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-gray-200">
            <h3 className="text-xs font-black text-[#0D47A1] uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-4 h-4 text-[#1565C0]" />
              <span>Canales de Coordinación</span>
            </h3>
            <span className="text-[10px] bg-[#E3F2FD] text-[#1565C0] font-bold px-2 py-0.5 rounded-full uppercase">
              {chatRooms.length} Activos
            </span>
          </div>

          <div className="space-y-2">
            {chatRooms.map(room => {
              const isActive = room.id === activeRoomId;
              return (
                <button
                  key={room.id}
                  onClick={() => setActiveRoomId(room.id)}
                  className={`w-full text-left p-3.5 rounded-2xl border transition flex items-start space-x-3 cursor-pointer ${
                    isActive 
                      ? 'bg-white border-[#1565C0] shadow-sm ring-1 ring-[#1565C0]/30' 
                      : 'bg-transparent border-transparent hover:bg-white/80 text-gray-700'
                  }`}
                >
                  <div className={`p-2 rounded-xl text-lg ${isActive ? 'bg-[#E3F2FD]' : 'bg-gray-200'}`}>
                    <Hash className="w-4 h-4 text-[#0D47A1]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className={`text-xs font-bold truncate ${isActive ? 'text-[#0D47A1]' : 'text-slate-800'}`}>
                      {room.name}
                    </h4>
                    <p className="text-[11px] text-gray-500 truncate mt-0.5">
                      {room.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Security Notice Box */}
          <div className="bg-amber-50 border border-amber-200 p-3 rounded-2xl text-[11px] text-amber-900 space-y-1 mt-4">
            <div className="flex items-center space-x-1.5 font-bold uppercase text-[10px] text-amber-950">
              <Lock className="w-3.5 h-3.5 text-amber-700" />
              <span>Acceso Verificado RED</span>
            </div>
            <p className="leading-snug">
              Este canal es de uso exclusivo para auxilio humanitario. Mantén el respeto y la privacidad de las familias asistidas.
            </p>
          </div>
        </div>

        {/* Right Column: Chat Messages & Input (col-span-8) */}
        <div className="lg:col-span-8 flex flex-col justify-between bg-white">
          
          {/* Active Room Title */}
          <div className="p-4 border-b border-[#E5E7EB] bg-slate-50 flex items-center justify-between">
            <div>
              <h3 className="font-black text-[#0D47A1] text-sm uppercase tracking-wide">
                {activeRoom?.name}
              </h3>
              <p className="text-[11px] text-gray-500 font-medium">
                {activeRoom?.description}
              </p>
            </div>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              EN VIVO
            </span>
          </div>

          {/* Messages Stream */}
          <div className="p-4 flex-1 overflow-y-auto max-h-[420px] space-y-3 bg-[#FAFAFA]">
            {activeRoomMessages.length === 0 ? (
              <div className="text-center py-12 text-gray-400 space-y-2">
                <MessageSquare className="w-10 h-10 mx-auto text-gray-300" />
                <p className="text-xs font-bold uppercase">No hay mensajes recientes en este canal</p>
                <p className="text-[11px]">Escribe el primer mensaje para coordinar la ayuda.</p>
              </div>
            ) : (
              activeRoomMessages.map((msg) => {
                const isMe = currentUserProfile && msg.senderId === currentUserProfile.id;
                const isChurch = msg.senderRole === 'CHURCH';

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                  >
                    <div className="flex items-center space-x-1.5 mb-1 text-[10px] text-gray-500 font-bold uppercase">
                      <span>{msg.senderName}</span>
                      <span className={`px-1.5 py-0.2 rounded text-[8px] font-black ${
                        isChurch ? 'bg-purple-100 text-purple-900' : 'bg-blue-100 text-[#0D47A1]'
                      }`}>
                        {isChurch ? '⛪ IGLESIA' : '🤝 VOLUNTARIO'}
                      </span>
                      <span>• {msg.timestamp}</span>
                    </div>

                    <div
                      className={`max-w-md p-3.5 rounded-2xl text-xs leading-relaxed shadow-sm space-y-1 ${
                        msg.urgent
                          ? 'bg-[#D32F2F] text-white font-semibold'
                          : isMe
                          ? 'bg-[#1565C0] text-white'
                          : 'bg-white text-slate-800 border border-slate-200'
                      }`}
                    >
                      {msg.urgent && (
                        <div className="flex items-center space-x-1 text-[10px] font-black uppercase text-amber-200">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>ALERTA URGENTE</span>
                        </div>
                      )}
                      <p>{msg.text}</p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input Bar */}
          {currentUserProfile ? (
            <form onSubmit={handleSendMessage} className="p-3 border-t border-[#E5E7EB] bg-white space-y-2">
              <div className="flex items-center justify-between px-1">
                <label className="flex items-center space-x-1.5 text-[11px] font-bold text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isUrgentMsg}
                    onChange={e => setIsUrgentMsg(e.target.checked)}
                    className="rounded text-[#D32F2F] focus:ring-[#D32F2F]"
                  />
                  <span className={isUrgentMsg ? 'text-[#D32F2F] font-black uppercase' : ''}>
                    🚨 Marcar como Mensaje Urgente
                  </span>
                </label>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  placeholder={`Escribir mensaje en ${activeRoom?.name}...`}
                  className="flex-1 px-4 py-3 border border-slate-300 rounded-2xl text-xs focus:ring-2 focus:ring-[#1565C0] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="px-6 py-3 bg-[#1565C0] hover:bg-[#0D47A1] text-white font-black text-xs uppercase tracking-wider rounded-2xl shadow transition flex items-center space-x-1.5 cursor-pointer disabled:opacity-40"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">Enviar</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="p-4 bg-slate-100 border-t border-[#E5E7EB] text-center space-y-2">
              <p className="text-xs font-bold text-slate-700 uppercase">
                🔒 Inicia sesión o regístrate como colaborador/iglesia para enviar mensajes
              </p>
              <button
                onClick={onOpenRegisterModal}
                className="px-6 py-2 bg-[#D32F2F] hover:bg-[#B71C1C] text-white font-black text-xs uppercase rounded-xl shadow transition"
              >
                Registrarme Ahora
              </button>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
