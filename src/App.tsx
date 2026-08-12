import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { PublicHelpLanding } from './components/PublicHelpLanding';
import { HelpRequestWizard } from './components/HelpRequestWizard';
import { RequestStatusTrackerModal } from './components/RequestStatusTrackerModal';
import { IglesiaDashboard } from './components/IglesiaDashboard';
import { CollaboratorPanel } from './components/CollaboratorPanel';
import { InteractiveMap } from './components/InteractiveMap';
import { OnlinePrayerMeetings } from './components/OnlinePrayerMeetings';
import { NewsAndAlerts } from './components/NewsAndAlerts';
import { PuntosDeAyuda } from './components/PuntosDeAyuda';
import { RegistrationModal } from './components/RegistrationModal';
import { RealtimeChat } from './components/RealtimeChat';
import { AuthPage } from './components/AuthPage';

import { db } from './lib/firebase';
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  doc, 
  setDoc, 
  getDocs,
  query,
  orderBy
} from 'firebase/firestore';

import { 
  HelpRequest, 
  Shelter, 
  OnlinePrayer, 
  PrayerRequest, 
  NewsItem,
  AppNotification,
  Badge,
  CollaboratorProfile,
  ChurchProfile,
  UserAuthProfile,
  UserRole,
  ChatRoom,
  ChatMessage
} from './types';

import { 
  initialRequests, 
  initialShelters, 
  initialOnlinePrayers, 
  initialPrayerRequests, 
  initialNews,
  initialBadges,
  initialCollaborators,
  initialChurches,
  initialChatRooms,
  initialChatMessages
} from './lib/mockSeedData';

export function App() {
  const [activeTab, setActiveTab] = useState<string>('landing');
  const [statusSearchOpen, setStatusSearchOpen] = useState(false);
  const [searchInitialCode, setSearchInitialCode] = useState('');

  // Role & Session State (Default: PUBLIC / Needy user)
  const [userRole, setUserRole] = useState<UserRole>('PUBLIC');
  const [currentUserProfile, setCurrentUserProfile] = useState<UserAuthProfile | null>(null);
  const [authDefaultRole, setAuthDefaultRole] = useState<'COLLABORATOR' | 'CHURCH'>('COLLABORATOR');

  // Firestore Collections State
  const [requests, setRequests] = useState<HelpRequest[]>(initialRequests);
  const [shelters, setShelters] = useState<Shelter[]>(initialShelters);
  const [onlinePrayers, setOnlinePrayers] = useState<OnlinePrayer[]>(initialOnlinePrayers);
  const [prayerRequests, setPrayerRequests] = useState<PrayerRequest[]>(initialPrayerRequests);
  const [news, setNews] = useState<NewsItem[]>(initialNews);
  
  // Gamification & Chat Collections State
  const [badges, setBadges] = useState<Badge[]>(initialBadges);
  const [collaborators, setCollaborators] = useState<CollaboratorProfile[]>(initialCollaborators);
  const [churches, setChurches] = useState<ChurchProfile[]>(initialChurches);
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>(initialChatRooms);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(initialChatMessages);

  // Notification Toast State
  const [toastNotification, setToastNotification] = useState<AppNotification | null>(null);

  // Initial Data Wipe Effect: Ensure all test/mock documents are completely removed from Firestore
  useEffect(() => {
    const wipeExistingTestDocs = async () => {
      const collectionsToWipe = [
        'requests',
        'shelters',
        'online_prayers',
        'prayers',
        'news',
        'collaborators',
        'churches',
        'chat_messages'
      ];

      for (const colName of collectionsToWipe) {
        try {
          const snapshot = await getDocs(collection(db, colName));
          for (const docSnap of snapshot.docs) {
            await deleteDoc(doc(db, colName, docSnap.id));
          }
        } catch (e) {
          console.warn(`Cleaned collection ${colName}:`, e);
        }
      }
    };

    wipeExistingTestDocs();
  }, []);
  const checkAndCleanExpiredPrayers = async (prayers: OnlinePrayer[]) => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0]; // "YYYY-MM-DD"
    const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    for (const p of prayers) {
      if (!p.id) continue;

      const isPastDate = p.date < todayStr;
      const isPastTodayTime = p.date === todayStr && p.endTime && p.endTime < currentHHMM;

      if (isPastDate || isPastTodayTime) {
        if (p.isDailyRecurring) {
          // If daily recurring, move date to today or tomorrow depending on whether today's time passed
          const nextDate = isPastTodayTime
            ? new Date(Date.now() + 86400000).toISOString().split('T')[0]
            : todayStr;

          if (p.date !== nextDate) {
            try {
              await updateDoc(doc(db, 'online_prayers', p.id), { date: nextDate, status: 'PROXIMAMENTE' });
            } catch (e) {
              console.warn('Error renewing daily recurring prayer meeting:', e);
            }
          }
        } else {
          // Not recurring daily -> automatically delete from Firestore!
          try {
            await deleteDoc(doc(db, 'online_prayers', p.id));
            console.log(`Auto-deleted expired Google Meet meeting: ${p.title} (${p.id})`);
          } catch (e) {
            console.warn('Error auto-deleting expired prayer meeting:', e);
          }
        }
      }
    }
  };

  // Real-time Firestore Listeners
  useEffect(() => {
    // 1. Requests
    const unsubRequests = onSnapshot(collection(db, 'requests'), (snapshot) => {
      const loaded = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as HelpRequest[];
      setRequests(loaded);
    }, (err) => console.warn('Firestore requests fallback:', err));

    // 2. Shelters
    const unsubShelters = onSnapshot(collection(db, 'shelters'), (snapshot) => {
      const loaded = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Shelter[];
      setShelters(loaded);
    }, (err) => console.warn('Firestore shelters fallback:', err));

    // 3. Online Prayers
    const unsubOnlinePrayers = onSnapshot(collection(db, 'online_prayers'), (snapshot) => {
      const loaded = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as OnlinePrayer[];
      setOnlinePrayers(loaded);
      checkAndCleanExpiredPrayers(loaded);
    }, (err) => console.warn('Firestore online prayers fallback:', err));

    // 4. Community Prayer Requests
    const unsubPrayers = onSnapshot(collection(db, 'prayers'), (snapshot) => {
      const loaded = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as PrayerRequest[];
      setPrayerRequests(loaded);
    }, (err) => console.warn('Firestore prayers fallback:', err));

    // 5. News
    const unsubNews = onSnapshot(collection(db, 'news'), (snapshot) => {
      const loaded = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as NewsItem[];
      setNews(loaded);
    }, (err) => console.warn('Firestore news fallback:', err));

    // 6. Collaborators (Gamification Profiles)
    const unsubCollaborators = onSnapshot(collection(db, 'collaborators'), (snapshot) => {
      const loaded = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as CollaboratorProfile[];
      setCollaborators(loaded);
    }, (err) => console.warn('Firestore collaborators fallback:', err));

    // 7. Churches Profiles
    const unsubChurches = onSnapshot(collection(db, 'churches'), (snapshot) => {
      const loaded = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as ChurchProfile[];
      setChurches(loaded);
    }, (err) => console.warn('Firestore churches fallback:', err));

    return () => {
      unsubRequests();
      unsubShelters();
      unsubOnlinePrayers();
      unsubPrayers();
      unsubNews();
      unsubCollaborators();
      unsubChurches();
    };
  }, []);

  // Handler: Open Auth Screen
  const handleOpenAuth = (role: 'COLLABORATOR' | 'CHURCH' = 'COLLABORATOR') => {
    setAuthDefaultRole(role);
    setActiveTab('auth');
  };

  // Handler: Login Success (Church or Collaborator)
  const handleLoginSuccess = (profile: UserAuthProfile, role: 'COLLABORATOR' | 'CHURCH') => {
    setCurrentUserProfile(profile);
    setUserRole(role);

    if (role === 'CHURCH') {
      setActiveTab('iglesia');
    } else {
      setActiveTab('colaborador');
    }

    setToastNotification({
      id: Date.now().toString(),
      title: '🔐 Sesión Iniciada',
      message: `¡Bienvenido de nuevo, ${role === 'CHURCH' ? (profile as ChurchProfile).churchName : (profile as CollaboratorProfile).name}!`,
      timestamp: new Date().toLocaleTimeString(),
      type: 'status',
      read: false
    });
  };

  // Handler: Logout
  const handleLogout = () => {
    setCurrentUserProfile(null);
    setUserRole('PUBLIC');
    setActiveTab('landing');

    setToastNotification({
      id: Date.now().toString(),
      title: '👋 Sesión Cerrada',
      message: 'Has vuelto al modo de solicitante de ayuda pública.',
      timestamp: new Date().toLocaleTimeString(),
      type: 'status',
      read: false
    });
  };

  // Handler: Submit new Emergency Request (Public Requester)
  const handleSubmitNewRequest = async (payload: Partial<HelpRequest>): Promise<HelpRequest> => {
    const randomCode = `RED-2026-${Math.floor(10000 + Math.random() * 90000)}`;
    const now = new Date().toISOString();

    const fullRequest: HelpRequest = {
      code: randomCode,
      needs: payload.needs || ['AYUDA URGENTE'],
      name: payload.name || 'Anónimo',
      phone: payload.phone || '',
      peopleCount: payload.peopleCount || 1,
      description: payload.description || '',
      lat: payload.lat || 4.6532,
      lng: payload.lng || -74.0836,
      address: payload.address || 'Ubicación registrada',
      urgencyLevel: payload.urgencyLevel || 'MEDIA',
      status: 'PENDIENTE',
      aiSummary: payload.aiSummary || payload.description,
      aiCategory: payload.aiCategory || (payload.needs && payload.needs[0]) || 'AYUDA GENERAL',
      recommendedActions: payload.recommendedActions,
      createdAt: now,
      updatedAt: now,
    };

    try {
      const docRef = await addDoc(collection(db, 'requests'), fullRequest);
      fullRequest.id = docRef.id;
    } catch (e) {
      console.warn('Saved request locally:', e);
      fullRequest.id = `local-${Date.now()}`;
      setRequests((prev) => [fullRequest, ...prev]);
    }

    setToastNotification({
      id: Date.now().toString(),
      title: '🚨 Nueva Solicitud Registrada',
      message: `Código: ${fullRequest.code} en ${fullRequest.address}`,
      timestamp: new Date().toLocaleTimeString(),
      type: 'emergency',
      read: false,
      linkCode: fullRequest.code
    });

    return fullRequest;
  };

  // Handler: EDIT Help Request (Requester)
  const handleUpdateRequestData = async (requestId: string, updatedData: Partial<HelpRequest>) => {
    try {
      const ref = doc(db, 'requests', requestId);
      await updateDoc(ref, updatedData);
    } catch (e) {
      console.warn('Updated request locally:', e);
      setRequests(prev => prev.map(r => r.id === requestId ? { ...r, ...updatedData } : r));
    }
  };

  // Handler: DELETE / CANCEL Help Request (Requester)
  const handleDeleteRequest = async (requestId: string) => {
    try {
      const ref = doc(db, 'requests', requestId);
      await deleteDoc(ref);
    } catch (e) {
      console.warn('Deleted request locally:', e);
      setRequests(prev => prev.filter(r => r.id !== requestId));
    }
  };

  // Handler: Update Request Status & Gamification Points
  const handleUpdateRequestStatus = async (
    requestId: string, 
    status: HelpRequest['status'], 
    collaboratorOrChurchName?: string
  ) => {
    try {
      const targetRef = doc(db, 'requests', requestId);
      await updateDoc(targetRef, {
        status,
        assignedName: collaboratorOrChurchName || 'Colaborador RED',
        updatedAt: new Date().toISOString()
      });
    } catch (e) {
      setRequests((prev) =>
        prev.map((r) =>
          r.id === requestId
            ? { ...r, status, assignedName: collaboratorOrChurchName || 'Colaborador RED', updatedAt: new Date().toISOString() }
            : r
        )
      );
    }

    if (currentUserProfile && currentUserProfile.role === 'COLLABORATOR') {
      const updatedCol = {
        ...(currentUserProfile as CollaboratorProfile),
        points: (currentUserProfile as CollaboratorProfile).points + 100,
        completedRequestsCount: (currentUserProfile as CollaboratorProfile).completedRequestsCount + 1,
      };

      if (updatedCol.points >= 1000) updatedCol.level = 'Diamante';
      else if (updatedCol.points >= 750) updatedCol.level = 'Oro';
      else if (updatedCol.points >= 400) updatedCol.level = 'Plata';

      setCurrentUserProfile(updatedCol);
      setCollaborators(prev => prev.map(c => c.id === updatedCol.id ? updatedCol : c));
    }
  };

  // Handlers for SHELTER CRUD (Church / Admin)
  const handleCreateShelter = async (shelterData: Partial<Shelter>) => {
    const newShelter: Shelter = {
      name: shelterData.name || 'Albergue',
      address: shelterData.address || 'Ciudad',
      lat: shelterData.lat || 4.65,
      lng: shelterData.lng || -74.08,
      totalBeds: shelterData.totalBeds || 30,
      availableBeds: shelterData.availableBeds || 15,
      phone: shelterData.phone || '+57 300 000 0000',
      status: shelterData.status || 'DISPONIBLE',
      services: shelterData.services || ['Albergue', 'Comedor'],
      churchName: shelterData.churchName
    };

    try {
      await addDoc(collection(db, 'shelters'), newShelter);
    } catch (e) {
      setShelters(prev => [newShelter, ...prev]);
    }
  };

  const handleUpdateShelter = async (shelterId: string, updated: Partial<Shelter>) => {
    try {
      const targetRef = doc(db, 'shelters', shelterId);
      await updateDoc(targetRef, updated);
    } catch (e) {
      setShelters((prev) =>
        prev.map((s) => (s.id === shelterId ? { ...s, ...updated } : s))
      );
    }
  };

  const handleDeleteShelter = async (shelterId: string) => {
    try {
      const targetRef = doc(db, 'shelters', shelterId);
      await deleteDoc(targetRef);
    } catch (e) {
      setShelters(prev => prev.filter(s => s.id !== shelterId));
    }
  };

  // Handlers for ONLINE PRAYER MEETINGS CRUD
  const handleCreateOnlinePrayer = async (prayer: Partial<OnlinePrayer>) => {
    const newMeet: OnlinePrayer = {
      title: prayer.title || 'Reunión de Oración',
      description: prayer.description || '',
      date: prayer.date || new Date().toISOString().split('T')[0],
      startTime: prayer.startTime || '19:00',
      endTime: prayer.endTime || '20:00',
      churchName: prayer.churchName || 'Iglesia Aliada',
      meetUrl: prayer.meetUrl || 'https://meet.google.com/',
      status: 'EN_VIVO',
      participantCount: 1,
      createdAt: new Date().toISOString()
    };

    try {
      await addDoc(collection(db, 'online_prayers'), newMeet);
    } catch (e) {
      setOnlinePrayers((prev) => [newMeet, ...prev]);
    }
  };

  const handleDeleteOnlinePrayer = async (prayerId: string) => {
    try {
      const ref = doc(db, 'online_prayers', prayerId);
      await deleteDoc(ref);
    } catch (e) {
      setOnlinePrayers(prev => prev.filter(p => p.id !== prayerId));
    }
  };

  // Handlers for PRAYERS & NEWS
  const handleJoinPrayerCount = async (prayerId: string) => {
    try {
      const targetRef = doc(db, 'prayers', prayerId);
      const target = prayerRequests.find(p => p.id === prayerId);
      if (target) {
        await updateDoc(targetRef, {
          countPraying: (target.countPraying || 0) + 1
        });
      }
    } catch (e) {
      setPrayerRequests((prev) =>
        prev.map((p) => (p.id === prayerId ? { ...p, countPraying: p.countPraying + 1 } : p))
      );
    }
  };

  const handleSubmitPrayerRequest = async (title: string, reason: string, locationText: string) => {
    const newPrayer: PrayerRequest = {
      title,
      reason,
      locationText,
      countPraying: 1,
      countChurches: 1,
      urgent: false,
      createdAt: new Date().toISOString()
    };

    try {
      await addDoc(collection(db, 'prayers'), newPrayer);
    } catch (e) {
      setPrayerRequests((prev) => [newPrayer, ...prev]);
    }
  };

  const activeSheltersCount = shelters.filter(s => s.status === 'DISPONIBLE').length;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col selection:bg-red-500 selection:text-white">
      
      {/* Toast Notification Banner */}
      {toastNotification && (
        <div className="bg-[#D32F2F] text-white py-2.5 px-4 shadow-lg text-xs font-bold flex items-center justify-between animate-bounce z-50">
          <div className="flex items-center space-x-2">
            <span>{toastNotification.title}: {toastNotification.message}</span>
          </div>
          <button 
            onClick={() => setToastNotification(null)}
            className="text-white hover:underline text-[10px] uppercase font-black cursor-pointer"
          >
            Cerrar ✕
          </button>
        </div>
      )}

      {/* Main Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenStatusSearch={() => {
          setSearchInitialCode('');
          setStatusSearchOpen(true);
        }}
        onStartEmergencyRequest={() => setActiveTab('request-wizard')}
        userRole={userRole}
        currentUserProfile={currentUserProfile}
        onLogout={handleLogout}
        onOpenAuth={handleOpenAuth}
        livePrayerCount={onlinePrayers.filter(p => p.status === 'EN_VIVO').length}
      />

      {/* Main View Router */}
      <div className="flex-grow">
        
        {/* PUBLIC AUTH SCREEN */}
        {activeTab === 'auth' && (
          <AuthPage
            onLoginSuccess={handleLoginSuccess}
            onBackToPublic={() => setActiveTab('landing')}
            collaborators={collaborators}
            churches={churches}
            initialRole={authDefaultRole}
          />
        )}

        {/* PUBLIC REQUEster LANDING */}
        {activeTab === 'landing' && (
          <PublicHelpLanding
            onStartEmergencyHelp={() => setActiveTab('request-wizard')}
            onOpenStatusSearch={() => {
              setSearchInitialCode('');
              setStatusSearchOpen(true);
            }}
            onSelectRole={(role) => {
              if (role === 'CHURCH') handleOpenAuth('CHURCH');
              else handleOpenAuth('COLLABORATOR');
            }}
            onOpenMap={() => setActiveTab('map')}
            onOpenOnlinePrayer={() => setActiveTab('online-prayer')}
            stats={{
              totalRequests: requests.length,
              attendedRequests: requests.filter((r) => r.status === 'ATENDIDA').length,
              activeShelters: activeSheltersCount,
              activeChurches: churches.length || 18,
            }}
          />
        )}

        {activeTab === 'request-wizard' && (
          <HelpRequestWizard
            onSubmitRequest={handleSubmitNewRequest}
            onCancel={() => setActiveTab('landing')}
            onViewCreatedStatus={(code) => {
              setSearchInitialCode(code);
              setStatusSearchOpen(true);
            }}
          />
        )}

        {/* CHURCH PANEL */}
        {activeTab === 'iglesia' && (
          <IglesiaDashboard
            requests={requests}
            shelters={shelters}
            onlinePrayers={onlinePrayers}
            onUpdateRequestStatus={handleUpdateRequestStatus}
            onCreateShelter={handleCreateShelter}
            onUpdateShelter={handleUpdateShelter}
            onDeleteShelter={handleDeleteShelter}
            onCreateOnlinePrayer={handleCreateOnlinePrayer}
            onDeleteOnlinePrayer={handleDeleteOnlinePrayer}
          />
        )}

        {/* COLLABORATOR PANEL */}
        {activeTab === 'colaborador' && (
          <CollaboratorPanel
            requests={requests}
            onTakeRequest={(reqId, name) => handleUpdateRequestStatus(reqId, 'EN_ATENCION', name)}
            onOpenMap={() => setActiveTab('map')}
            onOpenRegisterModal={() => handleOpenAuth('COLLABORATOR')}
            onOpenChat={() => setActiveTab('chat')}
            currentUserProfile={currentUserProfile}
            badges={badges}
            collaborators={collaborators}
          />
        )}

        {activeTab === 'chat' && (
          <RealtimeChat
            currentUserProfile={currentUserProfile}
            onOpenRegisterModal={() => handleOpenAuth('COLLABORATOR')}
            chatRooms={chatRooms}
            initialMessages={chatMessages}
          />
        )}

        {activeTab === 'map' && (
          <InteractiveMap
            requests={requests}
            shelters={shelters}
            news={news}
          />
        )}

        {activeTab === 'online-prayer' && (
          <OnlinePrayerMeetings
            onlinePrayers={onlinePrayers}
            prayerRequests={prayerRequests}
            onJoinPrayerCount={handleJoinPrayerCount}
            onSubmitPrayerRequest={handleSubmitPrayerRequest}
          />
        )}

        {activeTab === 'albergues' && (
          <PuntosDeAyuda
            shelters={shelters}
            onOpenMap={() => setActiveTab('map')}
          />
        )}

        {activeTab === 'noticias' && (
          <NewsAndAlerts
            news={news}
            onOpenMap={() => setActiveTab('map')}
          />
        )}

      </div>

      {/* Status Lookup Search Modal with Edit & Delete for Requesters */}
      <RequestStatusTrackerModal
        isOpen={statusSearchOpen}
        onClose={() => setStatusSearchOpen(false)}
        requests={requests}
        initialCode={searchInitialCode}
        onRequestUpdated={handleUpdateRequestData}
        onRequestDeleted={handleDeleteRequest}
      />

    </div>
  );
}

export default App;
