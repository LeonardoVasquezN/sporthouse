"use client";

import { WifiSlashIcon } from "@phosphor-icons/react";
import { ROJO, Vacio } from "@/components/ui";

export default function ErrorPantalla({ retry }: { error?: unknown; retry: () => void }) {
  return (
    <div className="pt-[12vh]">
      <Vacio icono={<WifiSlashIcon size={28} />} titulo="No pudimos cargar esta pantalla">
        <p>Revisa tu internet y vuelve a intentar.</p>
        <button onClick={retry} className={`${ROJO} mt-5 w-full`}>
          Reintentar
        </button>
      </Vacio>
    </div>
  );
}
