"use client";

import Link from "next/link";
import { CalendarCheckIcon, CheckCircleIcon, PlusIcon, TagIcon } from "@phosphor-icons/react";
import { FilaCobrar, FilaPronto } from "@/components/filas";
import { Hexagonos } from "@/components/hexagonos";
import { Marca } from "@/components/marca";
import { BotonSalir } from "@/components/navegacion";
import { ROJO, SUBRAYADO, Vacio } from "@/components/ui";
import { leerPagosDelDia, leerPorCobrar } from "@/lib/datos";
import { diaSemana, fechaLarga, hoyLima, numero, soles, sumar } from "@/lib/formato";
import { usePerfil } from "@/lib/sesion";
import { useDatos } from "@/lib/usar-datos";

const SUBTITULO = "font-titulo text-[22px] leading-7 font-bold";

export function Inicio() {
  const perfil = usePerfil();
  const { datos, espera } = useDatos("inicio", async () => {
    const hoy = hoyLima();
    const [caja, porCobrar] = await Promise.all([leerPagosDelDia(hoy), leerPorCobrar()]);
    return { hoy, ...caja, ...porCobrar };
  });
  if (!datos) return espera;
  const { hoy, vigentes, vencidos, pronto } = datos;
  const n = vigentes.length;

  return (
    <>
      <div className="hidden items-center justify-between px-9 pt-7 lg:flex">
        <h1 className="font-titulo text-[34px] leading-[50px] font-bold">Inicio</h1>
        <Link href="/pagos/nuevo" className={`${ROJO} h-[50px]`}>
          <PlusIcon size={20} /> Registrar pago
        </Link>
      </div>

      <header className="relative overflow-hidden bg-carbon px-[22px] pt-[calc(14px+env(safe-area-inset-top))] pb-8 text-white lg:mx-9 lg:mt-5 lg:rounded-[20px] lg:px-7 lg:pt-6">
        <Hexagonos />
        <div className="relative">
          <div className="mb-2 flex items-center lg:hidden">
            <Marca className="flex-1 text-2xl" />
            {perfil.rol === "duena" && (
              <Link
                href="/planes"
                aria-label="Planes y precios"
                className="grid size-11 place-items-center rounded-xl text-claro"
              >
                <TagIcon size={22} />
              </Link>
            )}
            <BotonSalir />
          </div>
          <p>Hoy entró</p>
          <p className="mt-1.5 flex items-start font-titulo font-bold">
            <span className="mt-[5px] mr-2 text-[38px] leading-none">S/</span>
            <span className="text-[92px] leading-[76px]">
              {numero(sumar(vigentes.map((p) => p.monto)))}
            </span>
          </p>
          <p className="mt-2 text-claro">
            {n === 0 ? "Sin pagos todavía" : n === 1 ? "1 pago" : `${n} pagos`}, {diaSemana(hoy)}{" "}
            {fechaLarga(hoy)}
          </p>
        </div>
      </header>

      <div className="px-5 pt-6 lg:grid lg:grid-cols-2 lg:gap-12 lg:px-9">
        <section>
          <div className="flex items-center justify-between pb-1.5">
            <h2 className={SUBTITULO}>Por cobrar</h2>
            {vencidos.length > 0 && (
              <p className="font-titulo text-2xl font-bold text-rojo">
                {soles(sumar(vencidos.map((s) => s.precio)))}
              </p>
            )}
          </div>
          {vencidos.length === 0 ? (
            <Vacio icono={<CheckCircleIcon size={28} />} titulo="Nadie está vencido">
              <p>Todos tus socios están al día.</p>
            </Vacio>
          ) : (
            <>
              <ul>
                {vencidos.slice(0, 3).map((s) => (
                  <FilaCobrar key={s.id} socio={s} />
                ))}
              </ul>
              {vencidos.length > 3 && (
                <p className="py-3 text-center">
                  <Link href="/cobrar" className="inline-block py-2">
                    <span className={SUBRAYADO}>Ver los {vencidos.length} vencidos</span>
                  </Link>
                </p>
              )}
            </>
          )}
        </section>

        <section className="mt-5 lg:mt-0">
          <h2 className={`${SUBTITULO} pb-1.5`}>Vencen pronto</h2>
          {pronto.length === 0 ? (
            <Vacio icono={<CalendarCheckIcon size={28} />} titulo="Nadie vence en estos 3 días" />
          ) : (
            <ul>
              {pronto.map((s) => (
                <FilaPronto key={s.id} socio={s} />
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
