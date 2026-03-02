# DOCUMENTACIÓN DE IMPLEMENTACIÓN - ENCRIPTACIÓN DE CONTRASEÑAS

## REQUISITO DE SEGURIDAD: PROTECCIÓN DE CREDENCIALES MEDIANTE HASHING BCRYPT

---

## 1. NOMBRE DEL REQUISITO

**ALMACENAMIENTO SEGURO DE CONTRASEÑAS CON BCRYPT** (Hash + Salt criptográfico)

Protege las credenciales de usuarios mediante algoritmo bcrypt con salt autogenerado. Impide que contraseñas legibles se almacenen en la base de datos y previene ataques de rainbow tables.

---

## 2. LIBRERÍAS E INSTALACIÓN

### 2.1 Backend - bcryptjs

Ubicación de ejecución: `D:\UTCV\8vo Cuatrimestre\Tu tio\ANGULAR\backend\`

Comando de instalación:
```bash
npm install bcryptjs
```

Captura: Terminal mostrando instalación exitosa

---

## 3. UBICACIÓN E IMPLEMENTACIÓN EN EL CÓDIGO

### 3.1 Archivo: authController.js
**Ruta:** `D:\UTCV\8vo Cuatrimestre\Tu tio\ANGULAR\backend\controllers\authController.js`

**Captura 1: Líneas 1-5**

Descripción: Import de bcryptjs. const bcrypt = require('bcryptjs');

---

**Captura 2: Líneas 38-68 (función register)**

Descripción: En registro, línea 59 hashea la contraseña con bcrypt.hash(password, 10) donde 10 es el cost factor (rounds de encriptación). Luego almacena hashedPassword en la BD en lugar de la contraseña original.

---

**Captura 3: Líneas 100-130 (función login)**

Descripción: En login, extrae la contraseña hasheada de la BD y compara con bcrypt.compare(password, doctor.password). Devuelve true si coinciden, false si no. Sin revelar información sobre cuál es incorrecta.

---

### 3.2 Archivo: package.json
**Ruta:** `D:\UTCV\8vo Cuatrimestre\Tu tio\ANGULAR\backend\package.json`

**Captura: Líneas de dependencias mostrando bcryptjs**

Descripción: Muestra que bcryptjs está listado en dependencies con su versión.

```json
"bcryptjs": "^2.4.3"
```

---

## 4. PASOS DE IMPLEMENTACIÓN

**Paso 1:** En backend (backend/):
```bash
npm install bcryptjs
```

**Paso 2:** En authController.js línea 1, importar bcryptjs:
```javascript
const bcrypt = require('bcryptjs');
```

**Paso 3:** En función register() línea 59, hashear contraseña antes de guardar:
```javascript
const hashedPassword = await bcrypt.hash(password, 10);
```

**Paso 4:** Guardar hashedPassword en BD en lugar de password original

**Paso 5:** En función login() línea ~110, comparar contraseña con hash:
```javascript
const isPasswordValid = await bcrypt.compare(password, doctor.password);
```

**Paso 6:** Validar que bcrypt.compare devuelva true antes de autenticar

---

## 5. EVIDENCIA DE IMPLEMENTACIÓN

### 5.1 Código de Hashing en Registro
**Ubicación:** authController.js líneas 59 y 65

**Captura:** Código mostrando bcrypt.hash() y el almacenamiento de hashedPassword en BD

---

### 5.2 Código de Comparación en Login
**Ubicación:** authController.js línea ~110

**Captura:** Código mostrando bcrypt.compare() comparando contraseña ingresada con hash almacenado

---

### 5.3 Base de Datos
**Ubicación:** Tabla medico, columna password

**Captura:** Registro de usuario mostrando que el campo password contiene un hash (cadena larga de caracteres aleatorios) en lugar de texto plano

Hash debe verse así:
```
$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86E36P4/LYG
```

---

### 5.4 Flujo Funcional
**Ubicación:** Browser dev tools → Network tab durante login

**Captura:** Request POST a /api/auth/login mostrando:
- En payload: email y password (contraseña en texto plano)
- En response: token y doctor (sin contraseña devuelta)

---

## 6. RESUMEN DE CAMBIOS REALIZADOS

| Archivo | Cambios | Líneas |
|---------|---------|--------|
| authController.js | Import bcryptjs | Línea 1 |
| authController.js | bcrypt.hash() en register | Línea 59 |
| authController.js | Almacenamiento de hashedPassword | Línea 65 |
| authController.js | bcrypt.compare() en login | Línea ~110 |
| package.json | Dependencia bcryptjs agregada | Dependencies |

---

## 7. MATRIZ DE AMENAZA Y CONTRAMEDIDA

| Amenaza Identificada | Contramedida Aplicada | Validación |
|----------------------|---------------------|-----------|
| Exposición de contraseñas en BD | Bcrypt con 10 rounds de salt | Imposible reverse engineer |
| Ataques de rainbow tables | Salt automático + hash irreversible | Único por cada contraseña |
| Fuerza bruta en BD comprometida | Hash bcrypt computacionalmente costoso | Requiere años de cálculo |
| Almacenamiento inseguro de credenciales | Nunca se guarda contraseña original | Solo hash verificable |

---

## 8. DIFERENCIA ENTRE ENCRIPTACIÓN Y HASHING

**Encriptación:** Reversible (encriptar/desencriptar). Usada para datos que necesitan recuperarse.

**Hashing:** Irreversible. Usada para contraseñas. No se puede "desencriptar" un hash, solo verificar que coincida.

bcrypt usa hashing, no encriptación. Es la mejor práctica para contraseñas.

---

## 9. PARÁMETRO COST FACTOR

El valor 10 en bcrypt.hash(password, 10) es el cost factor (rounds):
- Más alto = más seguro pero más lento
- Más bajo = más rápido pero menos seguro
- Recomendado: 10-12 para aplicaciones modernas

Cada increment duplica el tiempo de processing.
