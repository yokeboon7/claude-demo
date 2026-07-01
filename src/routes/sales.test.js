const request = require("supertest");
const app = require("../server");

describe("GET /", () => {
  it("returns API info with endpoints list", async () => {
    const res = await request(app).get("/");
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("name", "E-Commerce Sales API");
    expect(res.body).toHaveProperty("version", "v1");
    expect(Array.isArray(res.body.endpoints)).toBe(true);
    expect(res.body.endpoints.length).toBeGreaterThan(0);
  });
});

describe("GET /api/v1/sales", () => {
  it("returns paginated sales with default page/limit", async () => {
    const res = await request(app).get("/api/v1/sales");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.pagination).toMatchObject({ page: 1, limit: 10 });
    expect(res.body.pagination.total).toBe(18);
    expect(res.body.data.length).toBe(10);
  });

  it("paginates to page 2", async () => {
    const res = await request(app).get("/api/v1/sales?page=2");
    expect(res.status).toBe(200);
    expect(res.body.pagination.page).toBe(2);
    expect(res.body.data.length).toBe(8);
  });

  it("respects custom limit", async () => {
    const res = await request(app).get("/api/v1/sales?limit=5");
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(5);
    expect(res.body.pagination.limit).toBe(5);
    expect(res.body.pagination.pages).toBe(4);
  });

  it("clamps limit to max 100", async () => {
    const res = await request(app).get("/api/v1/sales?limit=999");
    expect(res.body.pagination.limit).toBe(100);
  });

  it("falls back to default limit for limit=0 (falsy parseInt)", async () => {
    // parseInt('0') || 10 === 10, so 0 is treated as unset
    const res = await request(app).get("/api/v1/sales?limit=0");
    expect(res.body.pagination.limit).toBe(10);
  });

  it("clamps page to min 1 for invalid page param", async () => {
    const res = await request(app).get("/api/v1/sales?page=0");
    expect(res.body.pagination.page).toBe(1);
  });

  it("returns empty data for out-of-range page", async () => {
    const res = await request(app).get("/api/v1/sales?page=999");
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });

  describe("filtering", () => {
    it("filters by category (case-insensitive)", async () => {
      const res = await request(app).get("/api/v1/sales?category=electronics");
      expect(res.status).toBe(200);
      res.body.data.forEach(s => expect(s.category).toBe("Electronics"));
      expect(res.body.pagination.total).toBeGreaterThan(0);
    });

    it("filters by region (case-insensitive)", async () => {
      const res = await request(app).get("/api/v1/sales?region=north");
      expect(res.status).toBe(200);
      res.body.data.forEach(s => expect(s.region).toBe("North"));
    });

    it("filters by product partial match (case-insensitive)", async () => {
      const res = await request(app).get("/api/v1/sales?product=headphones");
      expect(res.status).toBe(200);
      res.body.data.forEach(s =>
        expect(s.product.toLowerCase()).toContain("headphones")
      );
    });

    it("filters by startDate", async () => {
      const res = await request(app).get("/api/v1/sales?startDate=2026-04-01");
      expect(res.status).toBe(200);
      res.body.data.forEach(s => expect(s.date >= "2026-04-01").toBe(true));
    });

    it("filters by endDate", async () => {
      const res = await request(app).get("/api/v1/sales?endDate=2026-01-31");
      expect(res.status).toBe(200);
      res.body.data.forEach(s => expect(s.date <= "2026-01-31").toBe(true));
    });

    it("filters by date range", async () => {
      const res = await request(app).get(
        "/api/v1/sales?startDate=2026-02-01&endDate=2026-02-28"
      );
      expect(res.status).toBe(200);
      res.body.data.forEach(s => {
        expect(s.date >= "2026-02-01").toBe(true);
        expect(s.date <= "2026-02-28").toBe(true);
      });
    });

    it("filters by minTotal", async () => {
      const res = await request(app).get("/api/v1/sales?minTotal=200&limit=50");
      expect(res.status).toBe(200);
      res.body.data.forEach(s => expect(s.total).toBeGreaterThanOrEqual(200));
    });

    it("filters by maxTotal", async () => {
      const res = await request(app).get("/api/v1/sales?maxTotal=100&limit=50");
      expect(res.status).toBe(200);
      res.body.data.forEach(s => expect(s.total).toBeLessThanOrEqual(100));
    });

    it("filters by minTotal and maxTotal together", async () => {
      const res = await request(app).get(
        "/api/v1/sales?minTotal=50&maxTotal=200&limit=50"
      );
      expect(res.status).toBe(200);
      res.body.data.forEach(s => {
        expect(s.total).toBeGreaterThanOrEqual(50);
        expect(s.total).toBeLessThanOrEqual(200);
      });
    });

    it("returns empty data for non-matching filter", async () => {
      const res = await request(app).get("/api/v1/sales?category=nonexistent");
      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
      expect(res.body.pagination.total).toBe(0);
    });

    it("combines multiple filters", async () => {
      const res = await request(app).get(
        "/api/v1/sales?category=Electronics&region=East&limit=50"
      );
      expect(res.status).toBe(200);
      res.body.data.forEach(s => {
        expect(s.category).toBe("Electronics");
        expect(s.region).toBe("East");
      });
    });
  });

  describe("sorting", () => {
    it("sorts by date ascending by default", async () => {
      const res = await request(app).get("/api/v1/sales?limit=18");
      expect(res.status).toBe(200);
      const dates = res.body.data.map(s => s.date);
      expect(dates).toEqual([...dates].sort());
    });

    it("sorts by date descending", async () => {
      const res = await request(app).get(
        "/api/v1/sales?sortBy=date&order=desc&limit=18"
      );
      expect(res.status).toBe(200);
      const dates = res.body.data.map(s => s.date);
      expect(dates).toEqual([...dates].sort().reverse());
    });

    it("sorts by total descending", async () => {
      const res = await request(app).get(
        "/api/v1/sales?sortBy=total&order=desc&limit=18"
      );
      expect(res.status).toBe(200);
      const totals = res.body.data.map(s => s.total);
      for (let i = 1; i < totals.length; i++) {
        expect(totals[i - 1]).toBeGreaterThanOrEqual(totals[i]);
      }
    });

    it("sorts by quantity ascending", async () => {
      const res = await request(app).get(
        "/api/v1/sales?sortBy=quantity&order=asc&limit=18"
      );
      expect(res.status).toBe(200);
      const quantities = res.body.data.map(s => s.quantity);
      for (let i = 1; i < quantities.length; i++) {
        expect(quantities[i - 1]).toBeLessThanOrEqual(quantities[i]);
      }
    });

    it("falls back to date sort for invalid sortBy value", async () => {
      const res1 = await request(app).get("/api/v1/sales?sortBy=invalid&limit=18");
      const res2 = await request(app).get("/api/v1/sales?limit=18");
      expect(res1.body.data.map(s => s.id)).toEqual(
        res2.body.data.map(s => s.id)
      );
    });
  });
});

describe("GET /api/v1/sales/:id", () => {
  it("returns a sale by valid ID", async () => {
    const res = await request(app).get("/api/v1/sales/s001");
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      id: "s001",
      product: "Wireless Headphones",
      category: "Electronics",
    });
  });

  it("returns computed total field", async () => {
    const res = await request(app).get("/api/v1/sales/s001");
    expect(res.body.total).toBeCloseTo(2 * 79.99, 2);
  });

  it("returns 404 for non-existent ID", async () => {
    const res = await request(app).get("/api/v1/sales/doesnotexist");
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty("error", "Sale not found");
  });
});

describe("GET /api/v1/sales/summary/by-category", () => {
  it("returns one entry per category", async () => {
    const res = await request(app).get("/api/v1/sales/summary/by-category");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    const categories = res.body.map(c => c.category);
    expect(new Set(categories).size).toBe(categories.length);
  });

  it("includes required fields for each category", async () => {
    const res = await request(app).get("/api/v1/sales/summary/by-category");
    res.body.forEach(c => {
      expect(c).toHaveProperty("category");
      expect(c).toHaveProperty("orders");
      expect(c).toHaveProperty("unitsSold");
      expect(c).toHaveProperty("revenue");
    });
  });

  it("sorted by revenue descending", async () => {
    const res = await request(app).get("/api/v1/sales/summary/by-category");
    const revenues = res.body.map(c => c.revenue);
    for (let i = 1; i < revenues.length; i++) {
      expect(revenues[i - 1]).toBeGreaterThanOrEqual(revenues[i]);
    }
  });

  it("Electronics category has correct order count", async () => {
    const res = await request(app).get("/api/v1/sales/summary/by-category");
    const elec = res.body.find(c => c.category === "Electronics");
    expect(elec).toBeDefined();
    expect(elec.orders).toBe(8);
  });

  it("category revenue values are rounded to 2 decimal places", async () => {
    const res = await request(app).get("/api/v1/sales/summary/by-category");
    res.body.forEach(c => {
      expect(c.revenue).toBe(parseFloat(c.revenue.toFixed(2)));
    });
  });
});

describe("GET /api/v1/sales/summary/by-region", () => {
  it("returns one entry per region", async () => {
    const res = await request(app).get("/api/v1/sales/summary/by-region");
    expect(res.status).toBe(200);
    const regions = res.body.map(r => r.region);
    expect(new Set(regions).size).toBe(regions.length);
  });

  it("includes required fields for each region", async () => {
    const res = await request(app).get("/api/v1/sales/summary/by-region");
    res.body.forEach(r => {
      expect(r).toHaveProperty("region");
      expect(r).toHaveProperty("orders");
      expect(r).toHaveProperty("unitsSold");
      expect(r).toHaveProperty("revenue");
    });
  });

  it("sorted by revenue descending", async () => {
    const res = await request(app).get("/api/v1/sales/summary/by-region");
    const revenues = res.body.map(r => r.revenue);
    for (let i = 1; i < revenues.length; i++) {
      expect(revenues[i - 1]).toBeGreaterThanOrEqual(revenues[i]);
    }
  });

  it("covers all four regions", async () => {
    const res = await request(app).get("/api/v1/sales/summary/by-region");
    const regions = res.body.map(r => r.region).sort();
    expect(regions).toEqual(["East", "North", "South", "West"]);
  });
});

describe("GET /api/v1/sales/summary/top-products", () => {
  it("returns 5 products by default", async () => {
    const res = await request(app).get("/api/v1/sales/summary/top-products");
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(5);
  });

  it("respects limit param", async () => {
    const res = await request(app).get(
      "/api/v1/sales/summary/top-products?limit=3"
    );
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(3);
  });

  it("clamps limit to max 20", async () => {
    const res = await request(app).get(
      "/api/v1/sales/summary/top-products?limit=99"
    );
    expect(res.status).toBe(200);
    expect(res.body.length).toBeLessThanOrEqual(20);
  });

  it("falls back to default limit for limit=0 (falsy parseInt)", async () => {
    // parseInt('0') || 5 === 5, so 0 is treated as unset
    const res = await request(app).get(
      "/api/v1/sales/summary/top-products?limit=0"
    );
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(5);
  });

  it("includes required fields", async () => {
    const res = await request(app).get("/api/v1/sales/summary/top-products");
    res.body.forEach(p => {
      expect(p).toHaveProperty("product");
      expect(p).toHaveProperty("category");
      expect(p).toHaveProperty("orders");
      expect(p).toHaveProperty("unitsSold");
      expect(p).toHaveProperty("revenue");
    });
  });

  it("sorted by revenue descending", async () => {
    const res = await request(app).get(
      "/api/v1/sales/summary/top-products?limit=20"
    );
    const revenues = res.body.map(p => p.revenue);
    for (let i = 1; i < revenues.length; i++) {
      expect(revenues[i - 1]).toBeGreaterThanOrEqual(revenues[i]);
    }
  });

  it("top product is Mechanical Keyboard", async () => {
    const res = await request(app).get("/api/v1/sales/summary/top-products");
    expect(res.body[0].product).toBe("Mechanical Keyboard");
  });
});

describe("404 handler", () => {
  it("returns 404 for unknown routes", async () => {
    const res = await request(app).get("/unknown/route");
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty("error", "Not found");
  });
});
