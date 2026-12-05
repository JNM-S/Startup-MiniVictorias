// Pool de conexiones a PostgreSQL (Supabase). La cadena vive en DATABASE_URL, nunca en el código.
const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }, // Supabase exige SSL
  max: 3, // el plan gratuito limita las conexiones
});

// Sin esto, un corte de la base de datos tumba todo el proceso
pool.on("error", (err) => console.error("[base de datos]", err.message));

module.exports = pool;
