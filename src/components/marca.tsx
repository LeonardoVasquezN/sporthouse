export function Marca({ className = "text-2xl" }: { className?: string }) {
  return (
    <span className={`font-titulo font-bold text-white ${className}`}>
      Sport House <span className="text-rojo-marca">Gym</span>
    </span>
  );
}
