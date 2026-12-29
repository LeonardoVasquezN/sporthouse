"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { crearClienteServidor } from "@/lib/supabase/servidor";

const esquema = z.object({
  correo: z.string().trim().pipe(z.email("Escribe un correo válido")),
  clave: z.string().min(1, "Escribe tu contraseña"),
});

export type EstadoLogin = {
  correo?: string;
  error?: string;
  campos?: { correo?: string[]; clave?: string[] };
};

export async function entrar(_: EstadoLogin, datos: FormData): Promise<EstadoLogin> {
  const correo = String(datos.get("correo") ?? "");
  const r = esquema.safeParse({ correo, clave: datos.get("clave") ?? "" });
  if (!r.success) return { correo, campos: z.flattenError(r.error).fieldErrors };

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: r.data.correo,
    password: r.data.clave,
  });

  if (error) {
    if (error.code === "invalid_credentials") {
      return { correo, error: "El correo o la contraseña no coinciden." };
    }
    if (error.status === 429) {
      return { correo, error: "Demasiados intentos. Espera unos minutos y vuelve a probar." };
    }
    return { correo, error: "No pudimos conectarnos. Revisa tu internet y vuelve a intentar." };
  }

  const { data: perfil, error: errorPerfil } = await supabase
    .from("perfiles")
    .select("id")
    .eq("id", data.user.id)
    .eq("activo", true)
    .maybeSingle();
  if (errorPerfil || !perfil) {
    await supabase.auth.signOut({ scope: "local" });
    return {
      correo,
      error: errorPerfil
        ? "No pudimos revisar tu cuenta. Vuelve a intentar."
        : "Tu cuenta no tiene acceso al sistema.",
    };
  }

  redirect("/");
}

export async function salir() {
  const supabase = await crearClienteServidor();
  // Solo cierra este equipo: el celular y la computadora usan la misma cuenta.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
