import type { Metadata } from "next";
import { NuevoPago } from "./pantalla";

export const metadata: Metadata = { title: "Registrar pago" };

export default function Pagina() {
  return <NuevoPago />;
}
