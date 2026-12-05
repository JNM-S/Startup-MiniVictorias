// Reglas de un registro antes de tocar la base de datos.
const CATEGORIAS = ["Código", "Idea", "Recurso"];

function validarRegistro({ titulo, categoria, prioridad } = {}) {
  if (typeof titulo !== "string" || titulo.trim() === "") {
    return { valido: false, error: "El título es obligatorio" };
  }
  if (titulo.trim().length > 140) {
    return { valido: false, error: "El título admite máximo 140 caracteres" };
  }
  if (!CATEGORIAS.includes(categoria)) {
    return { valido: false, error: `La categoría debe ser una de: ${CATEGORIAS.join(", ")}` };
  }
  if (!Number.isInteger(prioridad) || prioridad < 1 || prioridad > 3) {
    return { valido: false, error: "La prioridad debe ser un número entero entre 1 y 3" };
  }
  return { valido: true };
}

module.exports = { validarRegistro, CATEGORIAS };
