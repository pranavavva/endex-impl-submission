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

db.exec(`
  CREATE TABLE IF NOT EXISTS generated_numbers (
    call_id TEXT PRIMARY KEY,
    number REAL NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  )
`);

// Single API endpoint — generate a random number and store it
app.post("/api/generate", (req, res) => {
  const callId = uuidv4();
  const number = Math.round(Math.random() * 1000);

  const stmt = db.prepare(
    "INSERT INTO generated_numbers (call_id, number) VALUES (?, ?)"
  );
  stmt.run(callId, number);

  res.json({ callId, number });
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
        : db.prepare(`PRAGMA table_info("${name}")`).all().map((c) => c.name);
    return { name, columns, rows };
  });

  res.json({ tables });
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
