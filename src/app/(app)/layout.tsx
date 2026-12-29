import { ActualizarAlVolver } from "@/components/actualizar-al-volver";
import { MenuInferior, MenuLateral } from "@/components/navegacion";
import { requerirPerfil } from "@/lib/sesion";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export default async function LayoutPrivado({ children }: { children: React.ReactNode }) {
  const perfil = await requerirPerfil();
  const supabase = await crearClienteServidor();
  // Solo es el numerito del menú: si falla, no se muestra y la app sigue.
  const { count } = await supabase
    .from("socios_estado")
    .select("id", { count: "exact", head: true })
    .eq("estado", "vencido")
    .eq("activo", true);

  return (
    <div className="lg:flex">
      <ActualizarAlVolver />
      <MenuLateral nombre={perfil.nombre} esDuena={perfil.rol === "duena"} vencidos={count ?? 0} />
      <main className="min-w-0 flex-1 lg:pb-12">
        <div className="mx-auto max-w-6xl">{children}</div>
        <MenuInferior />
      </main>
    </div>
  );
}
