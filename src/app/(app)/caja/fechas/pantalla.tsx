"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CaretRightIcon, WalletIcon } from "@phosphor-icons/react";
import { Cabecera, CAMPO, Vacio } from "@/components/ui";
import { leerCobros } from "@/lib/datos";
import { diaSemana, esFecha, fechaMedia, hoyLima, mayuscula, soles, sumarPeriodo } from "@/lib/formato";
import { useSoloDuena } from "@/lib/sesion";
import { useDatos } from "@/lib/usar-datos";
import { DescargarPagos } from "../descargar";
import { resumir, Totales } from "../totales";
import { VistasCaja } from "../vistas";

const PRIMER_DIA = "2020-01-01";

export function CajaPorFechas() {
  const esDuena = useSoloDuena();
  const router = useRouter();
  const parametros = useSearchParams();
  const hoy = hoyLima();
  const valida = (f: string | null): f is string => esFecha(f) && f >= PRIMER_DIA && f <= hoy;

  const pideDesde = parametros.get("desde");
  const pideHasta = parametros.get("hasta");
  const hasta = valida(pideHasta) ? pideHasta : hoy;
  const desde = valida(pideDesde) && pideDesde <= hasta ? pideDesde : sumarPeriodo(hasta, 0, -6);
  // Lo que se ve en los campos: puede ir a medias mientras se escribe.
  const [campos, setCampos] = useState({ desde, hasta });

  const { datos, espera, fallo } = useDatos(`fechas-${desde}-${hasta}`, async () => {
    const cobros = await leerCobros(desde, hasta);
    const dias = [...new Set(cobros.map((c) => c.fecha))].sort().reverse();
    return {
      resumen: resumir(cobros),
      dias: dias.map((fecha) => ({ fecha, ...resumir(cobros.filter((c) => c.fecha === fecha)) })),
    };
  });
  if (!esDuena) return null;

  const ver = (d: string, h: string) => {
    setCampos({ desde: d, hasta: h });
    router.replace(`/caja/fechas?desde=${d}&hasta=${h}`, { scroll: false });
  };
  const cambiar = (campo: "desde" | "hasta", f: string) => {
    if (!valida(f)) return setCampos((c) => ({ ...c, [campo]: f }));
    // Si quedan cruzadas, la otra fecha se acomoda a la que se acaba de elegir.
    if (campo === "desde") ver(f, f > hasta ? f : hasta);
    else ver(f < desde ? f : desde, f);
  };

  const atajos = [
    { texto: "7 días", desde: sumarPeriodo(hoy, 0, -6) },
    { texto: "30 días", desde: sumarPeriodo(hoy, 0, -29) },
    { texto: "Este año", desde: `${hoy.slice(0, 4)}-01-01` },
  ];

  return (
    <>
      <Cabecera titulo="Caja por fechas">
        <Totales de={datos?.resumen} />
      </Cabecera>

      <div className="px-5 pt-5 lg:px-9">
        <VistasCaja actual="fechas" />
        <div className="lg:max-w-2xl">
          <div className="grid grid-cols-2 gap-2.5">
            {(["desde", "hasta"] as const).map((campo) => (
              <div key={campo} className="min-w-0">
                <label htmlFor={campo} className="mb-1.5 block font-medium">
                  {mayuscula(campo)}
                </label>
                <input
                  id={campo}
                  type="date"
                  min={PRIMER_DIA}
                  max={hoy}
                  value={campos[campo]}
                  onChange={(e) => cambiar(campo, e.target.value)}
                  // Vacía o a medias: vuelve la fecha que se está mostrando.
                  onBlur={() => setCampos((c) => (valida(c.desde) && valida(c.hasta) ? c : { desde, hasta }))}
                  className={`${CAMPO} min-w-0 px-3`}
                />
              </div>
            ))}
          </div>
          <div role="group" aria-label="Atajos" className="mt-2.5 grid grid-cols-3 gap-2.5">
            {atajos.map((a) => {
              const activo = desde === a.desde && hasta === hoy;
              return (
                <button
                  key={a.texto}
                  type="button"
                  aria-pressed={activo}
                  onClick={() => ver(a.desde, hoy)}
                  className={`h-11 rounded-xl border font-medium transition-colors hover:bg-suave ${
                    activo ? "border-tinta bg-suave ring-1 ring-tinta" : "border-borde"
                  }`}
                >
                  {a.texto}
                </button>
              );
            })}
          </div>

          {fallo ? (
            espera
          ) : !datos ? (
            <p role="status" className="py-10 text-center text-gris">Sumando…</p>
          ) : datos.resumen.pagos === 0 ? (
            <Vacio icono={<WalletIcon size={28} />} titulo="No hubo pagos en esas fechas" />
          ) : (
            <section className="mt-6">
              <h2 className="font-titulo text-[22px] font-bold">
                {datos.resumen.pagos === 1 ? "1 pago" : `${datos.resumen.pagos} pagos`}
              </h2>
              <ul>
                {datos.dias.map((d) => (
                  <li key={d.fecha}>
                    <Link
                      href={d.fecha === hoy ? "/caja" : `/caja?fecha=${d.fecha}`}
                      className="flex items-center gap-3 border-b border-linea py-2.5 transition-colors hover:bg-suave"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium">
                          {mayuscula(diaSemana(d.fecha))} {fechaMedia(d.fecha)}
                        </span>
                        <span className="block text-sm text-gris">{d.pagos === 1 ? "1 pago" : `${d.pagos} pagos`}</span>
                      </span>
                      <b>{soles(d.total)}</b>
                      <CaretRightIcon size={18} className="text-gris" />
                    </Link>
                  </li>
                ))}
              </ul>
              <DescargarPagos texto="Descargar estas fechas" desde={desde} hasta={hasta} />
            </section>
          )}
        </div>
      </div>
    </>
  );
}
