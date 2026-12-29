import type { Metadata } from "next";
import { Cabecera } from "@/components/ui";
import { leerPlanes } from "@/lib/datos";
import { requerirPerfil } from "@/lib/sesion";
import { FormularioSocio } from "../formulario";

export const metadata: Metadata = { title: "Nuevo socio" };

export default async function NuevoSocio() {
  const [perfil, planes] = await Promise.all([requerirPerfil(), leerPlanes()]);
  return (
    <>
      <Cabecera titulo="Nuevo socio" volver="/socios" sinPago />
      <FormularioSocio planes={planes.filter((p) => p.activo && !p.es_pase_diario)} esDuena={perfil.rol === "duena"} />
    </>
  );
}
