export default function Cargando() {
  return (
    <div role="status" aria-label="Cargando">
      <div className="h-[150px] bg-carbon px-[22px] pt-[calc(34px+env(safe-area-inset-top))] lg:h-[86px] lg:bg-white lg:px-9">
        <div className="h-8 w-40 animate-pulse rounded-lg bg-white/15 lg:bg-avatar" />
      </div>
      <div className="px-5 pt-6 lg:px-9">
        {[62, 48, 55, 44, 58].map((ancho, i) => (
          <div key={i} className="flex animate-pulse items-center gap-3 border-b border-linea py-2.5">
            <div className="hexagono h-12 w-11 bg-avatar" />
            <div className="flex-1 space-y-2">
              <div className="h-4 rounded bg-avatar" style={{ width: `${ancho}%`, maxWidth: 260 }} />
              <div className="h-3 rounded bg-suave" style={{ width: `${ancho - 14}%`, maxWidth: 200 }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
