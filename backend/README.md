# Sistema de Gestión de Pacientes - Setup Guide

## 📋 Requisitos
- Node.js v16+
- PostgreSQL 12+
- npm o yarn

## 🚀 Pasos de Instalación

### 1. Backend Setup

```bash
cd backend
npm install
```

### 2. Configurar Variables de Entorno
Edita el archivo `.env` con tus credenciales de PostgreSQL:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=bd_vulnerabilidades
DB_USER=postgres
DB_PASSWORD=tu_contraseña_postgres
JWT_SECRET=tu_clave_secreta_muy_segura
PORT=3000
```

### 3. Crear las Tablas en PostgreSQL

En pgAdmin, ejecuta el script SQL:

```sql
CREATE TABLE medico (
    id_medico INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellidoPaterno VARCHAR(100) NOT NULL,
    apellidoMaterno VARCHAR(100),
    telefono VARCHAR(15),
    email VARCHAR(150) UNIQUE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE paciente (
    id_paciente INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellidoPaterno VARCHAR(100) NOT NULL,
    apellidoMaterno VARCHAR(100),
    fecha_nacimiento DATE NOT NULL,
    genero VARCHAR(20) CHECK (genero IN ('Masculino','Femenino','Otro')) NOT NULL,
    telefono VARCHAR(15),
    direccion VARCHAR(200),
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    id_medico INT,
    CONSTRAINT fk_medico
        FOREIGN KEY (id_medico)
        REFERENCES medico(id_medico)
        ON DELETE SET NULL
        ON UPDATE CASCADE
);

CREATE INDEX idx_paciente_medico ON paciente(id_medico);
CREATE INDEX idx_medico_email ON medico(email);
```

### 4. Iniciar el Backend

```bash
# Modo desarrollo (con auto-reload)
npm run dev

# Modo producción
npm run start
```

El servidor estará disponible en: **http://localhost:3000**

### 5. Confirmar conexión

Visita: `http://localhost:3000/api/health`

Deberías ver: `{"status":"Server is running"}`

---

## 🔐 Endpoints de la API

### Autenticación

**POST** `/api/auth/register`
```json
{
  "email": "doctor@example.com",
  "password": "password123",
  "name": "Juan",
  "apellidoPaterno": "García",
  "apellidoMaterno": "López",
  "telefono": "123456789"
}
```

**POST** `/api/auth/login`
```json
{
  "email": "doctor@example.com",
  "password": "password123"
}
```

### Pacientes (Requieren Token)

**GET** `/api/patients`
- Obtiene todos los pacientes del médico

**GET** `/api/patients/:id`
- Obtiene un paciente específico

**POST** `/api/patients`
```json
{
  "name": "Carlos López",
  "phone": "987654321",
  "dateOfBirth": "1990-05-15",
  "address": "Calle Principal 123",
  "medicalHistory": "Masculino"
}
```

**PUT** `/api/patients/:id`
- Actualiza un paciente

**DELETE** `/api/patients/:id`
- Elimina un paciente

---

## 🅰️ Angular Setup

El frontend ya está configurado en la carpeta `Vulnerabilidades`.

```bash
cd Vulnerabilidades
npm install
ng serve --host 0.0.0.0
```

Accede en: `http://localhost:4200`

---

## ⚠️ Notas Importantes

1. **Contraseña provisoria**: El login actualmente usa una contraseña temporal. 
   - Debes agregar una columna `password` a la tabla `medico` para usar bcrypt completo.

2. **CORS**: El backend permite requests desde `*`. En producción, configura:
   ```javascript
   cors({ origin: 'https://tu-dominio.com' })
   ```

3. **Tokens JWT**: Duran 7 días. Se guardan en `localStorage`.

4. **Seguridad**: 
   - Nunca expongas credenciales en git
   - Usa HTTPS en producción
   - Implementa rate limiting

---

## 📌 Estructura de Carpetas

```
backend/
├── config/
│   └── database.js
├── controllers/
│   ├── authController.js
│   └── patientController.js
├── middleware/
│   └── auth.js
├── routes/
│   ├── auth.js
│   └── patients.js
├── .env
├── package.json
└── server.js
```

---

## 🐛 Troubleshooting

### Error: "Connection refused"
- Verifica que PostgreSQL esté ejecutándose
- Confirma credenciales en `.env`

### Error: "EADDRINUSE"
- El puerto 3000 está en uso. Cambia en `.env`

### Error: "No authorization token"
- Agrega el header: `Authorization: Bearer tu_token_jwt`

---

## 📞 Soporte

Para más detalles sobre las rutas, mira:
- `routes/auth.js` - Autenticación
- `routes/patients.js` - Gestión de pacientes
