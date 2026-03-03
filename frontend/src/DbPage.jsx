import { useState } from "react";

export default function DbPage() {
  const [tables, setTables] = useState(null);
  const [loading, setLoading] = useState(false);

  async function dumpDb() {
    setLoading(true);
    try {
      const res = await fetch("/api/db");
      const data = await res.json();
      setTables(data.tables);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: 40, fontFamily: "sans-serif" }}>
      <h1>Database</h1>
      <button onClick={dumpDb} disabled={loading}>
        {loading ? "Loading…" : "Dump DB"}
      </button>

      {tables &&
        tables.map((table) => (
          <div key={table.name} style={{ marginTop: 30 }}>
            <h2>{table.name}</h2>
            {table.rows.length === 0 ? (
              <p>No rows</p>
            ) : (
              <table
                style={{ borderCollapse: "collapse", width: "100%" }}
              >
                <thead>
                  <tr>
                    {table.columns.map((col) => (
                      <th
                        key={col}
                        style={{
                          border: "1px solid #ccc",
                          padding: "6px 12px",
                          textAlign: "left",
                          background: "#f5f5f5",
                        }}
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.rows.map((row, i) => (
                    <tr key={i}>
                      {table.columns.map((col) => (
                        <td
                          key={col}
                          style={{
                            border: "1px solid #ccc",
                            padding: "6px 12px",
                          }}
                        >
                          {String(row[col] ?? "")}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ))}
    </div>
  );
}
