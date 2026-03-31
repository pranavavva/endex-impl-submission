import { useState, useEffect } from "react";

const API = "/api";

export default function RestaurantPage() {
  const [restaurants, setRestaurants] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);

  useEffect(() => {
    fetch(`${API}/restaurant`).then(r => r.json()).then(data => {
      setRestaurants(data);
      if (data.length > 0) setSelectedId(data[0].id);
    });
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    fetch(`${API}/restaurant/${selectedId}`).then(r => r.json()).then(setRestaurant);
    fetch(`${API}/restaurant/${selectedId}/item`).then(r => r.json()).then(setMenuItems);
  }, [selectedId]);

  if (!restaurant) return <div style={{ padding: 40 }}>Loading...</div>;

  return (
    <div style={{ padding: 40, fontFamily: "sans-serif", maxWidth: 900, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
        <select value={selectedId} onChange={e => setSelectedId(e.target.value)}
          style={{ fontSize: 16, padding: "4px 8px" }}>
          {restaurants.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
        <span style={{ fontSize: 20, fontWeight: "bold" }}>Balance: ${restaurant.balance.toFixed(2)}</span>
      </div>

      <h3>Menu</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16 }}>
        {menuItems.map(item => (
          <div key={item.id} style={{ border: "1px solid #ddd", borderRadius: 8, overflow: "hidden" }}>
            <img src={item.photo_url} alt={item.name} style={{ width: "100%", height: 140, objectFit: "cover" }} />
            <div style={{ padding: 12 }}>
              <div style={{ fontWeight: "bold" }}>{item.name}</div>
              <div style={{ color: "#666" }}>${item.price.toFixed(2)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
