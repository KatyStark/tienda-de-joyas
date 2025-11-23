const express = require('express');
const router = express.Router();
const db = require('../db');

// =======================
// GET /joyas
// =======================
router.get('/', async (req, res) => {
  try {
    const { limits = 10, page = 1, order_by = "id_ASC" } = req.query;

    // order_by
    const [campo, orden] = order_by.split("_");
    const direccion = orden?.toUpperCase() === "DESC" ? "DESC" : "ASC";

    const offset = (page - 1) * limits;

    // Total de joyas
    const total = await db.query("SELECT COUNT(*) FROM inventario");
    const totalJoyas = Number(total.rows[0].count);

    // Stock total
    const stock = await db.query("SELECT SUM(stock) FROM inventario");
    const stockTotal = Number(stock.rows[0].sum);

    // Obtener joyas ordenadas y paginadas
    const query = `
      SELECT * FROM inventario
      ORDER BY ${campo} ${direccion}
      LIMIT $1 OFFSET $2
    `;

    const { rows } = await db.query(query, [limits, offset]);

    // Construcción HATEOAS
    const results = rows.map(j => ({
      name: j.nombre,
      href: `/joyas/joya/${j.id}`
    }));

    res.json({
      totalJoyas,
      stockTotal,
      results
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error en /joyas" });
  }
});

// =======================
// GET /joyas/filtros
// =======================
router.get('/filtros', async (req, res) => {
  try {
    const { precio_min, precio_max, categoria, metal } = req.query;

    const conditions = [];
    const params = [];
    let i = 1;

    if (precio_min) {
      conditions.push(`precio >= $${i++}`);
      params.push(Number(precio_min));
    }

    if (precio_max) {
      conditions.push(`precio <= $${i++}`);
      params.push(Number(precio_max));
    }

    if (categoria) {
      conditions.push(`categoria = $${i++}`);
      params.push(categoria);
    }

    if (metal) {
      conditions.push(`metal = $${i++}`);
      params.push(metal);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const sql = `SELECT * FROM inventario ${where}`;
    const result = await db.query(sql, params);

    res.json({
      total: result.rows.length,
      items: result.rows
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error en filtros" });
  }
});

module.exports = router;