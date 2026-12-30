"use client";

import { useEffect, useEffectEvent, useState, useSyncExternalStore } from "react";
import { Cargando } from "@/components/cargando";
import ErrorPantalla from "@/components/error-pantalla";

let version = 0;
const oyentes = new Set<() => void>();

/** Vuelve a pedir los datos de la pantalla abierta y del menú. */
export function refrescar() {
  version++;
  oyentes.forEach((avisar) => avisar());
}

export const useVersion = () =>
  useSyncExternalStore(
    (avisar) => {
      oyentes.add(avisar);
      return () => oyentes.delete(avisar);
    },
    () => version,
    () => 0,
  );

/**
 * Lee los datos de una pantalla. Mientras no estén, `espera` es lo que hay que
 * mostrar: el esqueleto de carga o el aviso de error con Reintentar.
 */
export function useDatos<T>(clave: string, leer: () => Promise<T>) {
  const actual = useVersion();
  const [r, setR] = useState<{ clave: string; datos?: T; fallo?: boolean }>();
  const pedir = useEffectEvent(leer);

  useEffect(() => {
    let vigente = true;
    pedir().then(
      (datos) => vigente && setR({ clave, datos }),
      (error) => {
        console.warn(error);
        // Mejor avisar que dejar en pantalla una caja que ya no es cierta.
        if (vigente) setR({ clave, fallo: true });
      },
    );
    return () => {
      vigente = false;
    };
  }, [clave, actual]);

  const reintentar = () => {
    setR(undefined);
    refrescar();
  };
  if (r?.clave !== clave) return { espera: <Cargando /> };
  if (r.fallo) return { espera: <ErrorPantalla retry={reintentar} />, fallo: true };
  return { datos: r.datos as T };
}
