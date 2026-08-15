/* Mete toda la aplicación (JavaScript y CSS) dentro de un único
   unico/index.html que se abre con doble clic, sin servidor.
   Lo tengo por si el día de la entrega falla `npm run dev`.

       npm run empaquetar

   Uso la API de Vite en lugar de la línea de comandos porque necesito
   el formato "iife": un archivo suelto, sin imports, que el navegador
   pueda ejecutar aunque la página venga de file://. */

import { build } from "vite";
import react from "@vitejs/plugin-react";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const destino = resolve(raiz, "unico");

const resultado = await build({
  configFile: false,
  root: raiz,
  plugins: [react()],
  logLevel: "warn",
  build: {
    write: false,          // no escribe nada: me quedo yo con el resultado
    cssCodeSplit: false,   // un solo archivo de estilos
    rollupOptions: {
      input: resolve(raiz, "src/main.jsx"),
      output: { format: "iife", inlineDynamicImports: true }
    }
  }
});

// build() devuelve un array cuando hay varias salidas; aquí solo hay una
const salida = Array.isArray(resultado) ? resultado[0].output : resultado.output;

const js = salida.find((pieza) => pieza.type === "chunk").code;
const css = salida.find((pieza) => pieza.fileName.endsWith(".css"))?.source ?? "";

const html = `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Pokédex de Ricardo · Nivel 3</title>
    <style>${css}</style>
  </head>
  <body>
    <div id="raiz"></div>
    <script>${js}</script>
  </body>
</html>
`;

await mkdir(destino, { recursive: true });
await writeFile(resolve(destino, "index.html"), html, "utf8");

console.log("Listo → unico/index.html");
