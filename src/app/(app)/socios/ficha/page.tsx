import type { Metadata } from "next";
import { Ficha } from "./pantalla";

export const metadata: Metadata = { title: "Ficha del socio" };

export default function Pagina() {
  return <Ficha />;
}
