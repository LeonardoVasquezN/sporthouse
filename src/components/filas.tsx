import Link from "next/link";
import { Avatar, EtiquetaCobrar, Insignia } from "@/components/ui";
import { cuando, mayuscula, soles, textoVencimiento } from "@/lib/formato";
import { rutaFicha } from "@/lib/rutas";
import type { Socio } from "@/lib/tipos";

const FILA = "group flex items-center gap-3 border-b border-linea py-2.5";

/** Fila con botón Cobrar: abre la ficha, donde está el mensaje listo. */
export function FilaCobrar({ socio }: { socio: Socio }) {
  const vencido = socio.estado === "vencido";
  return (
    <li>
      <Link href={rutaFicha(socio.id)} className={FILA}>
        <Avatar nombre={socio.nombre} rojo={vencido} />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{socio.nombre}</span>
          <span className={`block text-sm ${vencido ? "text-rojo" : "text-ambar"}`}>
            {textoVencimiento(socio.dias_restantes!)}, {soles(socio.precio)}
          </span>
        </span>
        <EtiquetaCobrar />
      </Link>
    </li>
  );
}

export function FilaPronto({ socio }: { socio: Socio }) {
  return (
    <li>
      <Link href={rutaFicha(socio.id)} className={FILA}>
        <Avatar nombre={socio.nombre} />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{socio.nombre}</span>
          <span className="block text-sm text-gris">{socio.plan}</span>
        </span>
        <Insignia tono="ambar">{mayuscula(cuando(socio.dias_restantes!))}</Insignia>
      </Link>
    </li>
  );
}
