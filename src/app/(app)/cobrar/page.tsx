import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheckIcon, CheckCircleIcon } from "@phosphor-icons/react/ssr";
import { FilaCobrar } from "@/components/filas";
import { PESTANAS, pestana } from "@/components/pestanas";
import { Cabecera, Vacio } from "@/components/ui";
import { leerPorCobrar } from "@/lib/datos";
import { soles, sumar } from "@/lib/formato";

export const metadata: Metadata = { title: "Por cobrar" };

export default async function Cobrar({ searchParams }: PageProps<"/cobrar">) {
  const verPronto = (await searchParams).ver === "pronto";
  const { vencidos, pronto } = await leerPorCobrar();
  const lista = verPronto ? pronto : vencidos;
  const n = vencidos.length;

  return (
    <>
      <Cabecera titulo="Por cobrar">
        <p className="text-claro lg:text-gris">
          {n === 0 ? (
            "Nadie está vencido"
          ) : (
            <>
              {n === 1 ? "1 socio vencido suma" : `${n} socios vencidos suman`}{" "}
              <strong className="text-white lg:text-rojo">
                {soles(sumar(vencidos.map((s) => s.precio)))}
              </strong>
            </>
          )}
        </p>
      </Cabecera>
      <div className="px-5 pt-5 lg:px-9">
        <nav aria-label="Filtrar" className={PESTANAS}>
          <Link href="/cobrar" replace aria-current={!verPronto || undefined} className={pestana(!verPronto)}>
            Vencidos <b>{n}</b>
          </Link>
          <Link href="/cobrar?ver=pronto" replace aria-current={verPronto || undefined} className={pestana(verPronto)}>
            Vencen pronto <b>{pronto.length}</b>
          </Link>
        </nav>
        {lista.length > 0 ? (
          <ul>
            {lista.map((s) => (
              <FilaCobrar key={s.id} socio={s} />
            ))}
          </ul>
        ) : verPronto ? (
          <Vacio icono={<CalendarCheckIcon size={28} />} titulo="Nadie vence en estos 3 días" />
        ) : (
          <Vacio icono={<CheckCircleIcon size={28} />} titulo="No hay nada por cobrar">
            <p>Cuando un socio se venza, aparecerá aquí.</p>
          </Vacio>
        )}
      </div>
    </>
  );
}
