import { Link } from "react-router-dom";

export default function HomePage() {
  return (
    <div style={{ padding: 40, fontFamily: "sans-serif" }}>
      <h1>Home</h1>
      <ul style={{ fontSize: 18, lineHeight: 2 }}>
        <li><Link to="/customer">Customer</Link></li>
        <li><Link to="/worker">Worker</Link></li>
        <li><Link to="/db">Database</Link></li>
      </ul>
    </div>
  );
}
