import { useState } from "react";

export default function NumberPage({ role }) {
  const [number, setNumber] = useState(null);
  const [loading, setLoading] = useState(false);

  async function generate() {
    setLoading(true);
    try {
      const res = await fetch("/api/generate", { method: "POST" });
      const data = await res.json();
      setNumber(data.number);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: 40, fontFamily: "sans-serif" }}>
      <h1>{role}</h1>
      <p style={{ fontSize: 48 }}>{number ?? "—"}</p>
      <button onClick={generate} disabled={loading}>
        {loading ? "Loading…" : "Generate Number"}
      </button>
    </div>
  );
}
