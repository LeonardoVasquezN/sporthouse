"use client";

import { useState } from "react";
import { CircleNotchIcon, WarningCircleIcon, WarningIcon } from "@phosphor-icons/react";
import { Aviso, CAMPO, ROJO } from "@/components/ui";
import { enviarSinReiniciar, useAccionYSeguir } from "@/lib/enviar";
import { soles } from "@/lib/formato";
import type { Plan, Socio } from "@/lib/tipos";
import { guardarSocio, type EstadoSocio } from "./acciones";

export function FormularioSocio({ socio, planes, esDuena }: { socio?: Socio; planes: Plan[]; esDuena: boolean }) {
  const [estado, accion, enviando] = useAccionYSeguir<EstadoSocio>(guardarSocio.bind(null, socio?.id ?? null));
  const [nombre, setNombre] = useState(socio?.nombre ?? "");
  const [celular, setCelular] = useState(socio?.celular ?? "");
  const [plan, setPlan] = useState(socio?.plan_id ?? planes[0]?.id);
  const [vence, setVence] = useState(socio?.vencimiento_inicial ?? "");
  const [activo, setActivo] = useState(socio?.activo ?? true);
  const error = estado.campos ?? {};

  const aviso = (campo: keyof typeof error) =>
    error[campo] && (
      <p id={`error-${campo}`} className="mt-1.5 text-sm text-rojo">
        {error[campo]![0]}
      </p>
    );
  const marcas = (campo: keyof typeof error) => ({
    "aria-invalid": !!error[campo],
    "aria-describedby": error[campo] && `error-${campo}`,
  });

  return (
    <form
      action={accion}
      onSubmit={enviarSinReiniciar(accion)}
      noValidate
      className="px-5 pt-6 pb-[calc(28px+env(safe-area-inset-bottom))] lg:max-w-2xl lg:px-9"
    >
      <input type="hidden" name="confirmado" value={estado.repetido?.celular ?? ""} />
      <label htmlFor="nombre" className="mb-1.5 block font-medium">
        Nombre y apellido
      </label>
      <input id="nombre" name="nombre" autoComplete="off" autoCapitalize="words" value={nombre} onChange={(e) => setNombre(e.target.value)} className={CAMPO} {...marcas("nombre")} />
      {aviso("nombre")}

      <label htmlFor="celular" className="mt-5 mb-1.5 block font-medium">
        Celular
      </label>
      <input id="celular" name="celular" type="tel" inputMode="numeric" autoComplete="off" placeholder="9 dígitos" value={celular} onChange={(e) => setCelular(e.target.value)} className={CAMPO} {...marcas("celular")} />
      {aviso("celular")}

      <fieldset className="mt-5">
        <legend className="mb-1.5 font-medium">Plan</legend>
        <div className="grid grid-cols-2 gap-2.5">
          {planes.map((p) => (
            <label
              key={p.id}
              className="relative flex min-h-[70px] cursor-pointer flex-col items-center justify-center rounded-[14px] border border-borde px-2 text-center transition-colors hover:bg-suave has-checked:border-tinta has-checked:bg-suave has-checked:ring-1 has-checked:ring-tinta has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-rojo"
            >
              <input type="radio" name="plan" value={p.id} checked={p.id === plan} onChange={() => setPlan(p.id)} className="sr-only" />
              <b className="max-w-full break-words">{p.nombre}</b>
              <span className="text-[#42474d]">{soles(p.precio)}</span>
            </label>
          ))}
        </div>
        {aviso("plan")}
      </fieldset>

      {(!socio || esDuena) && (
        <>
          <label htmlFor="vencimiento" className="mt-5 mb-1.5 block font-medium">
            {socio ? "Vencimiento inicial" : "¿Hasta cuándo ya tiene pagado?"}
          </label>
          <input id="vencimiento" name="vencimiento" type="date" value={vence} onChange={(e) => setVence(e.target.value)} className={CAMPO} {...marcas("vencimiento")} />
          {aviso("vencimiento")}
          <p className="mt-1.5 text-sm text-gris">
            {socio
              ? "Es la fecha con la que entró al sistema. Si después pagó, manda la fecha del último pago."
              : "Solo si ya era socio antes de usar este sistema. Si es nuevo, déjalo vacío y pasarás a registrar su pago."}
          </p>
        </>
      )}

      {socio && (
        <label className="mt-5 flex min-h-[54px] cursor-pointer items-center gap-3 rounded-[14px] border border-borde px-4">
          <input type="checkbox" name="activo" checked={activo} onChange={(e) => setActivo(e.target.checked)} className="size-5 accent-rojo" />
          <span>
            <b className="block font-medium">Socio activo</b>
            <span className="block pb-1 text-sm text-gris">Si ya no viene, desmárcalo y saldrá de la lista por cobrar.</span>
          </span>
        </label>
      )}

      {!enviando && (estado.error || estado.repetido) && (
        <div className="mt-5">
          {estado.error ? (
            <Aviso tono="rojo" icono={<WarningCircleIcon size={22} weight="fill" />}>{estado.error}</Aviso>
          ) : (
            <Aviso tono="ambar" icono={<WarningIcon size={22} weight="fill" />}>{estado.repetido?.aviso}</Aviso>
          )}
        </div>
      )}
      <button disabled={enviando} className={`${ROJO} mt-6 w-full`}>
        {enviando && <CircleNotchIcon size={22} className="animate-spin" />}
        {enviando ? "Guardando…" : estado.repetido ? "Guardar igual" : socio ? "Guardar cambios" : "Guardar socio"}
      </button>
    </form>
  );
}
