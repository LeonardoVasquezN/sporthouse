"use client";

import { useActionState, useRef, useState } from "react";
import Link from "next/link";
import { CircleNotchIcon, WarningCircleIcon, XIcon } from "@phosphor-icons/react";
import { Aviso, BORDE, CAMPO, ROJO } from "@/components/ui";
import { enviarSinReiniciar } from "@/lib/enviar";
import { fechaMedia, hora, nombreMetodo, soles } from "@/lib/formato";
import { rutaFicha } from "@/lib/rutas";
import { refrescar } from "@/lib/usar-datos";
import type { Pago } from "@/lib/tipos";
import { anularPago, type EstadoAccion } from "../pagos/acciones";

const nombreDe = (p: Pago) => p.socio?.nombre ?? "Entrada de hoy";

export function FilaPago({ pago, esDuena }: { pago: Pago; esDuena: boolean }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [abierto, setAbierto] = useState(false);
  const anulado = !!pago.anulado_en;

  return (
    <li className="border-b border-linea">
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setAbierto(true);
          dialogo.current?.showModal();
        }}
        className="flex w-full items-start justify-between gap-3 py-2 text-left transition-colors hover:bg-suave"
      >
        <span className="min-w-0">
          <span className={`block truncate font-medium ${anulado ? "text-gris line-through" : ""}`}>{nombreDe(pago)}</span>
          <span className="block text-sm text-gris">
            {hora(pago.pagado_en)}, {pago.plan.nombre.toLowerCase()}
          </span>
        </span>
        <span className="shrink-0 text-right">
          <span className={`block font-medium ${anulado ? "text-gris line-through" : ""}`}>{soles(pago.monto)}</span>
          <span className="block text-sm text-gris">{nombreMetodo[pago.metodo]}</span>
        </span>
      </button>
      <dialog
        ref={dialogo}
        aria-label={`Pago de ${nombreDe(pago)}`}
        onClose={() => setAbierto(false)}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-[90dvh] w-full max-w-none rounded-t-[20px] bg-white text-tinta backdrop:bg-black/50 lg:inset-0 lg:m-auto lg:max-w-md lg:rounded-[20px]"
      >
        {abierto && <Detalle pago={pago} esDuena={esDuena} cerrar={() => dialogo.current?.close()} />}
      </dialog>
    </li>
  );
}

function Detalle({ pago, esDuena, cerrar }: { pago: Pago; esDuena: boolean; cerrar: () => void }) {
  const [anulando, setAnulando] = useState(false);
  const [estado, accion, enviando] = useActionState<EstadoAccion, FormData>(async (previo, datos) => {
    const r = await anularPago(previo, datos);
    if (r.listo) {
      cerrar();
      refrescar();
    }
    return r;
  }, {});

  const filas = [
    ["Pagó", `${soles(pago.monto)} con ${nombreMetodo[pago.metodo]}`],
    ["Plan", pago.plan.nombre],
    ["Cuándo", `${fechaMedia(pago.fecha)}, ${hora(pago.pagado_en)}`],
    ...(pago.es_pase_diario ? [] : [["Cubre", `${fechaMedia(pago.inicio)} al ${fechaMedia(pago.fin)}`]]),
    ["Registró", pago.registro.nombre],
    ...(pago.anulado_en
      ? [
          ["Anuló", `${pago.anulo?.nombre ?? ""}, ${hora(pago.anulado_en)}`],
          ["Motivo", pago.motivo_anulacion ?? ""],
        ]
      : []),
  ];

  return (
    <div className="p-5 pb-[calc(20px+env(safe-area-inset-bottom))]">
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 pt-1.5 font-titulo text-[25px] leading-8 font-bold break-words">{nombreDe(pago)}</h3>
        <button type="button" onClick={cerrar} aria-label="Cerrar" className="grid size-11 shrink-0 place-items-center rounded-xl hover:bg-suave">
          <XIcon size={22} />
        </button>
      </div>
      <dl className="mt-2">
        {filas.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-6 border-b border-linea py-2.5">
            <dt className="text-gris">{k}</dt>
            <dd className="min-w-0 text-right font-medium break-words">{v}</dd>
          </div>
        ))}
      </dl>
      {anulando ? (
        <form action={accion} onSubmit={enviarSinReiniciar(accion)} className="mt-5">
          <input type="hidden" name="id" value={pago.id} />
          <label htmlFor="motivo" className="mb-1.5 block font-medium">
            ¿Por qué lo anulas?
          </label>
          <input id="motivo" name="motivo" autoFocus required minLength={3} maxLength={200} autoComplete="off" placeholder="Ejemplo: se cobró dos veces" className={CAMPO} />
          <p className="mt-2 text-sm text-gris">No se puede deshacer. Saldrá de la caja y del vencimiento del socio.</p>
          {estado.error && !enviando && (
            <div className="mt-3">
              <Aviso tono="rojo" icono={<WarningCircleIcon size={22} weight="fill" />}>{estado.error}</Aviso>
            </div>
          )}
          <button disabled={enviando} className={`${ROJO} mt-4 w-full`}>
            {enviando && <CircleNotchIcon size={22} className="animate-spin" />}
            {enviando ? "Anulando…" : `Anular pago de ${soles(pago.monto)}`}
          </button>
        </form>
      ) : (
        <div className="mt-5 grid gap-2.5">
          {pago.socio_id && (
            <Link href={rutaFicha(pago.socio_id)} className={BORDE}>
              Ver ficha
            </Link>
          )}
          {esDuena && !pago.anulado_en && (
            <button type="button" onClick={() => setAnulando(true)} className={`${BORDE} text-rojo!`}>
              Anular pago
            </button>
          )}
        </div>
      )}
    </div>
  );
}
