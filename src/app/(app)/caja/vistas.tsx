import Link from "next/link";
import { PESTANAS, pestana } from "@/components/pestanas";

const VISTAS = [
  { vista: "dia", href: "/caja", texto: "Por día" },
  { vista: "mes", href: "/caja/mes", texto: "Por mes" },
  { vista: "fechas", href: "/caja/fechas", texto: "Elegir fechas" },
] as const;

/** Cambia entre la caja de un día, el resumen del mes y un rango de fechas. */
export function VistasCaja({ actual }: { actual: (typeof VISTAS)[number]["vista"] }) {
  return (
    <nav aria-label="Ver caja" className={`${PESTANAS} mb-4`}>
      {VISTAS.map(({ vista, href, texto }) => (
        <Link key={vista} href={href} replace aria-current={vista === actual || undefined} className={pestana(vista === actual)}>
          {texto}
        </Link>
      ))}
    </nav>
  );
}
