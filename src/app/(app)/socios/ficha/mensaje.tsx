"use client";

import { useState } from "react";
import { CheckIcon, PencilSimpleIcon, WhatsappLogoIcon } from "@phosphor-icons/react";
import { VERDE } from "@/components/ui";
import { enlaceWhatsApp } from "@/lib/mensaje";

/** El mensaje va arriba y el botón al final de la ficha: comparten el texto. */
export function MensajeWhatsApp({
  celular,
  inicial,
  children,
  pie,
}: {
  celular: string;
  inicial: string;
  children: React.ReactNode;
  pie: React.ReactNode;
}) {
  const [texto, setTexto] = useState(inicial);
  const [editando, setEditando] = useState(false);
  const vacio = !texto.trim();

  return (
    <div className="lg:grid lg:grid-cols-2 lg:gap-x-12">
      <section>
        <h2 className="mt-6 font-titulo text-[22px] font-bold">Mensaje listo para enviar</h2>
        <div className="mt-2.5 rounded-[14px] bg-[#eef1f0] p-3.5 pb-1.5">
          {editando ? (
            <textarea
              autoFocus
              aria-label="Mensaje"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              className="block field-sizing-content min-h-36 w-full resize-none rounded-xl rounded-br-none bg-[#d6f5dc] p-3.5 leading-[22px] outline-2 outline-verde"
            />
          ) : (
            <p className="rounded-xl rounded-br-none bg-[#d6f5dc] p-3.5 leading-[22px] break-words whitespace-pre-wrap">
              {texto}
            </p>
          )}
          <button
            type="button"
            onClick={() => setEditando(!editando)}
            className="ml-auto flex h-11 items-center gap-2 font-medium"
          >
            {editando ? <CheckIcon size={16} weight="bold" /> : <PencilSimpleIcon size={16} />}
            {editando ? "Listo" : "Editar mensaje"}
          </button>
        </div>
      </section>
      {children}
      <div className="mt-5 grid gap-2.5 lg:col-span-2 lg:mt-8 lg:grid-cols-2 lg:gap-x-12">
        <a
          href={vacio ? undefined : enlaceWhatsApp(celular, texto)}
          aria-disabled={vacio}
          target="_blank"
          rel="noopener noreferrer"
          className={`${VERDE} ${vacio ? "pointer-events-none opacity-60" : ""}`}
        >
          <WhatsappLogoIcon size={22} weight="fill" /> Enviar por WhatsApp
        </a>
        {pie}
      </div>
    </div>
  );
}
