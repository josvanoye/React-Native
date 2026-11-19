# 📚 Índice y Guía de Estudio — Backend de PoliDoc

> **Dirigido a:** Estudiante encargada del Backend de PoliDoc  
> **Objetivo:** Dominar al 100% la arquitectura, cada línea de código, variables, conexiones con la base de datos MySQL y la comunicación con la aplicación móvil (Frontend) para responder con total seguridad ante cualquier pregunta del profesor o evaluador.

---

## 🎯 ¿Por qué existen estos documentos?

Cuando desarrollas un proyecto con apoyo de Inteligencia Artificial o herramientas modernas, los profesores suelen evaluar con preguntas profundas para comprobar si **realmente entiendes lo que hace el sistema** o si solamente copiaste código.

Esta serie de guías te explica **absolutamente todo**, sin dar nada por sentado, con explicaciones línea por línea, diagramas visuales, analogías sencillas y las referencias exactas (archivo y línea) tanto en el **Backend** como en el **Frontend**.

---

## 🗺️ Mapa de Documentos de Estudio

Te recomendamos estudiar los documentos en este orden:

| # | Documento | Tema Principal | Archivos Clave Analizados |
|---|---|---|---|
| **01** | [01_que_es_express_y_servidor.md](file:///c:/proyectos/polidoc/docs/01_que_es_express_y_servidor.md) | **¿Qué es Express.js, qué es una API REST y cómo funciona el servidor?**<br>• Por qué la app móvil jamás debe conectarse directo a MySQL.<br>• Explicación línea por línea de `server.ts`.<br>• Qué es CORS, qué es un middleware y por qué escuchamos en `0.0.0.0`. | [Backend/src/server.ts](file:///c:/proyectos/polidoc/Backend/src/server.ts) |
| **02** | [02_conexion_base_de_datos_mysql.md](file:///c:/proyectos/polidoc/docs/02_conexion_base_de_datos_mysql.md) | **Conexión a MySQL y Connection Pool**<br>• Explicación línea por línea de `connection.ts`.<br>• ¿Qué es un Pool de Conexiones (`createPool`) vs `createConnection`?<br>• Variables de entorno (`.env`) y seguridad.<br>• ¿El Frontend llama directo a la base de datos? (No, y por qué). | [Backend/src/database/connection.ts](file:///c:/proyectos/polidoc/Backend/src/database/connection.ts)<br>[Backend/.env](file:///c:/proyectos/polidoc/Backend/.env)<br>[Backend/src/routes/database.routes.ts](file:///c:/proyectos/polidoc/Backend/src/routes/database.routes.ts) |
| **03** | [03_registro_de_usuarios_paso_a_paso.md](file:///c:/proyectos/polidoc/docs/03_registro_de_usuarios_paso_a_paso.md) | **Flujo Completo de Registro de Estudiantes**<br>• Recorrido de punta a punta: desde el botón en la app móvil hasta el disco duro de MySQL.<br>• Explicación línea por línea del endpoint `POST /register`.<br>• Validaciones dobles, hashing con `bcrypt`, inyección SQL y manejo de duplicados (409).<br>• Dónde y cómo se llama en el Frontend (archivos y líneas exactas). | [Backend/src/routes/auth.routes.ts](file:///c:/proyectos/polidoc/Backend/src/routes/auth.routes.ts#L49-L106)<br>[Frontend/src/app/registro.tsx](file:///c:/proyectos/polidoc/Frontend/src/app/registro.tsx)<br>[Frontend/src/services/auth-api.ts](file:///c:/proyectos/polidoc/Frontend/src/services/auth-api.ts) |
| **04** | [04_login_y_tokens_jwt.md](file:///c:/proyectos/polidoc/docs/04_login_y_tokens_jwt.md) | **Inicio de Sesión, Roles y JSON Web Tokens (JWT)**<br>• Explicación línea por línea del endpoint `POST /login`.<br>• Consulta con `UNION ALL` (alumnos y administradores).<br>• Comparación de hash con `bcrypt.compare`.<br>• Firma de tokens JWT para mantener sesiones sin estado (Stateless). | [Backend/src/routes/auth.routes.ts](file:///c:/proyectos/polidoc/Backend/src/routes/auth.routes.ts#L108-L151)<br>[Frontend/src/app/index.tsx](file:///c:/proyectos/polidoc/Frontend/src/app/index.tsx)<br>[Frontend/src/context/auth-context.tsx](file:///c:/proyectos/polidoc/Frontend/src/context/auth-context.tsx) |
| **05** | [05_guia_de_defensa_preguntas_profesor.md](file:///c:/proyectos/polidoc/docs/05_guia_de_defensa_preguntas_profesor.md) | **Acordeón de Defensa: Las Preguntas Trampa del Profesor**<br>• Las 15 preguntas más temidas explicadas de manera sencilla pero técnicamente impecable.<br>• Respuestas directas, conceptos clave y cómo defender tu trabajo con seguridad. | Todo el sistema |

---

## 💡 Consejo Rápido para tu Exposición

Si el profesor te pregunta:
> *"¿Cuál es tu rol en el proyecto y qué parte hiciste?"*

Tu respuesta ideal:
> *"Soy la encargada de la arquitectura del **Backend**. Diseñé la **API REST con Express y Node.js en TypeScript**, configuré la capa de persistencia conectada a **MySQL mediante un Pool de Conexiones optimizado**, e implementé el sistema de **autenticación y registro de usuarios** con cifrado unidireccional `bcrypt` y protección contra inyección SQL con consultas preparadas. Además, coordiné los contratos de datos y endpoints para que la aplicación móvil en React Native pueda comunicarse de forma segura con el servidor."*
