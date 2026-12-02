# VELMORA

**Un universo de inversiones a tu alcance.**

VELMORA es una aplicación web educativa orientada a personas en Colombia que desean conocer y comparar alternativas de inversión. Permite filtrar opciones por riesgo, categoría y monto, consultar la ficha de cada inversión, estudiar seis lecciones con quiz de repaso y registrar el progreso con autenticación.

## Objetivo

Presentar información clara sobre opciones de inversión, sus requisitos, riesgos y características, sin gestionar dinero real ni prometer rentabilidad.

## Tecnologías

- Backend: Python 3.12 + FastAPI + Pydantic
- Frontend: React + TypeScript + Vite + React Router
- Base de datos: PostgreSQL (Supabase) con RLS y Storage
- Autenticación: Supabase Auth + JWT verificado por JWKS en FastAPI
- Pruebas: pytest, Vitest/Testing Library, pgTAP
- Calidad: Ruff, mypy, oxlint, TypeScript
- Despliegue: Vercel (dos proyectos)

## Estructura

```text
apps/api/     FastAPI, patrones GoF, repositorios, servicios y tests
apps/web/     Cliente React, autenticación, rutas, filtros y tests
supabase/     Migraciones, seed, políticas RLS y pruebas pgTAP
docs/adr/     Decisiones arquitectónicas
docs/uml/     Diagramas Mermaid de los seis patrones
.github/      CI y dependabot
```

## Inicio rápido

Requisitos: Python 3.12, uv, Node 22+, Docker y Supabase CLI.

```bash
git clone https://github.com/aristizabal7m/Velmora.git
cd Velmora

# API
cd apps/api
uv sync
uv run uvicorn velmora.main:app --reload --app-dir src

# Web (en otra terminal)
cd apps/web
npm install
npm run dev

# Base de datos local (en otra terminal, desde la raíz)
npm install
./node_modules/.bin/supabase start
./node_modules/.bin/supabase db reset
```

La API queda en `http://localhost:8000` y la web en `http://localhost:5173`.

### Variables de entorno

Copiar los archivos ejemplo y completarlos sin versionar secretos:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

| Ubicación | Variable | Uso |
| --- | --- | --- |
| API | `ENVIRONMENT` | `local` o `production` |
| API | `SUPABASE_URL` | URL del proyecto Supabase |
| API | `SUPABASE_PUBLISHABLE_KEY` | Clave pública; segura en cliente |
| API | `SUPABASE_SECRET_KEY` | Solo servidor; habilita contexto admin |
| API | `SUPABASE_JWKS_URL` | Opcional; por defecto `{SUPABASE_URL}/auth/v1/.well-known/jwks.json` |
| API | `CORS_ORIGINS` | Orígenes permitidos separados por comas |
| Web | `VITE_API_URL` | URL base de la API |
| Web | `VITE_SUPABASE_URL` | URL de Supabase Auth |
| Web | `VITE_SUPABASE_PUBLISHABLE_KEY` | Clave pública de Supabase |

Nunca definir `VITE_SUPABASE_SECRET_KEY`: Vite incrusta las variables `VITE_*` en el bundle.

## Comandos de verificación

Desde la raíz:

```bash
npm run check
npm test
./node_modules/.bin/supabase test db
```

Por aplicación:

```bash
cd apps/api && uv run pytest -q && uv run ruff check . && uv run mypy src tests
cd apps/web && npm run typecheck && npm run lint && npm test && npm run build
```

Estado actual verificado: 51 tests Python, 7 tests web y 7 pruebas pgTAP en verde; Ruff, mypy, oxlint, TypeScript y build sin errores.

## API

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/health` | Estado del servicio y entorno |
| `GET` | `/api/v1/investments` | Inversiones publicadas con filtros `risk`, `category`, `min_amount`, `max_amount` (sobre la inversión mínima) y `max_horizon` (meses) |
| `GET` | `/api/v1/investments/recommendations` | Recomendaciones por `profile` |
| `GET` | `/api/v1/investments/recommendations/me` | Recomendaciones según el perfil de riesgo guardado (409 si no hay) |
| `GET` | `/api/v1/investments/mine` | Contexto del usuario autenticado (401 si no hay JWT) |
| `GET` | `/api/v1/investments/all` | Incluye no publicadas; requiere `profiles.role = 'admin'` |
| `GET` | `/api/v1/investments/{slug}` | Detalle de una inversión |
| `GET` | `/api/v1/investments/{slug}/cover` | URL de portada con la familia de usuario (solo publicadas; 401 sin JWT) |
| `GET` | `/api/v1/investments/{slug}/cover/admin` | URL de portada con la familia administrativa (incluye borradores; requiere admin) |
| `GET` | `/api/v1/categories` | Categorías publicadas |
| `GET` | `/api/v1/lessons` | Lecciones publicadas, ordenadas por `position` |
| `GET` | `/api/v1/lessons/{slug}` | Detalle de una lección: contenido en Markdown y quiz |
| `POST` | `/api/v1/lessons/{id}/complete` | Guarda el progreso en `user_progress` (idempotente) y notifica observadores |
| `GET` | `/api/v1/lessons/progress` | IDs de lecciones completadas por el usuario |
| `GET` | `/api/v1/profile` | Perfil propio: rol, perfil de riesgo y progreso de lecciones |
| `PUT` | `/api/v1/profile/risk-profile` | Guarda el perfil de riesgo; requiere completar «Riesgo y rentabilidad» (409 si no) |
| `GET` | `/api/v1/auth/me` | Usuario actual con su rol de aplicación, sin exponer el token |

La documentación interactiva está en `/docs`.

## Contenido educativo

### Lecciones

Seis lecciones en orden, cada una con su página (`/lecciones/<slug>`), contenido largo en Markdown (tablas, ejemplos en pesos colombianos e ideas clave), tiempo de lectura y un quiz de repaso:

| # | Lección | Slug |
| --- | --- | --- |
| 1 | Qué es una inversión | `que-es-una-inversion` |
| 2 | Riesgo y rentabilidad | `riesgo-y-rentabilidad` |
| 3 | Tipos de inversión en Colombia | `tipos-de-inversion` |
| 4 | Liquidez y plazo | `liquidez-y-plazo` |
| 5 | Costos e impuestos | `costos-e-impuestos` |
| 6 | Cómo comparar alternativas | `comparar-alternativas` |

- El botón «Marcar completada» se habilita solo cuando el usuario acierta todas las preguntas del quiz. La validación del quiz es pedagógica y ocurre en el navegador; el progreso se guarda en la API.
- El Markdown se muestra con `react-markdown` + `remark-gfm`, que no interpreta HTML crudo.
- Las cifras de las lecciones (tasas, topes, impuestos) son orientativas y remiten a la Superintendencia Financiera, Fogafín o la DIAN.

### Ficha de cada inversión

`/inversiones/<slug>` muestra cómo funciona el producto, ventajas y desventajas, liquidez, quién la vigila y un enlace a la lección relacionada. Debajo aparece la **guía del tipo de inversión** (CDT, FIC, renta fija privada, inmobiliario, capital privado, acciones, TES o criptoactivos): qué es, cómo funciona paso a paso, un ejemplo con números, para quién es, riesgos, cómo empezar y preguntas frecuentes. La guía vive en `categories.content` (Markdown), así que sirve para cualquier producto de ese tipo. Con sesión iniciada, la portada se pide a `/investments/{slug}/cover`, que usa la familia de acceso del usuario (Abstract Factory + Adapter); si el archivo `content-images/investments/<slug>.png` no existe, la imagen se oculta.

### Datos

- La migración `20261202000001_rich_content.sql` agrega a `lessons` las columnas `summary`, `position`, `reading_minutes` y `quiz` (`jsonb`), y a `investments` las columnas `how_it_works`, `pros`, `cons`, `liquidity`, `regulator` y `lesson_slug`.
- El catálogo tiene **9 inversiones, 3 por nivel de riesgo** (bajo: CDT, FIC conservador, TES; medio: FIC balanceado, bonos corporativos, FIC inmobiliario; alto: acciones, capital privado, criptoactivos) y **8 tipos** con guía. Así cada perfil de la Strategy recomienda primero su propio nivel.
- La migración `20261203000001_category_guides.sql` agrega `content` (Markdown) a `categories`.
- `supabase/seed.sql` carga el contenido con `on conflict (slug) do update`, así que se puede volver a ejecutar sobre una base existente.
- En el proyecto remoto: `./node_modules/.bin/supabase db push` para las migraciones y después ejecutar `supabase/seed.sql` en el SQL editor.

### Flujo lecciones → perfil de riesgo → recomendaciones

1. El usuario lee la lección `riesgo-y-rentabilidad` (slug en `services/profile.py`), aprueba su quiz y la marca como completada.
2. Eso habilita elegir su perfil de riesgo (conservador, moderado o agresivo), guardado en `profiles.risk_profile`. La API rechaza con 409 si la lección no está completada; si la lección no existe o no está publicada, no se bloquea.
3. Explorar pide `/investments/recommendations/me`, que elige la estrategia de recomendación (patrón Strategy) según el perfil guardado.

## Patrones de diseño

Seis patrones GoF (2 creacionales, 2 estructurales, 2 de comportamiento), con código real, prueba unitaria y diagrama UML en [`docs/uml/patrones.md`](docs/uml/patrones.md).

| Tipo | Patrón | Archivo | Caso de uso | Test | UML |
| --- | --- | --- | --- | --- | --- |
| Creacional | Abstract Factory | `apps/api/src/velmora/patterns/abstract_factory.py` | Familias de acceso usuario/admin: datos y storage con privilegios distintos, consumidas juntas por `MediaService` en `/investments/{slug}/cover` | `test_abstract_factory_creates_two_related_products`, `test_admin_factory_requires_secret`, `test_media_service_uses_both_products_of_one_family`, `test_admin_family_sees_draft_cover` | [Diagrama](docs/uml/patrones.md#abstract-factory-creacional) |
| Creacional | Builder | `apps/api/src/velmora/patterns/builder.py` | Construye `InvestmentQuery` con filtros validados e inmutables | `test_builder_accumulates_filters_without_mutating`, `test_builder_rejects_invalid_ranges`, `test_builder_adds_horizon_without_touching_other_filters` | [Diagrama](docs/uml/patrones.md#builder-creacional) |
| Estructural | Adapter | `apps/api/src/velmora/patterns/adapter.py` | `StorageAccess` normaliza Supabase Storage frente a una fuente en memoria; genera la URL de portada | `test_storage_privileges_differ_between_families`, `test_user_cover_uses_user_family` | [Diagrama](docs/uml/patrones.md#adapter-estructural) |
| Estructural | Decorator | `apps/api/src/velmora/patterns/decorator.py` | Logging y caché por ámbito sobre `InvestmentRepository` | `test_cache_decorator_is_scoped_per_user` | [Diagrama](docs/uml/patrones.md#decorator-estructural) |
| Comportamiento | Strategy | `apps/api/src/velmora/patterns/strategy.py` | Recomendación conservadora/moderada/agresiva según perfil de riesgo | `test_strategy_can_change_at_runtime`, `test_recommendations_change_with_profile` | [Diagrama](docs/uml/patrones.md#strategy-comportamiento) |
| Comportamiento | Observer | `apps/api/src/velmora/patterns/observer.py` | `LessonCompleted` notifica progreso y actividad | `test_observer_notifies_all_subscribers`, `test_lesson_completion_notifies_observers` | [Diagrama](docs/uml/patrones.md#observer-comportamiento) |

### Abstract Factory

Crea familias coherentes de acceso: `UserAccessFactory` usa el JWT del usuario y `AdminAccessFactory` la clave secreta del servidor. Cada familia produce dos productos relacionados: `DataAccess` (qué datos ve el rol) y `StorageAccess` (qué archivos puede servir). Así la API no decide credenciales ni privilegios en cada endpoint.

**Uso real:** `MediaService` (`services/media.py`) es el cliente del patrón. Recibe una `AccessFactory` y usa sus dos productos juntos para resolver la portada de una inversión:

1. `data_access.get_by_slug(slug)` comprueba que la inversión sea visible para ese rol: el usuario solo ve publicadas (RLS + `UserDataAccess`) y el admin también ve borradores.
2. `storage_access.public_url("content-images", "investments/<slug>.png")` genera la URL con los privilegios del mismo rol.

`MediaService` no conoce clases concretas: la inyección de dependencias le entrega `UserAccessFactory` en `/investments/{slug}/cover` y `AdminAccessFactory` en `/investments/{slug}/cover/admin`, esta última solo después de `require_admin`. Como los dos productos salen de la misma fábrica, es imposible combinar datos de admin con storage de usuario, o al revés.

### Builder

`InvestmentQueryBuilder` construye filtros de inversión paso a paso, valida montos, rangos y plazos, y devuelve un `InvestmentQuery` inmutable. Centraliza las reglas de filtrado sin crear objetos a medias.

En la web, los filtros responden a las dos preguntas de quien invierte:

| Pregunta en pantalla | Parámetro | Paso del Builder | Regla |
| --- | --- | --- | --- |
| ¿Cuánto quieres invertir? | `max_amount` | `with_max_amount()` | Muestra lo que pide una inversión mínima menor o igual al monto |
| ¿En cuánto tiempo necesitas el dinero? | `max_horizon` | `with_max_horizon()` | Oculta lo que tiene un plazo orientativo más largo; el plazo debe ser de al menos 1 mes |

`min_amount` se conserva en la API (con la validación mínimo ≤ máximo) para búsquedas por rango, pero no se muestra en la web porque confundía la inversión mínima del producto con el dinero del usuario.

### Adapter

`StorageAccess` ofrece una interfaz única para obtener URLs públicas. `SupabaseStorageAdapter` adapta la API del SDK (`client.storage.from_(bucket).get_public_url(path)`) a `public_url(bucket, path)`, y `InMemoryStorageAdapter` hace lo mismo con una fuente local para pruebas. Las fábricas envuelven el adaptador en `UserStorageAccess` / `AdminStorageAccess`, y `MediaService` lo usa para servir las portadas sin depender del SDK de Supabase.

### Decorator

`LoggingRepositoryDecorator` añade trazas y `CachingRepositoryDecorator` memoriza consultas por usuario y filtros. Ambos se apilan sobre `InvestmentRepository` sin modificar su código.

### Strategy

`RecommendationContext` selecciona entre estrategias conservadora, moderada y agresiva según el `profile`. Cada estrategia puntúa el riesgo de forma distinta y puede cambiar en tiempo de ejecución.

### Observer

`LessonCompletedPublisher` notifica el evento `LessonCompleted` a `ProgressObserver` y `ActivityObserver`. Al completar una lección se registra progreso y actividad sin acoplar el servicio a cada efecto.

Patrones complementarios: Repository, Dependency Injection (`Depends`), Service Layer y Provider de React. No se contabilizan dentro del requisito 2+2+2.

## Arquitectura y seguridad

- React llama a FastAPI usando `VITE_API_URL`; Supabase Auth se usa en el navegador solo con la publishable key.
- FastAPI verifica JWT con JWKS (firma, `exp`, `iss`, `aud`) antes de propagar el token a PostgREST.
- Los repositorios de usuario usan el JWT de la petición, por lo que RLS se evalúa con la identidad correcta. El cliente administrativo usa `SUPABASE_SECRET_KEY` únicamente en servidor.
- El rol admin se lee de `public.profiles.role` (no del claim JWT `role`, que en Supabase siempre es `authenticated`). Los usuarios no pueden modificar esa columna; para promover a alguien: `update public.profiles set role = 'admin' where id = '<uuid>';` desde el SQL editor.
- Las migraciones aplican RLS a todas las tablas de `public`; el contenido publicado es legible por anónimos y los datos privados por su propietario.
- Storage separa `avatars` (privado) de `content-images` (público).

## Despliegue

Dos proyectos de Vercel sobre el mismo repositorio:

| Proyecto | Root Directory | Salida | URL |
| --- | --- | --- | --- |
| `velmora-web` | `apps/web` | Vite (`dist/`) | https://velmora-ten-pied.vercel.app/ |
| `velmora-api` | `apps/api` | Vercel Functions (`api/index.py`) | https://velmora-woad.vercel.app/ |

El proyecto Supabase remoto es `Velmora` (ref `qkhqafhsixdvvokacpvn`). La URL base para `SUPABASE_URL` y `VITE_SUPABASE_URL` es `https://qkhqafhsixdvvokacpvn.supabase.co`; el endpoint REST es `https://qkhqafhsixdvvokacpvn.supabase.co/rest/v1/`.

`CORS_ORIGINS` en la API debe incluir exactamente el origen de la web, actualmente `https://velmora-ten-pied.vercel.app`.

`main` despliega a producción y las previsualizaciones de PR se usan solo para validar interfaz y compilación. La migración y el seed ya están aplicados al proyecto remoto; las pruebas RLS pasan en local y la verificación remota devuelve los mismos resultados.

## Documentación

- [ADRs](docs/adr/README.md)
- [Diagramas UML](docs/uml/patrones.md)
- [Código de conducta](CODE_OF_CONDUCT.md)
- [Licencia MIT](LICENSE)

## Estado

Implementación funcional y verificada: API, web, Supabase local y remoto, RLS, seis patrones GoF y pruebas. En Vercel, la web responde 200 y la API responde 200 en `/health`, categorías, lecciones, inversiones y recomendaciones, con `Access-Control-Allow-Origin` para el origen de la web. La migración y el seed remotos están aplicados.

## Advertencia

VELMORA tiene fines educativos. No garantiza rendimientos ni constituye asesoría financiera.
