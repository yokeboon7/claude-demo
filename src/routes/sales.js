const { Router } = require("express");
const sales = require("../data");

const router = Router();

// GET /api/v1/sales
// Query params: category, region, product, startDate, endDate, minTotal, maxTotal
// Sorting: sortBy (date|total|quantity), order (asc|desc)
// Pagination: page (1-based), limit (default 10)
router.get("/", (req, res) => {
  const { category, region, product, startDate, endDate, minTotal, maxTotal, sortBy, order, page, limit } = req.query;

  let results = [...sales];

  if (category) results = results.filter(s => s.category.toLowerCase() === category.toLowerCase());
  if (region)   results = results.filter(s => s.region.toLowerCase() === region.toLowerCase());
  if (product)  results = results.filter(s => s.product.toLowerCase().includes(product.toLowerCase()));
  if (startDate) results = results.filter(s => s.date >= startDate);
  if (endDate)   results = results.filter(s => s.date <= endDate);
  if (minTotal)  results = results.filter(s => s.total >= parseFloat(minTotal));
  if (maxTotal)  results = results.filter(s => s.total <= parseFloat(maxTotal));

  const SORTABLE = ["date", "total", "quantity"];
  const sortField = SORTABLE.includes(sortBy) ? sortBy : "date";
  const dir = order === "desc" ? -1 : 1;
  results.sort((a, b) => (a[sortField] > b[sortField] ? dir : a[sortField] < b[sortField] ? -dir : 0));

  const pageNum  = Math.max(1, parseInt(page)  || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(limit) || 10));
  const total    = results.length;
  const slice    = results.slice((pageNum - 1) * pageSize, pageNum * pageSize);

  res.json({
    data: slice,
    pagination: { page: pageNum, limit: pageSize, total, pages: Math.ceil(total / pageSize) },
  });
});

// GET /api/v1/sales/:id
router.get("/:id", (req, res) => {
  const sale = sales.find(s => s.id === req.params.id);
  if (!sale) return res.status(404).json({ error: "Sale not found" });
  res.json(sale);
});

// GET /api/v1/sales/summary/by-category
router.get("/summary/by-category", (req, res) => {
  const summary = {};
  for (const s of sales) {
    if (!summary[s.category]) summary[s.category] = { category: s.category, orders: 0, unitsSold: 0, revenue: 0 };
    summary[s.category].orders++;
    summary[s.category].unitsSold += s.quantity;
    summary[s.category].revenue   = parseFloat((summary[s.category].revenue + s.total).toFixed(2));
  }
  res.json(Object.values(summary).sort((a, b) => b.revenue - a.revenue));
});

// GET /api/v1/sales/summary/by-region
router.get("/summary/by-region", (req, res) => {
  const summary = {};
  for (const s of sales) {
    if (!summary[s.region]) summary[s.region] = { region: s.region, orders: 0, unitsSold: 0, revenue: 0 };
    summary[s.region].orders++;
    summary[s.region].unitsSold += s.quantity;
    summary[s.region].revenue   = parseFloat((summary[s.region].revenue + s.total).toFixed(2));
  }
  res.json(Object.values(summary).sort((a, b) => b.revenue - a.revenue));
});

// GET /api/v1/sales/summary/top-products?limit=5
router.get("/summary/top-products", (req, res) => {
  const n = Math.min(20, Math.max(1, parseInt(req.query.limit) || 5));
  const byProduct = {};
  for (const s of sales) {
    if (!byProduct[s.product]) byProduct[s.product] = { product: s.product, category: s.category, orders: 0, unitsSold: 0, revenue: 0 };
    byProduct[s.product].orders++;
    byProduct[s.product].unitsSold += s.quantity;
    byProduct[s.product].revenue   = parseFloat((byProduct[s.product].revenue + s.total).toFixed(2));
  }
  const ranked = Object.values(byProduct).sort((a, b) => b.revenue - a.revenue).slice(0, n);
  res.json(ranked);
});

module.exports = router;
