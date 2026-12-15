# Arquitectura del frontend

El frontend usa una arquitectura modular por dominio, alineada con los módulos del backend Laravel. El objetivo es que una funcionalidad pueda crecer sin convertir `pages/`, los componentes globales o el cliente HTTP en archivos monolíticos.

## Capas

```text
app/
├── core/                         # Adaptadores transversales ligados a Nuxt
│   └── http/useApiClient.ts      # URL, token, errores y sesión expirada
├── modules/
│   ├── authentication/
│   ├── students/
│   ├── enrollments/
│   ├── billing/
│   ├── academic/
│   ├── teaching/
│   ├── administration/
│   ├── dashboard/
│   └── family/
│       ├── domain/               # Entidades, tipos y reglas puras
│       ├── application/          # Casos de uso y composables de estado
│       ├── infrastructure/       # Repositorios HTTP y adaptadores
│       └── presentation/         # Vistas y componentes del módulo
├── pages/                        # Adaptadores mínimos del router de Nuxt
├── components/                   # Sistema visual compartido App*
├── shared/                       # Contratos y utilidades sin dominio
├── middleware/                   # Autenticación y autorización de rutas
└── composables/                  # Fachadas públicas autoimportadas
```

## Dirección de dependencias

```text
pages → presentation → application → domain
                              ↓
                       infrastructure → core/http
```

- `domain` no importa Vue, Nuxt, `$fetch` ni componentes.
- `presentation` no conoce rutas HTTP ni tokens.
- `infrastructure` traduce el contrato del backend a tipos del dominio.
- `application` crea los repositorios y coordina estado/casos de uso.
- `core` contiene adaptadores técnicos reutilizables, no reglas escolares.
- `shared` solo contiene piezas realmente genéricas.

## Rutas y permisos

Los archivos de `app/pages` no contienen lógica de negocio. Declaran metadatos, middleware, título e importan una vista del módulo. Los roles se declaran en `definePageMeta` y el middleware `role` aplica la política antes de montar la pantalla.

La seguridad real continúa en Laravel; la protección del router evita presentar pantallas incorrectas, pero no sustituye Policies ni Gates.

## Agregar una funcionalidad

Ejemplo para `payments`:

1. Definir `modules/payments/domain/payment.types.ts`.
2. Crear el contrato HTTP en `infrastructure/payments.repository.ts`.
3. Coordinar estado y operaciones en `application/usePayments.ts`.
4. Construir la interfaz en `presentation/pages` y `presentation/components`.
5. Crear una ruta mínima en `app/pages` con roles explícitos.

Si otro módulo necesita un tipo, importa su dominio explícitamente. No copies interfaces ni hagas que dos módulos se llamen entre sí mediante componentes.

## Convenciones

- Entidades y payloads: `*.types.ts`.
- Acceso a API: `*.repository.ts`.
- Casos de uso con estado: `use*.ts` en `application`.
- Páginas internas del módulo: `*Page.vue`.
- Componentes globales: prefijo `App`.
- Los importes se conservan en centavos hasta la presentación.
- Las fechas de API se conservan como `YYYY-MM-DD`; el formato visual vive en `shared/utils`.
