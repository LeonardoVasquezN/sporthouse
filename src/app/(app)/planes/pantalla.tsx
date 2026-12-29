"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Cabecera } from "@/components/ui";
import { leerPlanes } from "@/lib/datos";
import { usePerfil } from "@/lib/sesion";
import { useDatos } from "@/lib/usar-datos";
import { FilaPlan } from "./fila-plan";

export function Planes() {
  const router = useRouter();
  const esDuena = usePerfil().rol === "duena";
  const { datos: planes, espera } = useDatos("planes", leerPlanes);
  useEffect(() => {
    if (!esDuena) router.replace("/");
  }, [esDuena, router]);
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
      </div>
    </>
  );
}
