# E-Commerce Sales API — v1

**Base URL**: `http://localhost:3000/api/v1`

---

## Data Types

### Sale

```typescript
interface Sale {
  id: string;           // e.g. "s001"
  orderId: string;      // e.g. "ORD-1001"
  date: string;         // ISO 8601 date — "YYYY-MM-DD"
  customerId: string;   // e.g. "c1"
  product: string;      // product name
  category: string;     // "Electronics" | "Footwear" | "Fitness" | "Office"
  quantity: number;     // units sold
  unitPrice: number;    // price per unit (USD)
  total: number;        // quantity × unitPrice, rounded to 2 decimal places
  region: string;       // "North" | "South" | "East" | "West"
}
```

### Pagination

```typescript
interface Pagination {
  page: number;   // current page (1-based)
  limit: number;  // items per page
  total: number;  // total matching records
  pages: number;  // total pages
}
```

### CategorySummary

```typescript
interface CategorySummary {
  category: string;
  orders: number;
  unitsSold: number;
  revenue: number;
}
```

### RegionSummary

```typescript
interface RegionSummary {
  region: string;
  orders: number;
  unitsSold: number;
  revenue: number;
}
```

### ProductSummary

```typescript
interface ProductSummary {
  product: string;
  category: string;
  orders: number;
  unitsSold: number;
  revenue: number;
}
```

---

## Endpoints

### `GET /api/v1/sales`

Returns a paginated, filtered, and sorted list of sale records.

#### Query Parameters

| Parameter   | Type   | Default | Description |
|-------------|--------|---------|-------------|
| `category`  | string | —       | Filter by category (case-insensitive exact match) |
| `region`    | string | —       | Filter by region (case-insensitive exact match) |
| `product`   | string | —       | Filter by product name (case-insensitive substring match) |
| `startDate` | string | —       | Include sales on or after this date (`YYYY-MM-DD`) |
| `endDate`   | string | —       | Include sales on or before this date (`YYYY-MM-DD`) |
| `minTotal`  | number | —       | Minimum order total (inclusive) |
| `maxTotal`  | number | —       | Maximum order total (inclusive) |
| `sortBy`    | string | `date`  | Sort field — `date`, `total`, or `quantity` |
| `order`     | string | `asc`   | Sort direction — `asc` or `desc` |
| `page`      | number | `1`     | Page number (1-based) |
| `limit`     | number | `10`    | Items per page (max 100) |

#### Response `200 OK`

```typescript
{
  data: Sale[];
  pagination: Pagination;
}
```

#### Examples

```bash
# All sales, default pagination
curl http://localhost:3000/api/v1/sales

# Electronics in North region, sorted by total descending
curl "http://localhost:3000/api/v1/sales?category=Electronics&region=North&sortBy=total&order=desc"

# Sales between two dates, page 2
curl "http://localhost:3000/api/v1/sales?startDate=2026-01-01&endDate=2026-03-31&page=2&limit=5"

# Orders with total between $50 and $200
curl "http://localhost:3000/api/v1/sales?minTotal=50&maxTotal=200"

# Search by product name substring
curl "http://localhost:3000/api/v1/sales?product=keyboard"
```

#### Sample Response

```json
{
  "data": [
    {
      "id": "s001",
      "orderId": "ORD-1001",
      "date": "2026-01-05",
      "customerId": "c1",
      "product": "Wireless Headphones",
      "category": "Electronics",
      "quantity": 2,
      "unitPrice": 79.99,
      "total": 159.98,
      "region": "North"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "pages": 1
  }
}
```

---

### `GET /api/v1/sales/:id`

Returns a single sale record by its ID.

#### Path Parameters

| Parameter | Type   | Description |
|-----------|--------|-------------|
| `id`      | string | Sale ID (e.g. `s001`) |

#### Response `200 OK`

```typescript
Sale
```

#### Response `404 Not Found`

```json
{ "error": "Sale not found" }
```

#### Examples

```bash
# Fetch sale s001
curl http://localhost:3000/api/v1/sales/s001

# Fetch a non-existent sale
curl http://localhost:3000/api/v1/sales/s999
```

#### Sample Response

```json
{
  "id": "s008",
  "orderId": "ORD-1008",
  "date": "2026-03-15",
  "customerId": "c6",
  "product": "Mechanical Keyboard",
  "category": "Electronics",
  "quantity": 1,
  "unitPrice": 149.99,
  "total": 149.99,
  "region": "East"
}
```

---

### `GET /api/v1/sales/summary/by-category`

Returns aggregated revenue, order count, and units sold grouped by product category, sorted by revenue descending.

> **Note**: This route must be requested before `GET /api/v1/sales/:id` in the path hierarchy — Express registers it first to avoid the `:id` parameter capturing `summary`.

#### Response `200 OK`

```typescript
CategorySummary[]
```

#### Example

```bash
curl http://localhost:3000/api/v1/sales/summary/by-category
```

#### Sample Response

```json
[
  {
    "category": "Electronics",
    "orders": 8,
    "unitsSold": 12,
    "revenue": 1219.84
  },
  {
    "category": "Footwear",
    "orders": 2,
    "unitsSold": 2,
    "revenue": 259.90
  },
  {
    "category": "Fitness",
    "orders": 4,
    "unitsSold": 14,
    "revenue": 334.83
  },
  {
    "category": "Office",
    "orders": 4,
    "unitsSold": 6,
    "revenue": 259.93
  }
]
```

---

### `GET /api/v1/sales/summary/by-region`

Returns aggregated revenue, order count, and units sold grouped by region, sorted by revenue descending.

#### Response `200 OK`

```typescript
RegionSummary[]
```

#### Example

```bash
curl http://localhost:3000/api/v1/sales/summary/by-region
```

#### Sample Response

```json
[
  {
    "region": "East",
    "orders": 4,
    "unitsSold": 7,
    "revenue": 549.93
  },
  {
    "region": "South",
    "orders": 5,
    "unitsSold": 7,
    "revenue": 549.79
  },
  {
    "region": "North",
    "orders": 5,
    "unitsSold": 8,
    "revenue": 484.91
  },
  {
    "region": "West",
    "orders": 4,
    "unitsSold": 12,
    "revenue": 489.87
  }
]
```

---

### `GET /api/v1/sales/summary/top-products`

Returns the top N products ranked by total revenue.

#### Query Parameters

| Parameter | Type   | Default | Description |
|-----------|--------|---------|-------------|
| `limit`   | number | `5`     | Number of products to return (max 20) |

#### Response `200 OK`

```typescript
ProductSummary[]
```

#### Examples

```bash
# Top 5 products (default)
curl http://localhost:3000/api/v1/sales/summary/top-products

# Top 3 products
curl "http://localhost:3000/api/v1/sales/summary/top-products?limit=3"
```

#### Sample Response

```json
[
  {
    "product": "Mechanical Keyboard",
    "category": "Electronics",
    "orders": 2,
    "unitsSold": 2,
    "revenue": 299.98
  },
  {
    "product": "Running Shoes",
    "category": "Footwear",
    "orders": 2,
    "unitsSold": 2,
    "revenue": 259.90
  },
  {
    "product": "Wireless Headphones",
    "category": "Electronics",
    "orders": 3,
    "unitsSold": 4,
    "revenue": 239.97
  },
  {
    "product": "USB-C Hub",
    "category": "Electronics",
    "orders": 2,
    "unitsSold": 5,
    "revenue": 249.95
  },
  {
    "product": "Water Bottle",
    "category": "Fitness",
    "orders": 2,
    "unitsSold": 9,
    "revenue": 224.91
  }
]
```

---

## Error Responses

All error responses use the following shape:

```typescript
{ error: string }
```

| Status | Meaning |
|--------|---------|
| `404`  | Resource not found (unknown sale ID or unregistered route) |
| `500`  | Internal server error |

---

## Root Endpoint

### `GET /`

Returns a summary of available endpoints.

```bash
curl http://localhost:3000/
```

```json
{
  "name": "E-Commerce Sales API",
  "version": "v1",
  "endpoints": [
    "GET  /api/v1/sales                    — list & filter sales",
    "GET  /api/v1/sales/:id                — single sale record",
    "GET  /api/v1/sales/summary/by-category — revenue by category",
    "GET  /api/v1/sales/summary/by-region   — revenue by region",
    "GET  /api/v1/sales/summary/top-products — top N products by revenue"
  ]
}
```
