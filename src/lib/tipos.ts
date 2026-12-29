export type Estado = "sin_pago" | "vencido" | "vence_pronto" | "al_dia";
export type Metodo = "yape" | "efectivo";

export type Socio = {
  id: string;
  nombre: string;
  celular: string;
  activo: boolean;
  vencimiento_inicial: string | null;
  plan_id: number;
  plan: string;
  precio: number;
  vencimiento: string | null;
  dias_restantes: number | null;
  estado: Estado;
};

export type Plan = {
  id: number;
  nombre: string;
  precio: number;
  duracion_meses: number | null;
  duracion_dias: number | null;
  es_pase_diario: boolean;
  activo: boolean;
};

export type Pago = {
  id: string;
  socio_id: string | null;
  es_pase_diario: boolean;
  monto: number;
  metodo: Metodo;
  inicio: string;
  fin: string;
  fecha: string;
  pagado_en: string;
  anulado_en: string | null;
  motivo_anulacion: string | null;
  socio: { nombre: string } | null;
  plan: { nombre: string };
  registro: { nombre: string };
  anulo: { nombre: string } | null;
};
