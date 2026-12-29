import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { Cabecera } from "@/components/ui";
import { leerPlanes, leerSocio } from "@/lib/datos";
import { requerirPerfil } from "@/lib/sesion";
import { FormularioSocio } from "../../formulario";

export const metadata: Metadata = { title: "Editar socio" };

export default async function EditarSocio({ params }: PageProps<"/socios/[id]/editar">) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const [perfil, planes, socio] = await Promise.all([requerirPerfil(), leerPlanes(), leerSocio(id)]);
  if (!socio) notFound();
  return (
    <>
      <Cabecera titulo="Editar socio" volver={`/socios/${id}`} sinPago />
      <FormularioSocio
        socio={socio}
        // Su plan actual se ofrece aunque ya no esté a la venta.
        planes={planes.filter((p) => !p.es_pase_diario && (p.activo || p.id === socio.plan_id))}
        esDuena={perfil.rol === "duena"}
      />
    </>
  );
}
