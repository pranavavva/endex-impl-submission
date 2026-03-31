import { NavLink } from "react-router-dom";

export default function Nav() {
  const linkStyle = ({ isActive }) => ({
    padding: "8px 16px",
    textDecoration: "none",
    fontWeight: isActive ? "bold" : "normal",
    color: isActive ? "#000" : "#666",
    borderBottom: isActive ? "2px solid #000" : "2px solid transparent",
  });

  return (
    <nav style={{ padding: "12px 40px", fontFamily: "sans-serif", borderBottom: "1px solid #ccc", display: "flex", gap: 8 }}>
      <NavLink to="/customer" style={linkStyle}>Customer</NavLink>
      <NavLink to="/driver" style={linkStyle}>Driver</NavLink>
      <NavLink to="/restaurant" style={linkStyle}>Restaurant</NavLink>
    </nav>
  );
}
