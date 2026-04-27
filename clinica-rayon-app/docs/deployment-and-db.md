# Despliegue y base de datos

## Recomendacion

- Frontend y backend web: Vercel
- Base de datos, autenticacion y almacenamiento: Supabase

## Por que esta combinacion

- Vercel despliega Next.js casi sin configuracion adicional.
- Supabase nos da Postgres, Auth, Storage y seguridad con RLS.
- Para este MVP es una combinacion rapida de implementar y facil de operar.

## Variables de entorno

Crear `.env.local` con:

```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

## Pasos en Supabase

1. Crear un proyecto nuevo.
2. Ejecutar el SQL de `supabase/migrations/001_initial_schema.sql`.
3. Crear usuarios en Auth.
4. Insertar un registro en `public.profiles` por cada usuario con rol `asesor` o `gerente`.
5. Crear un bucket de Storage para fotos del vehiculo en una siguiente iteracion.

## Pasos en Vercel

1. Subir el repositorio a GitHub.
2. Importar el proyecto en Vercel.
3. Configurar las variables `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Desplegar.

## Estado actual del proyecto

- Si no existen variables de Supabase, la app usa datos demo.
- Si las variables existen, la pantalla inicial intenta leer cotizaciones reales desde `public.quotes`.
