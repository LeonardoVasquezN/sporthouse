import type { Metadata } from "next";
import { CajaPorFechas } from "./pantalla";

export const metadata: Metadata = { title: "Caja por fechas" };

export default function Pagina() {
  return <CajaPorFechas />;
}
