// api/data.js  ->  GET /api/data
const {
  queryDatabase,
  getTitle,
  getSelect,
  getNumber,
  getDate,
} = require("./_notion");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Método no permitido" });
    return;
  }
  try {
    const [movRows, metaRows, presRows] = await Promise.all([
      queryDatabase(process.env.NOTION_DB_MOVIMIENTOS),
      queryDatabase(process.env.NOTION_DB_METAS),
      queryDatabase(process.env.NOTION_DB_PRESUPUESTOS),
    ]);

    const movimientos = movRows.map((r) => ({
      id: r.id,
      Descripción: getTitle(r.properties, "Descripción"),
      Tipo: getSelect(r.properties, "Tipo"),
      Categoría: getSelect(r.properties, "Categoría"),
      Monto: getNumber(r.properties, "Monto"),
      Fecha: getDate(r.properties, "Fecha"),
    }));

    const metas = metaRows.map((r) => ({
      id: r.id,
      Nombre: getTitle(r.properties, "Nombre"),
      Meta: getNumber(r.properties, "Meta"),
      Actual: getNumber(r.properties, "Actual"),
    }));

    const presupuestos = presRows.map((r) => ({
      id: r.id,
      Categoría: getTitle(r.properties, "Categoría"),
      Límite: getNumber(r.properties, "Límite"),
    }));

    res.status(200).json({ movimientos, metas, presupuestos });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Error al leer Notion" });
  }
};
