import { useState, useEffect } from "react";

const API = "/api";

export default function DriverPage() {
  const DRIVER_ID = "d1";
  const [driver, setDriver] = useState(null);
  const [availableOrders, setAvailableOrders] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [allItems, setAllItems] = useState({});
  const [myOrders, setMyOrders] = useState([]);

  const fetchDriver = () => fetch(`${API}/driver/${DRIVER_ID}`).then(r => r.json()).then(setDriver);
  const fetchOrders = () => fetch(`${API}/order`).then(r => r.json()).then(orders => {
    setAvailableOrders(orders.filter(o => o.state === "awaiting_assignment"));
    setMyOrders(orders.filter(o => o.driver_id === DRIVER_ID && o.state !== "awaiting_assignment"));
  });

  useEffect(() => {
    fetchDriver();
    fetch(`${API}/restaurant`).then(r => r.json()).then(setRestaurants);
    fetchOrders();
    // Fetch all items for display
    fetch(`${API}/restaurant`).then(r => r.json()).then(async (rests) => {
      const items = {};
      for (const r of rests) {
        const ritems = await fetch(`${API}/restaurant/${r.id}/item`).then(res => res.json());
        for (const item of ritems) items[item.id] = item;
      }
      setAllItems(items);
    });
  }, []);

  const acceptOrder = async (orderId) => {
    const res = await fetch(`${API}/order/accept`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order_id: orderId, driver_id: DRIVER_ID }),
    });
    if (!res.ok) {
      const data = await res.json();
      alert(data.error);
      return;
    }
    fetchDriver();
    fetchOrders();
  };

  const completeOrder = async (orderId) => {
    await fetch(`${API}/order/complete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order_id: orderId }),
    });
    fetchDriver();
    fetchOrders();
  };

  const getRestaurantName = (id) => restaurants.find(r => r.id === id)?.name || id;
  const getItemNames = (itemsJson) => {
    const ids = JSON.parse(itemsJson);
    return ids.map(id => allItems[id]?.name || id).join(", ");
  };

  const activeOrder = myOrders.find(o => o.state === "accepted");

  if (!driver) return <div style={{ padding: 40 }}>Loading...</div>;

  return (
    <div style={{ padding: 40, fontFamily: "sans-serif", maxWidth: 900, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
        <h2 style={{ margin: 0 }}>{driver.name}</h2>
        <span style={{ fontSize: 20, fontWeight: "bold" }}>Balance: ${driver.balance.toFixed(2)}</span>
      </div>

      {/* Active delivery */}
      {activeOrder && (
        <div style={{ padding: 16, border: "2px solid #4CAF50", borderRadius: 8, marginBottom: 24, background: "#f0fff0" }}>
          <h3 style={{ margin: "0 0 8px" }}>Active Delivery</h3>
          <div><strong>Restaurant:</strong> {getRestaurantName(activeOrder.restaurant_id)}</div>
          <div><strong>Items:</strong> {getItemNames(activeOrder.items)}</div>
          <div><strong>Your fee:</strong> ${activeOrder.delivery_fee.toFixed(2)}</div>
          <button onClick={() => completeOrder(activeOrder.id)}
            style={{ marginTop: 12, padding: "8px 20px", background: "#4CAF50", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}>
            Mark Delivered
          </button>
        </div>
      )}

      {/* Available orders */}
      <h3>Available Orders</h3>
      {availableOrders.length === 0 ? <p>No orders awaiting pickup.</p> : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {availableOrders.map(o => (
            <div key={o.id} style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
              <div><strong>Restaurant:</strong> {getRestaurantName(o.restaurant_id)}</div>
              <div><strong>Items:</strong> {getItemNames(o.items)}</div>
              <div><strong>Delivery fee:</strong> ${o.delivery_fee.toFixed(2)}</div>
              <button onClick={() => acceptOrder(o.id)} disabled={!!activeOrder}
                style={{ marginTop: 8, padding: "6px 16px", cursor: activeOrder ? "not-allowed" : "pointer" }}>
                {activeOrder ? "Complete current delivery first" : "Accept"}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Past deliveries */}
      <h3 style={{ marginTop: 32 }}>Past Deliveries</h3>
      {myOrders.filter(o => o.state === "delivered" || o.state === "cancelled").length === 0 ? <p>No past deliveries.</p> : (
        <table style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              {["Date", "Restaurant", "Items", "Fee", "Status"].map(h => (
                <th key={h} style={{ border: "1px solid #ddd", padding: "6px 10px", textAlign: "left", background: "#f9f9f9" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {myOrders.filter(o => o.state === "delivered" || o.state === "cancelled").map(o => (
              <tr key={o.id}>
                <td style={{ border: "1px solid #ddd", padding: "6px 10px" }}>{new Date(o.created_at).toLocaleString()}</td>
                <td style={{ border: "1px solid #ddd", padding: "6px 10px" }}>{getRestaurantName(o.restaurant_id)}</td>
                <td style={{ border: "1px solid #ddd", padding: "6px 10px" }}>{getItemNames(o.items)}</td>
                <td style={{ border: "1px solid #ddd", padding: "6px 10px" }}>${o.delivery_fee.toFixed(2)}</td>
                <td style={{ border: "1px solid #ddd", padding: "6px 10px" }}>{o.state}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
