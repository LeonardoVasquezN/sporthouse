import { normalizar } from "@/lib/formato";
import type { Socio } from "@/lib/tipos";

/** Por partes del nombre, en cualquier orden, o por celular. */
export function buscarSocios(socios: Socio[], texto: string) {
  const palabras = normalizar(texto).split(/\s+/).filter(Boolean);
  if (palabras.length === 0) return socios;
  const digitos = texto.replace(/\D/g, "").replace(/^51(?=9\d{8}$)/, "");
  return socios.filter((s) => {
    const nombre = normalizar(s.nombre);
    return palabras.every((p) => nombre.includes(p)) || (digitos.length >= 3 && s.celular.includes(digitos));
  });
}
