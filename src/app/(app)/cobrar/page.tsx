import type { Metadata } from "next";
import { Cobrar } from "./pantalla";

export const metadata: Metadata = { title: "Por cobrar" };

export default function Pagina() {
  return <Cobrar />;
}
