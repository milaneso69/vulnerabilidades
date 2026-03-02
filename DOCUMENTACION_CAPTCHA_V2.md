# DOCUMENTACIÓN DE IMPLEMENTACIÓN - CAPTCHA V2

## REQUISITO DE SEGURIDAD: PROTECCIÓN CONTRA ATAQUES AUTOMATIZADOS Y FUERZA BRUTA

---

## 1. NOMBRE DEL REQUISITO

**VALIDACIÓN DE USUARIO REAL CON RECAPTCHA V2** (formerly known as "I'm not a robot")

Previene ataques de fuerza bruta, botnets y acceso automatizado no autorizado al módulo de autenticación.

---

## 2. LIBRERÍAS E INSTALACIÓN

### 2.1 Frontend - ngx-captcha

Ubicación de ejecución: `D:\UTCV\8vo Cuatrimestre\Tu tio\ANGULAR\Vulnerabilidades\`

Comando de instalación:
```bash
npm install ngx-captcha
```

Captura: Mostrar terminal con el comando y su ejecución exitosa

### 2.2 Backend - axios

Ubicación de ejecución: `D:\UTCV\8vo Cuatrimestre\Tu tio\ANGULAR\backend\`

Comando de instalación:
```bash
npm install axios
```

Captura: Mostrar terminal con el comando y su ejecución exitosa

---

## 3. UBICACIÓN E IMPLEMENTACIÓN EN EL CÓDIGO

### 3.1 FRONTEND - Componente Login

#### 3.1.1 Archivo: login.component.ts
**Ruta:** `D:\UTCV\8vo Cuatrimestre\Tu tio\ANGULAR\Vulnerabilidades\src\app\auth\login\login.component.ts`

**Captura: Líneas 1-43**

Descripción: Contiene los imports necesarios (declare var grecaptcha), propiedades recaptchaToken y siteKey, constructor con servicios inyectados, y el método login() que obtiene el token del CAPTCHA usando grecaptcha.getResponse() y valida que no esté vacío.

---

#### 3.1.2 Archivo: login.component.html
**Ruta:** `D:\UTCV\8vo Cuatrimestre\Tu tio\ANGULAR\Vulnerabilidades\src\app\auth\login\login.component.html`

**Captura: Líneas 30-40**

Descripción: Widget reCAPTCHA v2 con class="g-recaptcha" que muestra la casilla "I'm not a robot" y el botón de envío "Iniciar Sesión".

---

#### 3.1.3 Archivo: login.component.css
**Ruta:** `D:\UTCV\8vo Cuatrimestre\Tu tio\ANGULAR\Vulnerabilidades\src\app\auth\login\login.component.css`

**Captura: Líneas 118-125**

Descripción: Estilos del contenedor reCAPTCHA (.recaptcha-container) que centra el widget y lo escala a 0.9 para ajustarlo mejor en el formulario.

---

#### 3.1.4 Archivo: index.html
**Ruta:** `D:\UTCV\8vo Cuatrimestre\Tu tio\ANGULAR\Vulnerabilidades\src\index.html`

**Captura: Última línea antes de </body>**

Descripción: Script de Google reCAPTCHA que debe estar cargado en el HTML para que el widget funcione correctamente.

```html
<script src="https://www.google.com/recaptcha/api.js" async defer></script>
```

---

#### 3.1.5 Archivo: auth.service.ts
**Ruta:** `D:\UTCV\8vo Cuatrimestre\Tu tio\ANGULAR\Vulnerabilidades\src\app\auth\auth.service.ts`

**Captura: Método login() completo**

Descripción: El método login() del servicio fue modificado para aceptar el parámetro recaptchaToken y enviarlo al backend junto con email y password.

---

### 3.2 BACKEND - Controlador de Autenticación

#### 3.2.1 Archivo: authController.js
**Ruta:** `D:\UTCV\8vo Cuatrimestre\Tu tio\ANGULAR\backend\controllers\authController.js`

**Captura 1: Líneas 1-10**

Descripción: Imports requeridos (axios) y configuración de RECAPTCHA_SECRET_KEY desde variables de entorno.

---

**Captura 2: Líneas 8-40**

Descripción: Función verifyRecaptcha() que realiza una solicitud POST a Google para validar el token reCAPTCHA. Google responde con un objeto que contiene success y opcionalmente un score. La función retorna {isValid, score}.

---

**Captura 3: Líneas 70-95**

Descripción: Método login() que extrae recaptchaToken del body de la solicitud, lo valida con verifyRecaptcha(), y si no es válido retorna error 403. Si es válido, procede con la autenticación normal.

---

#### 3.2.2 Archivo: .env
**Ruta:** `D:\UTCV\8vo Cuatrimestre\Tu tio\ANGULAR\backend\.env`

**Captura: Línea de RECAPTCHA_SECRET_KEY**

Descripción: Variable de entorno que contiene la Secret Key de Google reCAPTCHA. Se usa en authController.js para verificar el token con Google.

```
RECAPTCHA_SECRET_KEY=tu_secret_key_de_google
```

---

## 4. PASOS DE IMPLEMENTACIÓN (PASO A PASO)

**Paso 1:** Ir a https://www.google.com/recaptcha/admin → Crear sitio → reCAPTCHA v2 Checkbox → Agregar dominio "localhost" → Copiar Site Key y Secret Key

**Paso 2:** En frontend (Vulnerabilidades/):
```bash
npm install ngx-captcha
```

**Paso 3:** En backend (backend/):
```bash
npm install axios
```

**Paso 4:** Reemplazar Site Key en login.component.ts línea 22 con la clave de Google

**Paso 5:** Agregar Secret Key en backend/.env:
```
RECAPTCHA_SECRET_KEY=tu_secret_key_de_google
```

**Paso 6:** Flujo de validación
- Usuario llena email y contraseña
- Usuario marca casilla "I'm not a robot"
- Usuario hace clic en "Iniciar Sesión"
- Frontend obtiene token con grecaptcha.getResponse()
- Frontend envía token al backend
- Backend verifica con Google
- Si es válido, se autentica. Si no, muestra error

---

## 5. EVIDENCIA DE IMPLEMENTACIÓN

### 5.1 Widget reCAPTCHA en el Frontend
**Ubicación:** http://localhost:4200/login

**Captura:** Pantalla completa del formulario mostrando:
- Campo email y contraseña
- Casilla "I'm not a robot" del CAPTCHA
- Botón "Iniciar Sesión"
- Badge "reCAPTCHA" en esquina inferior derecha

**Después de marcar:** La casilla muestra palomita o marca de verificación

---

### 5.2 Logs del Backend
**Ubicación:** Terminal donde corre `npm run dev` en backend/

**Captura:** Logs mostrando validación exitosa del reCAPTCHA quando se intenta login

---

### 5.3 Error sin CAPTCHA
**Ubicación:** Frontend - formulario de login

**Captura:** Mensaje de error "Por favor verifica el reCAPTCHA" cuando se intenta enviar sin marcar la casilla

---

### 5.4 Login Exitoso
**Ubicación:** http://localhost:4200/dashboard/home

**Captura:** Página del dashboard después de autenticación exitosa con reCAPTCHA validado

---

## 6. RESUMEN DE CAMBIOS REALIZADOS

| Archivo | Cambios | Líneas |
|---------|---------|--------|
| login.component.ts | Imports grecaptcha, propiedades siteKey/recaptchaToken, método login() | 1-43 |
| login.component.html | Widget g-recaptcha agregado | 30-40 |
| login.component.css | Estilos .recaptcha-container | 118-125 |
| index.html | Script de Google reCAPTCHA | Última línea |
| auth.service.ts | Parámetro recaptchaToken en método login() | Método login() |
| authController.js | Función verifyRecaptcha() y validación en login() | Líneas 1-95 |
| .env | Variable RECAPTCHA_SECRET_KEY | Nueva línea |

---

## 7. MATRIZ DE AMENAZA Y CONTRAMEDIDA

| Amenaza Identificada | Contramedida Aplicada | Validación |
|----------------------|---------------------|-----------|
| Ataques de fuerza bruta | reCAPTCHA v2 verifica usuario real | Frontend + Backend |
| Acceso automatizado no autorizado | Token verificado con servidores Google | Validación sincrónica en servidor |
| Botnets intentando múltiples logins | Challenge interactivo "I'm not a robot" | Requiere interacción humana |

