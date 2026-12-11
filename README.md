# Plantilla Next.js

Front base en **Next.js 16 (App Router) + React 19 + TypeScript + Tailwind v4**, conectado a
[`plantilla-microservicio`](https://github.com/spudy101/plantilla-microservicio) a través del api-gateway.

Incluye: **home pública, login, registro, panel privado, catálogo con ISR y pedidos con SSR**.
Arranca **sin backend**: por defecto cada feature lee JSON de ejemplo (`DATA_SOURCE=mock`).

```bash
cp .env.example .env.local
pnpm install
pnpm dev     # http://localhost:3000  →  login: demo@plantilla.cl / Demo1234!
```

## Decisiones clave

| Decisión                                                | Por qué                                                                                                          |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| **Patrón BFF**: el navegador nunca habla con el backend | Server actions y server components llaman al gateway desde el servidor de Next. Sin CORS y sin tokens expuestos. |
| **Tokens en cookies httpOnly** (`pm_at`, `pm_rt`)       | JavaScript del navegador no puede leerlos → un XSS no roba la sesión.                                            |
| **`proxy.ts`** (antes `middleware.ts`)                  | Refresca el access token antes de renderizar y protege rutas. Corre en runtime Node.                             |
| **Doble barrera**                                       | `proxy.ts` mira las cookies (rápido); el layout privado valida contra el backend (`/auth/me`).                   |
| **Server actions + `useActionState`**                   | Formularios sin estado de carga manual ni fetch en el cliente; funcionan aunque falle JS.                        |
| **Organización por feature**                            | Todo lo de auth en `features/auth`; agregar un módulo no toca los demás.                                         |
| **Repositorio por feature con fuente conmutable**       | La UI se construye y se testea sin backend; migrar a la API real es cambiar una variable de entorno.             |
| **Validación con zod** en el front                      | En formularios, para UX (la que manda es la del backend). En las respuestas de API, como contrato.               |

Lo que **no** trae a propósito (agregar cuando haga falta): librería de componentes, estado global,
React Query (con server components casi no se necesita), i18n.

## Principios que sigue el código

El front no tiene un "SOLID" propio, pero SOLID aplica igual y es la columna de esta estructura:

- **Responsabilidad única.** Cada archivo hace una cosa: `request.ts` transporta HTTP, `*.dto.ts`
  traduce la respuesta al dominio, `*.service.ts` tiene las reglas de negocio, los componentes dibujan.
- **Abierto/cerrado y sustitución.** Agregar una fuente de datos o un endpoint no obliga a tocar
  páginas ni servicios: `mock` y `http` implementan la misma interfaz y son intercambiables.
- **Inversión de dependencias.** Páginas y servicios dependen del _contrato_ (`CatalogRepository`,
  `OrdersRepository`, `AuthApi`), nunca de `fetch` ni de una URL concreta.
- **Segregación de interfaces.** Contratos chicos y por feature, no un `ApiService` que lo sabe todo.

Sumado a lo que es propio del front:

- **Server-first.** Todo es server component salvo que necesite estado, eventos o APIs del navegador.
- **Datos hacia abajo.** Los componentes reciben datos ya resueltos por props; no van a buscarlos.
- **Componentes de presentación "tontos".** Si un componente calcula una regla de negocio
  (un total, un descuento), esa regla va al servicio.
- **Colocación.** Lo que cambia junto, vive junto (`features/<feature>/`); lo transversal, en `lib/`.

### Convenciones de nombres

| Qué                        | Cómo                                                             | Ejemplo                                        |
| -------------------------- | ---------------------------------------------------------------- | ---------------------------------------------- |
| Archivos y carpetas        | kebab-case                                                       | `order-status-badge.tsx`, `catalog.service.ts` |
| Sufijo por rol del archivo | `.service` · `.repository` · `.http` · `.mock` · `.dto` · `.api` | `orders.http.ts`                               |
| Componentes y tipos        | PascalCase                                                       | `ProductCard`, `OrdersSummary`                 |
| Funciones y variables      | camelCase, verbo primero si hace algo                            | `finalPrice()`, `sortByNewest()`               |
| Booleanos                  | prefijo `is` / `has` / `can`                                     | `isOpen`, `hasSession`, `canBeCancelled`       |
| Constantes de módulo       | SCREAMING_SNAKE_CASE                                             | `LOW_STOCK_THRESHOLD`, `REVALIDATE_SECONDS`    |
| Mapas de etiquetas         | sustantivo plural                                                | `availabilityLabels`                           |
| Imports                    | alias `@/` (nunca `../../..`)                                    | `@/features/orders/types`                      |
| Dominio                    | en español el negocio, en inglés el código                       | ruta `/catalogo`, tipo `Product`               |

## Estructura

```
src/
├── app/                              # SOLO routing: páginas delgadas que componen features
│   ├── (public)/                     # home — lee la sesión para el header (⇒ dinámica)
│   ├── (catalog)/catalogo            # ISR: lista + ficha. Sin cookies en toda la rama
│   ├── (auth)/login · register       # layout centrado; proxy.ts saca a quien ya tiene sesión
│   ├── (private)/dashboard           # layout que valida al usuario contra el backend
│   │   └── pedidos                   # SSR: datos privados por request, con streaming
│   ├── layout.tsx · globals.css · error.tsx · not-found.tsx
├── features/
│   ├── auth/                         # sesión: actions, cookies, contrato + mock de login
│   ├── profile/                      # person-service
│   ├── catalog/                      # API pública  → ejemplo ISR
│   └── orders/                       # API privada   → ejemplo SSR
├── components/
│   ├── ui/                           # button, input, badge, card… (sin lógica de negocio)
│   └── layout/                       # site-header, data-source-notice
├── lib/
│   ├── api/request.ts                # transporte: URL, timeout, cookies, caché, errores
│   ├── api/http.ts                   # cliente del gateway (desenvuelve ApiResponse)
│   ├── api/api-error.ts · parse.ts   # error tipado + validación de respuestas
│   ├── data-source.ts                # selector mock / http
│   ├── env.ts · format.ts · mock.ts
├── config/routes.ts                  # rutas, rutas protegidas y safeRedirectPath
└── proxy.ts
```

**Reglas:**

- `app/` no tiene lógica: importa de `features/`.
- Una feature puede usar `components/`, `lib/` y `config/`, y la superficie pública de `auth`
  (`session.ts`), pero no las internas de otra feature.
- `session.ts`, `*.http.ts` y `*.mock.ts` son `server-only`; `lib/env.ts` falla si se ejecuta en el
  navegador (proxy.ts no puede usar `server-only`).

## Acceso a datos: la API no contamina el negocio

Cada feature tiene las mismas cinco piezas. Las flechas son la única dirección permitida:

```
página / componente
      ↓  (dominio)
*.service.ts        reglas de negocio — funciones puras, testeables sin red
      ↓
*.repository.ts     CONTRATO en lenguaje de dominio  ← lo único que conoce quien consume
      ↓                        ↘
*.http.ts                       *.mock.ts        implementaciones intercambiables
      ↓                        ↙
*.dto.ts            schema zod + mapper: idioma de la API → dominio
      ↓
lib/api/request.ts  transporte (timeout, cookies, caché, errores)
```

Qué implementación se usa lo decide el entorno, no el código:

```bash
DATA_SOURCE=mock                              # todo con JSON del repo (default)
DATA_SOURCE=http                              # todo contra APIs reales
DATA_SOURCE=mock DATA_SOURCE_CATALOG=http     # mezcla: el catálogo real, el resto mockeado
```

Detalles que hacen que esto no se degrade con el tiempo:

- **El mock pasa por el mismo `*.dto.ts`** que la API real: los JSON de `features/*/mocks/` tienen la
  forma **cruda** de la respuesta (snake_case, estados en minúscula, etc.), no la del dominio. Si el
  contrato cambia y el mock no, falla en desarrollo en vez de mentir.
- **Las respuestas se validan** con zod. Un cambio de contrato se ve como `ApiError 502 — la respuesta
no tiene el formato esperado`, no como un `undefined` explotando dentro de un componente.
- **La política de caché la declara el adaptador**, no la página (`catalog.http.ts` usa
  `revalidate: 300`; `orders.http.ts`, `no-store`).
- **Los mocks avisan.** `<DataSourceNotice>` muestra "Datos de ejemplo" en pantalla cuando una
  sección está mockeada, para no confundir datos falsos con reales.
- **`MOCK_LATENCY_MS`** agrega latencia artificial: así se ven los `loading.tsx`, el streaming y los
  estados `pending` como en producción.

Para agregar una feature nueva: copiar `features/catalog/`, cambiar el DTO y los endpoints,
y registrar el nombre en `DataFeature` (`lib/data-source.ts`).

## SSR vs ISR: cuándo cada uno

|                 | `/catalogo` (ISR)                        | `/dashboard/pedidos` (SSR)               |
| --------------- | ---------------------------------------- | ---------------------------------------- |
| Datos           | públicos, iguales para todos             | privados, por usuario                    |
| Render          | en el build + regenera cada 5 min        | en cada request                          |
| Config          | `export const revalidate = 300`          | `export const dynamic = 'force-dynamic'` |
| Caché del fetch | `{ revalidate: 300, tags: ['catalog'] }` | `no-store`                               |
| Sesión          | **ninguna** en toda la rama              | cookie obligatoria                       |
| Costo           | archivo estático                         | render por visita                        |

Reglas que conviene no olvidar:

1. **Un solo `cookies()`, `headers()` o `searchParams` en cualquier punto de la rama vuelve dinámica
   la página.** Por eso el catálogo tiene su propio grupo de rutas: el layout `(public)` lee la sesión
   para el header y eso bastaría para matar el ISR.
2. **Un `fetch` con `no-store` también la vuelve dinámica**, aunque la página exporte `revalidate`.
3. **Nunca cachear datos de sesión.** Cachear `/pedidos` sería mostrarle a un usuario los pedidos de
   otro. De ahí el `no-store` explícito en el adaptador.
4. **SSR + `<Suspense>`**: el `await` va en un componente hijo, no en la página, para que el
   encabezado llegue al navegador de inmediato y el resto se transmita después (streaming).
5. Para invalidar a demanda en lugar de por tiempo: `revalidateTag('catalog')` desde una server action.

## Cliente vs servidor

Todo es server component **por defecto**. `'use client'` solo donde hay estado, eventos o APIs del
navegador. En la plantilla hay exactamente cuatro:

| Componente                        | Por qué necesita ser cliente                               |
| --------------------------------- | ---------------------------------------------------------- |
| `login-form` · `register-form`    | `useActionState` para errores por campo y estado `pending` |
| `logout-button` · `submit-button` | `useFormStatus` / acción desde un botón                    |
| `product-browser`                 | filtra y ordena en memoria: estado y eventos               |

`product-browser` es además el ejemplo de un patrón útil: filtrar en el cliente una lista ya
prerenderizada **mantiene el ISR**, mientras que hacerlo con `searchParams` volvería dinámica la
página. Y aun siendo de cliente, no duplica lógica: llama a `catalog.service`, el mismo que usa el
servidor.

## Flujo de sesión

```
Login (server action) → POST /auth/login → cookies httpOnly → redirect /dashboard
Request a /dashboard → proxy.ts:
   ├─ hay access cookie → sigue
   ├─ no hay access pero sí refresh → POST /auth/refresh → cookies nuevas → sigue
   └─ nada → /login?next=/dashboard
Layout privado → GET /auth/me (con el token) → si 401 → /login
Logout (server action) → POST /auth/logout (revoca en el backend) → borra cookies → /
```

El cookie del access token vence 30 s antes que el JWT, así siempre se refresca a tiempo.

Con `DATA_SOURCE=mock` el flujo es **el mismo**: `auth.mock.ts` emite tokens con forma de JWT
(firma de mentira, nadie la verifica) para que cookies, refresh y expiración se ejerciten igual.
Usuarios de prueba —se muestran en la pantalla de login— en `features/auth/mocks/users.json`:

| Correo               | Clave        | Rol           |
| -------------------- | ------------ | ------------- |
| `demo@plantilla.cl`  | `Demo1234!`  | Cliente       |
| `admin@plantilla.cl` | `Admin1234!` | Administrador |

### Sesión por cookie en SSR (`withCredentials`)

En el navegador, `withCredentials: true` hace que la cookie de sesión viaje sola. **En SSR no**: el
`fetch` lo hace el servidor de Next, que no es el navegador y no tiene cookies propias. Hay que
reenviarlas explícitamente:

```ts
await apiFetch('/api/v1/orders/me', { forwardCookies: true, cache: 'no-store' });
```

`forwardCookies` copia las cookies del request entrante al request hacia la API (ver
`lib/api/request.ts`). Si la API usa `Authorization: Bearer` en vez de cookie propia, se cambia por
`token: await getAccessToken()` y la página no se entera.

## Puesta en marcha

```bash
cp .env.example .env.local    # DATA_SOURCE=mock → no necesita backend
pnpm install
pnpm dev                      # http://localhost:3000
```

Para apuntar al backend real: `DATA_SOURCE=http` + `API_URL=http://localhost:4000` y
`docker compose up` en plantilla-microservicio.

```bash
pnpm lint · pnpm test · pnpm build · pnpm typecheck
docker build -t plantilla-next .   # imagen standalone
```

> En producción las cookies son `Secure`: la app debe servirse por HTTPS.
> Y **definir `DATA_SOURCE=http` explícitamente**: el default es `mock`.

## Próximos pasos sugeridos

- Editar perfil (`PUT /api/v1/persons/me`) con el mismo patrón de server action + formulario.
- Detalle de pedido (`/dashboard/pedidos/[id]`): el repositorio ya expone `getMine(id)`.
- Paginación del catálogo (la API pública acepta `limit` y `skip`).
- Invalidación con `revalidateTag('catalog')` desde una server action de administración.
- Tests de componentes con Testing Library y e2e con Playwright para el flujo login → panel.
