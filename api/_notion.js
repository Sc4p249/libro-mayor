// api/_notion.js
// Funciones compartidas para hablar con la API REST de Notion.
// El token NUNCA se expone al navegador: vive solo en la variable de entorno NOTION_TOKEN.

const NOTION_VERSION = "2022-06-28";
const BASE = "https://api.notion.com/v1";

function headers() {
  if (!process.env.NOTION_TOKEN) {
    throw new Error("Falta la variable de entorno NOTION_TOKEN en Vercel.");
  }
  return {
    Authorization: "Bearer " + process.env.NOTION_TOKEN,
    "Notion-Version": NOTION_VERSION,
    "Content-Type": "application/json",
  };
}

async function notionRequest(path, options) {
  const resp = await fetch(BASE + path, {
    method: options.method || "GET",
    headers: headers(),
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await resp.json();
  if (!resp.ok) {
    const msg = (data && data.message) || ("Notion respondió " + resp.status);
    throw new Error(msg);
  }
  return data;
}

async function queryDatabase(databaseId) {
  let results = [];
  let cursor = undefined;
  do {
    const data = await notionRequest("/databases/" + databaseId + "/query", {
      method: "POST",
      body: cursor ? { start_cursor: cursor } : {},
    });
    results = results.concat(data.results);
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);
  return results;
}

async function createPage(databaseId, properties) {
  const data = await notionRequest("/pages", {
    method: "POST",
    body: { parent: { database_id: databaseId }, properties: properties },
  });
  return data.id;
}

async function updatePageProperties(pageId, properties) {
  await notionRequest("/pages/" + pageId, {
    method: "PATCH",
    body: { properties: properties },
  });
  return true;
}

// Notion no permite borrar páginas por API: se archivan (equivalente a "mover a la papelera").
async function archivePage(pageId) {
  await notionRequest("/pages/" + pageId, {
    method: "PATCH",
    body: { archived: true },
  });
  return true;
}

// ---- helpers para leer/escribir valores de propiedades ----
function getTitle(props, key) {
  const p = props[key];
  if (!p || !p.title || !p.title.length) return "";
  return p.title.map((t) => t.plain_text).join("");
}
function getSelect(props, key) {
  const p = props[key];
  return p && p.select ? p.select.name : "";
}
function getNumber(props, key) {
  const p = props[key];
  return p && typeof p.number === "number" ? p.number : 0;
}
function getDate(props, key) {
  const p = props[key];
  return p && p.date && p.date.start ? p.date.start.slice(0, 10) : "";
}

function titleProp(text) {
  return { title: [{ text: { content: String(text || "") } }] };
}
function selectProp(name) {
  return { select: { name: String(name) } };
}
function numberProp(n) {
  return { number: Number(n) || 0 };
}
function dateProp(isoDate) {
  return { date: { start: isoDate } };
}

module.exports = {
  queryDatabase,
  createPage,
  updatePageProperties,
  archivePage,
  getTitle,
  getSelect,
  getNumber,
  getDate,
  titleProp,
  selectProp,
  numberProp,
  dateProp,
};
