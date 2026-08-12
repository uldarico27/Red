export type UserRole = 'PUBLIC' | 'COLLABORATOR' | 'CHURCH' | 'ADMIN';

export type NeedCategory = 
  | 'ALBERGUE'
  | 'ALIMENTOS'
  | 'AGUA'
  | 'ROPA'
  | 'ORACION'
  | 'AYUDA URGENTE'
  | 'TRANSPORTE'
  | 'SALUD'
  | 'OTRA';

export type UrgencyLevel = 'ALTA' | 'MEDIA' | 'BAJA';

export type RequestStatus = 'PENDIENTE' | 'EN_ATENCION' | 'ATENDIDA' | 'CANCELADA';

export interface HelpRequest {
  id?: string;
  code: string;
  needs: NeedCategory[];
  name: string;
  phone: string;
  peopleCount: number;
  description: string;
  lat: number;
  lng: number;
  address: string;
  urgencyLevel: UrgencyLevel;
  status: RequestStatus;
  aiSummary?: string;
  aiCategory?: string;
  recommendedActions?: string;
  assignedTo?: string;
  assignedName?: string;
  assignedPhone?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PrayerRequest {
  id?: string;
  title: string;
  reason: string;
  locationText?: string;
  countPraying: number;
  countChurches: number;
  urgent: boolean;
  createdAt: string;
}

export interface OnlinePrayer {
  id?: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  churchName: string;
  churchId?: string;
  meetUrl: string; // e.g. https://meet.google.com/abc-defg-hij
  status: 'PROXIMAMENTE' | 'EN_VIVO' | 'FINALIZADA';
  participantCount: number;
  isDailyRecurring?: boolean; // If true, "Todos los días a la misma hora"
  createdAt: string;
}

export interface Shelter {
  id?: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  totalBeds: number;
  availableBeds: number;
  phone: string;
  status: 'DISPONIBLE' | 'LLENO' | 'CERRADO';
  services: string[]; // e.g. ['Duchas', 'Comedor', 'Wi-Fi', 'Atención Médica', 'Ropa']
  churchId?: string;
  churchName?: string;
  schedule?: string;
}

export interface NewsItem {
  id?: string;
  title: string;
  description: string;
  imageUrl?: string;
  category: string;
  date: string;
  lat?: number;
  lng?: number;
  urgent?: boolean;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  minPoints: number;
  unlockedAt?: string;
  category: 'rescate' | 'velocidad' | 'comunidad' | 'liderazgo';
}

export interface CollaboratorProfile {
  id: string;
  role: 'COLLABORATOR';
  name: string;
  docId: string;
  phone: string;
  email: string;
  city: string;
  skills: string[];
  availability: string;
  points: number;
  level: string; // e.g. "Bronce", "Plata", "Oro", "Diamante"
  completedRequestsCount: number;
  fastResponseCount: number;
  rating: number; // e.g. 4.9
  badges: string[]; // Badge IDs
  createdAt: string;
}

export interface ChurchProfile {
  id: string;
  role: 'CHURCH';
  churchName: string;
  denomination: string;
  leaderName: string;
  nit: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  shelterCapacity: number;
  services: string[];
  createdAt: string;
}

export type UserAuthProfile = CollaboratorProfile | ChurchProfile;

export interface ChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderRole: 'COLLABORATOR' | 'CHURCH' | 'ADMIN';
  text: string;
  timestamp: string;
  urgent?: boolean;
}

export interface ChatRoom {
  id: string;
  name: string;
  description: string;
  isPrivate?: boolean;
  participants?: string[]; // IDs
  category: 'GENERAL' | 'LOGISTICA' | 'ORACION' | 'DIRECTO';
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount?: number;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: 'emergency' | 'prayer' | 'meet' | 'status' | 'chat';
  read: boolean;
  linkCode?: string;
}
