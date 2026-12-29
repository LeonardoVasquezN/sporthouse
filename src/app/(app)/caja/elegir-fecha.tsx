"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { CaretDownIcon, CircleNotchIcon } from "@phosphor-icons/react";
import { diaSemana, esFecha, fechaCorta, mayuscula } from "@/lib/formato";

export function ElegirFecha({ fecha, hoy }: { fecha: string; hoy: string }) {
  const router = useRouter();
  const [cambiando, iniciar] = useTransition();
  return (
    <label className="relative flex h-11 cursor-pointer items-center gap-2 rounded-lg font-medium has-focus-visible:outline-3 has-focus-visible:outline-rojo">
      {mayuscula(diaSemana(fecha))} {fechaCorta(fecha)}
      {cambiando ? <CircleNotchIcon size={16} className="animate-spin" /> : <CaretDownIcon size={16} />}
      <input
        type="date"
        aria-label="Elegir día"
        key={fecha}
        defaultValue={fecha}
        max={hoy}
        // Todo el texto abre el calendario, no solo el ícono del navegador.
        onClick={(e) => e.currentTarget.showPicker?.()}
        onChange={(e) => {
          const f = e.target.value;
          if (esFecha(f) && f <= hoy && f >= "2020-01-01") {
            iniciar(() => router.push(f === hoy ? "/caja" : `/caja?fecha=${f}`));
          }
        }}
        className="absolute inset-0 cursor-pointer opacity-0"
      />
    </label>
  );
}
