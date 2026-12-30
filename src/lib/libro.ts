import { crearExcel, type Hoja } from "@/lib/excel";
import { diaLima, hora, nombreMetodo, sumar } from "@/lib/formato";
import type { Estado, Pago, Socio } from "@/lib/tipos";

const ESTADOS: Record<Estado, string> = {
  vencido: "Vencido",
  vence_pronto: "Vence pronto",
  al_dia: "Al día",
  sin_pago: "Sin pago",
};
const fecha = (f: string | null) => (f ? { fecha: f } : null);

const hojaPagos = (pagos: Pago[]): Hoja => ({
  nombre: "Pagos",
  columnas: [
    { titulo: "Fecha", ancho: 12 },
    { titulo: "Hora", ancho: 13 },
    { titulo: "Socio", ancho: 30 },
    { titulo: "Plan", ancho: 16 },
    { titulo: "Monto", ancho: 12 },
    { titulo: "Método", ancho: 11 },
    { titulo: "Cubre desde", ancho: 13 },
    { titulo: "Cubre hasta", ancho: 13 },
    { titulo: "Registró", ancho: 16 },
    { titulo: "Situación", ancho: 11 },
    { titulo: "Anulado el", ancho: 12 },
    { titulo: "Anuló", ancho: 16 },
    { titulo: "Motivo", ancho: 34 },
  ],
  filas: pagos.map((p) => [
    fecha(p.fecha),
    hora(p.pagado_en),
    p.socio?.nombre ?? "Sin socio",
    p.plan.nombre,
    { soles: p.monto },
    nombreMetodo[p.metodo],
    fecha(p.inicio),
    fecha(p.fin),
    p.registro.nombre,
    p.anulado_en ? "Anulado" : "Válido",
    fecha(p.anulado_en && diaLima(p.anulado_en)),
    p.anulo?.nombre ?? null,
    p.motivo_anulacion,
  ]),
});

export const libroDelGimnasio = (socios: Socio[], pagos: Pago[]) =>
  crearExcel([
    {
      nombre: "Socios",
      columnas: [
        { titulo: "Nombre", ancho: 30 },
        { titulo: "Celular", ancho: 13 },
        { titulo: "Plan", ancho: 16 },
        { titulo: "Precio", ancho: 12 },
        { titulo: "Vence", ancho: 12 },
        { titulo: "Estado", ancho: 14 },
        { titulo: "Activo", ancho: 9 },
        { titulo: "Vencimiento inicial", ancho: 20 },
      ],
      filas: socios.map((s) => [
        s.nombre,
        s.celular,
        s.plan,
        { soles: s.precio },
        fecha(s.vencimiento),
        ESTADOS[s.estado],
        s.activo ? "Sí" : "No",
        fecha(s.vencimiento_inicial),
      ]),
    },
    hojaPagos(pagos),
  ]);

/** Resumen y pagos entre dos días, sin la lista de socios ni sus celulares. */
export function libroDePagos(pagos: Pago[], desde: string, hasta: string) {
  const validos = pagos.filter((p) => !p.anulado_en);
  const entro = (lista: Pago[]) => ({ soles: sumar(lista.map((p) => p.monto)) });
  return crearExcel([
    {
      nombre: "Resumen",
      columnas: [
        { titulo: "Caja", ancho: 26 },
        { titulo: "Sport House Gym", ancho: 20 },
      ],
      filas: [
        ["Desde", { fecha: desde }],
        ["Hasta", { fecha: hasta }],
        ["Total", entro(validos)],
        ["Efectivo", entro(validos.filter((p) => p.metodo === "efectivo"))],
        ["Yape", entro(validos.filter((p) => p.metodo === "yape"))],
        ["Pagos válidos", validos.length],
        ["Anulados (no suman)", pagos.length - validos.length],
      ],
    },
    hojaPagos(pagos),
  ]);
}
