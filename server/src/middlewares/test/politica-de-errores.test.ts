import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const RAIZ_SERVIDOR = join(__dirname, "..", "..");

function archivosDeControlador(dir: string): string[] {
  return readdirSync(dir).flatMap((entrada) => {
    const ruta = join(dir, entrada);
    if (statSync(ruta).isDirectory()) return archivosDeControlador(ruta);
    return ruta.endsWith(".controller.ts") ? [ruta] : [];
  });
}

describe("política de errores de la API", () => {
  it("ningún controlador devuelve el texto crudo de un error", () => {
    const fugas = archivosDeControlador(join(RAIZ_SERVIDOR, "modules")).filter(
      (ruta) => {
        const codigo = readFileSync(ruta, "utf8").replace(/\s+/g, " ");
        return /message:\s*(err|error)\.message/.test(codigo);
      },
    );

    expect(fugas.map((ruta) => relative(RAIZ_SERVIDOR, ruta))).toEqual([]);
  });

  it("ninguna respuesta de error incluye la traza de pila", () => {
    const fugas = archivosDeControlador(join(RAIZ_SERVIDOR, "modules")).filter(
      (ruta) => {
        const codigo = readFileSync(ruta, "utf8").replace(/\s+/g, " ");
        return /stack:\s*(err|error)\.stack/.test(codigo);
      },
    );

    expect(fugas.map((ruta) => relative(RAIZ_SERVIDOR, ruta))).toEqual([]);
  });
});
