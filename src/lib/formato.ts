// Fechas como texto "AAAA-MM-DD" y siempre en hora de Lima.
const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "setiembre", "octubre", "noviembre", "diciembre",
];
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

const partes = (f: string) => f.split("-").map(Number) as [number, number, number];
const aUTC = (f: string) => {
  const [a, m, d] = partes(f);
  return new Date(Date.UTC(a, m - 1, d));
};
const aTexto = (d: Date) => d.toISOString().slice(0, 10);

export const hoyLima = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(new Date());

export function esFecha(f: unknown): f is string {
  if (typeof f !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(f)) return false;
  const d = aUTC(f);
  return !Number.isNaN(d.getTime()) && aTexto(d) === f;
}

/** Día de Lima de un instante guardado con hora. */
export const diaLima = (instante: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(new Date(instante));

/** "AAAA-MM" */
export const esMes = (m: unknown): m is string => typeof m === "string" && esFecha(`${m}-01`);
export const finDeMes = (mes: string) => sumarPeriodo(`${mes}-01`, 1, -1);
/** diciembre de 2026, o solo diciembre */
export const nombreMes = (mes: string, conAnio = true) => {
  const [a, m] = mes.split("-");
  return conAnio ? `${MESES[Number(m) - 1]} de ${a}` : MESES[Number(m) - 1];
};

/** 16 dic */
export const fechaCorta = (f: string) => {
  const [, m, d] = partes(f);
  return `${d} ${MESES[m - 1].slice(0, 3)}`;
};
/** 16 dic 2026 */
export const fechaMedia = (f: string) => `${fechaCorta(f)} ${f.slice(0, 4)}`;
/** 16 de diciembre */
export const fechaLarga = (f: string) => {
  const [, m, d] = partes(f);
  return `${d} de ${MESES[m - 1]}`;
};
/** 28 de enero de 2027 */
export const fechaCompleta = (f: string) => `${fechaLarga(f)} de ${f.slice(0, 4)}`;
/** lunes */
export const diaSemana = (f: string) => DIAS[aUTC(f).getUTCDay()];

/** 5:20 p. m. */
export function hora(instante: string) {
  const [h, m] = new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/Lima",
    hour: "2-digit",
    minute: "2-digit",
  })
    .format(new Date(instante))
    .split(":");
  const n = Number(h);
  return `${n % 12 || 12}:${m} ${n < 12 ? "a." : "p."} m.`;
}

/** 70 o 1,250.50 */
export const numero = (n: number) =>
  n.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  });
// El espacio \u00a0 evita que "S/" y el monto queden en líneas distintas.
export const soles = (n: number) => `S/\u00a0${numero(n)}`;

/** Suma en céntimos para no arrastrar decimales. */
export const sumar = (montos: number[]) =>
  montos.reduce((t, m) => t + Math.round(m * 100), 0) / 100;

/** Igual que Postgres: 31 de enero + 1 mes = 28 de febrero. */
export function sumarPeriodo(f: string, meses: number, dias: number) {
  const [a, m, d] = partes(f);
  const ultimo = new Date(Date.UTC(a, m - 1 + meses + 1, 0)).getUTCDate();
  return aTexto(new Date(Date.UTC(a, m - 1 + meses, Math.min(d, ultimo) + dias)));
}

export const iniciales = (nombre: string) =>
  nombre.trim().split(/\s+/).slice(0, 2).map((p) => p[0].toUpperCase()).join("");

/** Para buscar sin importar tildes ni mayúsculas. */
export const normalizar = (t: string) =>
  t.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

export const nombreMetodo = { yape: "Yape", efectivo: "Efectivo" } as const;

/** Venció ayer · Venció hace 12 días · Vence hoy · Vence en 3 días */
export function textoVencimiento(dias: number) {
  if (dias === -1) return "Venció ayer";
  if (dias < 0) return `Venció hace ${-dias} días`;
  return `Vence ${cuando(dias)}`;
}
export const cuando = (dias: number) =>
  dias === 0 ? "hoy" : dias === 1 ? "mañana" : `en ${dias} días`;

export const mayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
