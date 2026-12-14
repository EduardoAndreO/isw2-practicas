# Práctica 6 — Diagrama C4 del sistema

**Sistema:** app de catálogo y pedidos de sangrías (el producto del Proyecto final; el componente `HomeScreen` de la Práctica 1 pertenece a esta app).

> ⚠️ **Suposiciones por confirmar:** el backend en Supabase, los pedidos por WhatsApp y el panel de administración son supuestos de este borrador. Si tu stack real es otro, cambiá los nombres y las tecnologías del nivel 2 (ver "Nota de correcciones" al final).

## Nivel 1 — Contexto

```mermaid
flowchart TB
    cliente["👤 Cliente<br/>Persona que ve el catálogo y hace pedidos"]
    admin["👤 Administrador del negocio<br/>Gestiona productos, precios y pedidos"]
    sistema["🍷 App de sangrías<br/>Muestra el catálogo y recibe pedidos"]
    mensajeria["📱 Servicio de mensajería<br/>Confirma pedidos al cliente"]

    cliente -- "Consulta el catálogo y pide" --> sistema
    admin -- "Actualiza productos y atiende pedidos" --> sistema
    sistema -- "Envía confirmación del pedido" --> mensajeria
    mensajeria -- "Notifica" --> cliente
```

**Justificación (2 decisiones con atributos de calidad):**
1. Elegí que el sistema sea uno solo para cliente y administrador, porque priorizo la **simplicidad y mantenibilidad** sobre la **separación de despliegues**.
2. Un negocio pequeño no justifica dos productos distintos.
3. Elegí delegar las notificaciones a un servicio de mensajería externo, porque priorizo la **fiabilidad de la entrega** sobre el **control total**.
4. Construir mensajería propia sería más caro y menos confiable que usar un proveedor.
5. El nivel 1 no nombra tecnologías a propósito: describe personas, sistema y dependencias externas.

## Nivel 2 — Contenedores

```mermaid
flowchart TB
    cliente["👤 Cliente"]
    admin["👤 Administrador"]

    subgraph sistema["App de sangrías"]
        movil["📱 App móvil<br/>[React Native + Expo, i18next]<br/>Catálogo multilenguaje y carrito"]
        panel["🖥️ Panel web de administración<br/>[React + Vite]<br/>CRUD de productos y pedidos"]
        api["⚙️ API de datos y autenticación<br/>[Supabase: PostgREST + Auth]<br/>Reglas de acceso (RLS)"]
        db[("🗄️ Base de datos<br/>[PostgreSQL]<br/>Productos, pedidos, usuarios")]
        storage["🖼️ Almacenamiento de imágenes<br/>[Supabase Storage]<br/>Fotos de productos"]
    end

    mensajeria["📱 Servicio de mensajería<br/>[API de WhatsApp Business]"]

    cliente -- "Usa" --> movil
    admin -- "Usa [HTTPS]" --> panel
    movil -- "Lee catálogo, crea pedidos [HTTPS/JSON]" --> api
    panel -- "Gestiona datos [HTTPS/JSON]" --> api
    movil -- "Descarga imágenes [HTTPS]" --> storage
    api -- "Lee y escribe [SQL]" --> db
    api -- "Envía confirmación [HTTPS]" --> mensajeria
```

**Justificación (2 decisiones con atributos de calidad):**
1. Elegí un backend gestionado (Supabase) en lugar de una API propia, porque priorizo la **productividad y el costo** sobre la **flexibilidad**.
2. Auth, API y almacenamiento vienen resueltos; acepto quedar atado al proveedor (lock-in).
3. Elegí reglas RLS en la base de datos para la autorización, porque priorizo la **seguridad** sobre el **rendimiento**.
4. Aunque el cliente móvil hable directo con la API, no puede leer pedidos de otros usuarios; el costo es evaluar políticas en cada consulta.
5. Con la dependencia hacia adentro (principio 9), la app no conoce la base de datos: solo conoce la API.

## Nota de correcciones (borrador con IA)

Estos diagramas los redactó un asistente de IA (Claude). Siguiendo el principio 12 ("La IA propone, el ingeniero dispone"), se revisan así:

- Verificado: el nivel 1 no menciona tecnologías (solo actores, sistema y sistemas externos).
- Verificado: cada bloque mermaid está cerrado, así que GitHub lo renderiza como diagrama y no como código.
- **Por completar:** comparar el nivel 2 con el repositorio real del producto. Si un contenedor no existe (por ejemplo el panel web, Supabase Storage o WhatsApp), borrarlo y anotar aquí: "La IA propuso X; lo eliminé porque el producto no lo usa".
- **Por completar:** anotar cualquier tecnología incorrecta que se haya corregido.
