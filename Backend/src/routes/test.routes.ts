import { Router } from "express";

const router = Router();

// GET /api/test — Solo verifica que el servidor está corriendo y responde
router.get("/", (req, res) => {
  res.json({
    mensaje: "El backend funciona correctamente",
  });
});

export default router;
