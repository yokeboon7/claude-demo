const express = require("express");
const salesRouter = require("./routes/sales");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    name: "E-Commerce Sales API",
    version: "v1",
    endpoints: [
      "GET  /api/v1/sales                    — list & filter sales",
      "GET  /api/v1/sales/:id                — single sale record",
      "GET  /api/v1/sales/summary/by-category — revenue by category",
      "GET  /api/v1/sales/summary/by-region   — revenue by region",
      "GET  /api/v1/sales/summary/top-products — top N products by revenue",
    ],
  });
});

// Summary routes must be registered before /:id to avoid param capture
app.use("/api/v1/sales", salesRouter);

app.use((req, res) => res.status(404).json({ error: "Not found" }));

app.use((err, req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`Sales API running on http://localhost:${PORT}`));
}

module.exports = app;
