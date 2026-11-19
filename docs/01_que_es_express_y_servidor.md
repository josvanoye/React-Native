# 🚀 Guía 01: ¿Qué es Express.js, qué es una API REST y cómo funciona el Servidor?

> **Archivo principal analizado:** [Backend/src/server.ts](file:///c:/proyectos/polidoc/Backend/src/server.ts)  
> **Objetivo:** Comprender qué es Express, por qué es imprescindible en cualquier aplicación móvil y entender cada una de las 21 líneas de código de tu servidor.

---

## 1. Conceptos Fundamentales (Lo que debes saber decir sin titubear)

### ¿Qué es Node.js?
**Node.js** es un entorno que permite ejecutar código JavaScript (y TypeScript) en la **computadora o servidor**, fuera de un navegador web. Antes, JavaScript solo servía para mover botones en páginas web; con Node.js, JavaScript puede abrir archivos, conectarse a bases de datos y recibir peticiones por internet.

### ¿Qué es Express.js?
**Express** es un **framework** (una librería de herramientas) para Node.js diseñado para construir **servidores web y APIs REST** de forma rápida, ordenada y eficiente.
- Imagina que Node.js es el motor de un auto.
- Express es la carrocería, el volante y el tablero que te permiten manejar ese motor fácilmente sin tener que construir los pedales desde cero.

### ¿Qué es una API REST?
**API** significa *Application Programming Interface* (Interfaz de Programación de Aplicaciones).
Una **API REST** es como un **mesero en un restaurante**:
1. El **Cliente (Frontend / App en el celular)** es el comensal: mira el menú y pide un platillo (ej. *"Quiero registrar a este estudiante con estos datos"*).
2. La **API Express (Backend)** es el mesero: toma la orden, la revisa (valida que los datos estén completos), la lleva a la cocina y le pide al cocinero que prepare el platillo.
3. La **Base de Datos (MySQL)** es la cocina: almacena los ingredientes y guarda la información.
4. El **Mesero (API)** regresa con la respuesta para el cliente: *"Aquí está tu confirmación (Código 201: Creado con éxito)"* o *"Lo siento, la cocina dice que esa matrícula ya existe (Código 409: Conflicto)"*.

---

## 2. La Pregunta del Millón del Profesor ⚠️

> **Profesor:** *"¿Por qué la app de React Native (el celular) no se conecta directamente a MySQL con una consulta `SELECT` o `INSERT`? ¿Por qué necesitamos Express en medio?"*

**Tu respuesta debe ser contundente y con estos 4 argumentos:**

1. **Seguridad Crítica de Credenciales (El peligro del APK):**  
   Si la app móvil se conectara directo a MySQL, tendríamos que escribir el usuario y contraseña de la base de datos dentro del código de la app. Cualquier persona puede descompilar un archivo APK o ver el código de React Native y **robarse la contraseña de la base de datos**, teniendo acceso a borrar o alterar todas las tablas del sistema escolar.
2. **Cierre de Puertos y Firewall en Redes Públicas:**  
   MySQL trabaja por defecto en el puerto `3306`. Las compañías de telefonía móvil (Telcel, Movistar, etc.) y las redes Wi-Fi escolares bloquean ese puerto por seguridad. En cambio, Express trabaja con peticiones web estándar (puerto `80`, `443` o `3000` con HTTP/HTTPS) que nunca son bloqueadas.
3. **Centralización de Reglas de Negocio y Validaciones:**  
   Si mañana cambiamos la regla de que la contraseña debe tener 12 caracteres en vez de 8, o que el cuatrimestre va del 1 al 15, no necesitamos que todos los alumnos actualicen su app en la Play Store; simplemente actualizamos la lógica en el Backend (Express) y aplica inmediatamente para todos.
4. **Cifrado y Operaciones Pesadas (Hashing):**  
   El cifrado de contraseñas (`bcrypt`) requiere procesador y debe hacerse en un ambiente controlado y seguro antes de persistir la información en la base de datos.

---

## 3. Diagrama de Arquitectura de PoliDoc

```mermaid
sequenceDiagram
    autonumber
    actor Alumno as 📱 Celular (React Native)
    participant Express as 🖥️ Servidor Express (server.ts)
    participant Rutas as 🚦 Enrutador (auth.routes.ts)
    participant DB as 🗄️ MySQL (Database)

    Alumno->>Express: Petición HTTP POST http://IP:3000/api/auth/register (Datos en JSON)
    Note over Express: Middlewares: cors() y express.json()
    Express->>Rutas: Pasa la petición limpia a la ruta /register
    Note over Rutas: Valida datos y encripta contraseña con bcrypt
    Rutas->>DB: INSERT INTO estudiantes VALUES (?, ?, ...)
    DB-->>Rutas: Confirmación (insertId: 1)
    Rutas-->>Express: Respuesta JSON con código 201 Created
    Express-->>Alumno: Recibe JSON: { "usuario": { "id": 1, ... } }
```

---

## 4. Desglose Línea por Línea de `Backend/src/server.ts`

Aquí tienes el archivo completo con la explicación exacta de cada renglón:

```typescript
1: import express from "express";
2: import cors from "cors";
3: import authRoutes from "./routes/auth.routes";
4: import databaseRoutes from "./routes/database.routes";
5: import testRoutes from "./routes/test.routes";
6: 
7: const app = express();
8: 
9: const PORT = 3000;
10: 
11: app.use(cors());
12: app.use(express.json());
13: 
14: app.use("/api/auth", authRoutes);
15: app.use("/api/test", testRoutes);
16: app.use("/api/database", databaseRoutes);
17: 
18: app.listen(PORT, "0.0.0.0", () => {
19:   console.log(`Servidor funcionando en http://localhost:${PORT}`);
20: });
```

### Explicación detallada de cada línea:

#### Línea 1: `import express from "express";`
- **¿Qué hace?**: Importa la función principal de la librería Express desde la carpeta `node_modules`.
- **¿Para qué sirve?**: Permite crear la aplicación del servidor web.

#### Línea 2: `import cors from "cors";`
- **¿Qué hace?**: Importa la librería CORS (*Cross-Origin Resource Sharing* o Compartición de Recursos entre Orígenes Cruzados).
- **¿Para qué sirve?**: Por seguridad, los navegadores y aplicaciones bloquean peticiones que vengan de dominios o puertos distintos (por ejemplo, tu frontend en el puerto 8081 tratando de hablar con el backend en el puerto 3000). CORS le da "permiso" a clientes externos para comunicarse con nuestra API.

#### Líneas 3 a 5: `import authRoutes...`, `import databaseRoutes...`, `import testRoutes...`
- **¿Qué hacen?**: Importan los submódulos de rutas que separamos en archivos independientes dentro de `src/routes/`.
- **¿Por qué se hace así?**: Principio de **modularidad y separación de responsabilidades**. En vez de tener un archivo gigante de 2,000 líneas con todas las funciones del sistema, cada módulo gestiona lo suyo:
  - `auth.routes.ts`: Registro y login de usuarios.
  - `database.routes.ts`: Verificación de que MySQL responde.
  - `test.routes.ts`: Ruta simple para verificar que el servidor está vivo.

#### Línea 7: `const app = express();`
- **¿Qué hace?**: Ejecuta la función `express()` y guarda el objeto resultante en la constante `app`.
- **¿Qué es `app`?**: Es el **núcleo de tu servidor**. A partir de esta variable configurarás qué middlewares usar, qué rutas responder y en qué puerto escuchar.

#### Línea 9: `const PORT = 3000;`
- **¿Qué hace?**: Define el número de puerto TCP en el que tu computadora abrirá el servidor (el puerto `3000`).

#### Línea 11: `app.use(cors());`
- **¿Qué hace?**: Registra el middleware de CORS.
- **¿Qué es un Middleware?**: Es una función intermediaria que se ejecuta **antes** de que cualquier petición llegue a tus rutas. Cada vez que llega un mensaje de la app móvil, pasa primero por CORS para verificar los permisos de origen.

#### Línea 12: `app.use(express.json());`
- **¿Qué hace?**: Activa el middleware nativo de Express para interpretar formato JSON (*Body Parser*).
- **¿Por qué es vital?**: Cuando la app móvil envía un formulario con nombre, correo y contraseña, los datos viajan por la red como texto crudo en el cuerpo (*body*) del paquete HTTP. Este comando toma ese texto y lo convierte automáticamente en un objeto JavaScript accesible en `req.body.nombre`, `req.body.correo`, etc. **Sin esta línea, `req.body` sería `undefined` y el registro fallaría**.

#### Líneas 14 a 16: `app.use("/api/auth", authRoutes);` ...
- **¿Qué hacen?**: Asignan prefijos de URL a cada grupo de rutas:
  - Cualquier petición que empiece con `/api/auth` (como `/api/auth/register` o `/api/auth/login`) será manejada por `authRoutes`.
  - `/api/test` será manejada por `testRoutes`.
  - `/api/database` será manejada por `databaseRoutes`.

#### Líneas 18 a 20: `app.listen(PORT, "0.0.0.0", () => { ... });`
- **¿Qué hace?**: Enciende el servidor para que empiece a escuchar conexiones entrantes.
- **¡OJO! Pregunta trampa del profesor:** *"¿Por qué pusiste `"0.0.0.0"` como segundo parámetro en vez de dejarlo vacío o poner `"localhost"`?"*
  - **Tu respuesta:** Si pones `"localhost"` o `"127.0.0.1"`, el servidor **solo responderá a programas dentro de tu misma computadora**. Al poner `"0.0.0.0"`, le dices a Windows que escuche en **todas las interfaces de red**, permitiendo que un **celular físico conectado a la misma red Wi-Fi** o un emulador de Android (`10.0.2.2`) pueda conectarse con la IP de tu laptop (por ejemplo `http://192.168.1.75:3000`).

---

## 5. ¿En qué parte del Frontend se conecta con este servidor?

En la aplicación móvil, toda la comunicación hacia este servidor está centralizada en:
📁 [Frontend/src/services/auth-api.ts](file:///c:/proyectos/polidoc/Frontend/src/services/auth-api.ts)

1. **Configuración de la URL de conexión:**
   - Líneas 18-40: La función `getDefaultApiUrl()` detecta automáticamente si estás en la Web (`localhost:3000`), en un emulador de Android (`10.0.2.2:3000`) o en un celular físico real usando la IP de Expo (`Constants.expoConfig?.hostUri:3000`).
2. **Envío de peticiones HTTP:**
   - Línea 48:
     ```typescript
     response = await fetch(`${API_URL}/api/auth/${path}`, {
       method: "POST",
       headers: { "Content-Type": "application/json" },
       body: JSON.stringify(body),
     });
     ```
     Aquí es donde el celular genera el paquete HTTP que viaja a través de la red y es recibido en la **línea 18 de `server.ts`**.
