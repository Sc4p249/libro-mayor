// api/transaction.js  ->  POST /api/transaction (crear), DELETE /api/transaction (eliminar)
const {
  createPage,
  archivePage,
  titleProp,
  selectProp,
  numberProp,
  dateProp,
} = require("./_notion");

module.exports = async function handler(req, res) {
  try {
    if (req.method === "POST") {
      const { type, amount, date, category, description } = req.body || {};
      if (!type || !amount || !date || !category) {
        res.status(400).json({ error: "Faltan campos requeridos" });
        return;
      }
      const pageId = await createPage(process.env.NOTION_DB_MOVIMIENTOS, {
        Descripción: titleProp(description || category),
        Tipo: selectProp(type === "ingreso" ? "Ingreso" : "Gasto"),
        Categoría: selectProp(category),
        Monto: numberProp(amount),
        Fecha: dateProp(date),
      });
      res.status(200).json({ pageId });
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
