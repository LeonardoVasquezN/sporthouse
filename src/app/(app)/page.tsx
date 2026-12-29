import type { Metadata } from "next";
import { Inicio } from "./pantalla";

export const metadata: Metadata = { title: "Inicio" };

export default function Pagina() {
  return <Inicio />;
}
