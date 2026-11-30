// Middleware de autenticación JWT para PoliDocs.
// Se usa en las rutas que requieren sesión iniciada.
import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

// Forma del payload que genera auth.routes.ts al hacer login
interface JwtPayload {
  sub: string;      // id del usuario como string (campo "subject" del JWT)
  rol: "alumno" | "admin";
}

// Extendemos el tipo Request de Express para poder poner req.usuario en cualquier ruta
declare global {
  namespace Express {
    interface Request {
      usuario?: { id: number; rol: "alumno" | "admin" };
    }
  }
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error("JWT_SECRET no configurado correctamente en Backend/.env");
  }
  return secret;
}

// Verifica el token y agrega req.usuario. Llama next() si es válido; responde 401 si no.
export function soloAutenticado(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Token requerido" });
    return;
  }
  try {
    const token = auth.slice(7);
    const payload = jwt.verify(token, getJwtSecret()) as JwtPayload;
    req.usuario = { id: Number(payload.sub), rol: payload.rol };
    next();
  } catch {
    res.status(401).json({ error: "Token inválido o expirado" });
  }
}

// Solo para administradores. Responde 403 si el usuario es alumno.
export function soloAdmin(req: Request, res: Response, next: NextFunction) {
  soloAutenticado(req, res, () => {
    if (req.usuario?.rol !== "admin") {
      res.status(403).json({ error: "Acceso solo para administradores" });
      return;
    }
    next();
  });
}

// Solo para alumnos. Responde 403 si el usuario es administrador.
export function soloAlumno(req: Request, res: Response, next: NextFunction) {
  soloAutenticado(req, res, () => {
    if (req.usuario?.rol !== "alumno") {
      res.status(403).json({ error: "Acceso solo para alumnos" });
      return;
    }
    next();
  });
}
