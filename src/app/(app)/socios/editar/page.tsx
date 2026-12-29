import type { Metadata } from "next";
import { EditarSocio } from "./pantalla";

export const metadata: Metadata = { title: "Editar socio" };

export default function Pagina() {
  return <EditarSocio />;
}
