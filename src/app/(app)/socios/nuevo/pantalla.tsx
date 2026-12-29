"use client";

import { Cabecera } from "@/components/ui";
import { leerPlanes } from "@/lib/datos";
import { usePerfil } from "@/lib/sesion";
import { useDatos } from "@/lib/usar-datos";
import { FormularioSocio } from "../formulario";

export function NuevoSocio() {
  const perfil = usePerfil();
  const { datos: planes, espera } = useDatos("planes", leerPlanes);
  if (!planes) return espera;
  return (
    <>
      <Cabecera titulo="Nuevo socio" volver="/socios" sinPago />
      <FormularioSocio planes={planes.filter((p) => p.activo && !p.es_pase_diario)} esDuena={perfil.rol === "duena"} />
    </>
  );
}
