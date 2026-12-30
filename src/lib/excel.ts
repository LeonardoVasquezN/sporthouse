import { strToU8, zipSync } from "fflate";

/** Texto, número, dinero, fecha "AAAA-MM-DD" o celda vacía. */
export type Celda = string | number | { soles: number } | { fecha: string } | null;
export type Hoja = { nombre: string; columnas: { titulo: string; ancho: number }[]; filas: Celda[][] };

const CABECERA = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const MAIN = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const PAQUETE = "http://schemas.openxmlformats.org/package/2006";
const TIPO = "application/vnd.openxmlformats-officedocument.spreadsheetml";

const escapar = (t: string) =>
  t
    // Caracteres que el XML no admite: harían que Excel no abra el archivo.
    .replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Excel guarda las fechas como días desde el 30/12/1899. */
const serial = (f: string) => Date.parse(`${f}T00:00:00Z`) / 86_400_000 + 25_569;

const letra = (i: number) => String.fromCharCode(65 + i); // hasta 26 columnas

// Estilos, en el orden de cellXfs: 0 normal, 1 título, 2 fecha, 3 soles.
const celda = (c: Celda, ref: string, estilo = 0) => {
  if (c === null) return "";
  // Como texto: un nombre que empiece con "=" nunca se vuelve fórmula.
  if (typeof c === "string")
    return `<c r="${ref}" s="${estilo}" t="inlineStr"><is><t xml:space="preserve">${escapar(c)}</t></is></c>`;
  if (typeof c === "number") return `<c r="${ref}"><v>${c}</v></c>`;
  return "fecha" in c ? `<c r="${ref}" s="2"><v>${serial(c.fecha)}</v></c>` : `<c r="${ref}" s="3"><v>${c.soles}</v></c>`;
};

const hojaXml = ({ columnas, filas }: Hoja) => {
  const fila = (celdas: Celda[], n: number, estilo?: number) =>
    `<row r="${n}">${celdas.map((c, i) => celda(c, `${letra(i)}${n}`, estilo)).join("")}</row>`;
  return (
    `${CABECERA}<worksheet xmlns="${MAIN}">` +
    `<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>` +
    `<cols>${columnas.map((c, i) => `<col min="${i + 1}" max="${i + 1}" width="${c.ancho}" customWidth="1"/>`).join("")}</cols>` +
    `<sheetData>${fila(columnas.map((c) => c.titulo), 1, 1)}${filas.map((f, i) => fila(f, i + 2)).join("")}</sheetData>` +
    `<autoFilter ref="A1:${letra(columnas.length - 1)}${filas.length + 1}"/></worksheet>`
  );
};

const ESTILOS =
  `${CABECERA}<styleSheet xmlns="${MAIN}">` +
  `<numFmts count="2"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/><numFmt numFmtId="165" formatCode="&quot;S/ &quot;#,##0.00"/></numFmts>` +
  `<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>` +
  `<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>` +
  `<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>` +
  `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
  `<cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>` +
  `<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>` +
  `<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>` +
  `<xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs></styleSheet>`;

/** Arma un .xlsx en este mismo equipo, sin mandar los datos a ningún lado. */
export function crearExcel(hojas: Hoja[]) {
  const archivos: Record<string, string> = {
    "[Content_Types].xml":
      `${CABECERA}<Types xmlns="${PAQUETE}/content-types">` +
      `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
      `<Default Extension="xml" ContentType="application/xml"/>` +
      `<Override PartName="/xl/workbook.xml" ContentType="${TIPO}.sheet.main+xml"/>` +
      `<Override PartName="/xl/styles.xml" ContentType="${TIPO}.styles+xml"/>` +
      hojas.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${TIPO}.worksheet+xml"/>`).join("") +
      `</Types>`,
    "_rels/.rels":
      `${CABECERA}<Relationships xmlns="${PAQUETE}/relationships">` +
      `<Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml":
      `${CABECERA}<workbook xmlns="${MAIN}" xmlns:r="${REL}"><sheets>` +
      hojas.map((h, i) => `<sheet name="${escapar(h.nombre)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("") +
      `</sheets></workbook>`,
    "xl/_rels/workbook.xml.rels":
      `${CABECERA}<Relationships xmlns="${PAQUETE}/relationships">` +
      hojas.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${REL}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("") +
      `<Relationship Id="rId${hojas.length + 1}" Type="${REL}/styles" Target="styles.xml"/></Relationships>`,
    "xl/styles.xml": ESTILOS,
  };
  hojas.forEach((h, i) => (archivos[`xl/worksheets/sheet${i + 1}.xml`] = hojaXml(h)));
  const zip = zipSync(Object.fromEntries(Object.entries(archivos).map(([ruta, xml]) => [ruta, strToU8(xml)])));
  return new Blob([zip], { type: `${TIPO}.sheet` });
}
