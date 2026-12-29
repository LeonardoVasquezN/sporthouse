import type { Metadata } from "next";
import { Hexagonos } from "@/components/hexagonos";
import { Marca } from "@/components/marca";
import { BotonSalir } from "@/components/navegacion";
import { requerirPerfil } from "@/lib/sesion";

export const metadata: Metadata = { title: "Inicio" };

// Provisional: en la fase 4 se reemplaza por la pantalla de Inicio con datos.
export default async function Inicio() {
  const perfil = await requerirPerfil();
  return (
    <>
      <header className="relative overflow-hidden bg-carbon px-[22px] pt-[calc(28px+env(safe-area-inset-top))] pb-8 text-white lg:hidden">
        <Hexagonos />
        <div className="relative flex items-center justify-between">
          <Marca />
          <BotonSalir />
        </div>
      </header>
      <section className="px-5 pt-7 lg:px-9">
        <h1 className="font-titulo text-3xl font-bold">Hola, {perfil.nombre}</h1>
        <p className="mt-1 text-gris">Ya entraste. Las pantallas de cobro llegan en la siguiente fase.</p>
      </section>
    </>
  );
}
