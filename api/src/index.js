// Quick Capture API
//   GET  /salud           ¿la API llega a la base de datos?
//   GET  /api/registros   todas las capturas, la más reciente primero
//   POST /api/registros   guarda una captura validada
// Variables de entorno: DATABASE_URL, CORS_ORIGIN, VARIANTE, PORT (la pone Render)
require("dotenv").config({ quiet: true });

const express = require("express");
const cors = require("cors");
const pool = require("./db");
const { validarRegistro } = require("./validar");

const app = express();
app.use(express.json());

// "https://x.vercel.app/" y "https://x.vercel.app" son el mismo origen: quitamos la barra final
const origen = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((o) => o.trim().replace(/\/+$/, ""))
  : "*";
app.use(cors({ origin: origen }));

app.get("/salud", async (req, res) => {
  const variante = process.env.VARIANTE || "quick-capture";
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, variante, baseDeDatos: "conectada" });
  } catch (err) {
    console.error("[salud]", err.message);
    res.status(500).json({ ok: false, variante, baseDeDatos: "desconectada" });
  }
});

app.get("/api/registros", async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, titulo, categoria, prioridad, creado_en FROM registros ORDER BY creado_en DESC, id DESC"
    );
    res.json(rows);
  } catch (err) {
    console.error("[registros]", err.message);
    res.status(500).json({ error: "No se pudieron leer los registros" });
  }
});

app.post("/api/registros", async (req, res) => {
  const { titulo, categoria, prioridad } = req.body ?? {};
  const resultado = validarRegistro({ titulo, categoria, prioridad });
  if (!resultado.valido) return res.status(400).json({ error: resultado.error });

  try {
    const { rows } = await pool.query(
      "INSERT INTO registros (titulo, categoria, prioridad) VALUES ($1, $2, $3) RETURNING id, titulo, categoria, prioridad, creado_en",
      [titulo.trim(), categoria, prioridad]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error("[registros]", err.message);
    res.status(500).json({ error: "No se pudo guardar el registro" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Quick Capture API escuchando en el puerto ${PORT}`));
