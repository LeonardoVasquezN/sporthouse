"use client";

import { useActionState, useState } from "react";
import { CircleNotchIcon } from "@phosphor-icons/react";
import { BORDE, CAMPO } from "@/components/ui";
import { enviarSinReiniciar } from "@/lib/enviar";
import { numero } from "@/lib/formato";
import { refrescar } from "@/lib/usar-datos";
import type { Plan } from "@/lib/tipos";
import { guardarPlan, type EstadoPlan } from "./acciones";

const duracion = (p: Plan) => {
  const n = p.duracion_meses ?? p.duracion_dias!;
  const unidad = p.duracion_meses ? (n === 1 ? "mes" : "meses") : n === 1 ? "día" : "días";
  return `${n} ${unidad}`;
};

export function FilaPlan({ plan }: { plan: Plan }) {
  const original = numero(plan.precio).replace(",", "");
  const [precio, setPrecio] = useState(original);
  const [activo, setActivo] = useState(plan.activo);
  const [estado, accion, enviando] = useActionState<EstadoPlan, FormData>(async (previo, datos) => {
    const r = await guardarPlan(previo, datos);
    if (r.listo) refrescar();
    return r;
  }, {});
  const cambio = precio.trim() !== original || activo !== plan.activo;

  return (
    <li className="border-b border-linea py-4">
      <form action={accion} onSubmit={enviarSinReiniciar(accion)}>
        <input type="hidden" name="id" value={plan.id} />
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="font-titulo text-[22px] leading-7 font-bold">{plan.nombre}</p>
            <p className="text-sm text-gris">{duracion(plan)}</p>
          </div>
          <div className="relative w-32">
            <span aria-hidden className="absolute top-[15px] left-3.5 text-gris">S/</span>
            <input name="precio" inputMode="decimal" autoComplete="off" aria-label={`Precio de ${plan.nombre}`} value={precio} onChange={(e) => setPrecio(e.target.value)} className={`${CAMPO} pl-10 font-bold`} />
          </div>
        </div>
        <div className="mt-2 flex min-h-11 items-center justify-between gap-3">
          <label className="flex h-11 cursor-pointer items-center gap-2.5">
            <input type="checkbox" name="activo" checked={activo} onChange={(e) => setActivo(e.target.checked)} className="size-5 accent-rojo" />
            Se puede cobrar
          </label>
          {cambio && (
            <button disabled={enviando} className={`${BORDE} h-11`}>
              {enviando && <CircleNotchIcon size={18} className="animate-spin" />}
              {enviando ? "Guardando…" : "Guardar"}
            </button>
          )}
        </div>
        {estado.error && !enviando && <p role="alert" className="mt-1 text-sm text-rojo">{estado.error}</p>}
      </form>
    </li>
  );
}
