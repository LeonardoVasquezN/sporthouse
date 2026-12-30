"use client";

import { useSearchParams } from "next/navigation";
import { CheckCircleIcon, WalletIcon } from "@phosphor-icons/react";
import { Aviso, Cabecera, Vacio } from "@/components/ui";
import { leerPagosDelDia } from "@/lib/datos";
import { esFecha, fechaCorta, hoyLima, nombreMetodo, soles, sumar } from "@/lib/formato";
import { usePerfil } from "@/lib/sesion";
import { useDatos } from "@/lib/usar-datos";
import type { Metodo } from "@/lib/tipos";
import { DescargarPagos } from "./descargar";
import { ElegirFecha } from "./elegir-fecha";
import { FilaPago } from "./fila-pago";
import { VistasCaja } from "./vistas";

export function Caja() {
  const perfil = usePerfil();
  const parametros = useSearchParams();
  const pedida = parametros.get("fecha");
  const pago = parametros.get("pago");
  const { datos, espera } = useDatos(`caja-${pedida}-${pago}`, async () => {
    const hoy = hoyLima();
    const fecha = esFecha(pedida) && pedida < hoy ? pedida : hoy;
    return { hoy, fecha, ...(await leerPagosDelDia(fecha)) };
  });
  if (!datos) return espera;
  const { hoy, fecha, vigentes, anulados } = datos;

  const total = (metodo?: Metodo) =>
    soles(sumar(vigentes.filter((p) => !metodo || p.metodo === metodo).map((p) => p.monto)));
  const recien = vigentes.find((p) => p.id === pago);
  const n = vigentes.length;
  const esDuena = perfil.rol === "duena";

  return (
    <>
      <Cabecera titulo={fecha === hoy ? "Caja de hoy" : `Caja del ${fechaCorta(fecha)}`}>
        <dl className="mt-2 flex gap-[30px] lg:mt-4 lg:gap-14">
          {[
            ["Total", total()],
            ["Efectivo", total("efectivo")],
            ["Yape", total("yape")],
          ].map(([nombre, monto]) => (
            <div key={nombre}>
              <dt className="text-sm text-claro lg:text-gris">{nombre}</dt>
              <dd className="font-titulo text-[clamp(24px,8vw,33px)] leading-10 font-bold whitespace-nowrap">{monto}</dd>
            </div>
          ))}
        </dl>
      </Cabecera>

      <div className="px-5 pt-5 lg:px-9">
        {esDuena && <VistasCaja actual="dia" />}
        {recien && (
          <div className="mb-4">
            <Aviso tono="verde" icono={<CheckCircleIcon size={22} weight="fill" />}>
              Pago registrado: {soles(recien.monto)} con {nombreMetodo[recien.metodo]}.
            </Aviso>
          </div>
        )}
        <div className="flex items-center justify-between">
          <h2 className="font-titulo text-[22px] font-bold">{n === 1 ? "1 pago" : `${n} pagos`}</h2>
          <ElegirFecha fecha={fecha} hoy={hoy} />
        </div>
        {n === 0 ? (
          <Vacio
            icono={<WalletIcon size={28} />}
            titulo={fecha === hoy ? "Hoy no hay pagos todavía" : "Ese día no hubo pagos"}
          />
        ) : (
          <ul>
            {vigentes.map((p) => (
              <FilaPago key={p.id} pago={p} esDuena={esDuena} />
            ))}
          </ul>
        )}
        {anulados.length > 0 && (
          <section className="mt-7">
            <h2 className="font-titulo text-[22px] font-bold">Anulados</h2>
            <p className="text-sm text-gris">No cuentan en la caja.</p>
            <ul>
              {anulados.map((p) => (
                <FilaPago key={p.id} pago={p} esDuena={esDuena} />
              ))}
            </ul>
          </section>
        )}
        {esDuena && n + anulados.length > 0 && (
          <DescargarPagos texto="Descargar este día" desde={fecha} hasta={fecha} />
        )}
      </div>
    </>
  );
}
