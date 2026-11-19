# 📝 Guía 03: Registro de Usuarios Paso a Paso — Del Celular a MySQL

> **Archivos involucrados:**
> • **Frontend UI:** [Frontend/src/app/registro.tsx](file:///c:/proyectos/polidoc/Frontend/src/app/registro.tsx) (Líneas 36, 71-107)  
> • **Frontend Service:** [Frontend/src/services/auth-api.ts](file:///c:/proyectos/polidoc/Frontend/src/services/auth-api.ts) (Líneas 45-63, 69-78)  
> • **Backend Router:** [Backend/src/server.ts](file:///c:/proyectos/polidoc/Backend/src/server.ts) (Línea 14)  
> • **Backend Controller:** [Backend/src/routes/auth.routes.ts](file:///c:/proyectos/polidoc/Backend/src/routes/auth.routes.ts) (Líneas 1-106)  
> • **Database:** Tabla `estudiantes` en MySQL.

---

## 1. Visión General: El Viaje Completo de un Registro

Para que deslumbres a tu profesor, debes explicar el registro como un **viaje de 5 etapas**:

```mermaid
sequenceDiagram
    autonumber
    actor Alumno as 👤 Estudiante
    participant UI as 📱 registro.tsx (Pantalla)
    participant APIClient as 🌐 auth-api.ts (Fetch)
    participant Server as 🖥️ server.ts (Express)
    participant AuthRoute as 🚦 auth.routes.ts (Lógica)
    participant MySQL as 🗄️ MySQL (Tabla estudiantes)

    Alumno->>UI: Llena formulario y presiona "Registrarme"
    Note over UI: Validación local (campos no vacíos, cuatrimestre 1-15, password >= 8)
    UI->>APIClient: Llama a registrarAlumno(datos)
    APIClient->>Server: HTTP POST /api/auth/register (Headers + JSON Body)
    Server->>AuthRoute: Enruta la petición a router.post("/register")
    Note over AuthRoute: 1. Sanitiza y valida datos en Backend<br/>2. Cifra password con bcrypt.hash(..., 12)
    AuthRoute->>MySQL: INSERT INTO estudiantes VALUES (?, ?, ...) [Prepared Statement]
    alt Matrícula o Correo ya existen
        MySQL-->>AuthRoute: Error de clave duplicada (ER_DUP_ENTRY)
        AuthRoute-->>APIClient: Código HTTP 409 Conflict
        APIClient-->>UI: Lanza error "La matrícula o correo ya existen"
        UI-->>Alumno: Muestra mensaje rojo en pantalla
    else Inserción exitosa
        MySQL-->>AuthRoute: OK (insertId: 14)
        AuthRoute-->>APIClient: Código HTTP 201 Created + datos públicos
        APIClient-->>UI: Promesa resuelta con éxito
        UI-->>Alumno: Ventana emergente "Cuenta creada exitosamente" -> Redirige al login
    end
```

---

## 2. ETAPA 1: En el Frontend (Pantalla de Registro)

### Archivo: [Frontend/src/app/registro.tsx](file:///c:/proyectos/polidoc/Frontend/src/app/registro.tsx)

#### A. Definición de los campos del formulario (Líneas 40-56)
```typescript
const CAMPOS = [
  { clave: "nombre", etiqueta: "Nombre completo", placeholder: "Tu nombre completo" },
  { clave: "matricula", etiqueta: "Matrícula", placeholder: "Ej. 2024031" },
  { clave: "carrera", etiqueta: "Carrera", placeholder: "Tu carrera" },
  { clave: "cuatrimestre", etiqueta: "Cuatrimestre", placeholder: "Del 1 al 15" },
  { clave: "correo", etiqueta: "Correo institucional", placeholder: "tu.correo@upv.edu.mx" },
] as const;
```
- Cada campo tiene su `clave` para guardarse en el estado de React.

#### B. Variables de Estado con `useState` (Líneas 64-69)
- `const [datos, setDatos] = useState<Record<string, string>>({});`: Objeto donde se guardan los textos que escribe el alumno conforme teclea.
- `const [password, setPassword] = useState("");`: Guarda la contraseña en una variable separada.
- `const [error, setError] = useState("");`: Si algo falla, aquí se guarda el mensaje de error para mostrarlo en texto rojo.
- `const [cargando, setCargando] = useState(false);`: Evita que el usuario presione el botón varias veces seguidas mientras se envía la petición.

#### C. La función al presionar el botón: `registrar()` (Líneas 72-107)
```typescript
72: async function registrar() {
73:   const cuatrimestre = Number(datos.cuatrimestre);
74:   if (
75:     CAMPOS.some((c) => !datos[c.clave]?.trim()) ||
76:     !Number.isInteger(cuatrimestre) ||
77:     cuatrimestre < 1 ||
78:     cuatrimestre > 15 ||
79:     password.length < 8
80:   ) {
81:     setError("Completa todos los campos (contraseña de mínimo 8 caracteres)");
82:     return;
83:   }
84:   if (cargando) return;
85:
86:   setCargando(true);
87:   try {
88:     await registrarAlumno({
89:       nombre: datos.nombre.trim(),
90:       matricula: datos.matricula.trim(),
91:       carrera: datos.carrera.trim(),
92:       cuatrimestre,
93:       correo: datos.correo.trim().toLowerCase(),
94:       password,
95:     });
96:     setError("");
97:     Alert.alert("Cuenta creada", "Ya puedes iniciar sesión con tu matrícula o correo.", [
98:       { text: "Aceptar", onPress: () => router.back() },
99:     ]);
100:  } catch (err) {
101:    setError(err instanceof Error ? err.message : "No se pudo crear la cuenta.");
102:  } finally {
103:    setCargando(false);
104:  }
105: }
```
- **Línea 88-95:** Invoca la función `registrarAlumno(...)` que está importada en la línea 36 desde `@/services/auth-api`.

---

## 3. ETAPA 2: El Servicio HTTP en el Frontend

### Archivo: [Frontend/src/services/auth-api.ts](file:///c:/proyectos/polidoc/Frontend/src/services/auth-api.ts)

Aquí es donde React Native empaqueta los datos para enviarlos por internet:

```typescript
45: async function post<T>(path: string, body: Record<string, string | number>): Promise<T> {
46:   let response: Response;
47:   try {
48:     response = await fetch(`${API_URL}/api/auth/${path}`, {
49:       method: "POST",
50:       headers: { "Content-Type": "application/json" },
51:       body: JSON.stringify(body),
52:     });
53:   } catch {
54:     throw new Error(`No se pudo conectar con el servidor (${API_URL}).`);
55:   }
56: 
57:   const result = (await response.json()) as { mensaje?: string } & Partial<T>;
58:   if (!response.ok) {
59:     throw new Error(result.mensaje ?? "Ocurrió un error al comunicarse con el servidor.");
60:   }
61: 
62:   return result as T;
63: }
```
- **Línea 48:** Hace un `fetch()` a `http://localhost:3000/api/auth/register` (o la IP de tu máquina).
- **Línea 50:** `headers: { "Content-Type": "application/json" }`: Le avisa a Express que el contenido es un JSON.
- **Línea 51:** `body: JSON.stringify(body)`: Convierte el objeto de datos en una cadena de texto lista para viajar por la red.
- **Líneas 69-78:** La función específica que llama la pantalla:
  ```typescript
  export function registrarAlumno(datos: { ... }) {
    return post<{ usuario: AuthUser }>("register", datos);
  }
  ```

---

## 4. ETAPA 3: El Backend recibe la petición

En [Backend/src/server.ts](file:///c:/proyectos/polidoc/Backend/src/server.ts):
- La petición llega al puerto 3000.
- El middleware `express.json()` (línea 12) lee el texto y reconstruye el objeto `req.body`.
- La línea 14: `app.use("/api/auth", authRoutes)` transfiere el control a `auth.routes.ts`.

---

## 5. ETAPA 4: Desglose LÍNEA POR LÍNEA del Registro en `auth.routes.ts`

### Archivo: [Backend/src/routes/auth.routes.ts](file:///c:/proyectos/polidoc/Backend/src/routes/auth.routes.ts)

A continuación analizamos minuciosamente desde la línea 37 hasta la línea 106.

### Funciones y tipos auxiliares previos al registro:

#### Líneas 10-17: El tipo `UserRow`
```typescript
type UserRow = RowDataPacket & {
  id: number;
  name: string;
  matricula: string | null;
  email: string;
  role: "alumno" | "admin";
  password_hash: string;
};
```
- Describe la forma en que MySQL devuelve un registro de usuario en una consulta.

#### Líneas 19-25: El tipo `PublicUser`
```typescript
type PublicUser = {
  id: number;
  nombre: string;
  matricula: string | null;
  correo: string;
  rol: "alumno" | "admin";
};
```
- **Principio de Seguridad:** Los datos de un usuario que se envían al frontend **NUNCA deben incluir el `password_hash`**. Este tipo define exactamente qué datos son seguros de compartir.

#### Líneas 37-39: Detección de duplicados en MySQL
```typescript
function isDuplicateEntry(error: unknown): boolean {
  return error instanceof Error && "code" in error && error.code === "ER_DUP_ENTRY";
}
```
- **¿Qué hace?**: Revisa si el error devuelto por MySQL tiene el código `ER_DUP_ENTRY`.
- **¿Cuándo pasa esto?**: En nuestra base de datos, las columnas `matricula` y `correo_institucional` tienen una restricción `UNIQUE` (Única). Si alguien intenta registrar una matrícula o correo que ya existe, MySQL lanza este error específico.

---

### El Endpoint `POST /register` (Líneas 49 a 106):

```typescript
49: router.post("/register", async (req, res) => {
```
- Declara una ruta que responde al método HTTP `POST` en `/register` (cuya ruta completa es `/api/auth/register`).
- `async (req, res)`: Función asíncrona que recibe `req` (Request: la petición con los datos que mandó el celular) y `res` (Response: el objeto para enviar la respuesta de vuelta).

#### Líneas 50 a 56: Extracción y Sanitización de los datos de entrada
```typescript
50:   const nombre = typeof req.body?.nombre === "string" ? req.body.nombre.trim() : "";
51:   const matricula = typeof req.body?.matricula === "string" ? req.body.matricula.trim() : "";
52:   const carrera = typeof req.body?.carrera === "string" ? req.body.carrera.trim() : "";
53:   const correo = typeof req.body?.correo === "string" ? req.body.correo.trim().toLowerCase() : "";
54:   const cuatrimestre = Number(req.body?.cuatrimestre);
55:   const password = typeof req.body?.password === "string" ? req.body.password : "";
56:   const passwordBytes = Buffer.byteLength(password, "utf8");
```
- **¿Por qué `.trim()`?**: Elimina espacios accidentales al inicio y final (por ejemplo `"  2024031 "` se convierte en `"2024031"`).
- **¿Por qué `.toLowerCase()` en el correo?**: Para evitar duplicados por mayúsculas (para la base de datos `ALUMNO@UPV.EDU.MX` y `alumno@upv.edu.mx` deben ser exactamente la misma cuenta).
- **`Buffer.byteLength(password, "utf8")`**: Mide el tamaño de la contraseña en **bytes** (no solo en caracteres). Los emojis o caracteres especiales ocupan más de 1 byte.

#### Líneas 58 a 77: Validación Estricta en el Backend (Cero Confianza)
```typescript
58:   if (
59:     !nombre ||
60:     nombre.length > 100 ||
61:     !matricula ||
62:     matricula.length > 10 ||
63:     !carrera ||
64:     carrera.length > 80 ||
65:     !Number.isInteger(cuatrimestre) ||
66:     cuatrimestre < 1 ||
67:     cuatrimestre > 15 ||
68:     correo.length > 100 ||
69:     !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) ||
70:     passwordBytes < 8 ||
71:     passwordBytes > 72
72:   ) {
73:     res.status(400).json({
74:       mensaje: "Revisa tus datos: completa los campos, verifica el correo y usa un cuatrimestre de 1 a 15.",
75:     });
76:     return;
77:   }
```
- **Pregunta del Profesor:** *"¿Por qué validas todo esto en el backend si el formulario de React Native ya lo valida?"*
  - **Tu respuesta:** *"Por el principio de seguridad **Zero Trust (Nunca confíes en el cliente)**. Cualquier atacante o usuario curioso puede saltarse la app móvil usando herramientas como Postman, cURL o scripts de Python y enviar peticiones directas a nuestra API con datos maliciosos o incompletos. El backend siempre debe ser la última y más estricta línea de defensa."*
- **Detalle de experto:** *"¿Por qué `passwordBytes > 72`?"*
  - El algoritmo de encriptación `bcrypt` tiene una limitación criptográfica interna por diseño: solo procesa los primeros 72 bytes de una contraseña. Cualquier carácter después del byte 72 es ignorado por `bcrypt`. Por eso, validar que no supere los 72 bytes evita vulnerabilidades de truncado.

#### Línea 80: El Hashing Seguro de la Contraseña con `bcrypt`
```typescript
80:   const passwordHash = await bcrypt.hash(password, 12);
```
- **¿Qué hace?**: Transforma la contraseña plana (ej. `"MiClave123"`) en una cadena criptográfica indescifrable como `$2a$12$e8kM9q...`.
- **¿Por qué el número 12?**: Es el factor de costo (*Salt Rounds*). Significa que `bcrypt` aplicará $2^{12} = 4,096$ rondas de derivación de claves para generar el hash. Es el estándar moderno recomendado por la industria porque hace que sea inviable para los atacantes usar ataques de fuerza bruta o diccionarios (*Rainbow Tables*).
- **Dato clave para tu profesor:** Un **hash** es un algoritmo **unidireccional**. No se puede "desencriptar" para volver a ver la contraseña original. La única forma de comprobarla en el login es hashear la contraseña que escribe el usuario y comparar si los dos hashes coinciden.

#### Líneas 81 a 86: Inserción en MySQL con Consultas Preparadas (Prepared Statements)
```typescript
81:     const [result] = await connection.execute<ResultSetHeader>(
82:       `INSERT INTO estudiantes
83:         (matricula, nombre_completo, carrera, cuatrimestre, correo_institucional, contrasena)
84:        VALUES (?, ?, ?, ?, ?, ?)`,
85:       [matricula, nombre, carrera, cuatrimestre, correo, passwordHash],
86:     );
```
- **¿Por qué usamos los signos de interrogación `(?, ?, ?, ?, ?, ?)`?**:
  - **¡Pregunta crucial de examen!**: Esto se llama **Prepared Statement (Consulta Preparada)**.
  - Los signos `?` son marcadores de posición. El motor MySQL compila primero la estructura de la consulta SQL y luego inserta los valores por separado como datos puros.
  - **Esto protege al 100% contra ataques de Inyección SQL** (*SQL Injection*), ya que si un usuario malicioso intenta escribir `'; DROP TABLE estudiantes; --` en su nombre, MySQL lo guardará literalmente como texto en lugar de ejecutarlo como un comando SQL.

#### Líneas 88 a 96: Respuesta Exitosa (Código 201 Created)
```typescript
88:     res.status(201).json({
89:       usuario: {
90:         id: result.insertId,
91:         nombre,
92:         matricula,
93:         correo,
94:         rol: "alumno",
95:       } satisfies PublicUser,
96:     });
```
- **`res.status(201)`**: El código HTTP `201` significa *Created* (recurso creado con éxito).
- `result.insertId`: Es el ID autoincrementable que MySQL le asignó a este nuevo estudiante.
- `satisfies PublicUser`: Asegura que el objeto devuelto cumpla estrictamente con la interfaz pública, sin exponer la contraseña.

#### Líneas 97 a 105: Captura y Manejo de Errores
```typescript
97:   } catch (error) {
98:     if (isDuplicateEntry(error)) {
99:       res.status(409).json({ mensaje: "La matrícula o el correo ya están registrados." });
100:      return;
101:    }
102:
103:    console.error("Error al registrar estudiante:", error);
104:    res.status(500).json({ mensaje: "No se pudo crear la cuenta." });
105:  }
```
- **Línea 98-100**: Si la matrícula o el correo ya existen en la base de datos, atrapamos el error y devolvemos un código **HTTP 409 Conflict** con un mensaje comprensible para el usuario.
- **Líneas 103-104**: Si ocurre un error inesperado (se cayó la base de datos, se fue la luz, etc.), se imprime el error en la terminal del backend y se devuelve un código **HTTP 500 Internal Server Error**.

---

## 6. Resumen de Códigos HTTP del Registro

| Código HTTP | Nombre | ¿Cuándo se devuelve? |
|---|---|---|
| **201** | `Created` | El estudiante se registró exitosamente en MySQL. |
| **400** | `Bad Request` | Faltan campos, el correo no tiene formato válido, el cuatrimestre no está entre 1 y 15, o la contraseña mide menos de 8 caracteres. |
| **409** | `Conflict` | La matrícula o el correo ya existen registrados en la tabla `estudiantes`. |
| **500** | `Internal Server Error` | Error no controlado en el servidor o caída de la base de datos MySQL. |
