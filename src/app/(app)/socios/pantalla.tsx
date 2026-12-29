"use client";

import Link from "next/link";
import { UserPlusIcon } from "@phosphor-icons/react";
import { Cabecera } from "@/components/ui";
import { leerSocios } from "@/lib/datos";
import { useDatos } from "@/lib/usar-datos";
import { ListaSocios } from "./lista";

export function Socios() {
  const { datos: socios, espera } = useDatos("socios", leerSocios);
  if (!socios) return espera;
  return (
    <>
      <Cabecera
        titulo="Socios"
        accion={
          <Link
            href="/socios/nuevo"
            className="flex h-11 shrink-0 items-center gap-2 rounded-[14px] border border-white/40 px-4 font-bold transition-colors hover:bg-white/10 lg:h-[50px] lg:border-borde lg:px-5 lg:text-[17px] lg:hover:bg-suave"
          >
            <UserPlusIcon size={20} /> Nuevo socio
          </Link>
        }
      />
      <ListaSocios socios={socios} />
    </>
  );
}
