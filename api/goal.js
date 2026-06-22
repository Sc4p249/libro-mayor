// api/goal.js  ->  POST (crear), PATCH (actualizar "Actual"), DELETE (eliminar)
const {
  createPage,
  updatePageProperties,
  archivePage,
  titleProp,
  numberProp,
} = require("./_notion");

module.exports = async function handler(req, res) {
  try {
    if (req.method === "POST") {
      const { name, target } = req.body || {};
      if (!name || !target) {
        res.status(400).json({ error: "Faltan campos requeridos" });
        return;
      }
      const pageId = await createPage(process.env.NOTION_DB_METAS, {
        Nombre: titleProp(name),
        Meta: numberProp(target),
        Actual: numberProp(0),
      });
      res.status(200).json({ pageId });
      return;
    }

    if (req.method === "PATCH") {
      const { pageId, current } = req.body || {};
      if (!pageId || current === undefined) {
        res.status(400).json({ error: "Faltan campos requeridos" });
        return;
      }
      await updatePageProperties(pageId, { Actual: numberProp(current) });
      res.status(200).json({ ok: true });
      return;
    }

    if (req.method === "DELETE") {
      const { pageId } = req.body || {};
      if (!pageId) {
        res.status(400).json({ error: "Falta pageId" });
        return;
      }
      await archivePage(pageId);
      res.status(200).json({ ok: true });
      return;
    }

    res.status(405).json({ error: "Método no permitido" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || "Error en Notion" });
  }
};
