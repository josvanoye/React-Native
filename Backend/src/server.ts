import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(__dirname, "../.env") });

import cors from "cors";
import express from "express";
import authRoutes from "./routes/auth.routes";
import databaseRoutes from "./routes/database.routes";
import testRoutes from "./routes/test.routes";
import adminRoutes from "./routes/admin.routes";

import documentosRoutes from "./routes/documentos.routes";
import solicitudesRoutes from "./routes/solicitudes.routes";

import notificacionesRoutes from "./routes/notificaciones.routes";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// permite que el frontend se conecte desde otro origen
app.use(cors());
// permite leer el body de las peticiones en formato JSON
app.use(express.json());

// Ruta raíz y healthcheck para plataformas cloud (Render, Railway, etc.)
app.get("/", (_req, res) => {
  res.json({ ok: true, service: "polidoc-backend" });
});
app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

// Rutas disponibles
app.use("/api/auth", authRoutes);                   // POST /api/auth/register  y  /api/auth/login
app.use("/api/test", testRoutes);                   // GET  /api/test  → comprueba que el servidor responde
app.use("/api/database", databaseRoutes);           // GET  /api/database  → comprueba la conexión a MySQL
app.use("/api/documentos", documentosRoutes);       // Rutas de documentos
app.use("/api/solicitudes", solicitudesRoutes);     // Rutas de solicitudes
app.use("/api/admin", adminRoutes);                 // Rutas de administración
app.use("/api/notificaciones", notificacionesRoutes); // Rutas de notificaciones

// "0.0.0.0" acepta conexiones desde cualquier IP (necesario para Expo y despliegue en la nube)
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Servidor funcionando en puerto ${PORT}`);
});
