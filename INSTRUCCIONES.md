# 🏠 Corrientes Services — Guía de instalación paso a paso

## ¿Qué vas a lograr?
Una app web real, accesible desde cualquier celular con un link,
con todos los datos guardados en la nube (Firebase).

---

## PASO 1 — Crear cuenta en Firebase (gratis)

1. Entrá a https://console.firebase.google.com
2. Iniciá sesión con tu cuenta de Google
3. Hacé clic en **"Crear un proyecto"**
4. Nombre: `corrientes-services` → Continuar
5. Desactivar Google Analytics (no es necesario) → **Crear proyecto**

---

## PASO 2 — Configurar la base de datos (Firestore)

1. En el menú izquierdo: **Firestore Database**
2. Clic en **"Crear base de datos"**
3. Elegí **"Comenzar en modo de prueba"** → Siguiente
4. Elegí la región: `southamerica-east1 (São Paulo)` → Listo

---

## PASO 3 — Obtener las credenciales de tu app

1. En el menú: ⚙️ **Configuración del proyecto** (arriba a la izquierda)
2. Bajá hasta **"Tus apps"** → clic en el ícono **`</>`** (Web)
3. Nombre: `corrientes-services-web` → **Registrar app**
4. Te aparece un bloque de código así:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "corrientes-services.firebaseapp.com",
  projectId: "corrientes-services",
  storageBucket: "corrientes-services.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};
```

5. **Copiá esos valores** y pegálos en el archivo `src/firebase.js`
   reemplazando los textos que dicen "PEGA-TU-..."

---

## PASO 4 — Configurar las reglas de seguridad

1. En Firestore → pestaña **"Reglas"**
2. Borrá todo y pegá el contenido del archivo `firestore.rules`
3. Clic en **Publicar**

---

## PASO 5 — Poner tu logo

1. Poné el logo del proyecto con el nombre `logo.png`
   en la carpeta `public/`

---

## PASO 6 — Instalar y correr la app localmente

Necesitás tener instalado **Node.js** (https://nodejs.org — descargá la versión LTS)

Abrí una terminal en la carpeta del proyecto y ejecutá:

```bash
npm install
npm start
```

La app se abre en http://localhost:3000 — ¡ya funciona con Firebase!

---

## PASO 7 — Publicar en internet (gratis con Vercel)

### Opción A: Vercel (más fácil, gratis)

1. Creá cuenta en https://vercel.com con tu cuenta de Google
2. Instalá Vercel CLI:
   ```bash
   npm install -g vercel
   ```
3. En la carpeta del proyecto:
   ```bash
   npm run build
   vercel --prod
   ```
4. Seguí los pasos → te da una URL como:
   `https://corrientes-services.vercel.app`

### Opción B: Firebase Hosting (también gratis)

```bash
npm install -g firebase-tools
firebase login
firebase init hosting
npm run build
firebase deploy
```

Te da una URL como: `https://corrientes-services.web.app`

---

## PASO 8 — Dominio propio (opcional)

Si querés `www.corrientesservices.com.ar`:
- Compralo en https://nic.ar (~$2.000/año)
- Configurá el DNS apuntando a Vercel o Firebase
- Vercel te ayuda con instrucciones automáticas

---

## PASO 9 — Instalar como app en el celular

Una vez que esté en internet, desde el celular:

**Android:** Abrí el link en Chrome → menú (⋮) → **"Agregar a pantalla de inicio"**

**iPhone:** Abrí en Safari → ícono compartir → **"Agregar a pantalla de inicio"**

¡Aparece como una app con el logo de Corrientes Services!

---

## 📋 Resumen de costos

| Servicio | Costo |
|----------|-------|
| Firebase (base de datos) | **GRATIS** hasta 1GB y 50.000 lecturas/día |
| Vercel (hosting) | **GRATIS** |
| Dominio .com.ar | ~$2.000/año (opcional) |

---

## 🔐 Clave de administrador por defecto
`admin1234`

**Cambiala apenas publiques la app** desde el panel de administrador → 🔑 Clave

---

## ❓ ¿Necesitás ayuda?
Con cualquier paso podés preguntarle a Claude y te ayuda a resolver el problema paso a paso.
