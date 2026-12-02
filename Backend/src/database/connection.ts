import dotenv from "dotenv";
import mysql, { PoolOptions } from "mysql2/promise";
import path from "path";

// Carga las variables del archivo Backend/.env en process.env (en la nube usa las del panel)
dotenv.config({
  path: path.resolve(__dirname, "../../.env"),
});

function buildPoolConfig(): PoolOptions {
  const sslEnabled = process.env.DB_SSL === "true";
  const sslConfig = sslEnabled
    ? { rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== "false" }
    : undefined;

  const dbUrl = process.env.MYSQL_URL || process.env.DATABASE_URL;
  if (dbUrl) {
    const parsed = new URL(dbUrl);
    return {
      host: parsed.hostname,
      port: Number(parsed.port) || 3306,
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database: parsed.pathname.replace(/^\//, ""),
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      ...(sslConfig ? { ssl: sslConfig } : {}),
    };
  }

  return {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true, // espera si todas las conexiones están ocupadas
    connectionLimit: 10,      // máximo de conexiones simultáneas
    queueLimit: 0,            // sin límite en la cola de espera
    ...(sslConfig ? { ssl: sslConfig } : {}),
  };
}

const config = buildPoolConfig();
console.log("DB_HOST:", config.host);
console.log("DB_USER:", config.user);
console.log("DB_NAME:", config.database);
console.log("¿Hay contraseña?:", !!config.password);
console.log("¿SSL activo?:", !!config.ssl);

// Pool de conexiones: reutiliza conexiones a MySQL en lugar de abrir una nueva por petición
const connection = mysql.createPool(config);

export default connection;
