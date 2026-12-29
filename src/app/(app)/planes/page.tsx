import type { Metadata } from "next";
import { Planes } from "./pantalla";

export const metadata: Metadata = { title: "Planes" };

export default function Pagina() {
  return <Planes />;
}
