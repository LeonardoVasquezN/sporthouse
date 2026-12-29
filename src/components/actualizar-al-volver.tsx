"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

const ESPERA = 5 * 60 * 1000;
// En los formularios no: podría cambiar algo mientras se está llenando.
const FORMULARIO = /^\/(pagos|planes|socios\/nuevo|socios\/.+\/editar)/;

/**
 * Instalada, la app no tiene botón de recargar y puede quedar abierta de un
 * día para otro: al volver a ella pide de nuevo los datos.
 */
export function ActualizarAlVolver() {
  const router = useRouter();
  const ruta = usePathname();

  useEffect(() => {
    if (FORMULARIO.test(ruta)) return;
    let salio = 0;
    const alCambiar = () => {
      if (document.visibilityState === "hidden") salio = Date.now();
      else if (salio && Date.now() - salio > ESPERA && navigator.onLine) router.refresh();
    };
    document.addEventListener("visibilitychange", alCambiar);
    return () => document.removeEventListener("visibilitychange", alCambiar);
  }, [router, ruta]);

  return null;
}
