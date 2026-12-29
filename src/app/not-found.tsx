import Link from "next/link";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/ssr";
import { BORDE, Vacio } from "@/components/ui";

export default function NoEncontrado() {
  return (
    <div className="pt-[12vh]">
      <Vacio icono={<MagnifyingGlassIcon size={28} />} titulo="No encontramos lo que buscas">
        <Link href="/socios" className={`${BORDE} mt-4`}>
          Ver socios
        </Link>
      </Vacio>
    </div>
  );
}
