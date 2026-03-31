import express from "express";
import cors from "cors";
import Database from "better-sqlite3";
import { v4 as uuidv4 } from "uuid";

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Initialize SQLite database
const db = new Database("data.db");
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(
  "CREATE TABLE IF NOT EXISTS customer (id TEXT PRIMARY KEY, name TEXT NOT NULL, balance REAL NOT NULL DEFAULT 0.0);",
);

db.exec(
  "CREATE TABLE IF NOT EXISTS driver (id TEXT PRIMARY KEY, name TEXT NOT NULL, balance REAL NOT NULL DEFAULT 0.0);",
);

db.exec(`CREATE TABLE IF NOT EXISTS restaurant (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  photo_url TEXT,
  metadata TEXT NOT NULL DEFAULT '',
  balance REAL NOT NULL DEFAULT 0.0
);`);

db.exec(`CREATE TABLE IF NOT EXISTS item (
  id TEXT PRIMARY KEY,
  restaurant_id TEXT NOT NULL,
  name TEXT NOT NULL,
  photo_url TEXT,
  price REAL NOT NULL DEFAULT 0.0,
  FOREIGN KEY(restaurant_id) REFERENCES restaurant(id)
);`);

// INFO: state is one of
// awaiting_assignment
// accepted
// cancelled
// delivered
db.exec(`CREATE TABLE IF NOT EXISTS food_order (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL,
  driver_id TEXT,
  restaurant_id TEXT NOT NULL,
  items TEXT NOT NULL DEFAULT '[]',
  food_price REAL NOT NULL DEFAULT 0.0,
  delivery_fee REAL NOT NULL DEFAULT 0.0,
  created_at TEXT DEFAULT (datetime('now')),
  state TEXT NOT NULL DEFAULT 'awaiting_assignment',
  FOREIGN KEY(customer_id) REFERENCES customer(id),
  FOREIGN KEY(driver_id) REFERENCES driver(id),
  FOREIGN KEY(restaurant_id) REFERENCES restaurant(id)
);`);

// Seed data
const seedRestaurants = [
  {
    id: "r1",
    name: "Burger Palace",
    photo_url:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400",
    metadata: "burgers,american,fast-food",
  },
  {
    id: "r2",
    name: "Sushi House",
    photo_url:
      "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400",
    metadata: "sushi,japanese,seafood",
  },
  {
    id: "r3",
    name: "Pizza Planet",
    photo_url:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400",
    metadata: "pizza,italian",
  },
  {
    id: "r4",
    name: "Taco Fiesta",
    photo_url:
      "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400",
    metadata: "tacos,mexican",
  },
  {
    id: "r5",
    name: "Pho Real",
    photo_url:
      "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=400",
    metadata: "pho,vietnamese,noodles",
  },
];

const insertRestaurant = db.prepare(
  "INSERT OR IGNORE INTO restaurant (id, name, photo_url, metadata) VALUES (?, ?, ?, ?)",
);
for (const r of seedRestaurants) {
  insertRestaurant.run(r.id, r.name, r.photo_url, r.metadata);
}

const seedItems = [
  { id: "i1", restaurant_id: "r1", name: "Classic Burger", photo_url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", price: 9.99 },
  { id: "i2", restaurant_id: "r1", name: "Cheese Fries", photo_url: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400", price: 4.99 },
  { id: "i3", restaurant_id: "r2", name: "Salmon Roll", photo_url: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400", price: 12.99 },
  { id: "i4", restaurant_id: "r2", name: "Miso Soup", photo_url: "https://images.unsplash.com/photo-1607301405390-d831c242f59b?w=400", price: 3.99 },
  { id: "i5", restaurant_id: "r3", name: "Margherita Pizza", photo_url: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", price: 11.99 },
  { id: "i6", restaurant_id: "r3", name: "Garlic Knots", photo_url: "https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?w=400", price: 5.99 },
  { id: "i7", restaurant_id: "r4", name: "Carne Asada Taco", photo_url: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", price: 3.49 },
  { id: "i8", restaurant_id: "r4", name: "Churros", photo_url: "https://images.unsplash.com/photo-1624371414361-e670246e0a49?w=400", price: 4.49 },
  { id: "i9", restaurant_id: "r5", name: "Beef Pho", photo_url: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=400", price: 10.99 },
  { id: "i10", restaurant_id: "r5", name: "Spring Rolls", photo_url: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400", price: 5.49 },
];

const insertItem = db.prepare(
  "INSERT OR IGNORE INTO item (id, restaurant_id, name, photo_url, price) VALUES (?, ?, ?, ?, ?)",
);
for (const i of seedItems) {
  insertItem.run(i.id, i.restaurant_id, i.name, i.photo_url, i.price);
}

const insertCustomer = db.prepare(
  "INSERT OR IGNORE INTO customer (id, name, balance) VALUES (?, ?, ?)",
);
insertCustomer.run("c1", "Alice Johnson", 100.0);

const insertDriver = db.prepare(
  "INSERT OR IGNORE INTO driver (id, name, balance) VALUES (?, ?, ?)",
);
insertDriver.run("d1", "Bob Smith", 0.0);

/*
  *
  *
/restaurant
    - GET (list)
    - GET<id> (get one)
/customer
    - GET (list)
    - GET<id> (get one)
/order
    - GET (list)
        - accept url query params
            for filtering by cust/rest/driver
    - GET<id> (get one)
/order/submit
    - POST (cust places order)
/order/cancel
    - POST (cust cancels order)
/order/accept
    - POST (driver accepts order)
/order/complete
    - POST (driver has successfully delivered)

  *
  * */

// --- Restaurant routes ---

app.get("/api/restaurant", (req, res) => {
  const rows = db.prepare("SELECT * FROM restaurant").all();
  res.json(rows);
});

app.get("/api/restaurant/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM restaurant WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Restaurant not found" });
  res.json(row);
});

// --- Item routes ---

app.get("/api/restaurant/:id/item", (req, res) => {
  const rows = db.prepare("SELECT * FROM item WHERE restaurant_id = ?").all(req.params.id);
  res.json(rows);
});

// --- Customer routes ---

app.get("/api/customer", (req, res) => {
  const rows = db.prepare("SELECT * FROM customer").all();
  res.json(rows);
});

app.get("/api/customer/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM customer WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Customer not found" });
  res.json(row);
});

// --- Order routes ---

app.get("/api/order", (req, res) => {
  const { customer_id, restaurant_id, driver_id } = req.query;
  let sql = "SELECT * FROM food_order WHERE 1=1";
  const params = [];
  if (customer_id) { sql += " AND customer_id = ?"; params.push(customer_id); }
  if (restaurant_id) { sql += " AND restaurant_id = ?"; params.push(restaurant_id); }
  if (driver_id) { sql += " AND driver_id = ?"; params.push(driver_id); }
  const rows = db.prepare(sql).all(...params);
  res.json(rows);
});

app.get("/api/order/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM food_order WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Order not found" });
  res.json(row);
});

// --- Order action routes ---

app.post("/api/order/submit", (req, res) => {
  const { customer_id, restaurant_id, items } = req.body;
  if (!customer_id || !restaurant_id || !items || !items.length) {
    return res.status(400).json({ error: "customer_id, restaurant_id, and items are required" });
  }

  const uniqueItems = [...new Set(items)];
  const placeholders = uniqueItems.map(() => "?").join(",");
  const itemRows = db.prepare(`SELECT * FROM item WHERE id IN (${placeholders}) AND restaurant_id = ?`).all(...uniqueItems, restaurant_id);

  if (itemRows.length !== uniqueItems.length) {
    return res.status(400).json({ error: "One or more items not found for this restaurant" });
  }

  const itemMap = Object.fromEntries(itemRows.map(i => [i.id, i]));
  const food_price = items.reduce((sum, id) => sum + itemMap[id].price, 0);
  const delivery_fee = Math.round(food_price * 0.15 * 100) / 100;
  const total = food_price + delivery_fee;

  const customer = db.prepare("SELECT * FROM customer WHERE id = ?").get(customer_id);
  if (!customer) return res.status(404).json({ error: "Customer not found" });
  if (customer.balance < total) {
    return res.status(400).json({ error: "Insufficient balance" });
  }

  db.prepare("UPDATE customer SET balance = balance - ? WHERE id = ?").run(total, customer_id);

  const id = uuidv4();

  db.prepare(
    "INSERT INTO food_order (id, customer_id, driver_id, restaurant_id, items, food_price, delivery_fee) VALUES (?, ?, ?, ?, ?, ?, ?)",
  ).run(id, customer_id, null, restaurant_id, JSON.stringify(items), food_price, delivery_fee);

  const order = db.prepare("SELECT * FROM food_order WHERE id = ?").get(id);
  res.status(201).json(order);
});

app.post("/api/order/cancel", (req, res) => {
  const { order_id } = req.body;
  if (!order_id) return res.status(400).json({ error: "order_id is required" });

  const order = db.prepare("SELECT * FROM food_order WHERE id = ?").get(order_id);
  if (!order) return res.status(404).json({ error: "Order not found" });
  if (order.state !== "awaiting_assignment" && order.state !== "accepted") {
    return res.status(400).json({ error: "Can only cancel awaiting or accepted orders" });
  }

  if (order.state === "awaiting_assignment") {
    // Full refund to customer
    const total = order.food_price + order.delivery_fee;
    db.prepare("UPDATE customer SET balance = balance + ? WHERE id = ?").run(total, order.customer_id);
  } else if (order.state === "accepted") {
    // No refund — pay restaurant and driver
    db.prepare("UPDATE restaurant SET balance = balance + ? WHERE id = ?").run(order.food_price, order.restaurant_id);
    db.prepare("UPDATE driver SET balance = balance + ? WHERE id = ?").run(order.delivery_fee, order.driver_id);
  }

  db.prepare("UPDATE food_order SET state = 'cancelled' WHERE id = ?").run(order_id);
  res.json(db.prepare("SELECT * FROM food_order WHERE id = ?").get(order_id));
});

app.post("/api/order/accept", (req, res) => {
  const { order_id, driver_id } = req.body;
  if (!order_id || !driver_id) return res.status(400).json({ error: "order_id and driver_id are required" });

  const order = db.prepare("SELECT * FROM food_order WHERE id = ?").get(order_id);
  if (!order) return res.status(404).json({ error: "Order not found" });
  if (order.state !== "awaiting_assignment") {
    return res.status(400).json({ error: "Can only accept orders awaiting assignment" });
  }

  const driver = db.prepare("SELECT * FROM driver WHERE id = ?").get(driver_id);
  if (!driver) return res.status(404).json({ error: "Driver not found" });

  const activeOrder = db.prepare(
    "SELECT id FROM food_order WHERE driver_id = ? AND state = 'accepted'",
  ).get(driver_id);
  if (activeOrder) {
    return res.status(400).json({ error: "Driver already has an active order" });
  }

  db.prepare("UPDATE food_order SET state = 'accepted', driver_id = ? WHERE id = ?").run(driver_id, order_id);
  res.json(db.prepare("SELECT * FROM food_order WHERE id = ?").get(order_id));
});

app.post("/api/order/complete", (req, res) => {
  const { order_id } = req.body;
  if (!order_id) return res.status(400).json({ error: "order_id is required" });

  const order = db.prepare("SELECT * FROM food_order WHERE id = ?").get(order_id);
  if (!order) return res.status(404).json({ error: "Order not found" });
  if (order.state !== "accepted") {
    return res.status(400).json({ error: "Can only complete accepted orders" });
  }

  db.prepare("UPDATE food_order SET state = 'delivered' WHERE id = ?").run(order_id);

  // Pay restaurant and driver
  db.prepare("UPDATE restaurant SET balance = balance + ? WHERE id = ?").run(order.food_price, order.restaurant_id);
  db.prepare("UPDATE driver SET balance = balance + ? WHERE id = ?").run(order.delivery_fee, order.driver_id);

  res.json(db.prepare("SELECT * FROM food_order WHERE id = ?").get(order_id));
});

// --- Driver routes ---

app.get("/api/driver", (req, res) => {
  const rows = db.prepare("SELECT * FROM driver").all();
  res.json(rows);
});

app.get("/api/driver/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM driver WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Driver not found" });
  res.json(row);
});

// --- Balance routes ---

app.post("/api/customer/:id/add-balance", (req, res) => {
  const row = db.prepare("SELECT * FROM customer WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Customer not found" });
  db.prepare("UPDATE customer SET balance = balance + 10 WHERE id = ?").run(req.params.id);
  res.json(db.prepare("SELECT * FROM customer WHERE id = ?").get(req.params.id));
});

// Dump all tables and their rows
app.get("/api/db", (req, res) => {
  const tableNames = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
    .all()
    .map((r) => r.name);

  const tables = tableNames.map((name) => {
    const rows = db.prepare(`SELECT * FROM "${name}"`).all();
    const columns =
      rows.length > 0
        ? Object.keys(rows[0])
        : db
            .prepare(`PRAGMA table_info("${name}")`)
            .all()
            .map((c) => c.name);
    return { name, columns, rows };
  });

  res.json({ tables });
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
