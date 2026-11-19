# 🗄️ Guía 02: Conexión a la Base de Datos MySQL (`connection.ts`) y Variables de Entorno (`.env`)

> **Archivos analizados:**
> • [Backend/src/database/connection.ts](file:///c:/proyectos/polidoc/Backend/src/database/connection.ts)  
> • [Backend/.env](file:///c:/proyectos/polidoc/Backend/.env)  
> • [Backend/src/routes/database.routes.ts](file:///c:/proyectos/polidoc/Backend/src/routes/database.routes.ts)  
> **Objetivo:** Explicar con precisión cómo se conecta el Backend a MySQL, qué es un Connection Pool, para qué sirve `.env` y desmentir el mito de si el Frontend llama a la base de datos.

---

## 1. La Pregunta Clave: ¿El Frontend llama a este archivo o a la Base de Datos?

> ❌ **NO, NUNCA.** La aplicación de React Native jamás importa `connection.ts` ni sabe la contraseña de MySQL.

### ¿Por qué? (Arquitectura en 3 Capas)
En la ingeniería de software profesional se utiliza una **Arquitectura Cliente - Servidor Desacoplada (3 Capas)**:
1. **Capa de Presentación (Frontend):** La app móvil en el celular del alumno. Solo conoce pantallas, botones y URLs de la API REST (como `/api/auth/register`).
2. **Capa Lógica / Negocio (Backend Express):** Es el único programa autorizado para hablar con MySQL. Valida datos, encripta contraseñas y administra las conexiones.
3. **Capa de Persistencia (Base de Datos MySQL):** El motor relacional que guarda los datos en disco duro.

Si el profesor pregunta: *"¿En qué archivo del Frontend se conecta a MySQL?"*, tu respuesta es:
> *"Ninguno, profesor. Por arquitectura de seguridad y el principio de mínimo privilegio, el Frontend se comunica exclusivamente con la API REST mediante HTTP/JSON. Únicamente el Backend tiene acceso a las credenciales y al driver de conexión de MySQL."*

---

## 2. ¿Qué es un Connection Pool (Pool de Conexiones)? 💡

En nuestro código utilizamos `mysql.createPool(...)` en lugar del clásico `mysql.createConnection(...)`. Esto es algo que los profesores preguntan para saber si entiendes el rendimiento en producción:

| Característica | `createConnection()` (Tradicional) | `createPool()` (Nuestra Elección) |
|---|---|---|
| **¿Cómo funciona?** | Abre **una sola tubería** fija a la base de datos. | Mantiene un **grupo de tuberías listas** para usarse (en nuestro caso, hasta 10). |
| **Peticiones simultáneas** | Si 15 alumnos se registran al mismo tiempo, las consultas se amontonan o se cae la conexión. | Las 15 consultas se reparten entre las conexiones libres del pool al instante. |
| **Caídas de red** | Si la base de datos se reinicia o se pierde la conexión, el servidor crashea y deja de funcionar. | El pool detecta desconexiones y abre nuevas conexiones automáticamente sin tirar el servidor. |
| **Uso de memoria** | Ineficiente si abres y cierras conexiones a cada rato. | Muy eficiente: reutiliza las mismas conexiones una y otra vez. |

---

## 3. ¿Para qué sirve el archivo `.env` (Variables de Entorno)?

En la raíz del backend existe un archivo llamado `.env` con este contenido:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_contraseña
DB_NAME=polidoc
DB_PORT=3306
JWT_SECRET=una_clave_secreta_muy_larga_de_al_menos_32_bytes
```

### ¿Por qué se guardan ahí y no directo en el código?
1. **Seguridad:** El archivo `.env` está registrado en el [.gitignore](file:///c:/proyectos/polidoc/.gitignore). Esto evita que subas las contraseñas reales a GitHub.
2. **Flexibilidad:** Si el proyecto se mueve de tu laptop a un servidor en la nube (ej. AWS, DigitalOcean o un servidor de la escuela), no tienes que modificar el código TypeScript; solo cambias las variables en el `.env` del servidor.

---

## 4. Desglose Línea por Línea de `Backend/src/database/connection.ts`

Aquí tienes el código completo con la explicación de cada línea:

```typescript
1: import dotenv from "dotenv"; //carga variables de entorno desde un archivo .env
2: import mysql from "mysql2/promise"; 
3: import path from "path";//rutas/directorios de node.js
4: 
5: dotenv.config({
6:   path: path.resolve(__dirname, "../../.env"),
7: });
8: 
9: console.log("DB_HOST:", process.env.DB_HOST);
10: console.log("DB_USER:", process.env.DB_USER);
11: console.log("DB_NAME:", process.env.DB_NAME);
12: console.log("¿Hay contraseña?:", !!process.env.DB_PASSWORD);
13: 
14: const connection = mysql.createPool({
15:   host: process.env.DB_HOST,
16:   port: Number(process.env.DB_PORT) || 3306,
17:   user: process.env.DB_USER,
18:   password: process.env.DB_PASSWORD,
19:   database: process.env.DB_NAME,
20:   waitForConnections: true,
21:   connectionLimit: 10,
22:   queueLimit: 0,
23: });
24: 
25: export default connection;
```

### Explicación detallada de cada línea y variable:

#### Línea 1: `import dotenv from "dotenv";`
- Importa la librería `dotenv`, cuya única función es leer el archivo de texto plano `.env` y cargar sus valores dentro del objeto global de Node.js llamado `process.env`.

#### Línea 2: `import mysql from "mysql2/promise";`
- Importa el driver para MySQL versión 2.
- **¿Por qué `/promise`?**: La versión clásica de MySQL usaba funciones "callback" antiguas (`connection.query(sql, function(err, result) { ... })`), lo cual generaba código desordenado ("callback hell"). Al importar `/promise`, podemos usar la sintaxis moderna **`await connection.execute(...)`**, haciendo que el código sea limpio y asíncrono.

#### Línea 3: `import path from "path";`
- Módulo nativo de Node.js que ayuda a manejar rutas de archivos en cualquier sistema operativo (Windows usa barras invertidas `\` y Linux/Mac usan barras normales `/`; `path` resuelve eso automáticamente).

#### Líneas 5 a 7: `dotenv.config({ path: path.resolve(__dirname, "../../.env") });`
- **¿Qué hace?**: Le indica a `dotenv` dónde encontrar el archivo `.env`.
- `__dirname`: Es una variable especial de Node.js que contiene la ruta de la carpeta donde está este archivo actual (`Backend/src/database`).
- `"../../.env"`: Sube dos niveles en las carpetas para encontrar el archivo `.env` en la raíz de `Backend/`.
- `path.resolve()`: Une todo en una ruta absoluta y limpia.

#### Líneas 9 a 12: `console.log(...)`
- Imprimen en la consola de la terminal los valores cargados para verificar que el `.env` se leyó bien al encender el servidor.
- **Detalle de la línea 12:** `!!process.env.DB_PASSWORD`: Los dos signos de exclamación `!!` convierten cualquier valor en un booleano (`true` o `false`). No imprime la contraseña real por seguridad en consola, solo imprime si existe o no (`true` o `false`).

#### Líneas 14 a 23: `const connection = mysql.createPool({ ... });`
Crea el grupo de conexiones administradas hacia MySQL con las siguientes propiedades:
- **`host: process.env.DB_HOST`**: Dirección IP o nombre de host donde corre MySQL (normalmente `localhost` o `127.0.0.1`).
- **`port: Number(process.env.DB_PORT) || 3306`**: Puerto de MySQL. Lo convierte a número; si no está definido en el `.env`, usa por defecto el puerto estándar de MySQL (`3306`).
- **`user: process.env.DB_USER`**: Usuario con permisos en MySQL (ej. `root`).
- **`password: process.env.DB_PASSWORD`**: Contraseña del usuario MySQL.
- **`database: process.env.DB_NAME`**: Nombre exacto de la base de datos a la que nos conectaremos (`polidoc`).
- **`waitForConnections: true`**: Si las 10 conexiones del pool están ocupadas en un momento de alto tráfico, no rechaza las nuevas peticiones; las pone en una fila de espera hasta que una se libere.
- **`connectionLimit: 10`**: Cantidad máxima de conexiones simultáneas que el pool abrirá hacia MySQL.
- **`queueLimit: 0`**: Número de peticiones permitidas en la fila de espera. El valor `0` significa sin límite (no descartará peticiones).

#### Línea 25: `export default connection;`
- Exporta el objeto del pool de conexiones para que otros archivos del backend puedan importarlo y ejecutar consultas SQL (por ejemplo, en el registro y login).

---

## 5. ¿Dónde se utiliza `connection` en el Backend?

El objeto `connection` exportado se importa en:
1. 📁 [Backend/src/routes/auth.routes.ts](file:///c:/proyectos/polidoc/Backend/src/routes/auth.routes.ts#L6):
   - Línea 6: `import connection from "../database/connection";`
   - Línea 81: `await connection.execute(...)` para hacer el `INSERT INTO estudiantes...`.
   - Línea 118: `await connection.execute(...)` para hacer el `SELECT ... FROM estudiantes` en el login.
2. 📁 [Backend/src/routes/database.routes.ts](file:///c:/proyectos/polidoc/Backend/src/routes/database.routes.ts#L2):
   - Línea 2: `import connection from "../database/connection";`
   - Línea 8: `const [resultado] = await connection.query("SELECT 1");`

---

## 6. La Ruta de Salud / Test de Conexión (`database.routes.ts`)

Para comprobar en cualquier momento si MySQL está encendido y accesible, se implementó este endpoint:

```typescript
// Backend/src/routes/database.routes.ts
router.get("/", async (req, res) => {
  try {
    const [resultado] = await connection.query("SELECT 1");
    res.json({ conectado: true, resultado });
  } catch (error) {
    res.status(500).json({ conectado: false, mensaje: "No se pudo conectar a MySQL" });
  }
});
```

- **¿Qué es `SELECT 1`?**: Es la consulta SQL más rápida y ligera que existe en MySQL. No toca ninguna tabla; solo le pregunta al motor: *"¿Estás despierto y respondes?"*. Si MySQL responde con un `1`, sabemos con certeza absoluta que la base de datos está operando al 100%.
- Si abres en tu navegador `http://localhost:3000/api/database`, verás:
  ```json
  { "conectado": true, "resultado": [{ "1": 1 }] }
  ```
