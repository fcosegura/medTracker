# MedTracker MVP

PWA para seguimiento de tratamientos y tomas de medicamentos, desplegable en Cloudflare (Worker + D1), con resumen diario asistido por IA.

## Requisitos

- Node.js 20+
- npm 10+
- Cuenta Cloudflare (para deploy)

## Arranque local completo

1. Instalar dependencias:

   ```bash
   npm install
   ```

2. Inicializar D1 local (migraciones):

   ```bash
   npm run db:migrate:local
   ```

3. Cargar datos seed:

   ```bash
   npm run db:seed:local
   ```

4. Levantar web y API:

   ```bash
   npm run dev
   ```

5. Abrir:
   - Web: `http://localhost:5173`
   - API: `http://127.0.0.1:8787`

## Checklist pre-push

- Crear tratamiento nuevo en la UI.
- Archivar tratamiento desde la UI.
- Probar endpoint de resumen diario IA (`/ai/daily-summary`).
- Ejecutar tests:

  ```bash
  npm test
  ```

## Deploy base

- Configurar `database_id` real en `apps/api-worker/wrangler.toml`.
- Publicar worker:

  ```bash
  npm run build -w @medtracker/api-worker
  ```
