import { Link } from "react-router-dom";

export default function Nav() {
  return (
    <nav style={{ padding: "12px 40px", fontFamily: "sans-serif", borderBottom: "1px solid #ccc", display: "flex", gap: 20 }}>
      <Link to="/">Home</Link>
      <Link to="/customer">Customer</Link>
      <Link to="/worker">Worker</Link>
      <Link to="/db">Database</Link>
    </nav>
  );
}
