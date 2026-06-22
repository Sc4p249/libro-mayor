// api/budget.js  ->  POST (crear o actualizar según si se manda pageId)
const {
  createPage,
  updatePageProperties,
  titleProp,
  numberProp,
} = require("./_notion");

module.exports = async function handler(req, res) {
  try {
    if (req.method === "POST") {
      const { pageId, category, limit } = req.body || {};
      if (!category || limit === undefined) {
        res.status(400).json({ error: "Faltan campos requeridos" });
        return;
      }
      if (pageId) {
        await updatePageProperties(pageId, { Límite: numberProp(limit) });
        res.status(200).json({ pageId });
        return;
      }
      const newPageId = await createPage(process.env.NOTION_DB_PRESUPUESTOS, {
        Categoría: titleProp(category),
        Límite: numberProp(limit),
      });
      res.status(200).json({ pageId: newPageId });
      return;
    }

    res.status(405).json({ error: "Método no permitido" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Error en Notion" });
  }
};
