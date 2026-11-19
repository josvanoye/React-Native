import bcrypt from "bcryptjs";
import { Router } from "express";
import jwt from "jsonwebtoken";
import { ResultSetHeader, RowDataPacket } from "mysql2";

import connection from "../database/connection";

const router = Router();

// Tipo que representa una fila de usuario tal como llega de la base de datos
type UserRow = RowDataPacket & {
  id: number;
  name: string;
  matricula: string | null;
  email: string;
  role: "alumno" | "admin";
  password_hash: string;
};

// Tipo con los datos del usuario que se le devuelven al frontend (sin contraseña)
type PublicUser = {
  id: number;
  nombre: string;
  matricula: string | null;
  correo: string;
  rol: "alumno" | "admin";
};

// Convierte un UserRow en PublicUser (renombra campos y omite el hash de la contraseña)
function publicUser(user: UserRow): PublicUser {
  return {
    id: user.id,
    nombre: user.name,
    matricula: user.matricula,
    correo: user.email,
    rol: user.role,
  };
}

// Detecta si el error de MySQL es por matrícula o correo duplicado
function isDuplicateEntry(error: unknown): boolean {
  return error instanceof Error && "code" in error && error.code === "ER_DUP_ENTRY";
}

// Lee JWT_SECRET del .env y verifica que tenga al menos 32 bytes
function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error("Configura JWT_SECRET con al menos 32 bytes en Backend/.env");
  }
  return secret;
}

// POST /api/auth/register — Registra un nuevo estudiante
router.post("/register", async (req, res) => {
  // Extrae y limpia los campos del body; si no vienen como string, se asigna ""
  const nombre = typeof req.body?.nombre === "string" ? req.body.nombre.trim() : "";
  const matricula = typeof req.body?.matricula === "string" ? req.body.matricula.trim() : "";
  const carrera = typeof req.body?.carrera === "string" ? req.body.carrera.trim() : "";
  const correo = typeof req.body?.correo === "string" ? req.body.correo.trim().toLowerCase() : "";
  const cuatrimestre = Number(req.body?.cuatrimestre);
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  const passwordBytes = Buffer.byteLength(password, "utf8"); // Bytes reales (no caracteres)

  // Valida que todos los campos estén completos y dentro de los límites permitidos
  if (
    !nombre ||
    nombre.length > 100 ||
    !matricula ||
    matricula.length > 10 ||
    !carrera ||
    carrera.length > 80 ||
    !Number.isInteger(cuatrimestre) ||
    cuatrimestre < 1 ||
    cuatrimestre > 15 ||
    correo.length > 100 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) || // Formato básico de correo
    passwordBytes < 8 ||
    passwordBytes > 72 // bcrypt solo procesa hasta 72 bytes
  ) {
    res.status(400).json({
      mensaje: "Revisa tus datos: completa los campos, verifica el correo y usa un cuatrimestre de 1 a 15.",
    });
    return;
  }

  try {
    // Cifra la contraseña antes de guardarla (factor 12 = buena seguridad sin ser muy lento)
    const passwordHash = await bcrypt.hash(password, 12);

    // Inserta el estudiante en la BD; los "?" evitan inyección SQL
    const [result] = await connection.execute<ResultSetHeader>(
      `INSERT INTO estudiantes
        (matricula, nombre_completo, carrera, cuatrimestre, correo_institucional, contrasena)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [matricula, nombre, carrera, cuatrimestre, correo, passwordHash],
    );

    // Responde con los datos públicos del nuevo usuario (201 = recurso creado)
    res.status(201).json({
      usuario: {
        id: result.insertId, // ID generado automáticamente por MySQL
        nombre,
        matricula,
        correo,
        rol: "alumno",
      } satisfies PublicUser,
    });
  } catch (error) {
    if (isDuplicateEntry(error)) {
      res.status(409).json({ mensaje: "La matrícula o el correo ya están registrados." });
      return;
    }
    console.error("Error al registrar estudiante:", error);
    res.status(500).json({ mensaje: "No se pudo crear la cuenta." });
  }
});

// POST /api/auth/login — Inicia sesión de un estudiante o administrador
router.post("/login", async (req, res) => {
  const cuenta = typeof req.body?.cuenta === "string" ? req.body.cuenta.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  if (!cuenta || !password) {
    res.status(400).json({ mensaje: "Ingresa tu matrícula/correo o correo administrativo y contraseña." });
    return;
  }

  try {
    // Busca en ambas tablas con UNION ALL: primero estudiantes, luego administradores
    // LIMIT 2 para detectar si por alguna razón hay más de un resultado (caso raro)
    const [users] = await connection.execute<UserRow[]>(
      `SELECT id, nombre_completo AS name, matricula,
              correo_institucional AS email, 'alumno' AS role,
              contrasena AS password_hash
       FROM estudiantes
       WHERE matricula = ? OR correo_institucional = ?
       UNION ALL
       SELECT id, nombre_completo AS name, NULL AS matricula,
              correo_institucional AS email, 'admin' AS role,
              contrasena AS password_hash
       FROM administradores
       WHERE correo_institucional = ?
       LIMIT 2`,
      [cuenta, cuenta, cuenta],
    );

    // Si no hay exactamente 1 resultado, la cuenta no existe
    const user = users.length === 1 ? users[0] : undefined;

    // Verifica la contraseña contra el hash guardado en la BD
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      // Mensaje genérico para no revelar si el problema es la cuenta o la contraseña
      res.status(401).json({ mensaje: "Usuario o contraseña incorrectos." });
      return;
    }

    // Genera un token JWT que dura 8 horas; incluye el ID y rol del usuario
    const token = jwt.sign(
      { rol: user.role },
      getJwtSecret(),
      { subject: String(user.id), expiresIn: "8h" },
    );

    // El frontend guarda este token y lo usa en peticiones futuras que requieran autenticación
    res.json({ token, usuario: publicUser(user) });
  } catch (error) {
    console.error("Error al iniciar sesión:", error);
    res.status(500).json({ mensaje: "No se pudo iniciar sesión." });
  }
});

export default router;
