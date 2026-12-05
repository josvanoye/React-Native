# PoliDocs

Aplicación móvil para solicitar documentos escolares de la Universidad Politécnica de Victoria, pagarlos con una ficha de pago de referencia única y dar seguimiento al trámite. Incluye un módulo administrativo para validar pagos y avanzar cada solicitud hasta su entrega.

Proyecto de la materia Desarrollo de Aplicaciones Móviles.

## Tecnologías

- **App:** React Native, Expo y Expo Router (TypeScript)
- **Servidor:** Node.js, Express y TypeScript
- **Base de datos:** MySQL 8.0+
- **Seguridad:** bcryptjs (contraseñas) y JWT (sesiones de 8 horas)

## Estructura

- `Backend/`: API REST y script de la base de datos.
- `Frontend/`: aplicación móvil.
- `docs/`: informe técnico.

## Instalación y ejecución

### Requisitos
- Node.js y npm
- MySQL 8.0+
- Expo Go en el celular (opcional, para pruebas en dispositivo físico)

### 1. Base de datos
Crea la base `polidoc` ejecutando el script `Backend/database/schema.sql` en MySQL.

### 2. Variables de entorno
Copia `Backend/.env.example` a `Backend/.env` y completa los datos de conexión a MySQL y `JWT_SECRET`.

Genera un `JWT_SECRET` aleatorio de al menos 32 bytes:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Dependencias
```bash
npm install
cd Backend && npm install
cd ../Frontend && npm install
```

### 4. Cuenta de administrador
Las cuentas administrativas no se crean desde la app: se insertan directamente en la tabla `administradores`. La contraseña debe guardarse como hash bcrypt. Para generarlo (dentro de `Backend/`):

```bash
node -e "console.log(require('bcryptjs').hashSync('tu_contraseña', 10))"
```

Copia el hash resultante en la columna `contrasena` al insertar el administrador.

### 5. Ejecutar
En una terminal:
```bash
npm run backend
```
En otra terminal:
```bash
npm run frontend
```

Verifica que el servidor responda en `http://localhost:3000/api/test`.

### Conexión desde la app
La app usa `localhost` en web y simuladores, `10.0.2.2` en el emulador Android, y detecta la IP de la computadora en un teléfono físico con Expo Go. Si el teléfono no logra conectarse:
- Ambos dispositivos deben estar en la misma red Wi-Fi.
- Permite conexiones entrantes al puerto 3000 en el firewall.
- O define `EXPO_PUBLIC_API_URL` en un `.env` de la raíz con la IP de la computadora, por ejemplo `http://192.168.1.10:3000` (no uses `localhost` en el teléfono).

### Servidor en la nube
Servidor desplegado en Render: `https://react-native-2817.onrender.com`. El plan gratuito suspende el servidor tras un tiempo sin uso, por lo que la primera petición puede tardar varios segundos.

## API

- `POST /api/auth/register`: registro de estudiantes.
- `POST /api/auth/login`: inicio de sesión con matrícula o correo (estudiante) o correo (administrador).
- `GET /api/documentos`: catálogo de documentos.
- `/api/solicitudes`: crear y consultar solicitudes del alumno.
- `/api/notificaciones`: avisos y contador de no leídos.
- `/api/admin`: solicitudes, métricas, validar o rechazar pagos, avanzar etapa y cancelar.

## Equipo

- Sofia Magdalena Acuña Ibarra
- Ana Cassandra Cruz Villanueva
- Joseline Alejandra Vanoye Mata

## Licencia

MIT
