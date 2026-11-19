import { Router } from "express";
import connection from "../database/connection";

const router = Router();

// GET /api/database — Verifica que la conexión a MySQL está activa
router.get("/", async (req, res) => {
  try {
    // "SELECT 1" forma más simple de probar que la BD responde
    const [resultado] = await connection.query("SELECT 1");

    res.json({
      conectado: true,
      resultado,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      conectado: false,
      mensaje: "No se pudo conectar a MySQL",
    });
  }
});

export default router;
