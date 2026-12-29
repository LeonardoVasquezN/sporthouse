import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const SESION = "sporthouse-sesion";
const ESPERA = 20_000;

let cliente: SupabaseClient | undefined;

/**
 * La app habla directo con Supabase desde el navegador, con la clave
 * publishable. Los permisos los hace cumplir la base (RLS), no esta app.
 */
export function supabase() {
  return (cliente ??= createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: { storageKey: SESION, detectSessionInUrl: false },
      global: {
        // Con mala señal, avisa en vez de quedarse esperando para siempre.
        fetch: (url, opciones) =>
          fetch(url, { ...opciones, signal: opciones?.signal ?? AbortSignal.timeout(ESPERA) }),
      },
    },
  ));
}

/** Solo cierra este equipo: el celular y la computadora usan la misma cuenta. */
export async function cerrarSesion() {
  const { error } = await supabase().auth.signOut({ scope: "local" });
  // Sin internet Supabase no la borra; aquí tiene que irse igual.
  if (error) localStorage.removeItem(SESION);
  // Carga completa: no deja en memoria nada de quien salió.
  window.location.replace("/login");
}
