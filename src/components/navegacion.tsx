"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BellRingingIcon,
  HouseIcon,
  PlusIcon,
  SignOutIcon,
  TagIcon,
  UserCircleIcon,
  UsersIcon,
  WalletIcon,
} from "@phosphor-icons/react";
import { Hexagonos } from "@/components/hexagonos";
import { Marca } from "@/components/marca";
import { cerrarSesion } from "@/lib/supabase/cliente";

const ENLACES = [
  { href: "/", texto: "Inicio", Icono: HouseIcon },
  { href: "/cobrar", texto: "Cobrar", Icono: BellRingingIcon },
  { href: "/caja", texto: "Caja", Icono: WalletIcon },
  { href: "/socios", texto: "Socios", Icono: UsersIcon },
];

const activa = (ruta: string, href: string) =>
  href === "/" ? ruta === "/" : ruta === href || ruta.startsWith(`${href}/`);

type PropsLateral = { nombre: string; esDuena: boolean; vencidos: number };

export function MenuLateral({ nombre, esDuena, vencidos }: PropsLateral) {
  const ruta = usePathname();
  const enlaces = esDuena ? [...ENLACES, { href: "/planes", texto: "Planes", Icono: TagIcon }] : ENLACES;
  return (
    <aside className="sticky top-0 hidden h-dvh w-[230px] shrink-0 flex-col overflow-hidden bg-carbon px-3 pt-8 pb-6 text-white lg:flex">
      <Hexagonos tipo="lateral" />
      <Marca className="relative px-3 text-2xl" />
      <nav aria-label="Principal" className="relative mt-9 flex flex-col gap-1">
        {enlaces.map(({ href, texto, Icono }) => {
          const on = activa(ruta, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={on ? "page" : undefined}
              className={`flex h-12 items-center gap-3 rounded-xl px-3 transition-colors ${
                on ? "bg-white font-bold text-tinta" : "text-claro hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icono size={22} weight={on ? "fill" : "regular"} />
              <span className="flex-1">{texto}</span>
              {href === "/cobrar" && vencidos > 0 && (
                <span
                  aria-label={`${vencidos} vencidos`}
                  className="rounded-md bg-rojo px-2 text-sm leading-[22px] font-bold text-white"
                >
                  {vencidos}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="relative mt-auto flex items-center gap-3 pl-3">
        <UserCircleIcon size={26} weight="fill" className="shrink-0" />
        <span className="min-w-0 flex-1 truncate font-medium">{nombre}</span>
        <BotonSalir />
      </div>
    </aside>
  );
}

// La ficha, los formularios y el pago usan toda la pantalla, sin barra inferior.
const SIN_BARRA = /^\/(pagos|planes|socios\/.+)/;

export function MenuInferior() {
  const ruta = usePathname();
  if (SIN_BARRA.test(ruta)) return null;
  const enlace = ({ href, texto, Icono }: (typeof ENLACES)[number]) => {
    const on = activa(ruta, href);
    return (
      <Link
        key={href}
        href={href}
        aria-current={on ? "page" : undefined}
        className={`flex flex-col items-center gap-1 pt-2.5 text-[13px] ${on ? "font-bold text-tinta" : "text-gris"}`}
      >
        <Icono size={24} weight={on ? "fill" : "regular"} />
        {texto}
      </Link>
    );
  };
  return (
    <>
    <div aria-hidden className="h-[calc(110px+env(safe-area-inset-bottom))] lg:hidden" />
    <nav
      aria-label="Principal"
      className="fixed inset-x-0 bottom-0 z-10 grid h-[calc(76px+env(safe-area-inset-bottom))] grid-cols-5 border-t border-linea bg-white px-2 lg:hidden"
    >
      {ENLACES.slice(0, 2).map(enlace)}
      <Link href="/pagos/nuevo" className="flex flex-col items-center text-[13px] font-medium">
        <span className="hexagono -mt-[21px] mb-[5px] grid h-[54px] w-[54px] place-items-center bg-rojo text-white transition-colors active:bg-rojo-oscuro">
          <PlusIcon size={26} />
        </span>
        Pago
      </Link>
      {ENLACES.slice(2).map(enlace)}
    </nav>
    </>
  );
}

export function BotonSalir() {
  return (
    <button
      type="button"
      onClick={cerrarSesion}
      aria-label="Cerrar sesión"
      title="Cerrar sesión"
      className="grid size-11 place-items-center rounded-xl text-claro transition-colors hover:bg-white/10 hover:text-white"
    >
      <SignOutIcon size={22} />
    </button>
  );
}
