"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ActualizarAlVolver } from "@/components/actualizar-al-volver";
import { Cargando } from "@/components/cargando";
import { MenuInferior, MenuLateral } from "@/components/navegacion";
import { contarVencidos } from "@/lib/datos";
import { ContextoPerfil, leerPerfil } from "@/lib/sesion";
import { cerrarSesion, supabase } from "@/lib/supabase/cliente";
import { useDatos, useVersion } from "@/lib/usar-datos";

/**
 * Sin perfil no se muestra ninguna pantalla privada. Es solo comodidad: quien
 * salte esto no ve nada, porque la base no entrega datos sin sesión.
 */
export default function LayoutPrivado({ children }: { children: React.ReactNode }) {
  const { datos: perfil, espera } = useDatos("perfil", leerPerfil);
  const sinAcceso = perfil === null;

  useEffect(() => {
    if (sinAcceso) cerrarSesion();
  }, [sinAcceso]);

  // La sesión venció o se cerró en otra pestaña.
  useEffect(() => {
    const { data } = supabase().auth.onAuthStateChange((evento) => {
      if (evento === "SIGNED_OUT") window.location.replace("/login");
    });
    return () => data.subscription.unsubscribe();
  }, []);

  if (!perfil) return espera ?? <Cargando />;
  return (
    <ContextoPerfil value={perfil}>
      <div className="lg:flex">
        <ActualizarAlVolver />
        <Menu nombre={perfil.nombre} esDuena={perfil.rol === "duena"} />
        <main className="min-w-0 flex-1 lg:pb-12">
          <div className="mx-auto max-w-6xl">
            <Suspense fallback={<Cargando />}>{children}</Suspense>
          </div>
          <MenuInferior />
        </main>
      </div>
    </ContextoPerfil>
  );
}

function Menu(props: { nombre: string; esDuena: boolean }) {
  const [vencidos, setVencidos] = useState(0);
  const ruta = usePathname();
  const version = useVersion();
  // Solo es el numerito del menú: si falla, queda el anterior y la app sigue.
  useEffect(() => {
    let vigente = true;
    contarVencidos().then((n) => vigente && setVencidos(n), () => {});
    return () => {
      vigente = false;
    };
  }, [ruta, version]);
  return <MenuLateral {...props} vencidos={vencidos} />;
}
