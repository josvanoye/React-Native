# 🎓 Guía 05: Acordeón de Defensa — Las 15 Preguntas Trampa del Profesor

> **Propósito:** Esta guía contiene las preguntas más habituales que un profesor o evaluador de sistemas realiza para verificar si un estudiante realmente comprende su código o si solo lo generó con IA sin entenderlo.  
> **Cómo usarla:** Léela antes de tu presentación. Si respondes con las palabras clave sugeridas y señalas el archivo y línea exacta en la pantalla, el profesor sabrá de inmediato que tienes dominio absoluto del proyecto.

---

### Pregunta 1: *"¿Qué es Express y por qué lo usaron en lugar de Node.js nativo?"*
- **Lo que evalúa el profesor:** Si sabes qué herramienta estás usando y por qué existe.
- **Tu respuesta:**
  > *"Node.js nativo tiene un módulo HTTP básico, pero requeriría escribir cientos de líneas manuales para procesar URLs, métodos (GET, POST), cabeceras y decodificar JSONs. Express es un framework minimalista que estandariza la arquitectura de rutas, middlewares y manejo de peticiones y respuestas, permitiéndonos construir una API REST robusta, modular y fácil de mantener."*
- **Dónde mostrarlo:** [Backend/src/server.ts](file:///c:/proyectos/polidoc/Backend/src/server.ts#L7).

---

### Pregunta 2: *"¿Por qué la app móvil de React Native no se conecta directo a MySQL?"*
- **Lo que evalúa el profesor:** Arquitectura de seguridad básica en sistemas móviles.
- **Tu respuesta:**
  > *"Por 4 razones críticas, profesor:*
  > *1. **Seguridad de credenciales:** Si nos conectáramos directo, el usuario y contraseña de MySQL estarían dentro del código de la app; cualquier persona podría descompilar el APK y robarse el acceso a toda la base de datos.*
  > *2. **Bloqueo de puertos:** MySQL usa el puerto 3306, el cual está bloqueado en redes móviles (datos celulares) y redes escolares públicas.*
  > *3. **Centralización de reglas de negocio:** Las validaciones y el cifrado de contraseñas deben ejecutarse en un entorno seguro y controlado.*
  > *4. **Arquitectura desacoplada:** El frontend solo se preocupa por la interfaz de usuario y consume datos en formato estándar JSON a través de HTTP."*

---

### Pregunta 3: *"¿Qué es un Connection Pool (`createPool`) y por qué no usaron `createConnection`?"*
- **Lo que evalúa el profesor:** Rendimiento, concurrencia y buenas prácticas en bases de datos.
- **Tu respuesta:**
  > *"Si usáramos `createConnection`, tendríamos una sola conexión abierta para toda la aplicación; si varios estudiantes intentan registrarse al mismo tiempo, las peticiones se bloquearían o el servidor se caería si la conexión sufre un microcorte. Con `createPool` en [connection.ts](file:///c:/proyectos/polidoc/Backend/src/database/connection.ts#L14-L23), mantenemos un grupo administrado de hasta 10 conexiones reciclables (`connectionLimit: 10`), con cola de espera automática (`waitForConnections: true`), lo que garantiza alta concurrencia y tolerancia a fallos."*
- **Dónde mostrarlo:** [Backend/src/database/connection.ts](file:///c:/proyectos/polidoc/Backend/src/database/connection.ts#L14-L23).

---

### Pregunta 4: *"¿Qué es una Inyección SQL y cómo la estás evitando en tu código?"*
- **Lo que evalúa el profesor:** Ciberseguridad en desarrollo web y backend.
- **Tu respuesta:**
  > *"Una inyección SQL ocurre cuando un usuario malintencionado escribe código SQL dentro de un campo de texto (por ejemplo en el nombre o matrícula) para alterar la consulta original. Nosotros lo prevenimos al 100% usando **Consultas Preparadas (Prepared Statements)** con el método `connection.execute` y marcadores de posición con signos de interrogación `(?, ?, ?, ?, ?, ?)`. De esta manera, el motor de MySQL compila primero la estructura SQL y trata las variables estrictamente como datos literales, neutralizando cualquier intento de inyección."*
- **Dónde mostrarlo:** [Backend/src/routes/auth.routes.ts](file:///c:/proyectos/polidoc/Backend/src/routes/auth.routes.ts#L81-L86).

---

### Pregunta 5: *"¿Cómo se guardan las contraseñas en MySQL? ¿Se pueden desencriptar si alguien entra a la base de datos?"*
- **Lo que evalúa el profesor:** Criptografía y protección de datos personales.
- **Tu respuesta:**
  > *"Las contraseñas **NUNCA** se guardan en texto plano ni se encriptan con algoritmos reversibles. Utilizamos **hashing unidireccional con bcrypt** (`bcrypt.hash(password, 12)`). Un hash es irreversible por definición matemática: ni siquiera los administradores del sistema pueden conocer la contraseña del alumno. Al iniciar sesión, usamos `bcrypt.compare`, que calcula internamente el hash del texto ingresado y verifica si coincide con el almacenado."*
- **Dónde mostrarlo:** [Backend/src/routes/auth.routes.ts](file:///c:/proyectos/polidoc/Backend/src/routes/auth.routes.ts#L80) y [Línea 135](file:///c:/proyectos/polidoc/Backend/src/routes/auth.routes.ts#L135).

---

### Pregunta 6: *"¿Qué significa el número 12 en `bcrypt.hash(password, 12)`?"*
- **Lo que evalúa el profesor:** Si conoces los parámetros de las funciones que llamaste.
- **Tu respuesta:**
  > *"Representa el **factor de costo** o rondas de salt (*salt rounds*). Específicamente significa $2^{12} = 4,096$ iteraciones del algoritmo de derivación de claves Blowfish. Es el valor óptimo recomendado actualmente: es imperceptible para un usuario humano (toma unos milisegundos), pero hace computacionalmente imposible que un atacante intente descifrar contraseñas mediante ataques de fuerza bruta o tablas arcoíris (*rainbow tables*)."*
- **Dónde mostrarlo:** [Backend/src/routes/auth.routes.ts](file:///c:/proyectos/polidoc/Backend/src/routes/auth.routes.ts#L80).

---

### Pregunta 7: *"¿Por qué validas los datos en el Backend si el formulario en la app móvil ya los valida?"*
- **Lo que evalúa el profesor:** Principio de diseño de seguridad (Zero Trust).
- **Tu respuesta:**
  > *"Por el principio de **Cero Confianza (Zero Trust)**. La validación en el Frontend (React Native) existe por **experiencia de usuario** (UX), para avisarle rápido al alumno si le faltó llenar un campo. Pero un atacante puede omitir la app móvil y enviar peticiones directas a nuestra API usando herramientas como Postman, Insomnia o un script de cURL. El Backend siempre debe ser la autoridad máxima y validar tipos, longitudes, rangos de cuatrimestre y formatos de correo antes de tocar la base de datos."*
- **Dónde mostrarlo:** [Backend/src/routes/auth.routes.ts](file:///c:/proyectos/polidoc/Backend/src/routes/auth.routes.ts#L58-L77).

---

### Pregunta 8: *"¿Qué pasa si dos estudiantes intentan registrarse con la misma matrícula o el mismo correo?"*
- **Lo que evalúa el profesor:** Restricciones de integridad relacional y control de errores HTTP.
- **Tu respuesta:**
  > *"En MySQL, las columnas `matricula` y `correo_institucional` tienen la restricción `UNIQUE`. Si se intenta insertar un duplicado, MySQL rechaza la operación con el error `ER_DUP_ENTRY`. En el Backend detectamos ese error específico mediante la función `isDuplicateEntry(error)` y le respondemos al cliente con un código **HTTP 409 Conflict** y el mensaje amigable: 'La matrícula o el correo ya están registrados', evitando que el servidor falle."*
- **Dónde mostrarlo:** [Backend/src/routes/auth.routes.ts](file:///c:/proyectos/polidoc/Backend/src/routes/auth.routes.ts#L37-L39) y [Líneas 98-101](file:///c:/proyectos/polidoc/Backend/src/routes/auth.routes.ts#L98-L101).

---

### Pregunta 9: *"¿Qué es un Middleware en Express y cuáles estás usando en `server.ts`?"*
- **Lo que evalúa el profesor:** Comprensión del ciclo de vida de una petición en Express.
- **Tu respuesta:**
  > *"Un middleware es una función intermediaria que se ejecuta en cadena antes de que la petición llegue a la ruta final. En `server.ts` usamos dos:*
  > *1. **`cors()`**: Permite que clientes de diferentes orígenes puedan conectarse a nuestra API sin ser bloqueados por políticas del navegador.*
  > *2. **`express.json()`**: Interpreta el cuerpo de las peticiones entrantes que vienen en formato JSON y lo transforma en un objeto accesible en `req.body`."*
- **Dónde mostrarlo:** [Backend/src/server.ts](file:///c:/proyectos/polidoc/Backend/src/server.ts#L11-L12).

---

### Pregunta 10: *"¿Por qué en `app.listen` pusiste `"0.0.0.0"` en vez de `"localhost"`?"*
- **Lo que evalúa el profesor:** Redes y configuración de despliegue.
- **Tu respuesta:**
  > *"Porque si dejamos `localhost` o `127.0.0.1`, el servidor únicamente acepta conexiones originadas dentro de la misma computadora. Al especificar `"0.0.0.0"`, Express escucha en **todas las interfaces de red disponibles**, lo cual es indispensable para que podamos conectar un celular físico real por Wi-Fi o un emulador de Android a través de su puerta de enlace (`10.0.2.2`)."*
- **Dónde mostrarlo:** [Backend/src/server.ts](file:///c:/proyectos/polidoc/Backend/src/server.ts#L18).

---

### Pregunta 11: *"¿Qué es el archivo `.env` y por qué no lo subiste a GitHub?"*
- **Lo que evalúa el profesor:** Gestión de secretos y uso de `.gitignore`.
- **Tu respuesta:**
  > *"El archivo `.env` almacena las **variables de entorno** sensibles del sistema (host, usuario y contraseña de la base de datos, puerto y clave secreta del token JWT). Jamás debe subirse a Git por seguridad de la información; por eso está explícitamente listado en el archivo `.gitignore`. En su lugar, se sube un `.env.example` como plantilla para que otros desarrolladores sepan qué variables deben configurar localmente."*
- **Dónde mostrarlo:** [.gitignore](file:///c:/proyectos/polidoc/.gitignore) y [Backend/.env.example](file:///c:/proyectos/polidoc/Backend/.env.example).

---

### Pregunta 12: *"¿Qué significa que una función sea `async` y use `await`?"*
- **Lo que evalúa el profesor:** Programación asíncrona en JavaScript / TypeScript.
- **Tu respuesta:**
  > *"Node.js trabaja con un modelo de ejecución no bloqueante de un solo hilo (Single Threaded Event Loop). Si hiciéramos una consulta a MySQL de forma síncrona, todo el servidor se congelaría esperando la respuesta del disco. Con `async` y `await`, indicamos que la operación devuelve una Promesa; el servidor pausa esa función específica y sigue atendiendo otras peticiones hasta que MySQL o `bcrypt` terminan su trabajo, garantizando un servidor ultra veloz."*

---

### Pregunta 13: *"¿Qué es un Token JWT y qué información viaja adentro?"*
- **Lo que evalúa el profesor:** Autenticación moderna Stateless.
- **Tu respuesta:**
  > *"Es un JSON Web Token firmado criptográficamente con el algoritmo HMAC-SHA256 usando nuestra clave secreta. En el payload viaja el rol del usuario (`alumno` o `admin`) y en el subject (`sub`) viaja su ID único de MySQL. Tiene una vigencia de 8 horas (`expiresIn: '8h'`). Permite que el celular demuestre que está autenticado en cada petición sin necesidad de reenviar su contraseña."*
- **Dónde mostrarlo:** [Backend/src/routes/auth.routes.ts](file:///c:/proyectos/polidoc/Backend/src/routes/auth.routes.ts#L140-L144).

---

### Pregunta 14: *"Explícame el recorrido exacto de los datos cuando presiono 'Registrarme' en la app."*
- **Lo que evalúa el profesor:** Trazabilidad completa de punta a punta.
- **Tu respuesta:**
  > *"1. El alumno llena el formulario en [registro.tsx](file:///c:/proyectos/polidoc/Frontend/src/app/registro.tsx#L72). Al presionar el botón se ejecuta `registrar()` y valida que los campos no estén vacíos.*
  > *2. En la línea 88 se llama a `registrarAlumno(datos)` del archivo [auth-api.ts](file:///c:/proyectos/polidoc/Frontend/src/services/auth-api.ts#L69-L78).*
  > *3. `auth-api.ts` hace un `fetch` con método POST enviando los datos como JSON hacia `http://IP:3000/api/auth/register`.*
  > *4. En el Backend, [server.ts](file:///c:/proyectos/polidoc/Backend/src/server.ts#L14) recibe la petición y la deriva al enrutador `auth.routes.ts`.*
  > *5. En [auth.routes.ts](file:///c:/proyectos/polidoc/Backend/src/routes/auth.routes.ts#L49), el endpoint valida longitudes, regex de correo y cuatrimestre.*
  > *6. Se cifra la contraseña con `bcrypt.hash(password, 12)` en la línea 80.*
  > *7. Se ejecuta la inserción con consulta preparada `connection.execute` hacia la tabla `estudiantes` en la línea 81.*
  > *8. Se responde con código HTTP 201 Created y el nuevo ID generado.*
  > *9. El celular recibe la confirmación y muestra una alerta indicando que la cuenta fue creada, redirigiendo a la pantalla de inicio de sesión."*

---

### Pregunta 15: *"¿Qué significan los códigos de estado HTTP que devuelven tus rutas?"*
- **Lo que evalúa el profesor:** Estándares de la arquitectura REST.
- **Tu respuesta:**
  > *• **`200 OK`**: Petición procesada exitosamente (usado en el Login).*  
  > *• **`201 Created`**: Nuevo recurso creado satisfactoriamente en la base de datos (usado en el Registro de estudiantes).*  
  > *• **`400 Bad Request`**: Datos inválidos o faltantes enviados por el cliente.*  
  > *• **`401 Unauthorized`**: Credenciales incorrectas al intentar iniciar sesión.*  
  > *• **`409 Conflict`**: Conflicto de unicidad en la base de datos (matrícula o correo ya registrados).*  
  > *• **`500 Internal Server Error`**: Error inesperado del servidor o falla de conexión con MySQL.*
