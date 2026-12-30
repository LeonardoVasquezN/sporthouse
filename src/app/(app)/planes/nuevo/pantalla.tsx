"use client";

import { useState } from "react";
import { CalendarCheckIcon, CircleNotchIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { Aviso, Cabecera, CAMPO, ROJO } from "@/components/ui";
import { enviarSinReiniciar, useAccionYSeguir } from "@/lib/enviar";
import { fechaCompleta, hoyLima, sumarPeriodo } from "@/lib/formato";
import { useSoloDuena } from "@/lib/sesion";
import { crearPlan, LIMITES, type EstadoNuevoPlan, type Unidad } from "../acciones";

const UNIDADES: { valor: Unidad; texto: string }[] = [
  { valor: "meses", texto: "Meses" },
  { valor: "dias", texto: "Días" },
];

export function NuevoPlan() {
  const esDuena = useSoloDuena();
  const [estado, accion, enviando] = useAccionYSeguir<EstadoNuevoPlan>(crearPlan);
  const [cantidad, setCantidad] = useState("");
  const [unidad, setUnidad] = useState<Unidad>("meses");
  if (!esDuena) return null;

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

  const n = /^\d{1,3}$/.test(cantidad.trim()) ? Number(cantidad) : 0;
  const { minimo, maximo } = LIMITES[unidad];
  const hasta =
    n >= minimo && n <= maximo && sumarPeriodo(hoyLima(), unidad === "meses" ? n : 0, unidad === "dias" ? n : 0);

  return (
    <>
      <Cabecera titulo="Nuevo plan" volver="/planes" sinPago />
      <form
        action={accion}
        onSubmit={enviarSinReiniciar(accion)}
        noValidate
        className="px-5 pt-6 pb-[calc(28px+env(safe-area-inset-bottom))] lg:max-w-2xl lg:px-9"
      >
        <label htmlFor="nombre" className="mb-1.5 block font-medium">
          Nombre
        </label>
        <input id="nombre" name="nombre" autoComplete="off" autoCapitalize="sentences" maxLength={30} placeholder="Ejemplo: Semestral" className={CAMPO} {...marcas("nombre")} />
        {aviso("nombre")}

        <label htmlFor="precio" className="mt-5 mb-1.5 block font-medium">
          Precio
        </label>
        <div className="relative">
          <span aria-hidden className="absolute top-[15px] left-3.5 text-gris">S/</span>
          <input id="precio" name="precio" inputMode="decimal" autoComplete="off" className={`${CAMPO} pl-10 font-bold`} {...marcas("precio")} />
        </div>
        {aviso("precio")}

        <label htmlFor="cantidad" className="mt-5 mb-1.5 block font-medium">
          ¿Cuánto dura?
        </label>
        <div className="grid grid-cols-3 gap-2.5">
          <input id="cantidad" name="cantidad" inputMode="numeric" autoComplete="off" value={cantidad} onChange={(e) => setCantidad(e.target.value)} className={`${CAMPO} font-bold`} {...marcas("cantidad")} />
          {UNIDADES.map(({ valor, texto }) => (
            <label
              key={valor}
              className="relative flex h-[54px] cursor-pointer items-center justify-center rounded-[14px] border border-borde font-bold transition-colors hover:bg-suave has-checked:border-tinta has-checked:bg-suave has-checked:ring-1 has-checked:ring-tinta has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-rojo"
            >
              <input type="radio" name="unidad" value={valor} checked={valor === unidad} onChange={() => setUnidad(valor)} className="sr-only" />
              {texto}
            </label>
          ))}
        </div>
        {aviso("cantidad")}

        {hasta && (
          <div className="mt-7 flex items-center gap-4 rounded-[14px] bg-[#e3f4e9] px-5 py-4 text-verde-oscuro" aria-live="polite">
            <CalendarCheckIcon size={34} weight="fill" className="shrink-0" />
            <p>
              <span className="block text-[15px]">Si alguien lo paga hoy, queda al día hasta el</span>
              <span className="font-titulo text-[25px] leading-8 font-bold">{fechaCompleta(hasta)}</span>
            </p>
          </div>
        )}
        <p className="mt-5 text-sm text-gris">
          Revisa el nombre y la duración: después solo podrás cambiar el precio o dejar de cobrarlo.
        </p>

        {estado.error && !enviando && (
          <div className="mt-5">
            <Aviso tono="rojo" icono={<WarningCircleIcon size={22} weight="fill" />}>{estado.error}</Aviso>
          </div>
        )}
        <button disabled={enviando} className={`${ROJO} mt-6 w-full`}>
          {enviando && <CircleNotchIcon size={22} className="animate-spin" />}
          {enviando ? "Guardando…" : "Crear plan"}
        </button>
      </form>
    </>
  );
}
