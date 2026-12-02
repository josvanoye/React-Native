// AppContext — estado global de la app.
// Ahora carga solicitudes y avisos del backend real usando el token del usuario.
// El diseño de las pantallas no cambia: siguen usando useApp() exactamente igual.
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';

import { Aviso, EstadoSolicitud, Solicitud } from '@/data/datos';
import { API_URL } from '@/services/auth-api';
import { useAuth } from './auth-context';

// ─── Tipos ───────────────────────────────────────────────────────────────────

type AppContextType = {
  // Solicitudes (alumnos ven las suyas; admins ven todas)
  solicitudes: Solicitud[];
  cargandoSolicitudes: boolean;
  recargarSolicitudes: () => void;

  // Avisos (solo alumnos)
  avisos: Aviso[];
  noLeidos: number;
  marcarAvisosLeidos: () => void;

  // Crear solicitud (alumno): llama al backend y recarga
  crearSolicitud: (documentoId: number, copias: number) => Promise<{ folio: string; referencia: string; monto: number; fecha_limite: string }>;

  // Avanzar estado (admin): llama al backend y recarga
  avanzarEstado: (solicitudId: string, observaciones?: string) => Promise<void>;
};

// ─── Helpers de fetch ─────────────────────────────────────────────────────────

async function apiFetch<T>(path: string, token: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new Error(`No se pudo conectar con el servidor (${API_URL}).`);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error((data as { error?: string })?.error ?? 'Error del servidor');
  return data as T;
}

// ─── Mapeadores de respuesta del backend ──────────────────────────────────────

// Mapea el estatus_id del backend a los estados que usa el frontend
const MAPA_ESTADO: Record<number, EstadoSolicitud> = {
  1: 'solicitud',
  2: 'solicitud',   // ficha generada → sigue en "solicitud" para el alumno
  3: 'solicitud',   // pago en banco
  4: 'preparacion', // pago validado
  5: 'preparacion', // en preparación
  6: 'listo',
  7: 'entregado',
  8: 'entregado',   // cancelada
  9: 'solicitud',   // pago rechazado
};

function formatFecha(fecha: string | Date): string {
  const d = new Date(fecha);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

// Respuesta de GET /api/solicitudes (alumno) y GET /api/admin/solicitudes (admin)
interface RawSolicitud {
  id: number;
  folio: string;
  documento: string;
  copias: number;
  importe_total: number;
  estatus_id: number;
  estatus: string;
  fecha_solicitud: string;
  referencia?: string | null;
  monto?: number | null;
  fecha_limite?: string | null;
  // Campos de alumno
  nombre?: string;
  matricula?: string;
  carrera?: string;
  cuatrimestre?: number;
  correo?: string;
  // Campos de admin
  alumno?: string;
  pago_validado?: number | null;
}

function mapSolicitud(r: RawSolicitud): Solicitud {
  return {
    id: r.folio,
    nombreAlumno: r.nombre ?? r.alumno ?? '',
    matricula: r.matricula ?? '',
    carrera: r.carrera ?? '',
    cuatrimestre: r.cuatrimestre ? `${r.cuatrimestre}°` : '',
    correo: r.correo ?? '',
    documento: r.documento,
    copias: r.copias,
    estado: MAPA_ESTADO[r.estatus_id] ?? 'solicitud',
    estatusId: r.estatus_id,
    fecha: formatFecha(r.fecha_solicitud),
    observaciones: '',
    monto: r.monto ?? r.importe_total,
    referenciaPago: r.referencia ?? undefined,
    fechaLimitePago: r.fecha_limite ?? undefined,
  };
}

// Respuesta de GET /api/notificaciones
interface RawAviso {
  id: number;
  solicitud_id: number;
  folio: string;
  titulo: string;
  mensaje: string;
  leido: boolean;
  fecha: string;
}

function formatTiempo(fecha: string): string {
  const diff = Date.now() - new Date(fecha).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Ahora';
  if (mins < 60) return `Hace ${mins} min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `Hace ${hrs} h`;
  const dias = Math.floor(hrs / 24);
  if (dias < 7) return `Hace ${dias} día${dias > 1 ? 's' : ''}`;
  return `Hace ${Math.floor(dias / 7)} sem`;
}

function mapAviso(r: RawAviso): Aviso {
  return {
    id: String(r.id),
    titulo: r.titulo,
    texto: r.mensaje,
    hora: formatTiempo(r.fecha),
    leido: r.leido,
    solicitudId: r.folio,
  };
}

// ─── Contexto ─────────────────────────────────────────────────────────────────

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const { sesion, usuario } = useAuth();
  const token = sesion?.token ?? '';

  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [cargandoSolicitudes, setCargandoSolicitudes] = useState(false);
  const [avisos, setAvisos] = useState<Aviso[]>([]);

  const noLeidos = avisos.filter(a => !a.leido).length;

  // ── Cargar solicitudes ────────────────────────────────────────────────────
  const recargarSolicitudes = useCallback(() => {
    if (!token || !usuario) return;
    setCargandoSolicitudes(true);
    const ruta = usuario.rol === 'admin' ? '/api/admin/solicitudes' : '/api/solicitudes';
    apiFetch<RawSolicitud[]>(ruta, token)
      .then(data => setSolicitudes(data.map(mapSolicitud)))
      .catch(() => {/* silencioso: se muestra lista vacía */ })
      .finally(() => setCargandoSolicitudes(false));
  }, [token, usuario]);

  // ── Cargar avisos (solo alumno) ───────────────────────────────────────────
  const recargarAvisos = useCallback(() => {
    if (!token || usuario?.rol !== 'alumno') return;
    apiFetch<RawAviso[]>('/api/notificaciones', token)
      .then(data => setAvisos(data.map(mapAviso)))
      .catch(() => { });
  }, [token, usuario]);

  // Cargar al iniciar sesión y cuando cambie el token
  useEffect(() => {
    if (!token || !usuario) {
      setSolicitudes([]);
      setAvisos([]);
      return;
    }
    recargarSolicitudes();
    if (usuario.rol === 'alumno') recargarAvisos();
  }, [token, usuario]);

  // ── Crear solicitud (alumno) ──────────────────────────────────────────────
  async function crearSolicitud(documentoId: number, copias: number) {
    const result = await apiFetch<{ folio: string; referencia: string; monto: number; fecha_limite: string }>(
      '/api/solicitudes',
      token,
      { method: 'POST', body: JSON.stringify({ documento_id: documentoId, copias }) }
    );
    // Recarga para que el alumno vea su nueva solicitud inmediatamente
    recargarSolicitudes();
    return result;
  }

  // ── Avanzar estado (admin) ────────────────────────────────────────────────
  async function avanzarEstado(solicitudId: string, _observaciones?: string) {
    // solicitudId es el folio (REQ-2026-001), necesitamos el id numérico
    const sol = solicitudes.find(s => s.id === solicitudId);
    if (!sol) return;
    const numericId = parseInt(solicitudId.split('-').pop() ?? '0', 10);
    if (!numericId) return;

    // Elegir la ruta correcta según el estatus real del backend:
    //   1 = Solicitud enviada   → validar-pago (marca como recibida y válida)
    //   2 = Ficha generada      → validar-pago (admin confirma que se pagó)
    //   3 = Pago en banco       → validar-pago (mismo caso)
    //   4+ = Pago validado, etc → avanzar (flujo normal)
    const estatusId = sol.estatusId ?? 1;
    const ruta = estatusId <= 3
      ? `/api/admin/solicitudes/${numericId}/validar-pago`
      : `/api/admin/solicitudes/${numericId}/avanzar`;

    await apiFetch(ruta, token, { method: 'PATCH' });
    recargarSolicitudes();
  }

  // ── Marcar avisos como leídos ─────────────────────────────────────────────
  async function marcarAvisosLeidos() {
    setAvisos(prev => prev.map(a => ({ ...a, leido: true })));
    if (token && usuario?.rol === 'alumno') {
      await apiFetch('/api/notificaciones/leidas', token, { method: 'PATCH' }).catch(() => { });
    }
  }

  return (
    <AppContext.Provider value={{
      solicitudes, cargandoSolicitudes, recargarSolicitudes,
      avisos, noLeidos, marcarAvisosLeidos,
      crearSolicitud, avanzarEstado,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp debe usarse dentro de AppProvider');
  return ctx;
}
