import { MenuInferior, MenuLateral } from "@/components/navegacion";
import { requerirPerfil } from "@/lib/sesion";

export default async function LayoutPrivado({ children }: { children: React.ReactNode }) {
  const perfil = await requerirPerfil();
  return (
    <div className="lg:flex">
      <MenuLateral nombre={perfil.nombre} />
      <main className="min-w-0 flex-1 pb-[calc(100px+env(safe-area-inset-bottom))] lg:pb-10">{children}</main>
      <MenuInferior />
    </div>
  );
}
