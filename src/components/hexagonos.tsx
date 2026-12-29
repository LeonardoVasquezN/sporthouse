// Líneas de hexágonos de la cabecera. Medidas tomadas de /diseno:
// lado de 46 px y algunos bordes ausentes para que no parezca una malla.
const LADO = 46;
const ALTO = LADO * Math.sqrt(3);

function trazar(ancho: number, alto: number) {
  const vistos = new Set<string>();
  let d = "";
  let n = 0;
  for (let col = 0; col * LADO * 1.5 - LADO < ancho; col++) {
    for (let fila = -1; (fila - 1) * ALTO < alto; fila++) {
      const cx = ancho - 22 - col * LADO * 1.5;
      const cy = fila * ALTO + (col % 2 ? 0 : ALTO / 2);
      const p = Array.from({ length: 6 }, (_, i) => {
        const a = (Math.PI / 3) * i;
        return `${(cx + LADO * Math.cos(a)).toFixed(1)} ${(cy + LADO * Math.sin(a)).toFixed(1)}`;
      });
      for (let i = 0; i < 6; i++) {
        const [a, b] = [p[i], p[(i + 1) % 6]];
        const clave = [a, b].sort().join();
        if (vistos.has(clave)) continue;
        vistos.add(clave);
        if ((n++ * 7) % 10 < 3) continue; // borde ausente
        d += `M${a}L${b}`;
      }
    }
  }
  return d;
}

const CABECERA = trazar(390, 330);
const ALTA = trazar(390, 1100);
const LATERAL = trazar(230, 1200);

// "alta" es para paneles que ocupan toda la altura en computadora.
export function Hexagonos({ tipo = "cabecera" }: { tipo?: "cabecera" | "alta" | "lateral" }) {
  const lateral = tipo === "lateral";
  const [d, alto] = { cabecera: [CABECERA, 330], alta: [ALTA, 1100], lateral: [LATERAL, 1200] }[tipo] as [string, number];
  const mascara = lateral
    ? "linear-gradient(to bottom, rgb(0 0 0 / .18), rgb(0 0 0 / .18) 45%, rgb(0 0 0 / .7) 75%, rgb(0 0 0 / .15))"
    : "linear-gradient(to left, rgb(0 0 0 / .75), rgb(0 0 0 / .4) 40%, transparent 75%)";
  return (
    <svg
      aria-hidden
      width={lateral ? 230 : 390}
      height={alto}
      className="pointer-events-none absolute top-0 right-0 max-w-none"
      style={{ maskImage: mascara, WebkitMaskImage: mascara }}
      fill="none"
      stroke="#fff"
      strokeLinecap="round"
    >
      <path d={d} strokeWidth="9" opacity=".09" />
      <path d={d} strokeWidth="2" opacity=".8" />
    </svg>
  );
}
