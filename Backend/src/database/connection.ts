import dotenv from "dotenv";
import mysql from "mysql2/promise";
import path from "path";

// Carga las variables del archivo Backend/.env en process.env
dotenv.config({
  path: path.resolve(__dirname, "../../.env"),
});

// Solo para verificar en consola que las variables se cargaron bien
console.log("DB_HOST:", process.env.DB_HOST);
console.log("DB_USER:", process.env.DB_USER);
console.log("DB_NAME:", process.env.DB_NAME);
console.log("¿Hay contraseña?:", !!process.env.DB_PASSWORD);

// Pool de conexiones: reutiliza conexiones a MySQL en lugar de abrir una nueva por petición
const connection = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true, // espera si todas las conexiones están ocupadas
  connectionLimit: 10,      // máximo de conexiones simultáneas
  queueLimit: 0,            // sin límite en la cola de espera
});

export default connection;
