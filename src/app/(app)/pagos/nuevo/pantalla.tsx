"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { WarningIcon } from "@phosphor-icons/react";
import { z } from "zod";
import { Aviso, Avatar, Cabecera, SUBRAYADO } from "@/components/ui";
import { leerPagosDeSocio, leerPlanes, leerSocio, leerSocios } from "@/lib/datos";
import { fechaCorta, hora, hoyLima, nombreMetodo, soles } from "@/lib/formato";
import { rutaFicha } from "@/lib/rutas";
import { useDatos } from "@/lib/usar-datos";
import type { Socio } from "@/lib/tipos";
import { ElegirSocio } from "./elegir-socio";
import { FormularioPago } from "./formulario";

export function NuevoPago() {
  const parametros = useSearchParams();
  const id = z.uuid().safeParse(parametros.get("socio")).data;
  const pase = parametros.get("pase") === "1";
  const visita = `pago-${id}-${pase}`;
  const { datos, espera } = useDatos(visita, async () => {
    const [socio, pagos, planes] = await Promise.all([
      id ? leerSocio(id) : null,
      id ? leerPagosDeSocio(id, 20) : [],
      leerPlanes(),
    ]);
    const socios = !socio && !pase ? await leerSocios() : null;
    return { hoy: hoyLima(), socio, pagos, planes, socios };
  });
  if (!datos) return espera;
  const { hoy, socio, pagos, planes, socios } = datos;

  if (socios) {
    return (
      <>
        <Cabecera titulo="Registrar pago" volver="/" sinPago />
        <ElegirSocio socios={socios} />
      </>
    );
  }

  const deHoy = pagos.find((p) => p.fecha === hoy && !p.anulado_en);
  const disponibles = planes.filter((p) => p.activo && (socio || p.es_pase_diario));

  return (
    <div className="flex min-h-dvh flex-col lg:min-h-0">
      <Cabecera titulo="Registrar pago" volver={socio ? rutaFicha(socio.id) : "/pagos/nuevo"} sinPago />
      <div className="flex flex-1 flex-col px-5 pt-5 pb-[calc(28px+env(safe-area-inset-bottom))] lg:max-w-2xl lg:px-9">
        <div className="flex items-center gap-3 border-b border-linea pb-4">
          <Avatar nombre={socio?.nombre ?? "Entrada Hoy"} rojo={socio?.estado === "vencido"} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{socio?.nombre ?? "Entrada de hoy"}</p>
            {socio ? <Vencimiento socio={socio} /> : <p className="text-sm text-gris">Sin socio</p>}
          </div>
          <Link href="/pagos/nuevo" replace className="py-2.5">
            <span className={SUBRAYADO}>Cambiar</span>
          </Link>
        </div>
        {deHoy && (
          <div className="mt-4">
            <Aviso tono="ambar" icono={<WarningIcon size={22} weight="fill" />}>
              Ya pagó hoy a las {hora(deHoy.pagado_en)}: {soles(deHoy.monto)}, {deHoy.plan.nombre.toLowerCase()} con{" "}
              {nombreMetodo[deHoy.metodo]}. Si registras otro, será un cobro más.
            </Aviso>
          </div>
        )}
        <FormularioPago
          key={visita}
          hoy={hoy}
          socio={socio && { id: socio.id, plan_id: socio.plan_id, vencimiento: socio.vencimiento }}
          planes={disponibles}
        />
      </div>
    </div>
  );
}

function Vencimiento({ socio }: { socio: Socio }) {
  const color = { vencido: "text-rojo", vence_pronto: "text-ambar", al_dia: "text-gris", sin_pago: "text-gris" };
  return (
    <p className={`text-sm ${color[socio.estado]}`}>
      {!socio.vencimiento
        ? "Todavía no tiene pagos"
        : `${socio.estado === "vencido" ? "Venció" : "Vence"} el ${fechaCorta(socio.vencimiento)}`}
    </p>
  );
}
