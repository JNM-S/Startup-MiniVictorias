// Quick Capture · frontend sin frameworks.
// Dirección de la API: window.API_URL (config.js, generado por build.js desde la variable API_URL de Vercel)
// o, si no existe, el mismo origen de la página.
//
const API_URL = (window.API_URL || window.location.origin).replace(/\/+$/, "");

const $ = (id) => document.getElementById(id);
const ICONOS = { "Código": "💻", Idea: "💡", Recurso: "📚" };
const NIVELES = { 1: "Baja", 2: "Media", 3: "Alta" };
const formatoFecha = new Intl.DateTimeFormat("es", { dateStyle: "medium", timeStyle: "short" });

function luz(id, estado) {
  $(id).dataset.estado = estado;
}

function mensaje(texto, tipo = "") {
  $("mensaje").textContent = texto;
  $("mensaje").className = `mensaje ${tipo}`;
}

async function revisarSalud() {
  try {
    const r = await fetch(`${API_URL}/salud`);
    const datos = await r.json(); // /salud responde JSON incluso con error 500
    luz("luz-api", "ok"); // la API contestó
    luz("luz-db", r.ok && datos.baseDeDatos === "conectada" ? "ok" : "error");
  } catch {
    luz("luz-api", "error");
    luz("luz-db", "error");
  }
}

// Se arma con textContent para que un título con HTML nunca se ejecute (XSS)
function tarjeta({ titulo, categoria, prioridad, creado_en }) {
  const li = document.createElement("li");
  li.className = "captura";
  li.dataset.categoria = categoria;

  const h3 = document.createElement("h3");
  h3.textContent = titulo;

  const meta = document.createElement("div");
  meta.className = "meta";

  const cat = document.createElement("span");
  cat.className = "chip categoria";
  cat.textContent = `${ICONOS[categoria] || ""} ${categoria}`;

  const prio = document.createElement("span");
  prio.className = `chip prioridad-${prioridad}`;
  prio.textContent = `${"🔥".repeat(prioridad)} ${NIVELES[prioridad] || prioridad}`;

  const fecha = document.createElement("time");
  fecha.className = "fecha";
  fecha.dateTime = creado_en;
  fecha.textContent = formatoFecha.format(new Date(creado_en));

  meta.append(cat, prio, fecha);
  li.append(h3, meta);
  return li;
}

async function cargarRegistros() {
  const lista = $("lista");
  try {
    const r = await fetch(`${API_URL}/api/registros`);
    if (!r.ok) throw new Error((await r.json()).error || `Error ${r.status}`);
    const registros = await r.json();
    $("total").textContent = `(${registros.length})`;
    if (!registros.length) {
      lista.innerHTML = '<li class="vacio">Aún no hay capturas. ¡Anota tu primera victoria!</li>';
      return;
    }
    lista.replaceChildren(...registros.map(tarjeta));
  } catch (err) {
    $("total").textContent = "";
    lista.replaceChildren();
    const li = document.createElement("li");
    li.className = "vacio";
    li.textContent = `No se pudieron cargar las capturas: ${err.message}`;
    lista.append(li);
  }
}

async function enviar(evento) {
  evento.preventDefault();
  const form = evento.target;
  const datos = {
    titulo: form.titulo.value.trim(),
    categoria: form.categoria.value,
    prioridad: Number(form.prioridad.value),
  };

  if (!datos.titulo) {
    mensaje("Escribe un título antes de capturar", "error");
    form.titulo.focus();
    return;
  }

  $("boton").disabled = true;
  mensaje("Guardando…");
  try {
    const r = await fetch(`${API_URL}/api/registros`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
    const cuerpo = await r.json();
    if (!r.ok) throw new Error(cuerpo.error || `Error ${r.status}`);
    form.titulo.value = "";
    $("contador").textContent = "0/140";
    mensaje("¡Capturado! 🎉", "ok");
    await cargarRegistros();
  } catch (err) {
    mensaje(err.message === "Failed to fetch" ? "No hay conexión con la API" : err.message, "error");
  } finally {
    $("boton").disabled = false;
  }
}

window.onload = () => {
  luz("luz-web", "ok"); // si este código corre, la web cargó
  $("formulario").addEventListener("submit", enviar);
  $("titulo").addEventListener("input", (e) => {
    $("contador").textContent = `${e.target.value.length}/140`;
  });
  revisarSalud();
  cargarRegistros();
};
