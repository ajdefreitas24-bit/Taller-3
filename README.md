# Planetary Exploration Catalog

Servidor NestJS para catalogar muestras geológicas y anomalías biológicas de
una base científica de exploración planetaria. La aplicación centraliza la
configuración, persistencia y lógica de negocio.

Las API REST y GraphQL comparten el mismo servicio de muestras y la persistencia
SQLite mediante Prisma. Los cambios hechos desde cualquiera de las API se
reflejan en la otra y permanecen después de reiniciar el servidor.

## Requisitos

- Node.js 20 o superior
- npm

## Inicio local

```bash
npm install
Copy-Item .env.example .env
npm run prisma:migrate
npm run start:dev
```

El servidor usa SQLite por defecto y escucha en `http://localhost:3000`. El
endpoint `GET /health` sirve para comprobar que está activo.

## Configuración

| Variable       | Descripción                                  | Valor predeterminado    |
| -------------- | -------------------------------------------- | ----------------------- |
| `PORT`         | Puerto HTTP (1-65535)                        | `3000`                  |
| `DATABASE_URL` | URL de conexión de Prisma                    | `file:./dev.db`         |
| `CORS_ORIGINS` | Orígenes web permitidos, separados por comas | `http://localhost:3000` |
| `NODE_ENV`     | Entorno de ejecución                         | `development`           |

## API REST

URL base local: `http://localhost:3000`.

| Método   | Ruta           | Descripción                                          | Respuesta exitosa |
| -------- | -------------- | ---------------------------------------------------- | ----------------- |
| `GET`    | `/health`      | Comprueba que el servidor HTTP está activo.          | `200 OK`          |
| `GET`    | `/samples`     | Lista todas las muestras.                            | `200 OK`          |
| `GET`    | `/samples/:id` | Consulta una muestra por identificador.              | `200 OK`          |
| `POST`   | `/samples`     | Crea una muestra; el identificador lo genera Prisma. | `201 Created`     |
| `PATCH`  | `/samples/:id` | Actualiza parcialmente una muestra existente.        | `200 OK`          |
| `DELETE` | `/samples/:id` | Elimina una muestra existente.                       | `204 No Content`  |

## Modelo de muestra

La respuesta REST representa una muestra con los siguientes campos:

| Campo                | Tipo JSON         | Obligatorio al crear | Descripción                                                        |
| -------------------- | ----------------- | -------------------- | ------------------------------------------------------------------ |
| `id`                 | `string`          | No; lo genera Prisma | Identificador único de la muestra.                                 |
| `title`              | `string`          | Sí                   | Título descriptivo; no puede estar vacío.                          |
| `description`        | `string`          | Sí                   | Descripción de la muestra; no puede estar vacía.                   |
| `status`             | `string` enum     | Sí                   | Estado actual de análisis o catalogación.                          |
| `detectedProperties` | `string[]` enum   | Sí                   | Propiedades detectadas; debe ser un arreglo no vacío.              |
| `collectedAt`        | `string` de fecha | Sí                   | Fecha y hora válidas de recolección; se envía en formato ISO 8601. |
| `sector`             | `string` enum     | Sí                   | Sector o bioma donde se recolectó la muestra.                      |

En las solicitudes `PATCH`, todos los campos del cuerpo son opcionales. El
identificador no se puede actualizar. Prisma también mantiene `createdAt` y
`updatedAt` en el modelo persistente, pero esos campos no forman parte de la
respuesta del adaptador REST.

El esquema de persistencia se define en `prisma/schema.prisma`. Las propiedades
detectadas se guardan en la tabla relacionada `SampleProperty`.

### Valores permitidos

**Estado (`status`)**

- `Quarantined`
- `Scanning`
- `Cataloged`
- `Decommissioned`

**Propiedades detectadas (`detectedProperties`)**

- `Radioactive`
- `Organic`
- `Crystalline`
- `Volatile`

**Sector (`sector`)**

- `Cráter Norte`
- `Subsuelo Alpha`
- `Zona Abisal`

## Ejemplos HTTP

### Crear una muestra

Solicitud a `POST /samples`:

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

Respuesta `201 Created` (el identificador es generado por Prisma):

```json
{
  "id": "cm9z7q3d90000a1b2c3d4e5f6",
  "title": "Fragmento basáltico del cráter",
  "description": "Muestra de roca volcánica recolectada en una ladera.",
  "status": "Scanning",
  "detectedProperties": ["Crystalline"],
  "collectedAt": "2026-10-10T12:00:00.000Z",
  "sector": "Cráter Norte"
}
```

### Actualizar una muestra

`PATCH /samples/:id` acepta solo los campos que se desean cambiar. Por ejemplo,
solicitud a `PATCH /samples/cm9z7q3d90000a1b2c3d4e5f6`:

```json
{
  "status": "Cataloged"
}
```

Respuesta `200 OK`:

```json
{
  "id": "cm9z7q3d90000a1b2c3d4e5f6",
  "title": "Fragmento basáltico del cráter",
  "description": "Muestra de roca volcánica recolectada en una ladera.",
  "status": "Cataloged",
  "detectedProperties": ["Crystalline"],
  "collectedAt": "2026-10-10T12:00:00.000Z",
  "sector": "Cráter Norte"
}
```

## Errores HTTP

- `400 Bad Request`: el `ValidationPipe` global rechaza campos requeridos
  ausentes, valores de enum inválidos, fechas incorrectas, arreglos vacíos de
  propiedades detectadas y propiedades desconocidas.
- `404 Not Found`: se devuelve cuando el identificador consultado, actualizado o
  eliminado no existe.

Las excepciones HTTP se formatean mediante `HttpExceptionFilter`.

## API GraphQL

URL local: `http://localhost:3000/graphql`. La API permite consultar, crear,
actualizar y eliminar muestras. Los nombres de campos de GraphQL están en
español; la API REST usa los nombres en inglés descritos anteriormente.

### Consultas

| Operación | Descripción |
| --------- | ----------- |
| `samples: [Sample!]!` | Devuelve todas las muestras. |
| `sample(id: ID!): Sample!` | Busca una muestra por su identificador. |

Ejemplo para consultar el catálogo:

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

Para consultar una muestra específica:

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

### Mutaciones

| Operación | Descripción |
| --------- | ----------- |
| `createSample(input: CreateSampleInput!): Sample!` | Crea una muestra y genera su identificador. |
| `updateSample(id: ID!, input: UpdateSampleInput!): Sample!` | Actualiza los campos proporcionados. |
| `deleteSample(id: ID!): Boolean!` | Elimina la muestra y devuelve `true` si tuvo éxito. |

Ejemplo de creación:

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
    propiedades
    fechaRecoleccion
    sector
  }
}
```

`CreateSampleInput` requiere `titulo`, `descripcion`, `estado`, `propiedades`,
`fechaRecoleccion` y `sector`. El `id` se genera automáticamente y no se
acepta como campo de entrada. `UpdateSampleInput` acepta uno o más campos
opcionales; no se puede actualizar el identificador ni enviar un objeto vacío.
Las fechas usan el escalar `DateTime` en formato ISO 8601.

Ejemplo de actualización parcial:

```graphql
mutation {
  updateSample(id: "sample-001", input: { estado: Cataloged }) {
    id
    estado
  }
}
```

Ejemplo de eliminación:

```graphql
mutation {
  deleteSample(id: "sample-001")
}
```

### Tipos y valores permitidos

`Sample` contiene `id: ID!`, `titulo: String!`, `descripcion: String!`,
`estado: SampleStatus!`, `propiedades: [SampleProperty!]!`,
`fechaRecoleccion: DateTime!` y `sector: SampleSector!`.

| Enum GraphQL | Valores |
| ------------ | ------ |
| `SampleStatus` | `Quarantined`, `Scanning`, `Cataloged`, `Decommissioned` |
| `SampleProperty` | `Radioactive`, `Organic`, `Crystalline`, `Volatile` |
| `SampleSector` | `CRATER_NORTE` (Cráter Norte), `SUBSUELO_ALPHA` (Subsuelo Alpha), `ZONA_ABISAL` (Zona Abisal) |

### Persistencia y errores

El resolver GraphQL y el controlador REST delegan en el mismo `SamplesService`,
que usa `SamplesRepository` y Prisma para leer y guardar las muestras. Por eso,
las muestras creadas o modificadas desde cualquiera de las API están
disponibles en ambas. GraphQL traduce sus campos en español y sus enums al
modelo de dominio usado por REST. Las consultas o mutaciones con un
identificador inexistente devuelven un error GraphQL; también se rechazan los
datos de entrada no válidos y las actualizaciones vacías.

## Calidad y aspectos transversales

- `LoggingInterceptor` registra método, ruta, resultado y duración para las
  peticiones HTTP como preocupación transversal (AOP).
- `HttpExceptionFilter` centraliza el formato y registro de errores HTTP.
- `ValidationPipe` global transforma y valida los DTOs de entrada.
- La configuración se carga desde `.env`; no se deben subir secretos.

## Comandos

```bash
npm run start:dev       # modo desarrollo
npm run build           # compilación
npm run start:prod      # ejecutar la compilación
npm run prisma:generate # generar cliente Prisma
npm run prisma:migrate  # crear/actualizar la base local
npm run prisma:studio   # explorar los datos con Prisma Studio
npm test                # pruebas unitarias e integración HTTP
npm run test:e2e        # pruebas de integración HTTP
npm run test:watch      # Jest en modo de observación
npm run test:cov        # reporte de cobertura
```
