"use client";

import { useSearchParams } from "next/navigation";
import { z } from "zod";
import NoEncontrado from "@/app/not-found";
import { Cabecera } from "@/components/ui";
import { leerPlanes, leerSocio } from "@/lib/datos";
import { rutaFicha } from "@/lib/rutas";
import { usePerfil } from "@/lib/sesion";
import { useDatos } from "@/lib/usar-datos";
import { FormularioSocio } from "../formulario";

export function EditarSocio() {
  const perfil = usePerfil();
  const id = z.uuid().safeParse(useSearchParams().get("id")).data;
  const { datos, espera } = useDatos(`editar-${id}`, async () => {
    const [planes, socio] = await Promise.all([leerPlanes(), id ? leerSocio(id) : null]);
    return { planes, socio };
  });
  if (!datos) return espera;
  const { planes, socio } = datos;
  if (!socio) return <NoEncontrado />;
  return (
    <>
      <Cabecera titulo="Editar socio" volver={rutaFicha(socio.id)} sinPago />
      <FormularioSocio
        socio={socio}
        // Su plan actual se ofrece aunque ya no esté a la venta.
        planes={planes.filter((p) => !p.es_pase_diario && (p.activo || p.id === socio.plan_id))}
        esDuena={perfil.rol === "duena"}
      />
    </>
  );
}
