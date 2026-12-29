"use client";

import { useState } from "react";
import Link from "next/link";
import { MagnifyingGlassIcon, UsersIcon } from "@phosphor-icons/react";
import { Buscador } from "@/components/buscador";
import { PESTANAS, pestana } from "@/components/pestanas";
import { Avatar, EtiquetaCobrar, Insignia, SUBRAYADO, tonoDe, Vacio } from "@/components/ui";
import { buscarSocios } from "@/lib/buscar";
import { cuando, fechaMedia } from "@/lib/formato";
import { rutaFicha } from "@/lib/rutas";
import type { Socio } from "@/lib/tipos";

const FILTROS = {
  todos: { texto: "Todos", incluye: (s: Socio) => s.activo },
  al_dia: { texto: "Al día", incluye: (s: Socio) => s.activo && s.estado === "al_dia" },
  pronto: { texto: "Vencen pronto", incluye: (s: Socio) => s.activo && s.estado === "vence_pronto" },
  vencidos: { texto: "Vencidos", incluye: (s: Socio) => s.activo && s.estado === "vencido" },
  sin_pago: { texto: "Sin pago", incluye: (s: Socio) => s.activo && s.estado === "sin_pago" },
  inactivos: { texto: "Inactivos", incluye: (s: Socio) => !s.activo },
};
type Filtro = keyof typeof FILTROS;

function insignia(s: Socio) {
  if (!s.activo) return <Insignia tono="gris">Inactivo</Insignia>;
  const texto = {
    vencido: "Vencido",
    vence_pronto: `Vence ${cuando(s.dias_restantes ?? 0)}`,
    al_dia: "Al día",
    sin_pago: "Sin pago",
  }[s.estado];
  return <Insignia tono={tonoDe[s.estado]}>{texto}</Insignia>;
}

export function ListaSocios({ socios }: { socios: Socio[] }) {
  const [texto, setTexto] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const contar = (f: Filtro) => socios.filter(FILTROS[f].incluye).length;
  const visibles = (Object.keys(FILTROS) as Filtro[]).filter(
    // Estas dos solo aparecen cuando hay alguien.
    (f) => !["sin_pago", "inactivos"].includes(f) || contar(f) > 0,
  );
  const activo = visibles.includes(filtro) ? filtro : "todos";
  const lista = buscarSocios(socios.filter(FILTROS[activo].incluye), texto);

  if (socios.length === 0) {
    return (
      <Vacio icono={<UsersIcon size={28} />} titulo="Todavía no hay socios">
        <p>Crea el primero con el botón Nuevo socio.</p>
      </Vacio>
    );
  }

  return (
    <div className="px-5 pt-5 lg:px-9 lg:pt-4">
      <Buscador valor={texto} alCambiar={setTexto} />
      <div role="group" aria-label="Filtrar por estado" className={`${PESTANAS} mt-3`}>
        {visibles.map((f) => (
          <button key={f} type="button" aria-pressed={f === activo} onClick={() => setFiltro(f)} className={pestana(f === activo)}>
            {FILTROS[f].texto} <b>{contar(f)}</b>
          </button>
        ))}
      </div>

      {lista.length === 0 ? (
        <Vacio
          icono={<MagnifyingGlassIcon size={28} />}
          titulo={texto ? "Ningún socio coincide" : "No hay socios en este grupo"}
        >
          {texto && <p>Revisa el nombre o el celular, o busca en Todos.</p>}
        </Vacio>
      ) : (
        <>
          <div aria-hidden className="mt-3 hidden grid-cols-[2.3fr_1fr_1.2fr_1.4fr_110px] gap-4 pb-1 text-[15px] font-medium text-gris lg:grid">
            <span>Socio</span>
            <span>Plan</span>
            <span>Vence</span>
            <span>Estado</span>
          </div>
          <ul>
            {lista.map((s) => {
              const cobrar = s.activo && (s.estado === "vencido" || s.estado === "vence_pronto");
              return (
                <li key={s.id}>
                  <Link
                    href={rutaFicha(s.id)}
                    className="group flex items-center gap-3 border-b border-linea py-2.5 lg:grid lg:grid-cols-[2.3fr_1fr_1.2fr_1.4fr_110px] lg:gap-4 lg:py-[7px]"
                  >
                    <span className="flex min-w-0 flex-1 items-center gap-3">
                      <Avatar nombre={s.nombre} rojo={s.activo && s.estado === "vencido"} />
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{s.nombre}</span>
                        <span className="block text-sm text-gris lg:hidden">
                          {s.plan}
                          {s.vencimiento && `, ${fechaMedia(s.vencimiento)}`}
                        </span>
                      </span>
                    </span>
                    <span className="hidden lg:block">{s.plan}</span>
                    <span className="hidden lg:block">{s.vencimiento ? fechaMedia(s.vencimiento) : "—"}</span>
                    <span>{insignia(s)}</span>
                    <span className="hidden justify-self-end lg:block">
                      {cobrar ? <EtiquetaCobrar /> : <span className={SUBRAYADO}>Ver ficha</span>}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
