"use client";

import { useState } from "react";
import Link from "next/link";
import { CaretRightIcon, TicketIcon, UserPlusIcon } from "@phosphor-icons/react";
import { Buscador } from "@/components/buscador";
import { Avatar } from "@/components/ui";
import { buscarSocios } from "@/lib/buscar";
import { textoVencimiento } from "@/lib/formato";
import type { Socio } from "@/lib/tipos";

const MAXIMO = 30;
const OPCION =
  "flex min-h-[54px] items-center gap-3 rounded-[14px] border border-borde px-4 font-medium transition-colors hover:bg-suave";

export function ElegirSocio({ socios }: { socios: Socio[] }) {
  const [texto, setTexto] = useState("");
  const encontrados = buscarSocios(texto ? socios : socios.filter((s) => s.activo), texto);

  return (
    <div className="px-5 pt-6 pb-10 lg:max-w-2xl lg:px-9">
      <h2 className="mb-2.5 font-titulo text-[22px] font-bold">¿Quién paga?</h2>
      <Buscador valor={texto} alCambiar={setTexto} />
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <Link href="/pagos/nuevo?pase=1" className={OPCION}>
          <TicketIcon size={22} className="shrink-0" /> Pase sin socio
        </Link>
        <Link href="/socios/nuevo" className={OPCION}>
          <UserPlusIcon size={22} className="shrink-0" /> Socio nuevo
        </Link>
      </div>
      <ul className="mt-3" aria-label="Socios">
        {encontrados.slice(0, MAXIMO).map((s) => (
          <li key={s.id}>
            <Link
              href={`/pagos/nuevo?socio=${s.id}`}
              className="flex items-center gap-3 border-b border-linea py-2.5"
            >
              <Avatar nombre={s.nombre} rojo={s.activo && s.estado === "vencido"} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{s.nombre}</span>
                <span className={`block text-sm ${s.activo && s.estado === "vencido" ? "text-rojo" : "text-gris"}`}>
                  {!s.activo
                    ? "Inactivo"
                    : s.dias_restantes === null
                      ? "Sin pago"
                      : textoVencimiento(s.dias_restantes)}
                </span>
              </span>
              <CaretRightIcon size={18} className="text-gris" />
            </Link>
          </li>
        ))}
      </ul>
      {encontrados.length === 0 && (
        <p className="py-6 text-center text-gris">
          {texto ? "Ningún socio coincide. Revisa el nombre o créalo como nuevo." : "Todavía no hay socios."}
        </p>
      )}
      {encontrados.length > MAXIMO && (
        <p className="py-4 text-center text-sm text-gris">
          Hay {encontrados.length - MAXIMO} más. Escribe el nombre para encontrarlos.
        </p>
      )}
    </div>
  );
}
