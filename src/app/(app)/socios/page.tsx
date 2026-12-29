import type { Metadata } from "next";
import { Socios } from "./pantalla";

export const metadata: Metadata = { title: "Socios" };

export default function Pagina() {
  return <Socios />;
}
