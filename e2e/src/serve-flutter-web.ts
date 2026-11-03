/**
 * Servidor estático del build web de Flutter (`mobile/build/web`).
 *
 * ¿Por qué propio? `flutter run -d web-server` sirve en modo debug (renderiza lento y
 * se ve borroso en el video) y `npx serve` exige red. Este archivo no tiene
 * dependencias y fija los MIME que Chrome exige para `.wasm` (CanvasKit) y `.js`.
 *
 * La app NO necesita --dart-define: lib/core/network/api_config.dart:12-13 resuelve
 * `http://localhost:3000/api` cuando kIsWeb, y server/src/app.ts:26-40 abre CORS para
 * cualquier origen localhost:* mientras NODE_ENV=development.
 *
 *   npm run flutter:serve            # http://localhost:5000
 *   FLUTTER_WEB_PORT=8080 npm run flutter:serve
 */
import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PUERTO = Number(process.env.FLUTTER_WEB_PORT ?? 5000);
const RAIZ = resolve(
  process.env.FLUTTER_WEB_DIR ??
    join(fileURLToPath(import.meta.url), "../../..", "mobile/build/web"),
);

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".wasm": "application/wasm",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".odttf": "font/odttf",
  ".bin": "application/octet-stream",
  ".har": "application/json",
};

if (!existsSync(join(RAIZ, "flutter_bootstrap.js"))) {
  console.error(
    `No hay build en ${RAIZ}\n` +
      "  cd mobile && flutter build web   (sin --web-renderer: se eliminó en Flutter 3.29+)",
  );
  process.exit(1);
}

createServer((req, res) => {
  const ruta = decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname);
  /* Flutter Web navega por rutas internas ("/home"); cualquier cosa sin extensión
     debe devolver index.html para que el bootstrap vuelva a arrancar. */
  const candidato = join(RAIZ, ruta === "/" ? "index.html" : normalize(ruta));
  const esArchivo = existeArchivo(candidato);
  const objetivo = esArchivo ? candidato : join(RAIZ, "index.html");

  if (!objetivo.startsWith(RAIZ) || !existeArchivo(objetivo)) {
    res.writeHead(404).end("no existe");
    return;
  }
  res.writeHead(200, {
    "Content-Type": MIME[extname(objetivo)] ?? "application/octet-stream",
    /* El defensor recarga el build a menudo: nada de caché. */
    "Cache-Control": "no-store",
  });
  createReadStream(objetivo).pipe(res);
}).listen(PUERTO, "127.0.0.1", () => {
  console.log(`Flutter Web servido en http://localhost:${PUERTO}  (raiz ${RAIZ})`);
  console.log("Playwright lo engancha con MOBILE_WEB_URL=http://localhost:" + PUERTO);
});

function existeArchivo(p: string): boolean {
  try {
    return statSync(p).isFile();
  } catch {
    return false;
  }
}
