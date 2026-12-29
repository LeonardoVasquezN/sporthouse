import type { Metadata } from "next";

export const metadata: Metadata = { title: "Registrar pago" };

// Provisional: se construye en la fase 4.
export default function Pagina() {
  return (
    <section className="px-5 pt-7 lg:px-9">
      <h1 className="font-titulo text-3xl font-bold">Registrar pago</h1>
      <p className="mt-1 text-gris">Esta pantalla llega en la siguiente fase.</p>
    </section>
  );
}
