// Crea todos los íconos a partir de diseno/icono.svg.
// Para poner el logo: reemplaza ese archivo y ejecuta "node scripts/iconos.mjs".
import { writeFile } from "node:fs/promises";
import sharp from "sharp";

const ORIGEN = "diseno/icono.svg";

/** `zoom` recorta el borde; `radio` redondea las esquinas (0 a 0.5). */
async function icono(lado, { zoom = 1, radio = 0 } = {}) {
  const total = Math.round(lado * zoom);
  const borde = Math.floor((total - lado) / 2);
  const imagen = sharp(ORIGEN, { density: 300 })
    .resize(total, total)
    .extract({ left: borde, top: borde, width: lado, height: lado })
    .ensureAlpha();
  if (radio) {
    const r = lado * radio;
    const forma = `<svg width="${lado}" height="${lado}"><rect width="${lado}" height="${lado}" rx="${r}"/></svg>`;
    imagen.composite([{ input: Buffer.from(forma), blend: "dest-in" }]);
  }
  return imagen.png({ compressionLevel: 9 }).toBuffer();
}

/** Un .ico es una lista de PNG con una cabecera pequeña. */
function ico(imagenes) {
  const cabecera = Buffer.alloc(6 + 16 * imagenes.length);
  cabecera.writeUInt16LE(1, 2);
  cabecera.writeUInt16LE(imagenes.length, 4);
  let inicio = cabecera.length;
  imagenes.forEach(({ lado, png }, i) => {
    const p = 6 + 16 * i;
    cabecera.writeUInt8(lado, p);
    cabecera.writeUInt8(lado, p + 1);
    cabecera.writeUInt16LE(1, p + 4);
    cabecera.writeUInt16LE(32, p + 6);
    cabecera.writeUInt32LE(png.length, p + 8);
    cabecera.writeUInt32LE(inicio, p + 12);
    inicio += png.length;
  });
  return Buffer.concat([cabecera, ...imagenes.map((i) => i.png)]);
}

const suelto = { zoom: 1.16, radio: 0.22 };
await writeFile("public/icono-192.png", await icono(192, suelto));
await writeFile("public/icono-512.png", await icono(512, suelto));
// Android recorta este con la forma que use cada celular: va completo.
await writeFile("public/icono-adaptable-512.png", await icono(512));
// El iPhone redondea solo y no admite transparencia.
await writeFile("src/app/apple-icon.png", await icono(180, { zoom: 1.08 }));
const lados = [16, 32, 48];
const pngs = await Promise.all(lados.map((l) => icono(l, { zoom: 1.3, radio: 0.2 })));
await writeFile("src/app/favicon.ico", ico(lados.map((lado, i) => ({ lado, png: pngs[i] }))));
console.log("Íconos creados.");
