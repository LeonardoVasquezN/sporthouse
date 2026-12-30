"use client";

import Link from "next/link";
import { PlusIcon } from "@phosphor-icons/react";
import { BORDE, Cabecera } from "@/components/ui";
import { leerPlanes } from "@/lib/datos";
import { useSoloDuena } from "@/lib/sesion";
import { useDatos } from "@/lib/usar-datos";
import { FilaPlan } from "./fila-plan";

export function Planes() {
  const esDuena = useSoloDuena();
  const { datos: planes, espera } = useDatos("planes", leerPlanes);
  if (!esDuena) return null;
  if (!planes) return espera;
  return (
    <>
      <Cabecera titulo="Planes" volver="/" sinPago />
      <div className="px-5 pt-5 pb-10 lg:max-w-2xl lg:px-9">
        <p className="text-gris">El precio nuevo vale para los próximos cobros. Los pagos ya registrados no cambian.</p>
        <ul className="mt-2">
          {planes.map((p) => (
            <FilaPlan key={`${p.id}-${p.precio}-${p.activo}`} plan={p} />
          ))}
        </ul>
        <Link href="/planes/nuevo" className={`${BORDE} mt-6`}>
          <PlusIcon size={20} /> Nuevo plan
        </Link>
      </div>
    </>
  );
}
