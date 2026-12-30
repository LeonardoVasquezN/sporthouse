import type { Metadata } from "next";
import { ResumenMes } from "./pantalla";

export const metadata: Metadata = { title: "Resumen del mes" };

export default function Pagina() {
  return <ResumenMes />;
}
