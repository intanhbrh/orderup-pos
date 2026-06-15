import { useState, useEffect } from "react";
import axios from "axios";

const API = "http://localhost:3001/api";

export default function App() {
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState([]);
  const [tableNo, setTableNo] = useState(1);
  const [orders, setOrders] = useState([]);
  const [suggestion, setSuggestion] = useState("");
  const [view, setView] = useState("pos");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get(`${API}/menu`).then(r => setMenu(r.data));
    axios.get(`${API}/orders`).then(r => setOrders(r.data));
  }, []);

  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) return prev.map(i => i.id === item.id ? {...i, quantity: i.quantity + 1} : i);
      return [...prev, {...item, quantity: 1}];
    });
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(i => i.id !== id));
  };

  const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const placeOrder = async () => {
    if (cart.length === 0) return alert("Cart is empty!");
    setLoading(true);
    try {
      await axios.post(`${API}/orders`, { table_number: tableNo, items: cart, total });
      const suggest = await axios.post(`${API}/ai/suggest`, { items: cart });
      setSuggestion(suggest.data.suggestion);
      setCart([]);
      const updated = await axios.get(`${API}/orders`);
      setOrders(updated.data);
    } catch (err) {
      alert("Something went wrong!");
    }
    setLoading(false);
  };

  const updateStatus = async (id, status) => {
    await axios.patch(`${API}/orders/${id}/status`, { status });
    const updated = await axios.get(`${API}/orders`);
    setOrders(updated.data);
  };

  return (
    <div style={{ fontFamily: "sans-serif", padding: 24, maxWidth: 960, margin: "0 auto" }}>
      <h1 style={{ color: "#4f46e5" }}>☕ OrderUp POS</h1>

      {/* Nav */}
      <div style={{ marginBottom: 20 }}>
        <button onClick={() => setView("pos")}
          style={{ marginRight: 8, padding: "8px 20px", background: view === "pos" ? "#4f46e5" : "#e5e7eb", color: view === "pos" ? "white" : "black", border: "none", borderRadius: 6, cursor: "pointer", fontWeight: 600 }}>
          🧾 POS
        </button>
        <button onClick={() => setView("kitchen")}
          style={{ padding: "8px 20px", background: view === "kitchen" ? "#4f46e5" : "#e5e7eb", color: view === "kitchen" ? "white" : "black", border: "none", borderRadius: 6, cursor: "pointer", fontWeight: 600 }}>
          👨‍🍳 Kitchen
        </button>
      </div>

      {/* POS VIEW */}
      {view === "pos" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>

          {/* Menu */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
              <h2 style={{ margin: 0 }}>Menu</h2>
              <label>Table:
                <input type="number" value={tableNo} onChange={e => setTableNo(e.target.value)}
                  style={{ width: 50, marginLeft: 8, padding: 4, borderRadius: 4, border: "1px solid #d1d5db" }}/>
              </label>
            </div>

            {/* Food */}
            <h3 style={{ color: "#6b7280" }}>🍽 Food</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16 }}>
              {menu.filter(i => i.category === "food").map(item => (
                <div key={item.id} onClick={() => addToCart(item)}
                  style={{ padding: 12, border: "1px solid #e5e7eb", borderRadius: 8, cursor: "pointer", background: "#f9fafb", transition: "all 0.2s" }}
                  onMouseOver={e => e.currentTarget.style.background = "#ede9fe"}
                  onMouseOut={e => e.currentTarget.style.background = "#f9fafb"}>
                  <div style={{ fontWeight: 600 }}>{item.name}</div>
                  <div style={{ color: "#6b7280", fontSize: 14 }}>RM {Number(item.price).toFixed(2)}</div>
                </div>
              ))}
            </div>

            {/* Drinks */}
            <h3 style={{ color: "#6b7280" }}>🥤 Drinks</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {menu.filter(i => i.category === "drinks").map(item => (
                <div key={item.id} onClick={() => addToCart(item)}
                  style={{ padding: 12, border: "1px solid #e5e7eb", borderRadius: 8, cursor: "pointer", background: "#f9fafb" }}
                  onMouseOver={e => e.currentTarget.style.background = "#ede9fe"}
                  onMouseOut={e => e.currentTarget.style.background = "#f9fafb"}>
                  <div style={{ fontWeight: 600 }}>{item.name}</div>
                  <div style={{ color: "#6b7280", fontSize: 14 }}>RM {Number(item.price).toFixed(2)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Cart */}
          <div>
            <h2>🛒 Order — Table {tableNo}</h2>
            {cart.length === 0 && <p style={{ color: "#9ca3af" }}>Tap items to add to order</p>}
            {cart.map(item => (
              <div key={item.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #f3f4f6" }}>
                <span>{item.name} x{item.quantity}</span>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontWeight: 600 }}>RM {(item.price * item.quantity).toFixed(2)}</span>
                  <button onClick={() => removeFromCart(item.id)}
                    style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontSize: 16 }}>✕</button>
                </div>
              </div>
            ))}

            {cart.length > 0 && (
              <div style={{ marginTop: 12, fontWeight: 700, fontSize: 18 }}>
                Total: RM {total.toFixed(2)}
              </div>
            )}

            <button onClick={placeOrder} disabled={loading}
              style={{ marginTop: 16, width: "100%", padding: 14, background: loading ? "#a5b4fc" : "#4f46e5", color: "white", border: "none", borderRadius: 8, fontSize: 16, cursor: "pointer", fontWeight: 600 }}>
              {loading ? "Placing order..." : "✅ Place Order"}
            </button>

            {suggestion && (
              <div style={{ marginTop: 16, padding: 14, background: "#eff6ff", borderRadius: 8, borderLeft: "4px solid #4f46e5" }}>
                <strong>🤖 AI Suggestion:</strong>
                <p style={{ margin: "6px 0 0", color: "#1e40af" }}>{suggestion}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* KITCHEN VIEW */}
      {view === "kitchen" && (
        <div>
          <h2>👨‍🍳 Kitchen Orders</h2>
          {orders.length === 0 && <p style={{ color: "#9ca3af" }}>No orders yet</p>}
          {orders.map(order => (
            <div key={order.id} style={{ padding: 16, border: "1px solid #e5e7eb", borderRadius: 8, marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <strong>Table {order.table_number} — Order #{order.id}</strong>
                <span style={{ padding: "4px 12px", borderRadius: 12, fontSize: 13, fontWeight: 600,
                  background: order.status === "pending" ? "#fef3c7" : order.status === "preparing" ? "#dbeafe" : "#d1fae5",
                  color: order.status === "pending" ? "#92400e" : order.status === "preparing" ? "#1e40af" : "#065f46" }}>
                  {order.status}
                </span>
              </div>
              <div style={{ color: "#6b7280", marginTop: 4, fontSize: 14 }}>
                RM {Number(order.total).toFixed(2)} · {new Date(order.created_at).toLocaleTimeString()}
              </div>
              <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
                <button onClick={() => updateStatus(order.id, "preparing")}
                  style={{ padding: "6px 14px", background: "#dbeafe", border: "none", borderRadius: 6, cursor: "pointer", fontWeight: 600 }}>
                  🔥 Preparing
                </button>
                <button onClick={() => updateStatus(order.id, "completed")}
                  style={{ padding: "6px 14px", background: "#d1fae5", border: "none", borderRadius: 6, cursor: "pointer", fontWeight: 600 }}>
                  ✅ Completed
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}