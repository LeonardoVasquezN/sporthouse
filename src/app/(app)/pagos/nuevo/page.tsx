import type { Metadata } from "next";
import Link from "next/link";
import { WarningIcon } from "@phosphor-icons/react/ssr";
import { z } from "zod";
import { Aviso, Avatar, Cabecera, SUBRAYADO } from "@/components/ui";
import { leerPagosDeSocio, leerPlanes, leerSocio, leerSocios } from "@/lib/datos";
import { fechaCorta, hora, hoyLima, nombreMetodo, soles } from "@/lib/formato";
import type { Socio } from "@/lib/tipos";
import { ElegirSocio } from "./elegir-socio";
import { FormularioPago } from "./formulario";

export const metadata: Metadata = { title: "Registrar pago" };

export default async function NuevoPago({ searchParams }: PageProps<"/pagos/nuevo">) {
  const { socio: id, pase } = await searchParams;
  const valido = z.uuid().safeParse(id).success;
  const socio = valido ? await leerSocio(id as string) : null;
  const sinSocio = !socio && pase === "1";

  if (!socio && !sinSocio) {
    const socios = await leerSocios();
    return (
      <>
        <Cabecera titulo="Registrar pago" volver="/" sinPago />
        <ElegirSocio socios={socios} />
      </>
    );
  }

  const hoy = hoyLima();
  const [planes, pagos] = await Promise.all([leerPlanes(), socio ? leerPagosDeSocio(socio.id, 20) : []]);
  const deHoy = pagos.find((p) => p.fecha === hoy && !p.anulado_en);
  const disponibles = planes.filter((p) => p.activo && (socio || p.es_pase_diario));

  return (
    <div className="flex min-h-dvh flex-col lg:min-h-0">
      <Cabecera titulo="Registrar pago" volver={socio ? `/socios/${socio.id}` : "/pagos/nuevo"} sinPago />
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
          // Nace aquí una vez por visita: un doble toque llega con la misma clave.
          clave={crypto.randomUUID()}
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
