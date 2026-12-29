# Aula — frontend new app

Aplicación cliente de la API escolar construida con Nuxt 4, Vue 3 y TypeScript.

## Requisitos

- Node.js `^22.19.0`, `^24.11.0` o una versión posterior compatible.
- Backend Laravel disponible en `http://127.0.0.1:8000`.

## Configuración

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

La aplicación queda en `http://localhost:5173`. El backend debe incluir exactamente ese origen en `FRONTEND_URL` para permitir CORS.

Para usar otra API, cambia `NUXT_PUBLIC_API_BASE` en `.env`:

```dotenv
NUXT_PUBLIC_API_BASE=https://api.example.com/api/v1
```

## Comprobaciones

```powershell
npm run typecheck
npm run check:architecture
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Las pruebas E2E usan una compilación de producción y servicios HTTP simulados: validan CSP/nonce, el desafío de segundo factor y la correlación de errores sin modificar la base local.

## Módulos incluidos

- Inicio de sesión con token Sanctum, verificación TOTP en dos pasos, códigos de recuperación de un solo uso, revisión/cierre de sesiones activas y acciones según permisos dinámicos.
- Consola central independiente para aprovisionar, editar, suspender y reactivar colegios, protegida también con TOTP y códigos de recuperación.
- Panel administrativo y ocupación de secciones.
- Gestión de estudiantes, expedientes privados e importación CSV transaccional.
- Matrículas, traslados, PDFs, exportación y promoción/renovación masiva.
- Caja, estados de cuenta, descuentos/becas, convenios, mora, pagos, recibos PDF, cierre y reapertura.
- Asistencia editable, notas y matriz de competencias con consolidación.
- Admisión: postulantes, documentos, evaluación, estados y matrícula.
- Años, bimestres, secciones, cursos, docentes, horarios y detección de cruces.
- Usuarios, roles, permisos y auditoría.
- Comunicados segmentados con borradores, programación, publicación y confirmación de lectura.
- Configuración de identidad institucional.
- Portal familiar limitado a estudiantes vinculados y períodos publicados.
- PWA instalable con pantalla sin conexión; ninguna respuesta autenticada de API se almacena en caché.
- Cookies de autenticación `SameSite=Strict`, seguras en producción y con vigencia limitada; CSP con nonce, protección contra framing y cabeceras defensivas mediante `nuxt-security`.
- UX consistente: confirmaciones propias, motivos auditables, toasts accesibles de éxito/error, validación detallada dentro de modales, foco controlado y pantalla global de recuperación ante errores.
- Listas responsivas con carga progresiva, estados vacíos, filtros, paginación, desplazamiento táctil y acciones accesibles en móvil.

## Arquitectura

La aplicación está organizada por dominios con capas `domain`, `application`, `infrastructure` y `presentation`. Los archivos de `app/pages` son adaptadores mínimos del router y no contienen llamadas HTTP ni lógica escolar.

Consulta [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) antes de agregar un módulo o una nueva operación.

## Repositorios y despliegue

Este repositorio contiene únicamente el cliente Nuxt. El backend Laravel se versiona y despliega por separado. Configura `NUXT_PUBLIC_API_BASE`, `NUXT_PUBLIC_PLATFORM_API_BASE` y `NUXT_PUBLIC_SCHOOL_SLUG` por ambiente; nunca incluyas credenciales del servidor en el frontend.
