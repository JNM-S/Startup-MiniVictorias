// Vercel lo ejecuta en cada despliegue (npm run build):
// copia el sitio a dist/ y escribe dist/config.js con la variable de entorno API_URL.
// Un sitio estático no puede leer process.env en el navegador: por eso se inyecta aquí.
const fs = require("fs");
const path = require("path");

const destino = path.join(__dirname, "dist");
fs.rmSync(destino, { recursive: true, force: true });
fs.mkdirSync(destino);

for (const archivo of ["index.html", "styles.css", "app.js"]) {
  fs.copyFileSync(path.join(__dirname, archivo), path.join(destino, archivo));
}

const apiUrl = (process.env.API_URL || "").trim().replace(/\/+$/, "");
fs.writeFileSync(path.join(destino, "config.js"), `window.API_URL = ${JSON.stringify(apiUrl)};\n`);

console.log(apiUrl ? `Sitio listo en dist/ · API_URL = ${apiUrl}` : "[aviso] Falta API_URL: la web usará su propio origen como API.");
