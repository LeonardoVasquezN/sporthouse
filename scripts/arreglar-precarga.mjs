// Next compilado en Windows guarda los archivos de precarga en carpetas
// (__next.x/caja/__PAGE__.txt), pero la app los pide con puntos
// (__next.x.caja.__PAGE__.txt). En Linux ya salen bien y esto no hace nada.
import { existsSync } from "node:fs";
import { readdir, rename, rm } from "node:fs/promises";
import { join, relative, sep } from "node:path";

const carpetas = (await readdir("out", { recursive: true, withFileTypes: true }))
  .filter((e) => e.isDirectory() && e.name.startsWith("__next."))
  .map((e) => ({ padre: e.parentPath, ruta: join(e.parentPath, e.name) }));

let n = 0;
for (const { padre, ruta } of carpetas) {
  if (!existsSync(ruta)) continue;
  for (const e of await readdir(ruta, { recursive: true, withFileTypes: true })) {
    if (!e.isFile()) continue;
    const viejo = join(e.parentPath, e.name);
    await rename(viejo, join(padre, relative(padre, viejo).split(sep).join(".")));
    n++;
  }
  await rm(ruta, { recursive: true });
}
if (n) console.log(`Archivos de precarga corregidos: ${n}`);
