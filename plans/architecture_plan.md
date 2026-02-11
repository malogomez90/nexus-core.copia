# Plan de Arquitectura: Profesionalización SaaS Culturismo Coach

## I. Misión y Objetivos
El objetivo es transformar el backend actual (FastAPI/PostgreSQL) en un sistema de nivel SaaS con gestión de créditos, búsqueda híbrida (Base de Conocimiento propia + Web) y seguridad robusta (JWT).

## II. Arquitectura Propuesta (C4 - Context)

El sistema se profesionalizará centralizando la lógica de negocio en el Backend de FastAPI y delegando las responsabilidades de datos y búsqueda.

\`\`\`mermaid
C4Context
    title Sistema SaaS de Culturismo Coach (Arquitectura Profesionalizada)

    Person(user, "Usuario Final", "Cliente de Next.js que consume el servicio.")

    System(frontend, "Frontend Next.js", "Aplicación web que gestiona la cuenta y las consultas del usuario.")
    System(brave_api, "Brave Search API", "Motor de búsqueda externo para consultas en tiempo real.")
    System(db, "PostgreSQL Database", "Almacena datos de Usuarios, Créditos y la Base de Conocimiento (Knowledge Blocks).")
    
    System(backend, "Backend FastAPI (mcp/main.py)", "Servidor central que maneja la lógica de negocio, autenticación, gestión de créditos y búsqueda híbrida.", "Python/FastAPI")
    
    Rel(user, frontend, "Usa")
    
    Rel(frontend, backend, "Consulta API Segura", "HTTPS, JWT")
    
    Rel(backend, db, "Read/Write Users & Knowledge", "SQL")
    Rel(backend, brave_api, "Consulta Búsqueda Externa")

    Boundary(ingestion, "Data Ingestion Workflow")
        Component(ingest_service, "Ingestion Service", "Procesa PDF (extract_pdf.py refactorizado) y chunking.", "Python Script")
        Rel(ingest_service, db, "Write Knowledge Blocks", "SQL")
    
    Rel(ingest_service, db, "Fuente de datos para el Ingestion Service")
\`\`\`

## III. Desglose del Plan de Implementación

A continuación, se detalla el plan de trabajo en fases:

### Fase 1: Sincronización de Datos (15 vs 171 Bloques)

La discrepancia de bloques se debe a una incompleta o manual siembra de datos. La solución es refactorizar el proceso de ingesta para automatizar la extracción del PDF.

1.  **Ajuste del Ingestor:** Modificar [`mcp/extract_pdf.py`](mcp/extract_pdf.py) para que procese **todo** el archivo [`data/Lyle McDonald - The Rapid Fat Loss Handbook.pdf`](data/Lyle McDonald - The Rapid Fat Loss Handbook.pdf) y use técnicas de *chunking* para generar los 171 bloques de conocimiento esperados.
2.  **Idempotencia:** Implementar lógica de verificación para que el proceso de ingesta sea seguro y no duplique bloques al ser ejecutado múltiples veces.
3.  **Ejecución:** Crear una tarea CLI para ejecutar la ingesta y verificar que la base de datos contenga todos los bloques.

### Fase 2: Profesionalización del Backend (Búsqueda Híbrida y Centralización)

El objetivo es centralizar la lógica de negocio y reemplazar la simple búsqueda `ILIKE` con un motor híbrido.

1.  **Servicio de Búsqueda:** Crear `mcp/search_service.py` para aislar la lógica de búsqueda.
2.  **Búsqueda Interna (PostgreSQL):** Implementar y migrar el esquema de PostgreSQL para soportar **Full-Text Search (FTS)** mediante `TSVECTOR` para búsquedas semánticas y de alto rendimiento en los bloques de conocimiento.
3.  **Búsqueda Externa (Brave Search):** Integrar la librería del Brave Search API en el `search_service`.
4.  **Endpoint Centralizado:** El endpoint `/search` en [`mcp/main.py`](mcp/main.py:143) invocará el `search_service`, que orquestará la búsqueda interna y externa, agregando y clasificando los resultados antes de devolver la respuesta.

### Fase 3: Gestión de Créditos y Seguridad

1.  **Gestión de Créditos Centralizada:** La lógica de verificación de créditos y el decremento se mantendrán en el *endpoint wrapper* (`/search` en [`mcp/main.py`](mcp/main.py:143)), garantizando que el usuario se autentique y tenga suficientes créditos *antes* de que se ejecute la costosa operación de búsqueda híbrida. Se implementará una función transaccional para restar el crédito y registrar el uso (`usage_logs`) de forma atómica.
2.  **Seguridad (JWT):** La implementación de JWT y `OAuth2PasswordBearer` ya está establecida. Se asegurará que la dependencia `get_current_user` en [`mcp/main.py`](mcp/main.py:64) se refactorice en un servicio para mejor mantenibilidad.
3.  **CORS para Producción:** Se ajustará la configuración de CORS en [`mcp/main.py`](mcp/main.py:29) para usar variables de entorno, permitiendo el origen del frontend de Next.js en producción.
4.  **Conexión del Frontend:** El frontend de Next.js debe implementar un interceptor o mecanismo similar para adjuntar el token JWT (obtenido del `/token` endpoint) en el header `Authorization: Bearer <token>` para todas las peticiones a rutas protegidas.

## IV. Pregunta Clave para la Implementación

Para proceder con la implementación de la búsqueda híbrida (Fase 2), necesito la clave API para Brave Search.

**¿Podría proporcionar la clave API de Brave Search?**
