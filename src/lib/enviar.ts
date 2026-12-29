import { startTransition, type FormEvent } from "react";

/**
 * React reinicia el formulario después de cada acción, también cuando falla:
 * desmarcaba opciones que en pantalla parecían elegidas. Enviándolo así, lo
 * que se ve es siempre lo que se manda.
 */
export const enviarSinReiniciar =
  (accion: (datos: FormData) => void) => (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    startTransition(() => accion(datos));
  };
