"use client";

import { useActionState, useState } from "react";
import { CircleNotchIcon, EyeIcon, EyeSlashIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { entrar, type EstadoLogin } from "./acciones";

const CAMPO =
  "h-14 w-full rounded-xl border border-borde bg-white px-4 text-base outline-none transition-colors focus:border-tinta focus:ring-1 focus:ring-tinta aria-invalid:border-rojo";

export function FormularioLogin() {
  const [estado, accion, enviando] = useActionState<EstadoLogin, FormData>(entrar, {});
  const [visible, setVisible] = useState(false);
  const { correo: errorCorreo, clave: errorClave } = estado.campos ?? {};

  return (
    <form action={accion} noValidate className="w-full max-w-md">
      <h1 className="font-titulo text-3xl font-bold">Entra a tu cuenta</h1>

      <label htmlFor="correo" className="mt-6 mb-1.5 block font-medium">
        Correo
      </label>
      <input
        id="correo"
        name="correo"
        type="email"
        autoComplete="username"
        autoCapitalize="none"
        defaultValue={estado.correo}
        aria-invalid={!!errorCorreo}
        aria-describedby={errorCorreo && "error-correo"}
        className={CAMPO}
      />
      {errorCorreo && (
        <p id="error-correo" className="mt-1.5 text-sm text-rojo">
          {errorCorreo[0]}
        </p>
      )}

      <label htmlFor="clave" className="mt-5 mb-1.5 block font-medium">
        Contraseña
      </label>
      <div className="relative">
        <input
          id="clave"
          name="clave"
          type={visible ? "text" : "password"}
          autoComplete="current-password"
          aria-invalid={!!errorClave}
          aria-describedby={errorClave && "error-clave"}
          className={`${CAMPO} pr-14`}
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          className="absolute inset-y-0 right-1 grid w-12 place-items-center rounded-xl text-gris"
        >
          {visible ? <EyeSlashIcon size={22} /> : <EyeIcon size={22} />}
        </button>
      </div>
      {errorClave && (
        <p id="error-clave" className="mt-1.5 text-sm text-rojo">
          {errorClave[0]}
        </p>
      )}

      <div role="alert">
        {estado.error && !enviando && (
          <p className="mt-5 flex items-center gap-2.5 rounded-xl bg-rojo-suave px-4 py-3 font-medium text-rojo-oscuro">
            <WarningCircleIcon size={22} weight="fill" className="shrink-0" />
            {estado.error}
          </p>
        )}
      </div>

      <button
        disabled={enviando}
        className="mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-rojo text-lg font-bold text-white transition-colors hover:bg-rojo-oscuro disabled:opacity-70"
      >
        {enviando && <CircleNotchIcon size={22} className="animate-spin" />}
        {enviando ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
