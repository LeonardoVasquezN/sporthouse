"use client";

import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import { CAMPO } from "@/components/ui";

export function Buscador({ valor, alCambiar }: { valor: string; alCambiar: (v: string) => void }) {
  return (
    <div className="relative">
      <MagnifyingGlassIcon size={20} className="pointer-events-none absolute top-[17px] left-4 text-gris" />
      <input
        type="search"
        aria-label="Buscar socio"
        placeholder="Busca por nombre o celular"
        autoComplete="off"
        value={valor}
        onChange={(e) => alCambiar(e.target.value)}
        className={`${CAMPO} pl-11`}
      />
    </div>
  );
}
