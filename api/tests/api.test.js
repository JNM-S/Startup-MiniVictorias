// Pruebas de validación: no necesitan base de datos, por eso corren en segundos en GitHub Actions.
const { validarRegistro } = require("../src/validar");

const bueno = { titulo: "Configurar Session Pooler", categoria: "Código", prioridad: 3 };

describe("validarRegistro", () => {
  test("acepta un registro completo", () => {
    expect(validarRegistro(bueno)).toEqual({ valido: true });
  });

  test.each(["Código", "Idea", "Recurso"])("acepta la categoría %s", (categoria) => {
    expect(validarRegistro({ ...bueno, categoria }).valido).toBe(true);
  });

  test.each([1, 2, 3])("acepta la prioridad %i", (prioridad) => {
    expect(validarRegistro({ ...bueno, prioridad }).valido).toBe(true);
  });

  test("acepta un título de exactamente 140 caracteres", () => {
    expect(validarRegistro({ ...bueno, titulo: "a".repeat(140) }).valido).toBe(true);
  });

  test.each([
    ["título vacío", { titulo: "" }],
    ["título solo espacios", { titulo: "   " }],
    ["título ausente", { titulo: undefined }],
    ["título que no es texto", { titulo: 42 }],
    ["título de 141 caracteres", { titulo: "a".repeat(141) }],
    ["categoría inventada", { categoria: "Meme" }],
    ["categoría ausente", { categoria: undefined }],
    ["prioridad 0", { prioridad: 0 }],
    ["prioridad 4", { prioridad: 4 }],
    ["prioridad decimal", { prioridad: 2.5 }],
    ["prioridad como texto", { prioridad: "2" }],
    ["prioridad ausente", { prioridad: undefined }],
  ])("rechaza %s", (_, cambio) => {
    const r = validarRegistro({ ...bueno, ...cambio });
    expect(r.valido).toBe(false);
    expect(typeof r.error).toBe("string");
  });

  test("rechaza un cuerpo vacío sin lanzar error", () => {
    expect(validarRegistro().valido).toBe(false);
  });
});
