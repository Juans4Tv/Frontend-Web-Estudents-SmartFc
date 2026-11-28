# SmartFC - Plataforma Web para Estudiantes

Aplicación web frontend para estudiantes de la plataforma **SmartFC**. Permite a los estudiantes iniciar sesión, consultar sus materias y actividades, reproducir contenido educativo, resolver quizzes y evaluaciones, revisar su progreso, gestionar dudas, acceder a contenido REA y, cuando aplica, usar el módulo de traductor.

Este proyecto fue creado con [Create React App](https://github.com/facebook/create-react-app) y utiliza React 18 con enrutamiento mediante `react-router-dom`.

## Tabla de contenido

- [Descripción general](#descripción-general)
- [Funcionalidades principales](#funcionalidades-principales)
- [Tecnologías utilizadas](#tecnologías-utilizadas)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Requisitos previos](#requisitos-previos)
- [Instalación](#instalación)
- [Configuración](#configuración)
- [Ejecución en desarrollo](#ejecución-en-desarrollo)
- [Scripts disponibles](#scripts-disponibles)
- [Build de producción](#build-de-producción)
- [Despliegue / proxy](#despliegue--proxy)
- [Integración con backend](#integración-con-backend)
- [Notas de funcionamiento](#notas-de-funcionamiento)
- [Solución de problemas](#solución-de-problemas)

## Descripción general

**SmartFC Estudiantes** es la interfaz web orientada al estudiante. La aplicación consume un backend SmartFC para autenticación, carga de colegios/grados/materias/actividades, registro de eventos de aprendizaje, dudas y métricas de progreso.

La navegación principal se organiza con `HashRouter`, lo que facilita el despliegue en entornos de hosting estático.

## Funcionalidades principales

### Acceso y sesión

- **Inicio de sesión**: autenticación de estudiantes con correo electrónico y contraseña (`/loginEstudiante`).
- **Registro**: creación de cuenta de estudiante seleccionando colegio y grado (`/loadAllSchools`, `/loadAllGrades`, `/createEstudiante`).
- **Modo invitado**: acceso a una vista de invitado desde la pantalla de login.
- **Verificación de servicio**: la pantalla de login consulta `/prueba` para indicar si el backend está disponible.
- **Sesión local**: la información de login se guarda en `localStorage` bajo la clave `login`.

### Módulos para estudiantes autenticados

- **Inicio / Bienvenida**: resumen de las secciones disponibles en la plataforma.
- **Mis Materias**: visualización de materias asignadas/activas.
- **Mis Cursos / Actividades**: acceso a actividades y contenido asociado.
- **Actividades prácticas**: reproducción de video, talleres, quizzes y evaluaciones.
- **Quizzes y Tests**: resolución de preguntas con registro de eventos y retroalimentación.
- **Mi Progreso**: consulta del progreso de actividades realizadas.
- **Dudas**: consulta y creación de dudas asociadas a la experiencia del estudiante.
- **Contenido REA**: exploración y visualización de recursos educativos abiertos.
- **Mi Cuenta**: modificación de datos del perfil.
- **Retroalimentación**: vista de retroalimentación de actividades/evaluaciones.
- **Traductor**: módulo visible en el menú cuando `localStorage.hasRunaSubject === 'true'`.

### Seguimiento de progreso

El archivo `src/progressStore.js` gestiona parte del progreso local y la sincronización con métricas del backend:

- Marca visualización de video (`check_video`).
- Marca descarga/realización de taller (`check_download`).
- Evita envíos duplicados de etapas por sesión usando `sessionStorage`.
- Consulta métricas del estudiante mediante `/generateMetrica`.

## Tecnologías utilizadas

- **React** 18
- **Create React App** / `react-scripts` 5
- **React Router DOM** 6 (`HashRouter`)
- **Axios** para algunas peticiones HTTP
- **Fetch API** para otras peticiones HTTP
- **Sass/SCSS** para estilos
- **Framer Motion** para animaciones
- **React Icons** para iconografía
- **React Player** para reproducción de video
- **Cloudflare Workers / Wrangler** (archivos `worker.js` y `wrangler.toml`) para un proxy CORS/backend opcional

## Estructura del proyecto

```text
.
├── public/                  # Archivos estáticos públicos (index.html, manifest, íconos)
├── src/
│   ├── assets/              # Imágenes, logos y recursos estáticos
│   ├── components/          # Componentes reutilizables y vistas parciales
│   │   ├── Translator/      # Módulo de traductor
│   │   └── ui/              # Componentes UI base
│   ├── containers/          # Contenedores/pantallas compuestas
│   ├── context/             # Contextos de React (ej. VideoUrlProvider)
│   ├── documents/           # Documentos/recursos locales
│   ├── modals/              # Modales de la aplicación
│   ├── pages/               # Páginas/rutas principales
│   ├── routes/              # Definición de rutas de la app (App.jsx)
│   ├── styles/              # Estilos SCSS globales y por componente
│   ├── utils/               # Utilidades
│   ├── config.js            # Configuración de URL base y helper de API
│   ├── progressStore.js     # Manejo local/remoto de progreso
│   ├── index.js             # Punto de entrada de React
│   └── index.css            # Estilos base
├── worker.js                # Worker/proxy Cloudflare hacia backend
├── wrangler.toml            # Configuración Wrangler
├── package.json             # Dependencias y scripts
└── README.md
```

## Requisitos previos

- **Node.js**: se recomienda una versión LTS compatible con `react-scripts@5` (generalmente Node 16+ o 18+).
- **npm**: incluido con Node.js.
- Acceso al **backend SmartFC** configurado en la aplicación, o un backend compatible con los endpoints esperados.

> Nota: el repositorio incluye `node_modules/` y `build/` en el entorno local, pero en una instalación limpia solo necesitas `package.json` y `package-lock.json`.

## Instalación

1. Clona o descarga el repositorio.
2. Abre una terminal en la raíz del proyecto.
3. Instala las dependencias:

```bash
npm install
```

## Configuración

### URL del backend

Actualmente la URL base del backend está definida de forma fija en `src/config.js`:

```js
const DEFAULT_BASE_URL = 'http://45.231.184.246:3000';
```

Esta URL se utiliza por `getBaseUrl()` y por el helper `apiRequest()` para consumir el backend.

Si necesitas apuntar a otro servidor, actualiza `DEFAULT_BASE_URL` en `src/config.js`.

### Proxy de desarrollo (CRA)

`package.json` incluye:

```json
"proxy": "http://45.231.184.246:3000"
```

Esto puede ayudar en desarrollo con Create React App, pero varias partes del código construyen URLs usando `getBaseUrl()` directamente.

### Archivos de entorno

El `.gitignore` contempla archivos `.env.local`, `.env.development.local`, `.env.test.local` y `.env.production.local`, pero el proyecto actualmente no incluye un `.env.example` ni lee variables de entorno para la URL del backend.

## Ejecución en desarrollo

Inicia el servidor de desarrollo con:

```bash
npm start
```

Luego abre:

```text
http://localhost:3000
```

La aplicación se recargará al guardar cambios. Los errores de lint/build aparecerán en consola.

## Scripts disponibles

En el directorio del proyecto puedes ejecutar:

### `npm start`

Ejecuta la app en modo desarrollo.

### `npm test`

Inicia el runner de pruebas en modo interactivo.

### `npm run build`

Genera el build de producción en la carpeta `build/`.

### `npm run eject`

Expone la configuración interna de Create React App. **Operación irreversible**; úsala solo si realmente necesitas personalizar la configuración.

## Build de producción

Para generar artefactos de producción:

```bash
npm run build
```

El resultado se genera en `build/`, con archivos optimizados y minificados listos para despliegue estático.

## Despliegue / proxy

### Despliegue estático

Como la app usa `HashRouter`, puede desplegarse en servidores estáticos sin configuración especial de rewrites para rutas del cliente.

### Cloudflare Worker (opcional)

El repositorio incluye:

- `worker.js`: proxy que reenvía solicitudes al backend configurado y agrega cabeceras CORS.
- `wrangler.toml`: configuración básica del worker (`smartfc-proxy`).

El worker apunta actualmente a:

```js
const BACKEND_URL = 'http://45.231.184.246:3000';
```

Esto puede usarse como capa intermedia para manejo de CORS o enrutamiento, según la estrategia de despliegue.

## Integración con backend

La app consume endpoints del backend SmartFC. Algunos de los endpoints identificados en el código incluyen:

- `GET /prueba` - verificación de disponibilidad del servicio.
- `POST /loginEstudiante` - inicio de sesión.
- `GET /loadAllSchools` - carga de colegios.
- `GET /loadAllGrades` - carga de grados.
- `GET /loadAllStudent` - consulta de estudiantes (usado en registro).
- `POST /createEstudiante` - registro de estudiante.
- `POST /loadAllSubjectActivesMovil` - materias activas.
- `POST /loadAllActivitiesMovil` - actividades.
- `GET/POST /loadAllcontents` - contenido REA.
- `POST /createEventos` - registro de eventos de actividad.
- `POST /generateMetrica` - métricas/progreso del estudiante.
- `POST /loadDuda` / `POST /loadDudaStudents` / `POST /createDuda` - gestión de dudas.
- `POST /uploadEstudiante` - actualización de perfil.

> La lista anterior no es exhaustiva; el frontend contiene más llamadas según el módulo.

## Notas de funcionamiento

- **Autenticación**: la app considera autenticado al usuario si existe `login` en `localStorage`.
- **Rutas protegidas**: si no hay sesión, las rutas principales redirigen al login; con sesión se habilita el enrutamiento interno.
- **Datos locales**: se usa `localStorage` para sesión/progreso y `sessionStorage` para evitar reenvíos de etapas.
- **Recursos multimedia**: videos, talleres y contenido REA se resuelven a partir de URLs proporcionadas por el backend.
- **Manual de usuario**: la bienvenida enlaza a `/pdf/usermanual.pdf`.

## Solución de problemas

### No puedo iniciar sesión o no carga información

- Verifica que el backend configurado en `src/config.js` esté activo.
- Comprueba la conectividad con el endpoint `/prueba`.
- Revisa la consola del navegador para errores CORS, red o respuestas HTTP.

### El frontend inicia, pero las peticiones fallan

- Confirma que la IP/puerto del backend sea accesible desde tu máquina.
- Si estás en un entorno diferente, actualiza `DEFAULT_BASE_URL` en `src/config.js`.
- Revisa también `worker.js` y `package.json` si usas proxy/worker.

### Cambios de configuración no se reflejan

- Detén y vuelve a iniciar `npm start` después de modificar configuración.
- Limpia caché del navegador si la sesión o recursos antiguos interfieren.

### Problemas al instalar dependencias

- Usa una versión de Node compatible con Create React App 5.
- Elimina `node_modules` y reinstala si hay conflictos locales:

```bash
npm install
```