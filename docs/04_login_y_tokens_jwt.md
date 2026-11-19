# 🔐 Guía 04: Inicio de Sesión (Login), Roles y Tokens JWT

> **Archivos involucrados:**
> • **Frontend UI:** [Frontend/src/app/index.tsx](file:///c:/proyectos/polidoc/Frontend/src/app/index.tsx) (Líneas 38, 56-83)  
> • **Frontend Service:** [Frontend/src/services/auth-api.ts](file:///c:/proyectos/polidoc/Frontend/src/services/auth-api.ts) (Líneas 65-67)  
> • **Backend Controller:** [Backend/src/routes/auth.routes.ts](file:///c:/proyectos/polidoc/Backend/src/routes/auth.routes.ts) (Líneas 108-151)  
> • **Database:** Tablas `estudiantes` y `administradores` en MySQL.

---

## 1. ¿Por qué debes dominar este archivo aunque tu enfoque sea el Registro?

En el mismo archivo donde programaste el registro ([Backend/src/routes/auth.routes.ts](file:///c:/proyectos/polidoc/Backend/src/routes/auth.routes.ts)), justo debajo está implementado el **endpoint de inicio de sesión (`/login`)**.
Si el profesor abre ese archivo para revisarte, con seguridad bajará la mirada y te preguntará:
> *"Veo que aquí abajo tienes una consulta con `UNION ALL`, `bcrypt.compare` y `jwt.sign`. ¿Qué hace todo esto?"*

Esta guía te prepara para responder con maestría.

---

## 2. ¿Qué es un JSON Web Token (JWT)?

En las páginas web antiguas, cuando un usuario iniciaba sesión, el servidor guardaba un registro en memoria de quién estaba conectado (sesión con estado o *Stateful*). Si el servidor se reiniciaba, todos los usuarios tenían que volver a iniciar sesión.

En aplicaciones móviles modernas se usa **JWT (Autenticación sin estado o *Stateless*)**:
- Un JWT es como una **credencial digital sellada criptográficamente**.
- Cuando el alumno ingresa su matrícula y contraseña correctas, el backend crea un token firmado con una clave secreta (`JWT_SECRET`).
- Ese token viaja de regreso al celular. En cada trámite o consulta futura, el celular solo presenta ese token para demostrar quién es, sin necesidad de volver a enviar su contraseña.
- El token tiene fecha de caducidad (en nuestro caso, expira en **8 horas**).

---

## 3. Desglose Línea por Línea del Login en `auth.routes.ts`

```typescript
108: router.post("/login", async (req, res) => {
109:   const cuenta = typeof req.body?.cuenta === "string" ? req.body.cuenta.trim().toLowerCase() : "";
110:   const password = typeof req.body?.password === "string" ? req.body.password : "";
111: 
112:   if (!cuenta || !password) {
113:     res.status(400).json({ mensaje: "Ingresa tu matrícula/correo o correo administrativo y contraseña." });
114:     return;
115:   }
```
- **Líneas 109-110**: Extrae `cuenta` (puede ser la matrícula o el correo institucional) y la `password`.
- **Líneas 112-115**: Si alguno está vacío, devuelve error HTTP 400 Bad Request.

---

### La Consulta Maestra: ¿Cómo distinguir si es Alumno o Administrador?

```typescript
117:   try {
118:     const [users] = await connection.execute<UserRow[]>(
119:       `SELECT id, nombre_completo AS name, matricula,
120:               correo_institucional AS email, 'alumno' AS role,
121:               contrasena AS password_hash
122:        FROM estudiantes
123:        WHERE matricula = ? OR correo_institucional = ?
124:        UNION ALL
125:        SELECT id, nombre_completo AS name, NULL AS matricula,
126:               correo_institucional AS email, 'admin' AS role,
127:               contrasena AS password_hash
128:        FROM administradores
129:        WHERE correo_institucional = ?
130:        LIMIT 2`,
131:       [cuenta, cuenta, cuenta],
132:     );
```

#### ¿Qué hace esta consulta SQL? (Pregunta técnica del profesor)
- En nuestro sistema existen **dos tablas distintas**: `estudiantes` (los que solicitan trámites) y `administradores` (el personal de Servicios Escolares que los aprueba).
- En lugar de hacer dos consultas separadas a MySQL (una para ver si es alumno y otra para ver si es admin), usamos **`UNION ALL`**.
- `UNION ALL` busca al mismo tiempo en ambas tablas y unifica las columnas:
  - Si encuentra al usuario en `estudiantes`, le asigna automáticamente la columna fija `'alumno' AS role`.
  - Si lo encuentra en `administradores`, le asigna `'admin' AS role`.
- Los tres parámetros `[cuenta, cuenta, cuenta]` corresponden a los tres signos `?` (matrícula de alumno, correo de alumno o correo de administrador).

---

### Comparación Segura de Contraseña

```typescript
133:     const user = users.length === 1 ? users[0] : undefined;
134: 
135:     if (!user || !(await bcrypt.compare(password, user.password_hash))) {
136:       res.status(401).json({ mensaje: "Usuario o contraseña incorrectos." });
137:       return;
138:     }
```
- **`bcrypt.compare(password, user.password_hash)`**:
  - Toma la contraseña en texto plano que escribió el usuario en el celular (`password`).
  - Toma el hash indescifrable almacenado en MySQL (`user.password_hash`).
  - `bcrypt` extrae el *salt* del hash, calcula internamente la misma función matemática y determina si coinciden.
  - Si la contraseña es incorrecta o el usuario no existe, devuelve **HTTP 401 Unauthorized** ("Usuario o contraseña incorrectos").
  - **Detalle de seguridad:** Fíjate que el mensaje de error no dice *"El usuario no existe"* ni *"La contraseña está mal"*. Siempre se dice *"Usuario o contraseña incorrectos"* para que un atacante no pueda deducir qué correos están registrados en el sistema.

---

### Creación del Token JWT y Respuesta

```typescript
140:     const token = jwt.sign(
141:       { rol: user.role },
142:       getJwtSecret(),
143:       { subject: String(user.id), expiresIn: "8h" },
144:     );
145: 
146:     res.json({ token, usuario: publicUser(user) });
```
- **`jwt.sign(...)`**:
  - `payload`: Lleva el rol del usuario (`alumno` o `admin`).
  - `secret`: La clave secreta de al menos 32 bytes definida en el archivo `.env`.
  - `subject`: El ID único del usuario en MySQL.
  - `expiresIn: "8h"`: Expira automáticamente a las 8 horas por seguridad.
- **Línea 146**: Devuelve al celular el token generado y los datos públicos del usuario (nombre, matrícula, correo y rol).

---

## 4. ¿Cómo lo recibe y procesa el Frontend?

1. En [Frontend/src/services/auth-api.ts](file:///c:/proyectos/polidoc/Frontend/src/services/auth-api.ts) (Líneas 65-67):
   ```typescript
   export function iniciarSesion(cuenta: string, password: string) {
     return post<AuthSession>("login", { cuenta, password });
   }
   ```
2. En [Frontend/src/app/index.tsx](file:///c:/proyectos/polidoc/Frontend/src/app/index.tsx) (Líneas 70-75):
   ```typescript
   const sesion = await autenticar(c, password);
   guardarSesion(sesion); // Guarda el token en el contexto de React
   router.replace(
     sesion.usuario.rol === "admin" ? "/(admin)/panel" : "/(alumno)/inicio",
   );
   ```
   - Si el rol devuelto por el Backend es `alumno`, la app abre la pantalla `/(alumno)/inicio`.
   - Si el rol devuelto es `admin`, abre el panel administrativo `/(admin)/panel`.
