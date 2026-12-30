"use client";

import { useState } from "react";
import { CheckCircleIcon, CircleNotchIcon, FileXlsIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { Aviso, BORDE } from "@/components/ui";
import { leerPagosEntre, leerSocios, leerTodosLosPagos } from "@/lib/datos";
import { finDeMes, hoyLima } from "@/lib/formato";

type Paso = "nada" | "bajando" | "listo" | "fallo";

/** El archivo se arma en este equipo: descargar no guarda nada en la base. */
function BotonExcel({ texto, archivo, armar }: { texto: string; archivo: () => string; armar: () => Promise<Blob> }) {
  const [paso, setPaso] = useState<Paso>("nada");

  async function descargar() {
    setPaso("bajando");
    try {
      const url = URL.createObjectURL(await armar());
      const enlace = document.createElement("a");
      enlace.href = url;
      enlace.download = archivo();
      document.body.append(enlace);
      enlace.click();
      enlace.remove();
      // Un rato después: algunos celulares lo leen recién al confirmar.
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      setPaso("listo");
    } catch (error) {
      console.warn(error);
      setPaso("fallo");
    }
  }

  return (
    <>
      <button type="button" onClick={descargar} disabled={paso === "bajando"} className={`${BORDE} w-full lg:w-auto`}>
        {paso === "bajando" ? <CircleNotchIcon size={22} className="animate-spin" /> : <FileXlsIcon size={22} />}
        {paso === "bajando" ? "Preparando…" : texto}
      </button>
      {paso === "listo" && (
        <div className="mt-3">
          <Aviso tono="verde" icono={<CheckCircleIcon size={22} weight="fill" />}>
            Archivo listo. Búscalo en tus descargas.
          </Aviso>
        </div>
      )}
      {paso === "fallo" && (
        <div className="mt-3">
          <Aviso tono="rojo" icono={<WarningCircleIcon size={22} weight="fill" />}>
            No se pudo descargar. Revisa tu internet y vuelve a intentar.
          </Aviso>
        </div>
      )}
    </>
  );
}

function nombreArchivo(desde: string, hasta: string) {
  if (desde === hasta) return `pagos-${desde}.xlsx`;
  const mes = desde.slice(0, 7);
  if (desde === `${mes}-01` && hasta === finDeMes(mes)) return `pagos-${mes}.xlsx`;
  return `pagos-${desde}-al-${hasta}.xlsx`;
}

/** Los pagos de lo que se está viendo en la caja. */
export function DescargarPagos({ texto, desde, hasta }: { texto: string; desde: string; hasta: string }) {
  return (
    <div className="mt-6 lg:max-w-2xl">
      <BotonExcel
        key={`${desde}-${hasta}`} // al cambiar de fechas se va el aviso anterior
        texto={texto}
        archivo={() => nombreArchivo(desde, hasta)}
        armar={async () => {
          const [pagos, { libroDePagos }] = await Promise.all([leerPagosEntre(desde, hasta), import("@/lib/libro")]);
          return libroDePagos(pagos, desde, hasta);
        }}
      />
    </div>
  );
}

export function DescargarTodo() {
  return (
    <section className="mt-8 lg:max-w-2xl">
      <h2 className="font-titulo text-[22px] font-bold">Copia de todos tus datos</h2>
      <p className="mt-1 mb-3 text-gris">
        Todos los socios y todos los pagos, de todos los meses. Lleva nombres y celulares: no la compartas.
      </p>
      <BotonExcel
        texto="Descargar todo"
        archivo={() => `sport-house-${hoyLima()}.xlsx`}
        armar={async () => {
          const [socios, pagos, { libroDelGimnasio }] = await Promise.all([
            leerSocios(),
            leerTodosLosPagos(),
            import("@/lib/libro"),
          ]);
          return libroDelGimnasio(socios, pagos);
        }}
      />
    </section>
  );
}
