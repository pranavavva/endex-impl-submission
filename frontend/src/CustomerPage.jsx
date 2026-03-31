import { useState, useEffect } from "react";

const API = "/api";

export default function CustomerPage() {
  const CUSTOMER_ID = "c1";
  const [customer, setCustomer] = useState(null);
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  const fetchCustomer = () => fetch(`${API}/customer/${CUSTOMER_ID}`).then(r => r.json()).then(setCustomer);
  const fetchOrders = () => fetch(`${API}/order?customer_id=${CUSTOMER_ID}`).then(r => r.json()).then(setOrders);

  useEffect(() => {
    fetchCustomer();
    fetch(`${API}/restaurant`).then(r => r.json()).then(setRestaurants);
    fetchOrders();
  }, []);

  const selectRestaurant = async (r) => {
    setSelectedRestaurant(r);
    setCart([]);
    const items = await fetch(`${API}/restaurant/${r.id}/item`).then(res => res.json());
    setMenuItems(items);
  };

  const addToCart = (item) => setCart(prev => [...prev, item]);
  const clearCart = () => { setCart([]); setError(""); };

  const foodTotal = cart.reduce((s, i) => s + i.price, 0);
  const deliveryFee = Math.round(foodTotal * 0.15 * 100) / 100;
  const orderTotal = Math.round((foodTotal + deliveryFee) * 100) / 100;

  const placeOrder = async () => {
    setError("");
    if (!selectedRestaurant || cart.length === 0) return;
    if (orderTotal > customer.balance) {
      setError("Insufficient balance");
      return;
    }
    const res = await fetch(`${API}/order/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customer_id: CUSTOMER_ID,
        restaurant_id: selectedRestaurant.id,
        items: cart.map(i => i.id),
      }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Failed to place order");
      return;
    }
    setCart([]);
    fetchCustomer();
    fetchOrders();
  };

  const cancelOrder = async (orderId) => {
    await fetch(`${API}/order/cancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order_id: orderId }),
    });
    fetchCustomer();
    fetchOrders();
  };

  const addBalance = async () => {
    await fetch(`${API}/customer/${CUSTOMER_ID}/add-balance`, { method: "POST" });
    fetchCustomer();
  };

  if (!customer) return <div style={{ padding: 40 }}>Loading...</div>;

  return (
    <div style={{ padding: 40, fontFamily: "sans-serif", maxWidth: 900, margin: "0 auto" }}>
      {/* Balance */}
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
        <h2 style={{ margin: 0 }}>{customer.name}</h2>
        <span style={{ fontSize: 20, fontWeight: "bold" }}>${customer.balance.toFixed(2)}</span>
        <button onClick={addBalance} style={{ padding: "6px 16px", cursor: "pointer" }}>+ $10</button>
      </div>

      {/* Restaurant list */}
      {!selectedRestaurant && (
        <>
          <h3>Restaurants</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 16 }}>
            {restaurants.map(r => (
              <div key={r.id} onClick={() => selectRestaurant(r)}
                style={{ border: "1px solid #ddd", borderRadius: 8, overflow: "hidden", cursor: "pointer" }}>
                <img src={r.photo_url} alt={r.name} style={{ width: "100%", height: 120, objectFit: "cover" }} />
                <div style={{ padding: 8, fontWeight: "bold" }}>{r.name}</div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Menu */}
      {selectedRestaurant && (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <button onClick={() => { setSelectedRestaurant(null); setCart([]); }} style={{ cursor: "pointer" }}>&larr; Back</button>
            <h3 style={{ margin: 0 }}>{selectedRestaurant.name}</h3>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12 }}>
            {menuItems.map(item => (
              <div key={item.id} style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
                <img src={item.photo_url} alt={item.name} style={{ width: "100%", height: 100, objectFit: "cover", borderRadius: 4 }} />
                <div style={{ fontWeight: "bold" }}>{item.name}</div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span>${item.price.toFixed(2)}</span>
                  <button onClick={() => addToCart(item)} style={{ padding: "4px 12px", cursor: "pointer" }}>Add</button>
                </div>
              </div>
            ))}
          </div>

          {/* Cart */}
          {cart.length > 0 && (
            <div style={{ marginTop: 24, padding: 16, border: "1px solid #ddd", borderRadius: 8 }}>
              <h4 style={{ margin: "0 0 8px" }}>Cart</h4>
              {cart.map((item, idx) => (
                <div key={idx} style={{ display: "flex", justifyContent: "space-between", padding: "2px 0" }}>
                  <span>{item.name}</span>
                  <span>${item.price.toFixed(2)}</span>
                </div>
              ))}
              <hr />
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>Food</span><span>${foodTotal.toFixed(2)}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>Delivery (15%)</span><span>${deliveryFee.toFixed(2)}</span></div>
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "bold", marginTop: 4 }}><span>Total</span><span>${orderTotal.toFixed(2)}</span></div>
              {error && <div style={{ color: "red", marginTop: 8 }}>{error}</div>}
              <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                <button onClick={placeOrder} style={{ padding: "8px 20px", cursor: "pointer", background: "#000", color: "#fff", border: "none", borderRadius: 4 }}>Place Order</button>
                <button onClick={clearCart} style={{ padding: "8px 20px", cursor: "pointer" }}>Clear Cart</button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Order History */}
      <h3 style={{ marginTop: 32 }}>Orders</h3>
      {orders.length === 0 ? <p>No orders yet.</p> : (
        <table style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              {["Date", "Restaurant", "Items", "Total", "Status", ""].map(h => (
                <th key={h} style={{ border: "1px solid #ddd", padding: "6px 10px", textAlign: "left", background: "#f9f9f9" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.map(o => {
              const total = (o.food_price + o.delivery_fee).toFixed(2);
              const items = JSON.parse(o.items);
              const restaurant = restaurants.find(r => r.id === o.restaurant_id);
              return (
                <tr key={o.id}>
                  <td style={{ border: "1px solid #ddd", padding: "6px 10px" }}>{new Date(o.created_at).toLocaleString()}</td>
                  <td style={{ border: "1px solid #ddd", padding: "6px 10px" }}>{restaurant?.name || o.restaurant_id}</td>
                  <td style={{ border: "1px solid #ddd", padding: "6px 10px" }}>{items.join(", ")}</td>
                  <td style={{ border: "1px solid #ddd", padding: "6px 10px" }}>${total}</td>
                  <td style={{ border: "1px solid #ddd", padding: "6px 10px" }}>{o.state}</td>
                  <td style={{ border: "1px solid #ddd", padding: "6px 10px" }}>
                    {(o.state === "awaiting_assignment" || o.state === "accepted") && (
                      <button onClick={() => cancelOrder(o.id)} style={{ cursor: "pointer", color: "red" }}>Cancel</button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
