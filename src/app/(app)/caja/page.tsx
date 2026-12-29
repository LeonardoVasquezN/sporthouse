import type { Metadata } from "next";
import { Caja } from "./pantalla";

export const metadata: Metadata = { title: "Caja del día" };

export default function Pagina() {
  return <Caja />;
}
