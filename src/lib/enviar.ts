import { startTransition, useActionState, useEffect, type FormEvent } from "react";
import { useRouter } from "next/navigation";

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

/**
 * Como useActionState, pero al terminar bien pasa a la pantalla `ir`. Sigue
 * "enviando" hasta que cambia, y un segundo toque ya no vuelve a guardar.
 */
export function useAccionYSeguir<E extends { ir?: string }>(accion: (previo: E, datos: FormData) => Promise<E>) {
  const router = useRouter();
  const [estado, enviar, enviando] = useActionState<E, FormData>(
    (previo, datos) => (previo.ir ? previo : accion(previo as E, datos)),
    {} as Awaited<E>,
  );
  const { ir } = estado;
  useEffect(() => {
    if (ir) router.replace(ir);
  }, [ir, router]);
  return [estado, enviar, enviando || !!ir] as const;
}
