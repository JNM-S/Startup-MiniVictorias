# Quick Capture · Bitácora de Micro-Victorias e Ideas al Vuelo

Anota en segundos, desde el celular, lo que lograste, lo que se te ocurrió o el recurso que no quieres perder.

```
Navegador ──HTTPS──▶ Vercel (web/) ──JSON──▶ Render (api/) ──SQL──▶ Supabase (db/)
                                                ▲
                       GitHub Actions: solo despliega si pasan las pruebas
```

| Carpeta | Qué es | Dónde se despliega | Configuración |
|---|---|---|---|
| `db/init.sql` | Tabla `registros`, RLS y 3 capturas de ejemplo | Supabase → SQL Editor → Run | — |
| `api/` | Node.js + Express: `/salud`, `GET/POST /api/registros` | Render · Root Directory `api` · Start `npm start` | `DATABASE_URL` (Session pooler), `CORS_ORIGIN`, `VARIANTE` (opcional) |
| `web/` | HTML, CSS y JavaScript sin frameworks | Vercel · Root Directory `web` | `API_URL` (URL de Render) |
| `.github/workflows/ci-cd.yml` | Pruebas → Deploy Hook de Render | GitHub Actions | Secreto `RENDER_DEPLOY_HOOK` |

En Render, desactiva **Auto-Deploy** para que solo despliegue el workflow (después de las pruebas).

## En tu computador

```bash
cd api
npm ci
npm test                                       # pruebas de validación, sin base de datos
DATABASE_URL="postgresql://…" npm start        # o ponla en api/.env
```

```bash
cd web
API_URL=http://localhost:3000 npm run build    # genera dist/ con config.js
npx serve dist
```
