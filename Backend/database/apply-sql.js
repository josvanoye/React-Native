// Script para aplicar schema.sql (o local_seed_private.sql) a una base de datos MySQL en la nube.
// Uso:
//   node database/apply-sql.js database/schema.sql
//   DATABASE_URL="mysql://..." DB_SSL=true node database/apply-sql.js database/local_seed_private.sql

const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const mysql = require("mysql2/promise");

async function main() {
  const fileArg = process.argv[2] || path.join(__dirname, "schema.sql");
  const sqlPath = path.resolve(process.cwd(), fileArg);
  const sql = fs.readFileSync(sqlPath, "utf8");

  const sslEnabled = process.env.DB_SSL === "true";
  const ssl = sslEnabled
    ? { rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== "false" }
    : undefined;

  const dbUrl = process.env.MYSQL_URL || process.env.DATABASE_URL;
  const connConfig = dbUrl
    ? {
        host: new URL(dbUrl).hostname,
        port: Number(new URL(dbUrl).port) || 3306,
        user: decodeURIComponent(new URL(dbUrl).username),
        password: decodeURIComponent(new URL(dbUrl).password),
        database: new URL(dbUrl).pathname.replace(/^\//, ""),
        multipleStatements: true,
        ...(ssl ? { ssl } : {}),
      }
    : {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT) || 3306,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        multipleStatements: true,
        ...(ssl ? { ssl } : {}),
      };

  const conn = await mysql.createConnection(connConfig);
  try {
    await conn.query(sql);
    console.log("SQL aplicado correctamente desde:", sqlPath);
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error("Error aplicando SQL:", err.message);
  process.exit(1);
});
