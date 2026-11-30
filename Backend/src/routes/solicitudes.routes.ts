// solicitudes.routes.ts — rutas del alumno para crear y consultar sus solicitudes.
// El estudiante_id ya NO viene del body: se toma del token JWT (req.usuario.id).
import { Request, Response, Router } from "express";
import { ResultSetHeader, RowDataPacket } from "mysql2";

import connection from "../database/connection";
import { soloAlumno } from "../middleware/auth.middleware";
import { calcularImporte } from "../utils/calcularImporte";

const MAX_COPIAS = 3;

interface EstudianteMatricula extends RowDataPacket {
  id: number;
  matricula: string;
}

interface DocumentoCosto extends RowDataPacket {
  id: number;
  costo: number;
}

// Fila de solicitud que devuelve el GET para el alumno
interface FilaSolicitudAlumno extends RowDataPacket {
  id: number;
  folio: string;
  documento: string;
  copias: number;
  importe_total: number;
  estatus_id: number;
  estatus: string;
  fecha_solicitud: Date;
  referencia: string | null;
  monto: number | null;
  fecha_limite: string | null;
  carrera: string;
  cuatrimestre: number;
  correo: string;
  nombre: string;
  matricula: string;
}

const router = Router();

// Todas las rutas de este archivo requieren sesión de alumno
router.use(soloAlumno);

// GET /api/solicitudes — lista las solicitudes del alumno autenticado
router.get("/", async (req: Request, res: Response) => {
  const estudianteId = req.usuario!.id;
  try {
    const [filas] = await connection.query<FilaSolicitudAlumno[]>(
      `SELECT s.id, s.folio, d.nombre AS documento, s.copias,
              s.importe_total, s.estatus_id, e.nombre AS estatus,
              s.fecha_solicitud,
              f.referencia, f.monto,
              DATE_FORMAT(f.fecha_limite, '%Y-%m-%d') AS fecha_limite,
              est.carrera, est.cuatrimestre, est.correo_institucional AS correo,
              est.nombre_completo AS nombre, est.matricula
       FROM solicitudes s
       JOIN documentos d ON d.id = s.documento_id
       JOIN estatus e ON e.id = s.estatus_id
       JOIN estudiantes est ON est.id = s.estudiante_id
       LEFT JOIN fichas_pago f ON f.solicitud_id = s.id
       WHERE s.estudiante_id = ?
       ORDER BY s.fecha_solicitud DESC`,
      [estudianteId]
    );
    res.json(filas);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error al consultar las solicitudes" });
  }
});

// POST /api/solicitudes — crea la solicitud, ficha de pago y línea de tiempo
router.post("/", async (req: Request, res: Response) => {
  // estudiante_id viene del token, no del body (seguridad)
  const estudianteId = req.usuario!.id;
  const { documento_id, copias } = (req.body ?? {}) as { documento_id?: number; copias?: number };

  if (!Number.isInteger(documento_id) || !Number.isInteger(copias) || (copias as number) < 1) {
    res.status(400).json({ error: "Datos inválidos" });
    return;
  }
  if ((copias as number) > MAX_COPIAS) {
    res.status(400).json({ error: `Máximo ${MAX_COPIAS} copias por documento` });
    return;
  }

  const conn = await connection.getConnection();
  try {
    await conn.beginTransaction();

    const [estudiantes] = await conn.query<EstudianteMatricula[]>(
      "SELECT id, matricula FROM estudiantes WHERE id = ?",
      [estudianteId]
    );
    if (estudiantes.length === 0) {
      await conn.rollback();
      res.status(404).json({ error: "Estudiante no encontrado" });
      return;
    }

    const [docs] = await conn.query<DocumentoCosto[]>(
      "SELECT id, costo FROM documentos WHERE id = ? AND disponible = 1",
      [documento_id]
    );
    if (docs.length === 0) {
      await conn.rollback();
      res.status(404).json({ error: "Documento no encontrado" });
      return;
    }

    const costo = Number(docs[0].costo);
    const importe = calcularImporte(costo, copias as number);

    const [r] = await conn.query<ResultSetHeader>(
      `INSERT INTO solicitudes
       (folio, estudiante_id, documento_id, copias, costo_documento, importe_total, estatus_id)
       VALUES (?, ?, ?, ?, ?, ?, 2)`,
      [`TMP-${Date.now()}`, estudianteId, documento_id, copias, costo, importe]
    );
    const id = r.insertId;
    const folio = `REQ-${new Date().getFullYear()}-${String(id).padStart(3, "0")}`;
    await conn.query("UPDATE solicitudes SET folio = ? WHERE id = ?", [folio, id]);

    const referencia = `UPV-${estudiantes[0].matricula}-${String(id).padStart(3, "0")}`;
    const hoy = new Date();
    hoy.setDate(hoy.getDate() + 5);
    const limite = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
    await conn.query(
      "INSERT INTO fichas_pago (solicitud_id, referencia, monto, fecha_limite) VALUES (?, ?, ?, ?)",
      [id, referencia, importe, limite]
    );

    await conn.query(
      "INSERT INTO seguimiento (solicitud_id, estatus_id) VALUES (?, 1), (?, 2)",
      [id, id]
    );

    await conn.commit();
    res.status(201).json({ folio, referencia, monto: importe, fecha_limite: limite });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: "Error en el servidor" });
  } finally {
    conn.release();
  }
});

export default router;
