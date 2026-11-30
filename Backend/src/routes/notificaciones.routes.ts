// notificaciones.routes.ts — avisos del alumno basados en la tabla seguimiento.
// El estudiante_id ya viene del token JWT (soloAlumno), no del query param.
import { Request, Response, Router } from "express";
import { RowDataPacket } from "mysql2";

import connection from "../database/connection";
import { soloAlumno } from "../middleware/auth.middleware";

interface FilaAviso extends RowDataPacket {
  id: number;
  solicitud_id: number;
  folio: string;
  documento: string;
  estatus_id: number;
  leido: number;
  fecha_cambio: Date;
}

interface FilaContador extends RowDataPacket {
  total: number;
}

// Texto de cada aviso según el nuevo estatus
const TEXTOS: Record<number, { titulo: string; mensaje: (doc: string) => string }> = {
  2: { titulo: "Ficha generada",      mensaje: (d) => `Se generó tu ficha de pago de ${d}.` },
  3: { titulo: "Pago en revisión",    mensaje: (d) => `Recibimos tu pago de ${d} y se está revisando.` },
  4: { titulo: "Pago validado",       mensaje: (d) => `Tu pago de ${d} fue validado.` },
  5: { titulo: "En preparación",      mensaje: (d) => `Tu ${d} se está preparando.` },
  6: { titulo: "Listo para recoger",  mensaje: (d) => `Tu ${d} está listo. Pasa por él a Servicios Escolares.` },
  7: { titulo: "Entregado",           mensaje: (d) => `Tu ${d} fue entregado.` },
  8: { titulo: "Solicitud cancelada", mensaje: (d) => `Tu solicitud de ${d} fue cancelada.` },
  9: { titulo: "Pago rechazado",      mensaje: (d) => `Tu pago de ${d} fue rechazado. Acude a Servicios Escolares.` },
};

const router = Router();

// Todas las rutas requieren sesión de alumno
router.use(soloAlumno);

// GET /api/notificaciones — lista avisos del alumno autenticado
router.get("/", async (req: Request, res: Response) => {
  const estudianteId = req.usuario!.id;
  try {
    const [filas] = await connection.query<FilaAviso[]>(
      `SELECT sg.id, sg.solicitud_id, s.folio, d.nombre AS documento,
              sg.estatus_id, sg.leido, sg.fecha_cambio
       FROM seguimiento sg
       JOIN solicitudes s ON s.id = sg.solicitud_id
       JOIN documentos d  ON d.id = s.documento_id
       WHERE s.estudiante_id = ? AND sg.estatus_id <> 1
       ORDER BY sg.fecha_cambio DESC, sg.id DESC`,
      [estudianteId]
    );

    const avisos = filas.map((f) => {
      const texto = TEXTOS[f.estatus_id];
      return {
        id: f.id,
        solicitud_id: f.solicitud_id,
        folio: f.folio,
        estatus_id: f.estatus_id,
        titulo: texto ? texto.titulo : "Estado actualizado",
        mensaje: texto ? texto.mensaje(f.documento) : `Tu solicitud de ${f.documento} cambió de estado.`,
        leido: f.leido === 1,
        fecha: f.fecha_cambio,
      };
    });
    res.json(avisos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// GET /api/notificaciones/contador — no leídas del alumno autenticado
router.get("/contador", async (req: Request, res: Response) => {
  const estudianteId = req.usuario!.id;
  try {
    const [filas] = await connection.query<FilaContador[]>(
      `SELECT COUNT(*) AS total
       FROM seguimiento sg
       JOIN solicitudes s ON s.id = sg.solicitud_id
       WHERE s.estudiante_id = ? AND sg.leido = 0 AND sg.estatus_id <> 1`,
      [estudianteId]
    );
    res.json({ no_leidas: Number(filas[0].total) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// PATCH /api/notificaciones/leidas — marca todas las del alumno autenticado como leídas
router.patch("/leidas", async (req: Request, res: Response) => {
  const estudianteId = req.usuario!.id;
  try {
    await connection.query(
      `UPDATE seguimiento sg
       JOIN solicitudes s ON s.id = sg.solicitud_id
       SET sg.leido = 1
       WHERE s.estudiante_id = ? AND sg.leido = 0`,
      [estudianteId]
    );
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

export default router;
