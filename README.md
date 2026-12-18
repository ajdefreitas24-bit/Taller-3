# Planetary Exploration Catalog

Servidor NestJS para catalogar muestras geológicas y anomalías biológicas de
una base científica de exploración planetaria. La aplicación centraliza la
configuración, persistencia y lógica de negocio para que los adaptadores REST y
GraphQL reutilicen los mismos servicios. Incluye una interfaz web en la ruta raíz
para administrar el catálogo usando cualquiera de las dos API.

## Requisitos

- Node.js 20 o superior
- npm

## Inicio local

```powershell
npm install
Copy-Item .env.example .env
npm run prisma:migrate
npm start
```

El servidor usa SQLite por defecto y escucha en `http://localhost:3000`. Abre
esa dirección para usar la interfaz o visita `http://localhost:3000/health`
para comprobar que el servidor está activo. Mantén abierta la terminal mientras
lo uses; detén el servidor con `Ctrl+C`.

El archivo `.env` es local y no se debe subir a GitHub. `.gitignore` ya excluye
`.env`, `node_modules/` y la base SQLite local. `.env.example` contiene solo
valores predeterminados de ejemplo.

## Configuración

| Variable | Descripción | Valor predeterminado |
| --- | --- | --- |
| `PORT` | Puerto HTTP (1-65535) | `3000` |
| `DATABASE_URL` | URL de conexión de Prisma | `file:./dev.db` |
| `CORS_ORIGINS` | Orígenes web permitidos, separados por comas | `http://localhost:3000` |
| `NODE_ENV` | Entorno de ejecución | `development` |

## Modelo de muestra

Cada muestra contiene identificador, título, descripción, estado, propiedades
detectadas, fecha de recolección y sector. Los estados permitidos son
`Quarantined`, `Scanning`, `Cataloged` y `Decommissioned`; las propiedades son
`Radioactive`, `Organic`, `Crystalline` y `Volatile`; y los sectores son
`Cráter Norte`, `Subsuelo Alpha` y `Zona Abisal`.

El esquema está en `prisma/schema.prisma`. Prisma guarda las propiedades en una
tabla relacionada para evitar serializar listas dentro de una columna.

## Interfaz web

La interfaz está en `http://localhost:3000`. Permite:

- Cambiar entre REST y GraphQL; ambas opciones consultan el mismo catálogo.
- Crear, listar, editar y eliminar muestras.
- Buscar por título, descripción, estado o sector.
- Ver identificador, propiedades, sector, estado y fecha de recolección.

## API REST

Base URL: `http://localhost:3000`

| Método | Ruta | Acción |
| --- | --- | --- |
| `GET` | `/samples` | Listar muestras |
| `GET` | `/samples/:id` | Consultar una muestra |
| `POST` | `/samples` | Crear una muestra |
| `PATCH` | `/samples/:id` | Editar una muestra |
| `DELETE` | `/samples/:id` | Eliminar una muestra |
| `GET` | `/health` | Comprobar el estado del servidor |

Ejemplo de creación:

```json
{
  "title": "Cristal de la zona abisal",
  "description": "Estructura cristalina hallada durante el sondeo.",
  "status": "Scanning",
  "detectedProperties": ["Crystalline"],
  "collectedAt": "2026-12-17T12:00:00.000Z",
  "sector": "Zona Abisal"
}
```

## API GraphQL

Endpoint: `POST http://localhost:3000/graphql`

Consulta para listar muestras:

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

Las operaciones disponibles son `samples`, `sample`, `createSample`,
`updateSample` y `deleteSample`.

## Calidad y aspectos transversales

- `LoggingInterceptor` registra método, ruta, resultado y duración para las
  peticiones HTTP como preocupación transversal (AOP).
- `LogOperation` y el interceptor de GraphQL registran las operaciones de
  catálogo, duración y resultado.
- `HttpExceptionFilter` centraliza el formato y registro de errores HTTP.
- `ValidationPipe` global transforma y valida los DTOs; REST y GraphQL validan
  sus entradas y reglas de dominio.
- `SamplesService` centraliza reglas del dominio y `SamplesRepository` accede a
  Prisma; los adaptadores REST y GraphQL reutilizan esta lógica.
- Los DTOs, modelos y entidades documentan sus responsabilidades con JSDoc.
- La interfaz asigna datos de la API usando nodos de texto para evitar insertar
  contenido de muestras como HTML.

## GitFlow

El flujo de trabajo usa `main` para versiones estables, `develop` como rama de
integración y ramas `feature/*` para cambios. Las funciones se integran a
`develop` mediante Pull Request; las versiones publicables se preparan en una
rama `release/*` y luego se integran a `main` y `develop`.

```bash
git switch develop
git pull
git switch -c feature/nombre-del-cambio
# implementar, probar y hacer commits pequeños
git push -u origin feature/nombre-del-cambio
# abrir Pull Request de feature/* hacia develop
```

## Comandos

```bash
npm start               # iniciar el servidor
npm run start:dev       # modo desarrollo
npm run build           # compilación
npm run start:prod      # ejecutar la compilación
npm run prisma:generate # generar cliente Prisma
npm run prisma:migrate  # crear/actualizar la base local
```
