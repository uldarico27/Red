import { 
  HelpRequest, 
  Shelter, 
  OnlinePrayer, 
  PrayerRequest, 
  NewsItem, 
  Badge, 
  CollaboratorProfile, 
  ChurchProfile, 
  ChatRoom, 
  ChatMessage 
} from "../types";

export const initialRequests: HelpRequest[] = [];

export const initialShelters: Shelter[] = [];

export const initialOnlinePrayers: OnlinePrayer[] = [];

export const initialPrayerRequests: PrayerRequest[] = [];

export const initialNews: NewsItem[] = [];

export const initialBadges: Badge[] = [
  {
    id: "badge-1",
    name: "Primer Rescate",
    description: "Atendiste tu primera solicitud de ayuda humanitaria.",
    icon: "🏆",
    minPoints: 100,
    category: "rescate"
  },
  {
    id: "badge-2",
    name: "Respuesta Flash",
    description: "Respondiste a un caso urgente en menos de 30 minutos.",
    icon: "⚡",
    minPoints: 200,
    category: "velocidad"
  },
  {
    id: "badge-3",
    name: "Estrella Comunitaria",
    description: "Recibiste valoraciones de 5 estrellas por tu excelente servicio.",
    icon: "⭐",
    minPoints: 300,
    category: "comunidad"
  },
  {
    id: "badge-4",
    name: "Héroe Solidario",
    description: "Atendiste más de 5 casos de emergencia exitosamente.",
    icon: "🏅",
    minPoints: 500,
    category: "liderazgo"
  },
  {
    id: "badge-5",
    name: "Guardián de Refugios",
    description: "Coordinaste traslado y alimentos para albergues.",
    icon: "🛡️",
    minPoints: 750,
    category: "rescate"
  },
  {
    id: "badge-6",
    name: "Líder Humanitario",
    description: "Alcanzaste el nivel máximo con más de 1000 puntos.",
    icon: "👑",
    minPoints: 1000,
    category: "liderazgo"
  }
];

export const initialCollaborators: CollaboratorProfile[] = [];

export const initialChurches: ChurchProfile[] = [];

export const initialChatRooms: ChatRoom[] = [
  {
    id: "room-1",
    name: "💬 Canal General de Coordinación",
    description: "Coordinación directa entre voluntarios, colaboradores e iglesias unidas.",
    category: "GENERAL",
    lastMessage: "Canal listo para coordinar ayuda en tiempo real.",
    lastMessageTime: "Hoy"
  },
  {
    id: "room-2",
    name: "🚚 Logística, Transporte y Acopio",
    description: "Espacio para ofrecer u organizar vehículos, camiones de carga y kits.",
    category: "LOGISTICA",
    lastMessage: "Coordinación de transporte e insumos.",
    lastMessageTime: "Hoy"
  },
  {
    id: "room-3",
    name: "🙏 Cadena de Oración y Apoyo Pastoral",
    description: "Soporte espiritual, peticiones de oración de urgencia e intercesión.",
    category: "ORACION",
    lastMessage: "Soporte espiritual y oración comunitarios.",
    lastMessageTime: "Hoy"
  }
];

export const initialChatMessages: ChatMessage[] = [];
