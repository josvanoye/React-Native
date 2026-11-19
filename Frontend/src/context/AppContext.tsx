/**
 * AppContext — API que usan las pantallas nuevas del equipo.
 * Proporciona: currentUser, requests, notifications, addRequest, advanceStatus, markRead
 */
import { createContext, ReactNode, useContext, useState } from 'react';
import {
  AppRequest,
  AppNotification,
  DocType,
  SAMPLE_REQUESTS,
  SAMPLE_NOTIFICATIONS,
  STUDENT_USER,
  UserProfile,
  RequestStatus,
} from '@/data/mock';

type AppContextType = {
  currentUser: UserProfile;
  requests: AppRequest[];
  notifications: AppNotification[];
  unreadCount: number;
  addRequest: (documentType: string, copies: number) => void;
  advanceStatus: (id: string, observations?: string) => void;
  markAllRead: () => void;
};

const AppContext = createContext<AppContextType | null>(null);

const STATUS_ORDER: RequestStatus[] = ['solicitud', 'preparacion', 'listo', 'entregado'];

function today() {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [requests, setRequests] = useState<AppRequest[]>(SAMPLE_REQUESTS);
  const [notifications, setNotifications] = useState<AppNotification[]>(SAMPLE_NOTIFICATIONS);

  const unreadCount = notifications.filter(n => !n.read).length;

  function addRequest(documentType: string, copies: number) {
    const id = `REQ-${new Date().getFullYear()}-${String(requests.length + 1).padStart(3, '0')}`;
    const nueva: AppRequest = {
      id,
      studentName: STUDENT_USER.name,
      studentId: STUDENT_USER.studentId,
      career: STUDENT_USER.career,
      semester: STUDENT_USER.semester,
      email: STUDENT_USER.email,
      documentType,
      copies,
      status: 'solicitud',
      createdAt: today(),
      observations: '',
    };
    setRequests(prev => [nueva, ...prev]);
    setNotifications(prev => [
      { id: `n${Date.now()}`, title: 'Solicitud recibida', body: `Tu solicitud de ${documentType} fue recibida.`, time: 'Ahora', read: false, requestId: id },
      ...prev,
    ]);
  }

  function advanceStatus(id: string, observations?: string) {
    setRequests(prev =>
      prev.map(r => {
        if (r.id !== id) return r;
        const next = STATUS_ORDER[STATUS_ORDER.indexOf(r.status) + 1];
        return next ? { ...r, status: next, observations: observations ?? r.observations } : r;
      })
    );
  }

  function markAllRead() {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }

  return (
    <AppContext.Provider value={{ currentUser: STUDENT_USER, requests, notifications, unreadCount, addRequest, advanceStatus, markAllRead }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp debe usarse dentro de AppProvider');
  return ctx;
}
