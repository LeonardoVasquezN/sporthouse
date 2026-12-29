import type { Metadata } from "next";
import { NuevoSocio } from "./pantalla";

export const metadata: Metadata = { title: "Nuevo socio" };

export default function Pagina() {
  return <NuevoSocio />;
}
