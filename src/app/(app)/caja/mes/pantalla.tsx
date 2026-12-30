"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CaretLeftIcon, CaretRightIcon, TrendDownIcon, TrendUpIcon } from "@phosphor-icons/react";
import { Cabecera } from "@/components/ui";
import { leerCobros } from "@/lib/datos";
import { esMes, finDeMes, hoyLima, mayuscula, nombreMes, soles, sumar, sumarPeriodo } from "@/lib/formato";
import { useSoloDuena } from "@/lib/sesion";
import { useDatos } from "@/lib/usar-datos";
import { DescargarPagos, DescargarTodo } from "../descargar";
import { resumir, Totales } from "../totales";
import { VistasCaja } from "../vistas";

const PRIMER_MES = "2020-01";
const FLECHA = "grid size-11 place-items-center rounded-xl transition-colors hover:bg-suave";

export function ResumenMes() {
  const esDuena = useSoloDuena();
  const pedido = useSearchParams().get("mes");
  const { datos, espera } = useDatos(`mes-${pedido}`, async () => {
    const hoy = hoyLima();
    const actual = hoy.slice(0, 7);
    const mes = esMes(pedido) && pedido >= PRIMER_MES && pedido < actual ? pedido : actual;
    const anterior = sumarPeriodo(`${mes}-01`, -1, 0).slice(0, 7);
    const enCurso = mes === actual;
    // El mes en curso va a medias: se compara con los mismos días del anterior.
    const corte = enCurso ? sumarPeriodo(hoy, -1, 0) : finDeMes(anterior);
    const cobros = await leerCobros(`${anterior}-01`, finDeMes(mes));
    return {
      hoy,
      mes,
      anterior,
      enCurso,
      corte,
      este: resumir(cobros.filter((c) => c.fecha.startsWith(mes))),
      previo: resumir(cobros.filter((c) => c.fecha.startsWith(anterior) && c.fecha <= corte)),
      previoCompleto: resumir(cobros.filter((c) => c.fecha.startsWith(anterior))),
    };
  });
  if (!esDuena) return null;
  if (!datos) return espera;
  const { hoy, mes, anterior, enCurso, corte, este, previo, previoCompleto } = datos;

  const ruta = (m: string) => `/caja/mes?mes=${m}`;
  const siguiente = sumarPeriodo(`${mes}-01`, 1, 0).slice(0, 7);
  const parcial = enCurso && corte < finDeMes(anterior);
  const diferencia = sumar([este.total, -previo.total]);

  return (
    <>
      <Cabecera titulo={mayuscula(nombreMes(mes))}>
        <Totales de={este} />
      </Cabecera>

      <div className="px-5 pt-5 lg:px-9">
        <VistasCaja actual="mes" />
        <div className="flex items-center justify-between">
          <h2 className="font-titulo text-[22px] font-bold">{este.pagos === 1 ? "1 pago" : `${este.pagos} pagos`}</h2>
          <div className="flex items-center">
            {mes > PRIMER_MES && (
              <Link href={ruta(anterior)} replace aria-label="Mes anterior" className={FLECHA}>
                <CaretLeftIcon size={20} />
              </Link>
            )}
            <span className="font-medium">{mayuscula(nombreMes(mes))}</span>
            {enCurso ? (
              <span className="size-11" />
            ) : (
              <Link href={ruta(siguiente)} replace aria-label="Mes siguiente" className={FLECHA}>
                <CaretRightIcon size={20} />
              </Link>
            )}
          </div>
        </div>

        <section className="mt-5 lg:max-w-2xl">
          <h2 className="font-titulo text-[22px] font-bold">Comparado con {nombreMes(anterior)}</h2>
          {previoCompleto.pagos === 0 ? (
            <p className="py-3 text-gris">No hay pagos registrados ese mes para comparar.</p>
          ) : (
            <>
              <p className={`mt-1 flex items-center gap-2 font-medium ${diferencia < 0 ? "text-rojo" : "text-verde-oscuro"}`}>
                {diferencia > 0 && <TrendUpIcon size={22} weight="bold" className="shrink-0" />}
                {diferencia < 0 && <TrendDownIcon size={22} weight="bold" className="shrink-0" />}
                {diferencia === 0
                  ? "Entró lo mismo"
                  : `Entró ${soles(Math.abs(diferencia))} ${diferencia > 0 ? "más" : "menos"}`}
              </p>
              <table className="mt-2 w-full text-right">
                <thead>
                  <tr className="border-b border-linea text-sm text-gris">
                    <td />
                    <th scope="col" className="py-2 font-normal">{mayuscula(nombreMes(anterior, false))}</th>
                    <th scope="col" className="py-2 font-normal">{mayuscula(nombreMes(mes, false))}</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Total", soles(previo.total), soles(este.total)],
                    ["Efectivo", soles(previo.efectivo), soles(este.efectivo)],
                    ["Yape", soles(previo.yape), soles(este.yape)],
                    ["Pagos", previo.pagos, este.pagos],
                  ].map(([nombre, antes, ahora]) => (
                    <tr key={nombre} className="border-b border-linea">
                      <th scope="row" className="py-2.5 text-left font-normal text-gris">{nombre}</th>
                      <td className="py-2.5">{antes}</td>
                      <td className="py-2.5 font-bold">{ahora}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {parcial && (
                <p className="mt-2 text-sm text-gris">
                  Se compara con los mismos días: del 1 al {Number(corte.slice(8))} de cada mes. En todo{" "}
                  {nombreMes(anterior, false)} entró {soles(previoCompleto.total)}.
                </p>
              )}
            </>
          )}
        </section>

        {este.pagos > 0 && (
          <DescargarPagos texto="Descargar este mes" desde={`${mes}-01`} hasta={enCurso ? hoy : finDeMes(mes)} />
        )}
        <DescargarTodo />
      </div>
    </>
  );
}
