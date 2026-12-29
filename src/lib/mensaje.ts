import { fechaLarga, soles } from "@/lib/formato";
import type { Socio } from "@/lib/tipos";

export function mensajeCobro(s: Socio) {
  const dias = s.dias_restantes ?? 0;
  const fecha = fechaLarga(s.vencimiento!);
  const cuando =
    dias < 0 ? `venció el ${fecha}` : dias === 0 ? "vence hoy" : dias === 1 ? "vence mañana" : `vence el ${fecha}`;
  return (
    `Hola ${s.nombre.trim().split(/\s+/)[0]}, te saluda Sport House Gym. ` +
    `Tu plan ${s.plan.toLowerCase()} ${cuando}. ` +
    `Puedes renovarlo por ${soles(s.precio)} con Yape o en recepción. ¡Te esperamos para seguir entrenando!`
  );
}

export const enlaceWhatsApp = (celular: string, texto: string) =>
  `https://wa.me/51${celular}?text=${encodeURIComponent(texto)}`;
