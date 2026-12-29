import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Hexagonos } from "@/components/hexagonos";
import { Marca } from "@/components/marca";
import { obtenerPerfil } from "@/lib/sesion";
import { FormularioLogin } from "./formulario";

export const metadata: Metadata = { title: "Entrar" };

export default async function Login() {
  if (await obtenerPerfil()) redirect("/");
  return (
    <main className="min-h-dvh lg:grid lg:grid-cols-[2fr_3fr]">
      <header className="relative overflow-hidden bg-carbon px-[22px] pt-[calc(56px+env(safe-area-inset-top))] pb-12 text-white lg:p-12">
        <Hexagonos tipo="alta" />
        <div className="relative">
          <Marca className="text-4xl lg:text-5xl" />
          <p className="mt-2 text-claro">Cobros y caja del gimnasio</p>
        </div>
      </header>
      <section className="px-5 pt-8 pb-10 lg:grid lg:place-items-center lg:py-12">
        <FormularioLogin />
      </section>
    </main>
  );
}
