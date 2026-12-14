# Práctica 6 — Diagrama C4 del sistema

**Sistema:** Sunshine Garden, el producto del Proyecto final ([repositorio](https://github.com/EduardoAndreO/Sunshine-Garden_Plataforma-Educativa) · [sitio](https://sunshine-garden-lyart.vercel.app)).
Es una PWA que reemplaza los libros administrativos escritos a mano del CEPB Dr. Miguel Paz Barahona (San Pedro Sula) por un solo registro, del que se derivan los reportes oficiales, como el Parte Mensual.

## Nivel 1 — Contexto

```mermaid
flowchart TB
    directora["👩‍🏫 Directora y docente<br/>[Persona]<br/>Registra datos y genera reportes"]
    asistente["🧑‍🏫 Asistente<br/>[Persona]<br/>Registra y consulta"]
    sg["🌻 Sunshine Garden<br/>[Sistema]<br/>Registro único del jardín"]
    distrital["🏛️ Dirección Distrital<br/>[Organización externa]<br/>Recibe reportes firmados y sellados"]
    oficial["🗂️ Plataforma oficial de matrícula<br/>[Sistema externo]<br/>Matrícula de la Secretaría de Educación"]

    directora -- "Registra alumnos, movimientos y bienes" --> sg
    asistente -- "Registra y consulta" --> sg
    sg -- "Parte Mensual e informes impresos" --> distrital
    directora -. "Consulta de referencia, sin integración" .-> oficial
```

**Justificación (2 decisiones con atributos de calidad):**
1. Elegí un **registro único** del que se derivan todos los reportes, porque priorizo la **integridad de los datos** sobre la **libertad de cada libro**.
2. En papel, la matrícula dice 22 alumnos y el Parte Mensual 21: copiar el mismo dato a mano entre siete libros produce inconsistencias.
3. Elegí **no integrarme** con la plataforma oficial de matrícula, porque priorizo la **simplicidad y el alcance alcanzable** sobre la **automatización total**.
4. Una integración con un sistema del Estado depende de permisos y de una API que no controlo; el sistema genera el documento impreso y la directora lo firma y sella, como exige la norma.
5. El nivel 1 no nombra tecnologías a propósito: describe personas, sistema y dependencias externas.

## Nivel 2 — Contenedores

```mermaid
flowchart TB
    usuarias["👩‍🏫 Usuarias<br/>[Persona]<br/>Celular Android o PC"]

    subgraph sg["Sunshine Garden"]
        pwa["📱 PWA<br/>[Vite + JavaScript, Service Worker]<br/>Páginas, dominio y casos de uso en el navegador"]
        api["⚙️ API /api/*<br/>[Vercel Functions, Node 22]<br/>Adaptadores HTTP; hoy: /api/health"]
        auth["🔐 Autenticación<br/>[Supabase Auth]<br/>Sesión y roles admin / editora"]
        db[("🗄️ Base de datos<br/>[PostgreSQL en Supabase + RLS]<br/>Registro único, eventos, auditoría")]
        fotos["🖼️ Fotos<br/>[Supabase Storage, bucket privado]<br/>URLs firmadas de corta duración"]
    end

    usuarias -- "Usa [HTTPS]" --> pwa
    pwa -- "Inicia sesión" --> auth
    pwa -- "Lee y escribe [supabase-js, sujeto a RLS]" --> db
    pwa -- "Llama [HTTPS + JWT]" --> api
    api -- "Consulta [SQL]" --> db
    pwa -- "Sube y lee fotos [URLs firmadas]" --> fotos
```

**Justificación (2 decisiones con atributos de calidad):**
1. Elegí un **monolito modular en capas** (dominio → casos de uso → infraestructura) sobre un backend gestionado, porque priorizo la **mantenibilidad** sobre la **flexibilidad de escalar por partes**.
2. Una sola persona mantiene el sistema; con las dependencias hacia adentro (principio 9), el dominio no importa Supabase y se prueba con repositorios en memoria.
3. Elegí que la **seguridad viva en la base de datos (RLS por rol)** y no solo en la interfaz, porque priorizo la **seguridad** sobre el **rendimiento**.
4. Los datos de niños son sensibles: aunque alguien llame a la base directamente, las políticas RLS limitan qué puede leer cada rol, y `/api/*` verifica el JWT (401/403).
5. El costo es evaluar políticas en cada consulta y probarlas aparte; por eso las migraciones se aplican dos veces en un PostgreSQL efímero del CI.

## Nota de correcciones (borrador con IA)

El primer borrador de esta práctica lo hizo un asistente de IA (Claude) **sin conocer el producto**, y lo corregí contra el repositorio real (principio 12: "La IA propone, el ingeniero dispone"):

- **Sistema equivocado:** la IA supuso que el producto era la app de sangrías de la Práctica 1. Ese era un proyecto anterior; el Proyecto final es Sunshine Garden. Reescribí los dos niveles.
- **Tecnologías no usadas:** el borrador ponía React Native + Expo, i18next y React para el panel. Sunshine Garden usa Vite con JavaScript sin framework (multi-página) y Vercel Functions. Las eliminé.
- **Contenedores inventados:** el borrador tenía un "panel web de administración" separado y una integración con la "API de WhatsApp Business". No existen: la administración es una página más de la misma PWA (`admin.html`) y no hay mensajería. Los eliminé.
- **Sistema externo faltante:** el borrador no tenía a la Dirección Distrital, que es quien recibe los reportes. La agregué en el nivel 1.
- **Contenedor exagerado en la documentación del producto:** `docs/arquitectura.md` del producto describe la API con un endpoint de Parte Mensual, pero hoy `api/` solo tiene `health.js`. En este diagrama la API dice "hoy: /api/health", para no documentar algo que todavía no existe.
- **Omitido a propósito:** la cola offline (IndexedDB) vive dentro de la PWA y sigue pendiente según el ADR-003 del producto, así que no es un contenedor aparte.
