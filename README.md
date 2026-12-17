# frontend-rutaexpress

> Proyecto RutaExpress. Repositorio principal: [Cloud-Native-1](https://github.com/E1egant/Cloud-Native-1).

Frontend de RutaExpress en React + Vite + TypeScript, con login de Azure AD mediante `@azure/msal-react`.

## Qué incluye

- Login y logout con Microsoft (OIDC, MSAL).
- Rutas protegidas por rol (`Admin`, `Operador`, `Bodega`, `Despachador`, `Cliente`, `Auditor`), leído del claim `roles` del ID token.
- Cliente HTTP (`src/api/client.ts`) que obtiene el access token con `acquireTokenSilent` y lo envía como `Bearer` al BFF; si requiere interacción, redirige al login.
- Vistas: `/login`, `/dashboard`, `/shipments`, `/catalog`, `/reports`, `/audit`.

## Configuración

Copiar `.env.example` a `.env` y completar:

| Variable | Descripción |
|---|---|
| `VITE_TENANT_ID` | Tenant de Azure AD |
| `VITE_SPA_CLIENT_ID` | clientId de la App Registration del SPA |
| `VITE_API_SCOPE` | Scope de la API (`api://<API_CLIENT_ID>/access_as_user`) |
| `VITE_API_BASE_URL` | URL del API Gateway / BFF |

## Ejecutar

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # pruebas (roles, ProtectedRoute, cliente HTTP con Bearer)
npm run build
```

## Probar sin Azure AD ni backend (modo local)

Para ver el front sin configurar Azure AD ni levantar el BFF/microservicios, crear
`.env.development.local` (está en `.gitignore`) con:

```env
VITE_DEV_AUTH=true
VITE_DEV_MOCK_API=true
VITE_DEV_ROLES=Admin
```

- `VITE_DEV_AUTH=true` omite el login MSAL y entra directo como usuario local.
- `VITE_DEV_MOCK_API=true` responde `/api/**` con datos simulados en memoria
  (envíos, catálogo, reportería y auditoría), permitiendo crear envíos y cambiar estados.
- `VITE_DEV_ROLES` acepta roles separados por coma (`Admin`, `Operador`, `Bodega`,
  `Despachador`, `Cliente`, `Auditor`). Por defecto `Admin`, que ve todas las vistas.

Usar `.env.development.local` y no `.env.local`, porque este último también lo carga
Vitest y activaría el modo dev durante los tests. Con `VITE_DEV_AUTH=false` (o sin
variables) la app vuelve a usar MSAL normalmente.

Coordinación entre repos, contratos y reglas de trabajo: repositorio `Cloud-Native-1`.
