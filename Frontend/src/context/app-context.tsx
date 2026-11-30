import { createContext, ReactNode, useContext, useState } from 'react';

import { useAuth } from '@/context/auth-context';
import {
  ALUMNO,
  AVISOS_INICIALES,
  Aviso,
  DocumentoTipo,
  ETIQUETAS_ESTADO,
  ORDEN_ESTADOS,
  Solicitud,
  SOLICITUDES_INICIALES,
} from '@/data/datos';

type AppContextType = {
  solicitudes: Solicitud[];
  avisos: Aviso[];
  noLeidos: number;
  // Ahora regresa la solicitud creada para poder mostrar su ficha de pago
  crearSolicitud: (doc: DocumentoTipo, copias: number) => Solicitud;
  avanzarEstado: (id: string, observaciones?: string) => void;
  marcarAvisosLeidos: () => void;
};

const AppContext = createContext<AppContextType | null>(null);

// Convierte una fecha a texto dd/mm/aaaa
function formatoFecha(d: Date) {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getFullYear()}`;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const { usuario } = useAuth();
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>(SOLICITUDES_INICIALES);
  const [avisos, setAvisos] = useState<Aviso[]>(AVISOS_INICIALES);

  const noLeidos = avisos.filter(a => !a.leido).length;

  function crearSolicitud(doc: DocumentoTipo, copias: number) {
    const hoy = new Date();
    const numero = solicitudes.length + 1;
    const matricula = usuario?.matricula || ALUMNO.matricula;
    const id = `REQ-${hoy.getFullYear()}-${String(numero).padStart(3, '0')}`;

    // La fecha límite de pago es 5 días después de solicitar
    const limite = new Date(hoy);
    limite.setDate(limite.getDate() + 5);

    const nueva: Solicitud = {
      id,
      nombreAlumno: usuario?.nombre || ALUMNO.nombre,
      matricula,
      carrera: ALUMNO.carrera,
      cuatrimestre: ALUMNO.cuatrimestre,
      correo: usuario?.correo || ALUMNO.correo,
      documento: doc.nombre,
      copias,
      estado: 'solicitud',
      fecha: formatoFecha(hoy),
      observaciones: '',
      monto: doc.costo * copias,
      referenciaPago: `UPV-${matricula}-${String(numero).padStart(3, '0')}`,
      fechaLimitePago: formatoFecha(limite),
    };
    setSolicitudes(prev => [...prev, nueva]);
    setAvisos(prev => [
      { id: `n${Date.now()}`, titulo: 'Solicitud enviada', texto: `Tu solicitud de ${doc.nombre} fue recibida y está en proceso.`, hora: 'Ahora', leido: false, solicitudId: id },
      ...prev,
    ]);
    return nueva;
  }

  function avanzarEstado(id: string, observaciones?: string) {
    const sol = solicitudes.find(s => s.id === id);
    if (!sol) return;
    const siguiente = ORDEN_ESTADOS[ORDEN_ESTADOS.indexOf(sol.estado) + 1];
    if (!siguiente) return;
    setSolicitudes(prev =>
      prev.map(s => (s.id === id ? { ...s, estado: siguiente, observaciones: observaciones ?? s.observaciones } : s)),
    );
    setAvisos(prev => [
      { id: `n${Date.now()}`, titulo: ETIQUETAS_ESTADO[siguiente], texto: `Estado actualizado: ${ETIQUETAS_ESTADO[siguiente]} para ${sol.documento}.`, hora: 'Ahora', leido: false, solicitudId: id },
      ...prev,
    ]);
  }

  function marcarAvisosLeidos() {
    setAvisos(prev => prev.map(a => ({ ...a, leido: true })));
  }

  return (
    <AppContext.Provider value={{ solicitudes, avisos, noLeidos, crearSolicitud, avanzarEstado, marcarAvisosLeidos }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp debe usarse dentro de AppProvider');
  return ctx;
}
