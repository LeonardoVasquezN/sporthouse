import type { Metadata } from "next";
import { NuevoPlan } from "./pantalla";

export const metadata: Metadata = { title: "Nuevo plan" };

export default function Pagina() {
  return <NuevoPlan />;
}
