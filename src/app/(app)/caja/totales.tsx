import type { Cobro } from "@/lib/datos";
import { soles, sumar } from "@/lib/formato";

export const resumir = (cobros: Cobro[]) => {
  const de = (lista: Cobro[]) => sumar(lista.map((c) => c.monto));
  return {
    total: de(cobros),
    efectivo: de(cobros.filter((c) => c.metodo === "efectivo")),
    yape: de(cobros.filter((c) => c.metodo === "yape")),
    pagos: cobros.length,
  };
};
export type Resumen = ReturnType<typeof resumir>;

/** Van en la cabecera. Sin resumen todavía, muestra rayas. */
export function Totales({ de }: { de?: Resumen }) {
  return (
    <dl className="mt-2 flex flex-wrap gap-x-[30px] lg:mt-4 lg:gap-x-14">
      {[
        ["Total", de?.total],
        ["Efectivo", de?.efectivo],
        ["Yape", de?.yape],
      ].map(([nombre, monto]) => (
        <div key={nombre}>
          <dt className="text-sm text-claro lg:text-gris">{nombre}</dt>
          <dd className="font-titulo text-[clamp(22px,7vw,33px)] leading-10 font-bold whitespace-nowrap">
            {typeof monto === "number" ? soles(monto) : "—"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
