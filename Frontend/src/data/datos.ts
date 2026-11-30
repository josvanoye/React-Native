// Los 4 pasos por los que pasa una solicitud, en orden
export const ORDEN_ESTADOS = [
  'solicitud',
  'preparacion',
  'listo',
  'entregado',
] as const;

export type EstadoSolicitud = (typeof ORDEN_ESTADOS)[number];

export type DocumentoTipo = {
  id: string;
  nombre: string;
  descripcion: string;
  costo: number;
  dias: number;
  emoji: string;
};

export type Solicitud = {
  id: string;
  nombreAlumno: string;
  matricula: string;
  carrera: string;
  cuatrimestre: string;
  correo: string;
  documento: string;
  copias: number;
  estado: EstadoSolicitud;
  /** estatus_id numérico real del backend (1-9), para decidir qué ruta llamar al avanzar */
  estatusId?: number;
  fecha: string;
  observaciones: string;
  // Datos de la ficha de pago
  monto?: number;
  referenciaPago?: string;
  fechaLimitePago?: string;
};

export type Aviso = {
  id: string;
  titulo: string;
  texto: string;
  hora: string;
  leido: boolean;
  solicitudId?: string;
};

export const ALUMNO = {
  nombre: 'Sofía Ramírez Acuña',
  matricula: '20240312',
  carrera: 'Ingeniería en Tecnologías de la Información e Innovación Digital',
  cuatrimestre: '6°',
  correo: '20240312@upv.edu.mx',
  telefono: '+52 (834) 123 4567',
};

// Formato de la matrícula: año de ingreso (2 dígitos) + 30 + tres números. Ej. 2530005
export const PATRON_MATRICULA = /^\d{2}30\d{3}$/;

// Carreras que aparecen en el registro
export const CARRERAS = [
  'Ingeniería en Manufactura Avanzada',
  'Ingeniería en Sistemas Automotrices',
  'Ingeniería en Tecnologías de la Información e Innovación Digital',
  'Ingeniería Mecatrónica',
  'Licenciatura en Administración',
  'Licenciatura en Comercio Internacional y Aduanas (BIS)',
];

// Del 1° al 10° cuatrimestre
export const CUATRIMESTRES = Array.from({ length: 10 }, (_, i) => `${i + 1}°`);

// Etiqueta larga (para la línea de tiempo y los filtros)
export const ETIQUETAS_ESTADO: Record<EstadoSolicitud, string> = {
  solicitud: 'Solicitud enviada',
  preparacion: 'En preparación',
  listo: 'Listo para recoger',
  entregado: 'Entregado',
};

// Etiqueta corta (para la insignia de color)
export const ETIQUETAS_CORTAS: Record<EstadoSolicitud, string> = {
  solicitud: 'Solicitud',
  preparacion: 'En preparación',
  listo: 'Listo',
  entregado: 'Entregado',
};

export const DOCUMENTOS: DocumentoTipo[] = [
  {
    id: 'historial',
    nombre: 'Historial académico',
    descripcion: 'Registro oficial de materias y calificaciones de tu trayectoria escolar.',
    costo: 100,
    dias: 5,
    emoji: '📋',
  },
  {
    id: 'kardex',
    nombre: 'Kardex',
    descripcion: 'Resumen oficial de calificaciones por materia y período académico.',
    costo: 180,
    dias: 3,
    emoji: '📊',
  },
  {
    id: 'constancia',
    nombre: 'Constancia de estudios',
    descripcion: 'Documento que acredita tu condición de estudiante activo.',
    costo: 120,
    dias: 2,
    emoji: '📄',
  },
  {
    id: 'certificado',
    nombre: 'Certificado de estudios',
    descripcion: 'Documento oficial que acredita los estudios cursados y concluidos.',
    costo: 450,
    dias: 5,
    emoji: '🎓',
  },
  {
    id: 'credencial',
    nombre: 'Credencial',
    descripcion: 'Identificación institucional vigente para estudiantes.',
    costo: 180,
    dias: 3,
    emoji: '🪪',
  },
];

// Color de cada documento (fondo del ícono y color de la franja)
export const DOC_ACENTOS: Record<string, { fondo: string; color: string }> = {
  historial: { fondo: '#F3E8FF', color: '#7C3AED' },
  kardex: { fondo: '#CCFBF1', color: '#0D9488' },
  constancia: { fondo: '#DCFCE7', color: '#16A34A' },
  certificado: { fondo: '#FFEDD5', color: '#F97316' },
  credencial: { fondo: '#FEF9C3', color: '#CA8A04' },
};

// Busca el documento por su nombre (las solicitudes guardan el nombre, no el id)
export function buscarDocumento(nombre: string) {
  return DOCUMENTOS.find(d => d.nombre === nombre);
}

export const SOLICITUDES_INICIALES: Solicitud[] = [
  {
    id: 'REQ-2026-001', nombreAlumno: ALUMNO.nombre, matricula: ALUMNO.matricula,
    carrera: ALUMNO.carrera, cuatrimestre: ALUMNO.cuatrimestre, correo: ALUMNO.correo,
    documento: 'Kardex', copias: 1, estado: 'preparacion', fecha: '08/11/2026',
    observaciones: 'En firma de dirección',
    monto: 180, referenciaPago: 'UPV-20240312-001', fechaLimitePago: '13/11/2026',
  },
  {
    id: 'REQ-2026-002', nombreAlumno: 'Marco Antonio Vega', matricula: '2430128',
    carrera: 'Licenciatura en Administración', cuatrimestre: '4°', correo: '2430128@upv.edu.mx',
    documento: 'Constancia de estudios', copias: 2, estado: 'solicitud', fecha: '09/11/2026',
    observaciones: '',
    monto: 240, referenciaPago: 'UPV-2430128-002', fechaLimitePago: '14/11/2026',
  },
  {
    id: 'REQ-2026-003', nombreAlumno: 'Valentina Cruz Morales', matricula: '2230841',
    carrera: 'Licenciatura en Comercio Internacional y Aduanas (BIS)', cuatrimestre: '8°', correo: '2230841@upv.edu.mx',
    documento: 'Historial académico', copias: 1, estado: 'solicitud', fecha: '10/11/2026',
    observaciones: '',
    monto: 100, referenciaPago: 'UPV-2230841-003', fechaLimitePago: '15/11/2026',
  },
  {
    id: 'REQ-2026-004', nombreAlumno: 'Luis Hernández Pérez', matricula: '2130654',
    carrera: 'Ingeniería Mecatrónica', cuatrimestre: '9°', correo: '2130654@upv.edu.mx',
    documento: 'Certificado de estudios', copias: 1, estado: 'listo', fecha: '07/11/2026',
    observaciones: '',
    monto: 450, referenciaPago: 'UPV-2130654-004', fechaLimitePago: '12/11/2026',
  },
  {
    id: 'REQ-2026-005', nombreAlumno: ALUMNO.nombre, matricula: ALUMNO.matricula,
    carrera: ALUMNO.carrera, cuatrimestre: ALUMNO.cuatrimestre, correo: ALUMNO.correo,
    documento: 'Constancia de estudios', copias: 1, estado: 'entregado', fecha: '28/10/2026',
    observaciones: '',
    monto: 120, referenciaPago: 'UPV-20240312-005', fechaLimitePago: '02/11/2026',
  },
  {
    id: 'REQ-2026-006', nombreAlumno: ALUMNO.nombre, matricula: ALUMNO.matricula,
    carrera: ALUMNO.carrera, cuatrimestre: ALUMNO.cuatrimestre, correo: ALUMNO.correo,
    documento: 'Historial académico', copias: 1, estado: 'solicitud', fecha: '12/11/2026',
    observaciones: '',
    monto: 100, referenciaPago: 'UPV-20240312-006', fechaLimitePago: '17/11/2026',
  },
  {
    id: 'REQ-2026-007', nombreAlumno: ALUMNO.nombre, matricula: ALUMNO.matricula,
    carrera: ALUMNO.carrera, cuatrimestre: ALUMNO.cuatrimestre, correo: ALUMNO.correo,
    documento: 'Certificado de estudios', copias: 1, estado: 'listo', fecha: '11/11/2026',
    observaciones: '',
    monto: 450, referenciaPago: 'UPV-20240312-007', fechaLimitePago: '16/11/2026',
  },
  {
    id: 'REQ-2026-008', nombreAlumno: ALUMNO.nombre, matricula: ALUMNO.matricula,
    carrera: ALUMNO.carrera, cuatrimestre: ALUMNO.cuatrimestre, correo: ALUMNO.correo,
    documento: 'Credencial', copias: 1, estado: 'preparacion', fecha: '10/11/2026',
    observaciones: '',
    monto: 180, referenciaPago: 'UPV-20240312-008', fechaLimitePago: '15/11/2026',
  },
];

export const AVISOS_INICIALES: Aviso[] = [
  {
    id: 'n1',
    titulo: 'Solicitud recibida',
    texto: 'Tu solicitud de Kardex fue recibida y está en preparación.',
    hora: 'Hace 2 horas',
    leido: false,
    solicitudId: 'REQ-2026-001',
  },
  {
    id: 'n2',
    titulo: 'Documento listo',
    texto: 'Tu Certificado de estudios está listo. Pasa por ventanilla 3.',
    hora: 'Hace 1 día',
    leido: false,
    solicitudId: 'REQ-2026-007',
  },
  {
    id: 'n3',
    titulo: 'Documento entregado',
    texto: 'Tu Constancia de estudios fue entregada. ¡Que te vaya bien!',
    hora: 'Hace 1 sem',
    leido: true,
    solicitudId: 'REQ-2026-005',
  },
];

export const USUARIOS_PRUEBA = {
  alumno: { cuenta: '20240312', password: 'Alumno123' },
  admin: { cuenta: 'ana.gonzalez@uni.edu.mx', password: 'Admin123' },
};
