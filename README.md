# BuscaTECH

Sistema web de consulta y localización de herramientas, materiales y equipos del pañol escolar de la EEST N.º 1.

## Tecnologías

- Vue 3
- Vite
- Vue Router
- Supabase (Auth, PostgreSQL, Row Level Security y Storage)

## Instalación local

1. Instalar Node.js compatible con la versión de Vite definida en `package.json`.
2. Instalar dependencias con `npm install`.
3. Crear `.env` en la raíz, junto a `package.json`, tomando como referencia `.env.example`.
4. Completar `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` con los datos del proyecto Supabase.
5. Ejecutar `npm run dev`.
6. Para comprobar la compilación, ejecutar `npm run build`.

No compartir ni subir el archivo `.env`.

## Configuración de la base de datos

### Si la base ya existe y contiene objetos o perfiles

1. Abrir el proyecto correcto en Supabase.
2. Entrar en **SQL Editor**.
3. Abrir y ejecutar una sola vez `database/05_mejoras_roles_ubicaciones.sql`.
4. Revisar que la ejecución termine sin errores.
5. Registrar una cuenta desde BuscaTECH si todavía no existe.
6. Asignar el primer administrador ejecutando por separado la consulta que aparece debajo.

```sql
UPDATE public.perfiles p
SET rol = 'administrador'
FROM auth.users u
WHERE p.id = u.id
  AND u.email = 'TU_CORREO_ADMIN';
```

Reemplazar `TU_CORREO_ADMIN` por el correo exacto de la cuenta administradora. La consulta debe modificar una sola fila. Si modifica cero, comprobar que la cuenta se registró y que su perfil existe.

**No ejecutar `00_instalacion_completa.sql` sobre una base existente.** Ese archivo es para una instalación desde cero.

### Si se crea una base nueva desde cero

1. Ejecutar `database/00_instalacion_completa.sql`.
2. Ejecutar `database/05_mejoras_roles_ubicaciones.sql`.
3. Registrar una cuenta desde BuscaTECH.
4. Asignarle el rol de administrador con la consulta anterior.

### Qué hace la migración 05

- Agrega el campo `rol` a los perfiles; las cuentas existentes y nuevas quedan inicialmente como `consulta`.
- Crea la tabla `ubicaciones` y carga tres sectores ficticios con estantes, armarios y cajones.
- Agrega `objetos.ubicacion_id` como referencia a la ubicación elegida.
- Configura la jerarquía válida: sector > estante > armario > cajón.
- Actualiza las políticas RLS para limitar la gestión de objetos a administradores y pañoleros.
- Restringe la gestión de ubicaciones a administradores.
- Restringe la carga, modificación y eliminación de fotografías a administradores y pañoleros.

Los objetos existentes conservan sus antiguos campos de texto (`sector`, `estante`, `armario`, `cajon`). La migración no les asigna automáticamente un `ubicacion_id`, porque una coincidencia incompleta podría ubicarlos incorrectamente. Se pueden editar desde el formulario para seleccionar una ubicación válida.

## Roles

- `consulta`: puede consultar catálogo, guía, ubicaciones y seguridad.
- `panolero`: puede agregar, modificar y eliminar objetos.
- `administrador`: puede gestionar objetos, administrar roles y mantener ubicaciones.

`tipo_integrante` (profesor, preceptor, directivo, pañolero u otro) describe la pertenencia institucional y no concede permisos. Los usuarios se registran con rol `consulta`; solo un administrador puede elevar permisos.

## Secciones

- Inicio
- Catálogo
- Guía de herramientas
- Ubicación del pañol
- Seguridad en el taller
- Panel de administración (solo administradores)

## Pruebas posteriores a la migración

1. Sin iniciar sesión, comprobar que el catálogo y las ubicaciones se puedan consultar.
2. Con una cuenta `consulta`, comprobar que no aparezcan acciones de alta, edición o eliminación y que Supabase rechace escrituras.
3. Con una cuenta `panolero`, comprobar que pueda gestionar objetos, pero no usuarios ni ubicaciones.
4. Con una cuenta `administrador`, comprobar que pueda gestionar objetos, roles y ubicaciones.
5. Intentar registrar una cuenta nueva y confirmar que su rol sea `consulta`.
6. Crear un objeto y verificar que los selectores de sector, estante, armario y cajón respeten la jerarquía.
7. Editar un objeto y comprobar que sus selectores recuperen la ubicación guardada.
8. Probar la carga y eliminación de fotografías con cada rol.

## Archivos SQL

- `00_instalacion_completa.sql`: instalación original para una base vacía.
- `01_creacion_tablas.sql`: referencia de la estructura original.
- `02_politicas_rls.sql`: referencia de las políticas originales; no volver a aplicarlas después de la migración 05.
- `03_pruebas_sql.sql`: consultas de comprobación de la estructura original.
- `04_documentacion_pruebas.md`: documentación de pruebas anteriores.
- `05_mejoras_roles_ubicaciones.sql`: migración para incorporar roles y ubicaciones en la versión actual.

La migración 05 está pensada para ejecutarse una sola vez. No la vuelvas a ejecutar sobre una base que ya la recibió.
