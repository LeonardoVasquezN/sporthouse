import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Cabecera } from "@/components/ui";
import { leerPlanes } from "@/lib/datos";
import { requerirPerfil } from "@/lib/sesion";
import { FilaPlan } from "./fila-plan";

export const metadata: Metadata = { title: "Planes" };

export default async function Planes() {
  if ((await requerirPerfil()).rol !== "duena") redirect("/");
  const planes = await leerPlanes();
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
