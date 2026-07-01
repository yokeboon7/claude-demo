const sales = [
  { id: "s001", orderId: "ORD-1001", date: "2026-01-05", customerId: "c1", product: "Wireless Headphones", category: "Electronics", quantity: 2, unitPrice: 79.99, region: "North" },
  { id: "s002", orderId: "ORD-1002", date: "2026-01-12", customerId: "c2", product: "Running Shoes", category: "Footwear", quantity: 1, unitPrice: 129.95, region: "South" },
  { id: "s003", orderId: "ORD-1003", date: "2026-01-20", customerId: "c3", product: "Yoga Mat", category: "Fitness", quantity: 3, unitPrice: 34.99, region: "West" },
  { id: "s004", orderId: "ORD-1004", date: "2026-02-03", customerId: "c4", product: "Bluetooth Speaker", category: "Electronics", quantity: 1, unitPrice: 59.99, region: "East" },
  { id: "s005", orderId: "ORD-1005", date: "2026-02-14", customerId: "c1", product: "Laptop Stand", category: "Office", quantity: 2, unitPrice: 44.99, region: "North" },
  { id: "s006", orderId: "ORD-1006", date: "2026-02-28", customerId: "c5", product: "Wireless Headphones", category: "Electronics", quantity: 1, unitPrice: 79.99, region: "South" },
  { id: "s007", orderId: "ORD-1007", date: "2026-03-07", customerId: "c2", product: "Water Bottle", category: "Fitness", quantity: 4, unitPrice: 24.99, region: "West" },
  { id: "s008", orderId: "ORD-1008", date: "2026-03-15", customerId: "c6", product: "Mechanical Keyboard", category: "Electronics", quantity: 1, unitPrice: 149.99, region: "East" },
  { id: "s009", orderId: "ORD-1009", date: "2026-03-22", customerId: "c3", product: "Desk Lamp", category: "Office", quantity: 2, unitPrice: 39.99, region: "North" },
  { id: "s010", orderId: "ORD-1010", date: "2026-04-01", customerId: "c7", product: "Running Shoes", category: "Footwear", quantity: 1, unitPrice: 129.95, region: "South" },
  { id: "s011", orderId: "ORD-1011", date: "2026-04-10", customerId: "c4", product: "Yoga Mat", category: "Fitness", quantity: 2, unitPrice: 34.99, region: "West" },
  { id: "s012", orderId: "ORD-1012", date: "2026-04-18", customerId: "c8", product: "USB-C Hub", category: "Electronics", quantity: 3, unitPrice: 49.99, region: "East" },
  { id: "s013", orderId: "ORD-1013", date: "2026-05-02", customerId: "c5", product: "Laptop Stand", category: "Office", quantity: 1, unitPrice: 44.99, region: "North" },
  { id: "s014", orderId: "ORD-1014", date: "2026-05-20", customerId: "c6", product: "Bluetooth Speaker", category: "Electronics", quantity: 2, unitPrice: 59.99, region: "South" },
  { id: "s015", orderId: "ORD-1015", date: "2026-06-08", customerId: "c9", product: "Water Bottle", category: "Fitness", quantity: 5, unitPrice: 24.99, region: "West" },
  { id: "s016", orderId: "ORD-1016", date: "2026-06-15", customerId: "c7", product: "Mechanical Keyboard", category: "Electronics", quantity: 1, unitPrice: 149.99, region: "East" },
  { id: "s017", orderId: "ORD-1017", date: "2026-06-22", customerId: "c1", product: "Desk Lamp", category: "Office", quantity: 1, unitPrice: 39.99, region: "North" },
  { id: "s018", orderId: "ORD-1018", date: "2026-06-29", customerId: "c8", product: "USB-C Hub", category: "Electronics", quantity: 2, unitPrice: 49.99, region: "South" },
];

sales.forEach(s => {
  s.total = parseFloat((s.quantity * s.unitPrice).toFixed(2));
});

module.exports = sales;
