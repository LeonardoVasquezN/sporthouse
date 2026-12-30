import { createContext, useContext, useEffect } from "react";
import { useRouter } from "next/navigation";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase/cliente";

export type Perfil = { id: string; nombre: string; rol: "duena" | "recepcion" };

/** Sesión guardada en este equipo, o null. Si falla la conexión, lanza error. */
export async function leerSesion() {
  const { data, error } = await supabase().auth.getSession();
  if (error && isAuthRetryableFetchError(error)) throw error;
  return data.session;
}

/** Perfil activo de quien entró, o null si no hay sesión o no tiene acceso. */
export async function leerPerfil(): Promise<Perfil | null> {
  const sesion = await leerSesion();
  if (!sesion) return null;
  const { data, error } = await supabase()
    .from("perfiles")
    .select("id, nombre, rol")
    .eq("id", sesion.user.id)
    .eq("activo", true)
    .maybeSingle();
  if (error) throw new Error("No se pudo leer el perfil", { cause: error });
  return data as Perfil | null;
}

export const ContextoPerfil = createContext<Perfil | null>(null);

/** Dentro de las pantallas privadas siempre hay perfil. */
export function usePerfil() {
  const perfil = useContext(ContextoPerfil);
  if (!perfil) throw new Error("Falta el perfil");
  return perfil;
}

/** Para las pantallas de la dueña: a los demás los lleva al inicio. */
export function useSoloDuena() {
  const router = useRouter();
  const esDuena = usePerfil().rol === "duena";
  useEffect(() => {
    if (!esDuena) router.replace("/");
  }, [esDuena, router]);
  return esDuena;
}
