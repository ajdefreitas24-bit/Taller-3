# Planetary Exploration Catalog

Servidor NestJS para catalogar muestras geológicas y anomalías biológicas de
una base científica de exploración planetaria. Incluye una interfaz web y API
REST y GraphQL que comparten las reglas del dominio y la persistencia SQLite
mediante Prisma.

## Requisitos

- Node.js 20 o superior
- npm

## Inicio local

En PowerShell, desde la raíz del proyecto:

```powershell
npm install
Copy-Item .env.example .env
npm run prisma:migrate
npm start
```

Abre `http://localhost:3000` para usar la interfaz o
`http://localhost:3000/health` para comprobar el servidor. Mantén abierta la
terminal mientras se ejecuta; detén el proceso con `Ctrl+C`.

El archivo `.env` es local y no se debe subir a GitHub. `.gitignore` excluye
`.env`, `node_modules/` y la base SQLite local. `.env.example` contiene valores
predeterminados de ejemplo, no secretos.

## Configuración

| Variable | Descripción | Valor predeterminado |
| --- | --- | --- |
| `PORT` | Puerto HTTP (1-65535) | `3000` |
| `DATABASE_URL` | URL de conexión de Prisma | `file:./dev.db` |
| `CORS_ORIGINS` | Orígenes web permitidos, separados por comas | `http://localhost:3000` |
| `NODE_ENV` | Entorno de ejecución | `development` |

## Interfaz web

La interfaz está en `http://localhost:3000`. Permite seleccionar REST o
GraphQL, listar y buscar muestras, y crear, editar o eliminar registros. Ambas
opciones consultan el mismo catálogo.

## API REST

URL base: `http://localhost:3000`.

| Método | Ruta | Acción |
| --- | --- | --- |
| `GET` | `/health` | Comprobar que el servidor está activo |
| `GET` | `/samples` | Listar todas las muestras |
| `GET` | `/samples/:id` | Consultar una muestra por identificador |
| `POST` | `/samples` | Crear una muestra |
| `PATCH` | `/samples/:id` | Actualizar parcialmente una muestra |
| `DELETE` | `/samples/:id` | Eliminar una muestra |

Ejemplo de creación en `POST /samples`:

```json
{
  "title": "Fragmento basáltico del cráter",
  "description": "Muestra de roca volcánica recolectada en una ladera.",
  "status": "Scanning",
  "detectedProperties": ["Crystalline"],
  "collectedAt": "2026-10-10T12:00:00.000Z",
  "sector": "Cráter Norte"
}
```

El servidor genera el identificador. En `PATCH`, todos los campos son
opcionales; el identificador no se puede actualizar.

## API GraphQL

Endpoint: `POST http://localhost:3000/graphql`. Los nombres de campos
GraphQL están en español; REST usa los nombres en inglés.

Consulta del catálogo:

```graphql
query {
  samples {
    id
    titulo
    descripcion
    estado
    propiedades
    fechaRecoleccion
    sector
  }
}
```

Consulta individual:

```graphql
query {
  sample(id: "sample-001") {
    id
    titulo
    estado
    sector
  }
}
```

Las mutaciones disponibles son `createSample`, `updateSample` y
`deleteSample`. Ejemplo de creación:

```graphql
mutation {
  createSample(
    input: {
      titulo: "Fragmento basáltico del cráter"
      descripcion: "Roca volcánica recolectada en una ladera."
      estado: Scanning
      propiedades: [Crystalline]
      fechaRecoleccion: "2026-10-10T12:00:00.000Z"
      sector: CRATER_NORTE
    }
  ) {
    id
    titulo
    estado
  }
}
```

## Modelo de muestra

Cada registro contiene identificador, título, descripción, estado, propiedades
detectadas, fecha de recolección y sector.

| Campo | Valores |
| --- | --- |
| Estado | `Quarantined`, `Scanning`, `Cataloged`, `Decommissioned` |
| Propiedades | `Radioactive`, `Organic`, `Crystalline`, `Volatile` |
| Sector REST | `Cráter Norte`, `Subsuelo Alpha`, `Zona Abisal` |
| Sector GraphQL | `CRATER_NORTE`, `SUBSUELO_ALPHA`, `ZONA_ABISAL` |

Prisma define el esquema en `prisma/schema.prisma` y guarda las propiedades en
una tabla relacionada. REST y GraphQL delegan en el mismo servicio y
repositorio, por lo que comparten los registros.

## Calidad y aspectos transversales

- `LoggingInterceptor` registra método, ruta, resultado y duración de las
  peticiones HTTP como preocupación transversal (AOP).
- `LogOperation` y el interceptor de GraphQL registran las operaciones de
  catálogo, duración y resultado.
- `HttpExceptionFilter` centraliza el formato y registro de errores HTTP.
- `ValidationPipe` y los DTOs validan entradas; el servicio también valida las
  reglas del dominio.
- Los DTOs, modelos y entidades documentan sus responsabilidades con JSDoc.
- La interfaz muestra el contenido de registros como texto, no como HTML.

## GitFlow

`main` contiene versiones estables, `develop` integra cambios y cada función
se desarrolla en una rama `feature/*`. Integra las ramas de función a
`develop` mediante Pull Request. Prepara versiones en ramas `release/*` y
fusiónalas en `main` y `develop`.

## Comandos

```bash
npm start               # iniciar el servidor
npm run start:dev       # modo desarrollo
npm run build           # compilar y copiar la interfaz web
npm run start:prod      # ejecutar la compilación
npm run prisma:generate # generar cliente Prisma
npm run prisma:migrate  # crear o actualizar la base local
npm test                # pruebas unitarias
npm run test:e2e        # pruebas end-to-end
npm run lint            # revisar estilo y tipos
```
