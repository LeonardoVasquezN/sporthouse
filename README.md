# Sport House Gym

Sistema de cobros: quién venció, a quién cobrarle y cuánto entró hoy.

1. `npm install`
2. Copia `.env.example` como `.env.local` y completa los valores.
3. `npm run dev` y abre http://localhost:3000

`npm run preview` la abre como quedará en Cloudflare. `npm run deploy` la publica.

La app son archivos estáticos que hablan directo con Supabase. Los permisos los
hace cumplir la base (RLS), así que toda regla nueva va en una migración.

- `supabase/migrations`: cambios de la base de datos.
- `supabase/tests/reglas.sql`: pruebas de permisos y reglas (no dejan datos).
- `diseno`: diseño aprobado.
- `diseno/icono.svg`: ícono provisional. Para poner el logo, reemplázalo y ejecuta `node scripts/iconos.mjs`.
