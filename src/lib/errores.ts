// Los mensajes propios de la base (P0001 y 42501 nuestros) ya vienen en español.
export function mensajeDeError(error: { code?: string; message: string }, porDefecto: string) {
  if (error.code === "P0001") return error.message;
  if (error.code === "42501") return "No tienes permiso para hacer esto.";
  return porDefecto;
}

export const SIN_CONEXION = "No hay conexión. Vuelve a intentar en un momento.";
