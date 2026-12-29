import Link from "next/link";
import { ArrowLeftIcon, PlusIcon, WhatsappLogoIcon } from "@phosphor-icons/react/ssr";
import { Hexagonos } from "@/components/hexagonos";
import { iniciales } from "@/lib/formato";
import type { Estado } from "@/lib/tipos";

export const BOTON =
  "flex h-[54px] items-center justify-center gap-2.5 rounded-[14px] px-5 text-[17px] font-bold transition-colors disabled:opacity-60";
export const ROJO = `${BOTON} bg-rojo text-white hover:bg-rojo-oscuro`;
export const VERDE = `${BOTON} bg-verde text-white hover:bg-verde-oscuro`;
export const BORDE = `${BOTON} border border-borde bg-white text-tinta hover:bg-suave`;
export const SUBRAYADO =
  "border-b border-current pb-px font-medium text-tinta transition-colors hover:text-rojo";
export const CAMPO =
  "h-[54px] w-full rounded-[14px] border border-borde bg-white px-4 text-base outline-none transition-colors placeholder:text-gris focus:border-tinta focus:ring-1 focus:ring-tinta aria-invalid:border-rojo";

/** Oscura con hexágonos en celular; título sobre blanco en computadora. */
export function Cabecera({
  titulo,
  volver,
  accion,
  sinPago = false,
  children,
}: {
  titulo: string;
  volver?: string;
  accion?: React.ReactNode;
  sinPago?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <header className="relative overflow-hidden bg-carbon px-[22px] pt-[calc(26px+env(safe-area-inset-top))] pb-9 text-white lg:overflow-visible lg:bg-white lg:px-9 lg:pt-7 lg:pb-0 lg:text-tinta">
      <div className="lg:hidden">
        <Hexagonos />
      </div>
      <div className="relative flex min-h-11 items-start gap-3 lg:items-center">
        {volver && (
          <Link
            href={volver}
            aria-label="Volver"
            className="-ml-2.5 grid size-11 shrink-0 place-items-center rounded-xl hover:bg-white/10 lg:hover:bg-suave"
          >
            <ArrowLeftIcon size={24} />
          </Link>
        )}
        <h1 className="min-w-0 flex-1 font-titulo text-[34px] leading-[44px] font-bold text-balance break-words">
          {titulo}
        </h1>
        {accion}
        {!sinPago && (
          <Link href="/pagos/nuevo" className={`${ROJO} hidden h-[50px] lg:flex`}>
            <PlusIcon size={20} /> Registrar pago
          </Link>
        )}
      </div>
      {children && <div className={`relative ${volver ? "pl-[45px]" : ""}`}>{children}</div>}
    </header>
  );
}

export function Avatar({ nombre, rojo = false }: { nombre: string; rojo?: boolean }) {
  return (
    <span
      aria-hidden
      className={`hexagono grid h-12 w-11 shrink-0 place-items-center font-titulo text-lg font-bold ${
        rojo ? "bg-rojo-suave text-rojo-oscuro" : "bg-avatar text-tinta"
      }`}
    >
      {iniciales(nombre)}
    </span>
  );
}

/** Aspecto de botón; la fila completa es el enlace. */
export function EtiquetaCobrar() {
  return (
    <span className="flex h-10 shrink-0 items-center gap-2 rounded-[11px] bg-verde-suave px-3.5 font-medium text-verde-oscuro transition-colors group-hover:bg-[#cbebd6]">
      <WhatsappLogoIcon size={18} weight="fill" /> Cobrar
    </span>
  );
}

const TONOS = {
  rojo: "bg-rojo-suave text-rojo-oscuro",
  ambar: "bg-ambar-suave text-ambar",
  verde: "bg-verde-suave text-verde-oscuro",
  gris: "bg-avatar text-tinta",
};
export const tonoDe: Record<Estado, keyof typeof TONOS> = {
  vencido: "rojo",
  vence_pronto: "ambar",
  al_dia: "verde",
  sin_pago: "gris",
};

export function Insignia({ tono, children }: { tono: keyof typeof TONOS; children: React.ReactNode }) {
  return (
    <span className={`inline-block shrink-0 rounded-[7px] px-2.5 py-1 text-[15px] leading-5 font-medium ${TONOS[tono]}`}>
      {children}
    </span>
  );
}

export function Vacio({ icono, titulo, children }: { icono: React.ReactNode; titulo: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="hexagono grid h-[70px] w-16 place-items-center bg-avatar text-gris">{icono}</span>
      <p className="mt-4 font-titulo text-[21px] font-bold">{titulo}</p>
      {children && <div className="mt-1 max-w-xs text-gris">{children}</div>}
    </div>
  );
}

export function Aviso({ tono, icono, children }: { tono: "rojo" | "ambar" | "verde"; icono: React.ReactNode; children: React.ReactNode }) {
  return (
    <div role="status" className={`flex items-start gap-2.5 rounded-[14px] px-4 py-3 font-medium ${TONOS[tono]}`}>
      <span className="mt-0.5 shrink-0">{icono}</span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
