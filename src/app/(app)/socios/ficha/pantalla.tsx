"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircleIcon, PencilSimpleIcon } from "@phosphor-icons/react";
import { z } from "zod";
import NoEncontrado from "@/app/not-found";
import { Aviso, BORDE, Cabecera, Insignia, ROJO, tonoDe } from "@/components/ui";
import { leerPagosDeSocio, leerSocio } from "@/lib/datos";
import { fechaCompleta, fechaCorta, fechaMedia, mayuscula, nombreMetodo, cuando, soles } from "@/lib/formato";
import { mensajeCobro } from "@/lib/mensaje";
import { rutaEditar } from "@/lib/rutas";
import { useDatos } from "@/lib/usar-datos";
import type { Pago, Socio } from "@/lib/tipos";
import { MensajeWhatsApp } from "./mensaje";

function textoEstado(s: Socio) {
  const d = s.dias_restantes;
  if (d === null) return "Sin pago";
  if (d < 0) return d === -1 ? "Vencido desde ayer" : `Vencido hace ${-d} días`;
  return s.estado === "vence_pronto" ? `Vence ${cuando(d)}` : "Al día";
}

export function Ficha() {
  const parametros = useSearchParams();
  const id = z.uuid().safeParse(parametros.get("id")).data;
  const pago = parametros.get("pago");
  const { datos, espera } = useDatos(`ficha-${id}-${pago}`, async () => {
    const [socio, pagos] = id ? await Promise.all([leerSocio(id), leerPagosDeSocio(id)]) : [null, []];
    return { socio, pagos };
  });
  if (!datos) return espera;
  const { socio, pagos } = datos;
  if (!socio) return <NoEncontrado />;

  const recien = pagos.find((p) => p.id === pago && !p.anulado_en);
  const cobrable = socio.activo && (socio.estado === "vencido" || socio.estado === "vence_pronto");
  const vencido = socio.estado === "vencido";

  const resumen = [
    { titulo: "Plan", valor: socio.plan },
    { titulo: vencido ? "Debe" : "Renovación", valor: soles(socio.precio), rojo: vencido },
    {
      titulo: vencido ? "Venció" : "Vence",
      valor: socio.vencimiento ? fechaCorta(socio.vencimiento) : "—",
    },
  ];
  const registrar = (clase: string) => (
    <Link href={`/pagos/nuevo?socio=${socio.id}`} className={clase}>
      Registrar pago
    </Link>
  );

  return (
    <>
      <Cabecera
        titulo={socio.nombre}
        volver={cobrable ? "/cobrar" : "/socios"}
        sinPago
        accion={
          <Link
            href={rutaEditar(socio.id)}
            aria-label="Editar socio"
            className="grid size-11 shrink-0 place-items-center rounded-xl hover:bg-white/10 lg:hover:bg-suave"
          >
            <PencilSimpleIcon size={22} />
          </Link>
        }
      >
        <Insignia tono={socio.activo ? tonoDe[socio.estado] : "gris"}>
          {socio.activo ? textoEstado(socio) : "Inactivo"}
        </Insignia>
      </Cabecera>

      <div className="px-5 pt-6 pb-[calc(28px+env(safe-area-inset-bottom))] lg:px-9">
        {recien && (
          <div className="mb-5">
            <Aviso tono="verde" icono={<CheckCircleIcon size={22} weight="fill" />}>
              Pago registrado: {soles(recien.monto)} con {nombreMetodo[recien.metodo]}.{" "}
              {recien.es_pase_diario
                ? "Entrada solo por hoy."
                : `Queda al día hasta el ${fechaCompleta(recien.fin)}.`}
            </Aviso>
          </div>
        )}
        <dl className="flex justify-between gap-4 border-b border-linea pb-4">
          {resumen.map((d) => (
            <div key={d.titulo}>
              <dt className="text-sm text-gris">{d.titulo}</dt>
              <dd className={`font-titulo text-2xl font-bold ${d.rojo ? "text-rojo" : ""}`}>{d.valor}</dd>
            </div>
          ))}
        </dl>

        {cobrable ? (
          <MensajeWhatsApp
            key={mensajeCobro(socio)}
            celular={socio.celular}
            inicial={mensajeCobro(socio)}
            pie={registrar(BORDE)}
          >
            <UltimosPagos pagos={pagos} />
          </MensajeWhatsApp>
        ) : (
          <>
            <UltimosPagos pagos={pagos} />
            <div className="mt-5 lg:max-w-sm">{registrar(ROJO)}</div>
          </>
        )}
      </div>
    </>
  );
}

function UltimosPagos({ pagos }: { pagos: Pago[] }) {
  return (
    <section>
      <h2 className="mt-6 font-titulo text-[22px] font-bold">Últimos pagos</h2>
      {pagos.length === 0 ? (
        <p className="py-3 text-gris">Todavía no tiene pagos registrados aquí.</p>
      ) : (
        <ul className="mt-1.5">
          {pagos.map((p) => (
            <li key={p.id} className="grid grid-cols-[45%_1fr_auto] items-baseline gap-2 border-b border-linea py-2.5">
              <span className="text-[#42474d]">{fechaMedia(p.fecha)}</span>
              <span className="text-[#42474d]">
                {nombreMetodo[p.metodo]}
                {p.anulado_en ? (
                  <span className="block text-sm text-rojo">Anulado</span>
                ) : (
                  p.es_pase_diario && <span className="block text-sm text-gris">{mayuscula(p.plan.nombre)}</span>
                )}
              </span>
              <b className={p.anulado_en ? "font-normal text-gris line-through" : ""}>{soles(p.monto)}</b>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
