"use client";

import { useState } from "react";
import {
  CalendarCheckIcon,
  CircleNotchIcon,
  DeviceMobileIcon,
  MoneyIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import { Aviso, ROJO } from "@/components/ui";
import { enviarSinReiniciar, useAccionYSeguir } from "@/lib/enviar";
import { fechaCompleta, soles, sumarPeriodo } from "@/lib/formato";
import type { Metodo, Plan } from "@/lib/tipos";
import { nuevaClave } from "@/lib/clave";
import { registrarPago, type EstadoAccion } from "../acciones";

const OPCION =
  "relative flex cursor-pointer rounded-[14px] border border-borde transition-colors hover:bg-suave has-checked:border-tinta has-checked:bg-suave has-checked:ring-1 has-checked:ring-tinta has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-rojo";
const TITULO = "mb-2.5 font-titulo text-[22px] font-bold";

const METODOS: { valor: Metodo; texto: string; Icono: typeof MoneyIcon }[] = [
  { valor: "yape", texto: "Yape", Icono: DeviceMobileIcon },
  { valor: "efectivo", texto: "Efectivo", Icono: MoneyIcon },
];

export function FormularioPago(props: {
  hoy: string;
  socio: { id: string; plan_id: number; vencimiento: string | null } | null;
  planes: Plan[];
}) {
  const { hoy, socio, planes } = props;
  // Nace una vez por visita: un doble toque llega con la misma clave.
  const [clave] = useState(nuevaClave);
  const [planId, setPlanId] = useState(
    () => (planes.find((p) => p.id === socio?.plan_id) ?? (planes.length === 1 ? planes[0] : undefined))?.id,
  );
  const [metodo, setMetodo] = useState<Metodo>();
  const [estado, accion, enviando] = useAccionYSeguir<EstadoAccion>(registrarPago);
  const plan = planes.find((p) => p.id === planId);

  // Vista previa; la fecha definitiva la calcula la base con la misma regla.
  const desde = socio?.vencimiento && socio.vencimiento > hoy ? socio.vencimiento : hoy;
  const hasta = plan && sumarPeriodo(desde, plan.duracion_meses ?? 0, plan.duracion_dias ?? 0);

  if (planes.length === 0) {
    return <p className="py-8 text-center text-gris">No hay planes activos para cobrar.</p>;
  }

  return (
    <form action={accion} onSubmit={enviarSinReiniciar(accion)} className="flex flex-1 flex-col pt-6">
      <input type="hidden" name="clave" value={clave} />
      <input type="hidden" name="socio" value={socio?.id ?? ""} />

      <fieldset>
        <legend className={TITULO}>¿Qué paga?</legend>
        <div className="grid grid-cols-3 gap-2.5">
          {planes.map((p) => (
            <label key={p.id} className={`${OPCION} min-h-[76px] flex-col items-center justify-center px-1 py-3 text-center`}>
              <input
                type="radio"
                name="plan"
                value={p.id}
                checked={p.id === planId}
                onChange={() => setPlanId(p.id)}
                className="sr-only"
              />
              <b className="max-w-full leading-5 break-words">{p.nombre}</b>
              <span className="text-[#42474d]">{soles(p.precio)}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-6">
        <legend className={TITULO}>¿Cómo paga?</legend>
        <div className="grid grid-cols-2 gap-2.5">
          {METODOS.map(({ valor, texto, Icono }) => (
            <label key={valor} className={`${OPCION} h-14 items-center justify-center gap-2.5 font-bold`}>
              <input
                type="radio"
                name="metodo"
                value={valor}
                checked={valor === metodo}
                onChange={() => setMetodo(valor)}
                className="sr-only"
              />
              <Icono size={24} /> {texto}
            </label>
          ))}
        </div>
      </fieldset>

      {plan && (
        <div className="mt-7 flex items-center gap-4 rounded-[14px] bg-[#e3f4e9] px-5 py-4 text-verde-oscuro" aria-live="polite">
          <CalendarCheckIcon size={34} weight="fill" className="shrink-0" />
          <p>
            <span className="block text-[15px]">{plan.es_pase_diario ? "Entrada válida solo por" : "Queda al día hasta el"}</span>
            <span className="font-titulo text-[25px] leading-8 font-bold">
              {plan.es_pase_diario ? "hoy" : fechaCompleta(hasta!)}
            </span>
          </p>
        </div>
      )}

      <div className="mt-auto pt-8">
        {estado.error && !enviando && (
          <div className="mb-3">
            <Aviso tono="rojo" icono={<WarningCircleIcon size={22} weight="fill" />}>
              {estado.error}
            </Aviso>
          </div>
        )}
        <button disabled={enviando || !plan || !metodo} className={`${ROJO} w-full`}>
          {enviando && <CircleNotchIcon size={22} className="animate-spin" />}
          {enviando
            ? "Registrando…"
            : !plan
              ? "Elige qué paga"
              : !metodo
                ? "Elige cómo paga"
                : `Registrar ${soles(plan.precio)}`}
        </button>
      </div>
    </form>
  );
}
