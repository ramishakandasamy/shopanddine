import React, { useState, useEffect, useMemo, useCallback } from 'react';

const STORAGE_KEYS = {
  users: 'sd_dyn_users',
  currentUser: 'sd_dyn_current_user',
  products: 'sd_dyn_products',
  restaurants: 'sd_dyn_restaurants',
  cart: 'sd_dyn_cart',
  orders: 'sd_dyn_orders',
};

const SEED_USERS = [
  { id: 1, username: 'admin', email: 'admin@shopanddine.local', password: 'admin123', is_staff: true },
];

const SEED_PRODUCTS = [
  {
    id: 1,
    name: 'Wireless Noise-Canceling Headphones',
    category: 'Electronics',
    description: 'Over-ear Bluetooth headphones with 30-hour battery life and rich bass.',
    price: 2499,
    stock: 25,
    image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 2,
    name: 'Smart Fitness Watch',
    category: 'Electronics',
    description: 'Track heart rate, steps, sleep cycles, and notifications seamlessly.',
    price: 3199,
    stock: 18,
    image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 3,
    name: 'Organic Coffee Beans (500g)',
    category: 'Groceries',
    description: 'Medium-roast single-origin Arabica beans with smooth chocolate notes.',
    price: 549,
    stock: 60,
    image_url: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 4,
    name: 'Minimalist Leather Backpack',
    category: 'Accessories',
    description: 'Water-resistant everyday backpack with padded 15-inch laptop sleeve.',
    price: 1899,
    stock: 14,
    image_url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&q=80',
  },
];

const SEED_RESTAURANTS = [
  {
    id: 1,
    name: 'Spice Route Kitchen',
    cuisine: 'South Indian',
    address: '14 MG Road, City Center',
    rating: 4.8,
    image_url: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80',
    menu_items: [
      { id: 101, name: 'Ghee Roast Masala Dosa', description: 'Crispy fermented crepe filled with spiced potato masala.', price: 140, is_veg: true, is_available: true },
      { id: 102, name: 'Chettinad Chicken Biryani', description: 'Aromatic basmati rice slow-cooked with roasted spices.', price: 280, is_veg: false, is_available: true },
      { id: 103, name: 'Filter Coffee', description: 'Authentic brass-tumbler South Indian decoction coffee.', price: 60, is_veg: true, is_available: true },
    ],
  },
  {
    id: 2,
    name: 'Bella Napoli Pizzeria',
    cuisine: 'Italian',
    address: '88 Park Avenue, Downtown',
    rating: 4.6,
    image_url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80',
    menu_items: [
      { id: 201, name: 'Margherita Wood-Fired Pizza', description: 'San Marzano tomatoes, fresh mozzarella, and basil.', price: 320, is_veg: true, is_available: true },
      { id: 202, name: 'Truffle Mushroom Pasta', description: 'Creamy fettuccine tossed with wild mushrooms and herbs.', price: 360, is_veg: true, is_available: true },
      { id: 203, name: 'Classic Tiramisu', description: 'Espresso-soaked ladyfingers layered with mascarpone.', price: 220, is_veg: true, is_available: true },
    ],
  },
];

const loadState = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

const STYLES = `
  :root {
    --bg: #f8fafc; --surface: #ffffff; --text: #0f172a; --muted: #64748b;
    --border: #e2e8f0; --primary: #0f766e; --primary-hover: #115e59;
    --primary-soft: #ccfbf1; --danger: #dc2626; --danger-soft: #fee2e2;
    --success: #16a34a; --radius: 14px; --radius-sm: 9px;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; background: var(--bg); color: var(--text); line-height: 1.5; }
  .navbar { position: sticky; top: 0; z-index: 40; background: rgba(255,255,255,0.92); backdrop-filter: blur(10px); border-bottom: 1px solid var(--border); }
  .navbar-inner { max-width: 1180px; margin: 0 auto; padding: 0.85rem 1.25rem; display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; }
  .brand { display: flex; align-items: center; gap: 0.55rem; border: none; background: none; font-weight: 800; font-size: 1.15rem; cursor: pointer; color: var(--text); }
  .brand-icon { width: 34px; height: 34px; border-radius: 10px; background: linear-gradient(135deg, #0f766e, #14b8a6); color: #fff; display: grid; place-items: center; font-size: 0.85rem; }
  .nav-links { display: flex; align-items: center; gap: 0.45rem; flex-wrap: wrap; }
  .nav-btn { border: none; background: transparent; color: var(--muted); padding: 0.45rem 0.85rem; border-radius: 999px; font-weight: 600; font-size: 0.9rem; cursor: pointer; display: inline-flex; align-items: center; gap: 0.35rem; }
  .nav-btn:hover { background: #f1f5f9; color: var(--text); }
  .nav-btn.active { background: var(--primary-soft); color: var(--primary); }
  .badge { background: var(--primary); color: #fff; font-size: 0.72rem; font-weight: 700; min-width: 20px; height: 20px; border-radius: 999px; display: inline-grid; place-items: center; padding: 0 5px; }
  .container { max-width: 1180px; margin: 0 auto; padding: 1.5rem 1.25rem 3rem; }
  .hero { background: linear-gradient(125deg, #0f172a 0%, #0f766e 100%); color: #fff; border-radius: 18px; padding: 2rem; margin-bottom: 1.75rem; display: flex; flex-direction: column; gap: 0.9rem; }
  .hero h1 { font-size: clamp(1.5rem, 3vw, 2.2rem); font-weight: 800; line-height: 1.2; }
  .hero p { color: rgba(255,255,255,0.85); max-width: 580px; }
  .search-bar { display: flex; gap: 0.5rem; max-width: 520px; background: #fff; padding: 0.3rem; border-radius: 11px; }
  .search-bar input { flex: 1; border: none; outline: none; padding: 0.5rem 0.75rem; font-size: 0.95rem; }
  .section-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 1rem; }
  .pills { display: flex; gap: 0.4rem; flex-wrap: wrap; }
  .pill { padding: 0.35rem 0.85rem; border-radius: 999px; border: 1px solid var(--border); background: #fff; color: var(--muted); font-size: 0.84rem; font-weight: 600; cursor: pointer; }
  .pill.active { background: var(--text); color: #fff; border-color: var(--text); }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(255px, 1fr)); gap: 1.15rem; margin-bottom: 2.25rem; }
  .card { background: #fff; border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; display: flex; flex-direction: column; box-shadow: 0 2px 8px rgba(15,23,42,0.04); }
  .card-img { width: 100%; height: 165px; object-fit: cover; background: #e2e8f0; }
  .card-body { padding: 1rem; display: flex; flex-direction: column; gap: 0.4rem; flex: 1; }
  .card-desc { color: var(--muted); font-size: 0.86rem; flex: 1; }
  .card-meta { display: flex; justify-content: space-between; align-items: center; margin-top: 0.35rem; }
  .price { font-weight: 800; font-size: 1.08rem; }
  .tag { display: inline-flex; padding: 0.18rem 0.55rem; border-radius: 999px; font-size: 0.72rem; font-weight: 700; background: #f1f5f9; color: #475569; width: fit-content; }
  .tag-veg { background: #dcfce7; color: #15803d; }
  .tag-nonveg { background: #fee2e2; color: #b91c1c; }
  .tag-pending { background: #fef3c7; color: #b45309; }
  .tag-confirmed { background: #dbeafe; color: #1d4ed8; }
  .tag-delivered { background: #dcfce7; color: #15803d; }
  .tag-cancelled { background: #fee2e2; color: #b91c1c; }
  .btn { border: 1px solid transparent; border-radius: var(--radius-sm); padding: 0.55rem 1rem; font-weight: 600; font-size: 0.88rem; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 0.35rem; }
  .btn-primary { background: var(--primary); color: #fff; }
  .btn-primary:hover { background: var(--primary-hover); }
  .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
  .btn-secondary { background: #fff; border-color: var(--border); color: var(--text); }
  .btn-danger { background: var(--danger-soft); color: var(--danger); }
  .btn-sm { padding: 0.35rem 0.7rem; font-size: 0.8rem; }
  .btn-block { width: 100%; }
  .restaurant-card { background: #fff; border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; margin-bottom: 1.25rem; }
  .restaurant-header { display: flex; gap: 1rem; padding: 1.1rem; border-bottom: 1px solid var(--border); align-items: center; flex-wrap: wrap; }
  .rest-thumb { width: 100px; height: 74px; object-fit: cover; border-radius: 10px; background: #e2e8f0; }
  .menu-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(245px, 1fr)); gap: 0.85rem; padding: 1rem; background: #fafbfc; }
  .menu-card { background: #fff; border: 1px solid var(--border); border-radius: 10px; padding: 0.85rem; display: flex; flex-direction: column; gap: 0.35rem; }
  .panel { background: #fff; border: 1px solid var(--border); border-radius: var(--radius); padding: 1.25rem; }
  .auth-box { max-width: 420px; margin: 1.5rem auto; background: #fff; border: 1px solid var(--border); border-radius: 16px; padding: 1.75rem; }
  .field { display: flex; flex-direction: column; gap: 0.3rem; margin-bottom: 0.85rem; }
  .field label { font-size: 0.84rem; font-weight: 600; color: #334155; }
  .input { width: 100%; padding: 0.55rem 0.8rem; border: 1px solid var(--border); border-radius: var(--radius-sm); font-size: 0.92rem; }
  .cart-layout { display: grid; grid-template-columns: 1.6fr 1fr; gap: 1.25rem; align-items: start; }
  @media (max-width: 820px) { .cart-layout { grid-template-columns: 1fr; } }
  .cart-row { display: flex; justify-content: space-between; align-items: center; gap: 0.75rem; padding: 0.8rem 0; border-bottom: 1px solid var(--border); flex-wrap: wrap; }
  .qty { display: inline-flex; border: 1px solid var(--border); border-radius: 8px; overflow: hidden; }
  .qty button { width: 28px; height: 28px; border: none; background: #f8fafc; font-weight: 700; cursor: pointer; }
  .qty span { min-width: 28px; text-align: center; line-height: 28px; font-weight: 600; }
  .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 0.65rem; margin-bottom: 0.85rem; }
  .table-wrap { overflow-x: auto; margin-top: 1rem; }
  table { width: 100%; border-collapse: collapse; font-size: 0.88rem; }
  th, td { text-align: left; padding: 0.65rem 0.75rem; border-bottom: 1px solid var(--border); }
  th { font-size: 0.76rem; text-transform: uppercase; color: var(--muted); background: #f8fafc; }
  .empty { text-align: center; padding: 2.5rem 1rem; background: #fff; border: 1px dashed var(--border); border-radius: var(--radius); color: var(--muted); }
  .toast-wrap { position: fixed; bottom: 1.25rem; right: 1.25rem; z-index: 100; display: flex; flex-direction: column; gap: 0.45rem; }
  .toast { background: #0f172a; color: #fff; padding: 0.65rem 1rem; border-radius: 9px; font-size: 0.88rem; font-weight: 500; box-shadow: 0 10px 25px rgba(0,0,0,0.18); }
  .toast.success { background: var(--primary); }
  .toast.error { background: var(--danger); }
  .footer { text-align: center; padding: 1.25rem; color: var(--muted); font-size: 0.84rem; border-top: 1px solid var(--border); background: #fff; margin-top: auto; }
`;

export default function App() {
  const [view, setView] = useState('catalog');
  const [users, setUsers] = useState(() => loadState(STORAGE_KEYS.users, SEED_USERS));
  const [currentUser, setCurrentUser] = useState(() => loadState(STORAGE_KEYS.currentUser, null));
  const [products, setProducts] = useState(() => loadState(STORAGE_KEYS.products, SEED_PRODUCTS));
  const [restaurants, setRestaurants] = useState(() => loadState(STORAGE_KEYS.restaurants, SEED_RESTAURANTS));
  const [cart, setCart] = useState(() => loadState(STORAGE_KEYS.cart, []));
  const [orders, setOrders] = useState(() => loadState(STORAGE_KEYS.orders, []));
  const [toasts, setToasts] = useState([]);

  useEffect(() => localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users)), [users]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(currentUser)), [currentUser]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products)), [products]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.restaurants, JSON.stringify(restaurants)), [restaurants]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders)), [orders]);

  const notify = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 2800);
  }, []);

  const cartCount = useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);

  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.key === item.key);
      if (existing) {
        return prev.map((i) => (i.key === item.key ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    notify(`Added "${item.item_name}" to cart`, 'success');
  };

  const updateQty = (key, delta) => {
    setCart((prev) =>
      prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + delta } : i)).filter((i) => i.quantity > 0)
    );
  };

  const removeFromCart = (key) => setCart((prev) => prev.filter((i) => i.key !== key));

  const placeOrder = ({ address, phone }) => {
    if (!currentUser) {
      notify('Please sign in to place your order.', 'error');
      setView('auth');
      return;
    }
    const total = cart.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);
    const newOrder = {
      id: orders.length ? Math.max(...orders.map((o) => o.id)) + 1 : 1001,
      username: currentUser.username,
      delivery_address: address,
      phone,
      total_amount: total,
      status: 'Pending',
      payment_method: 'Cash on Delivery',
      created_at: new Date().toISOString(),
      items: cart.map(({ item_type, item_name, price, quantity }) => ({ item_type, item_name, price, quantity })),
    };

    setProducts((prev) =>
      prev.map((p) => {
        const bought = cart.find((c) => c.key === `p-${p.id}`);
        return bought ? { ...p, stock: Math.max(0, p.stock - bought.quantity) } : p;
      })
    );

    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    notify(`Order #${newOrder.id} placed (Cash on Delivery)!`, 'success');
    setView('orders');
  };

  const logout = () => {
    setCurrentUser(null);
    setView('catalog');
    notify('Signed out.');
  };

  const visibleOrders = currentUser?.is_staff
    ? orders
    : orders.filter((o) => o.username === currentUser?.username);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <style>{STYLES}</style>

      <header className="navbar">
        <div className="navbar-inner">
          <button className="brand" onClick={() => setView('catalog')}>
            <span className="brand-icon">S&amp;D</span>
            <span>Shop &amp; Dine</span>
          </button>
          <nav className="nav-links">
            <button className={`nav-btn ${view === 'catalog' ? 'active' : ''}`} onClick={() => setView('catalog')}>Catalog</button>
            <button className={`nav-btn ${view === 'cart' ? 'active' : ''}`} onClick={() => setView('cart')}>
              Cart <span className="badge">{cartCount}</span>
            </button>
            {currentUser && (
              <button className={`nav-btn ${view === 'orders' ? 'active' : ''}`} onClick={() => setView('orders')}>Orders</button>
            )}
            {currentUser?.is_staff && (
              <button className={`nav-btn ${view === 'admin' ? 'active' : ''}`} onClick={() => setView('admin')}>Admin Panel</button>
            )}
            {currentUser ? (
              <button className="btn btn-secondary btn-sm" onClick={logout}>Logout ({currentUser.username})</button>
            ) : (
              <button className="btn btn-primary btn-sm" onClick={() => setView('auth')}>Login / Register</button>
            )}
          </nav>
        </div>
      </header>

      <main className="container" style={{ flex: 1, width: '100%' }}>
        {view === 'catalog' && (
          <CatalogView products={products} restaurants={restaurants} onAddToCart={addToCart} />
        )}
        {view === 'auth' && (
          <AuthView
            users={users}
            onRegister={(u) => setUsers((prev) => [...prev, u])}
            onLogin={(u) => {
              setCurrentUser(u);
              setView('catalog');
            }}
            notify={notify}
          />
        )}
        {view === 'cart' && (
          <CartView
            cart={cart}
            onUpdateQty={updateQty}
            onRemove={removeFromCart}
            onClear={() => setCart([])}
            onPlaceOrder={placeOrder}
          />
        )}
        {view === 'orders' && <OrdersView orders={visibleOrders} />}
        {view === 'admin' && currentUser?.is_staff && (
          <AdminView
            products={products}
            setProducts={setProducts}
            restaurants={restaurants}
            setRestaurants={setRestaurants}
            orders={orders}
            setOrders={setOrders}
            notify={notify}
          />
        )}
      </main>

      <footer className="footer">
        Shop &amp; Dine &mdash; Dynamic E-Commerce for Products &amp; Restaurants (Cash on Delivery)
      </footer>

      {toasts.length > 0 && (
        <div className="toast-wrap">
          {toasts.map((t) => (
            <div key={t.id} className={`toast ${t.type}`}>{t.message}</div>
          ))}
        </div>
      )}
    </div>
  );
}

function CatalogView({ products, restaurants, onAddToCart }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const categories = useMemo(() => ['All', ...new Set(products.map((p) => p.category))], [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter(
      (p) =>
        (category === 'All' || p.category === category) &&
        (!q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
    );
  }, [products, search, category]);

  const filteredRestaurants = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return restaurants;
    return restaurants.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.cuisine.toLowerCase().includes(q) ||
        r.menu_items.some((m) => m.name.toLowerCase().includes(q))
    );
  }, [restaurants, search]);

  return (
    <div>
      <section className="hero">
        <h1>Everyday Products &amp; Fresh Restaurant Meals</h1>
        <p>Browse store products and local restaurant menus in one place. Add items to a unified cart and pay with Cash on Delivery.</p>
        <div className="search-bar">
          <input
            placeholder="Search products, restaurants, or dishes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && <button className="btn btn-secondary btn-sm" onClick={() => setSearch('')}>Clear</button>}
        </div>
      </section>

      <div className="section-header">
        <h2>Featured Products</h2>
        <div className="pills">
          {categories.map((cat) => (
            <button key={cat} className={`pill ${category === cat ? 'active' : ''}`} onClick={() => setCategory(cat)}>{cat}</button>
          ))}
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="empty" style={{ marginBottom: '2rem' }}>No products match your filter.</div>
      ) : (
        <div className="grid">
          {filteredProducts.map((p) => (
            <article key={p.id} className="card">
              {p.image_url && <img src={p.image_url} alt={p.name} className="card-img" loading="lazy" />}
              <div className="card-body">
                <span className="tag">{p.category}</span>
                <h3>{p.name}</h3>
                <p className="card-desc">{p.description}</p>
                <div className="card-meta">
                  <span className="price">₹{Number(p.price).toFixed(2)}</span>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: p.stock > 0 ? 'var(--success)' : 'var(--danger)' }}>
                    {p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}
                  </span>
                </div>
                <button
                  className="btn btn-primary btn-block"
                  style={{ marginTop: '0.45rem' }}
                  disabled={p.stock <= 0}
                  onClick={() => onAddToCart({ key: `p-${p.id}`, item_type: 'product', item_name: p.name, price: Number(p.price) })}
                >
                  {p.stock > 0 ? 'Add to Cart' : 'Unavailable'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="section-header"><h2>Restaurants &amp; Menus</h2></div>
      {filteredRestaurants.length === 0 ? (
        <div className="empty">No restaurants match your search.</div>
      ) : (
        filteredRestaurants.map((r) => (
          <section key={r.id} className="restaurant-card">
            <div className="restaurant-header">
              {r.image_url && <img src={r.image_url} alt={r.name} className="rest-thumb" loading="lazy" />}
              <div>
                <h3>{r.name}</h3>
                <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
                  <strong>{r.cuisine}</strong> &middot; ★ {r.rating} &middot; {r.address}
                </p>
              </div>
            </div>
            <div className="menu-grid">
              {r.menu_items.filter((m) => m.is_available).map((m) => (
                <div key={m.id} className="menu-card">
                  <span className={`tag ${m.is_veg ? 'tag-veg' : 'tag-nonveg'}`}>{m.is_veg ? 'Veg' : 'Non-Veg'}</span>
                  <h4>{m.name}</h4>
                  <p className="card-desc">{m.description}</p>
                  <div className="card-meta">
                    <span className="price">₹{Number(m.price).toFixed(2)}</span>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => onAddToCart({ key: `m-${m.id}`, item_type: 'menu', item_name: `${m.name} (${r.name})`, price: Number(m.price) })}
                    >
                      + Add
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}

function AuthView({ users, onRegister, onLogin, notify }) {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    setError('');
    if (isLogin) {
      const found = users.find((u) => u.username === form.username.trim() && u.password === form.password);
      if (!found) return setError('Invalid username or password.');
      notify(`Welcome back, ${found.username}!`, 'success');
      onLogin(found);
    } else {
      if (users.some((u) => u.username.toLowerCase() === form.username.trim().toLowerCase())) {
        return setError('That username is already taken.');
      }
      const newUser = { id: Date.now(), username: form.username.trim(), email: form.email.trim(), password: form.password, is_staff: false };
      onRegister(newUser);
      notify('Account created! Please sign in.', 'success');
      setIsLogin(true);
      setForm({ ...form, password: '' });
    }
  };

  return (
    <div className="auth-box">
      <h2 style={{ marginBottom: '0.25rem' }}>{isLogin ? 'Sign In' : 'Create Account'}</h2>
      <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '1.1rem' }}>
        {isLogin ? 'Demo admin: admin / admin123' : 'Register to place Cash on Delivery orders.'}
      </p>
      {error && <div style={{ background: 'var(--danger-soft)', color: 'var(--danger)', padding: '0.6rem 0.8rem', borderRadius: 8, fontSize: '0.86rem', marginBottom: '0.9rem' }}>{error}</div>}
      <form onSubmit={submit}>
        <div className="field">
          <label>Username</label>
          <input className="input" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
        </div>
        {!isLogin && (
          <div className="field">
            <label>Email</label>
            <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>
        )}
        <div className="field">
          <label>Password</label>
          <input className="input" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        </div>
        <button className="btn btn-primary btn-block" type="submit">{isLogin ? 'Sign In' : 'Register'}</button>
      </form>
      {isLogin && (
        <button
          type="button"
          className="btn btn-secondary btn-block btn-sm"
          style={{ marginTop: '0.65rem' }}
          onClick={() => setForm({ username: 'admin', email: '', password: 'admin123' })}
        >
          Quick Fill Demo Admin
        </button>
      )}
      <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.88rem', color: 'var(--muted)' }}>
        {isLogin ? "Don't have an account?" : 'Already registered?'}{' '}
        <button type="button" onClick={() => { setIsLogin(!isLogin); setError(''); }} style={{ border: 'none', background: 'none', color: 'var(--primary)', fontWeight: 700, cursor: 'pointer' }}>
          {isLogin ? 'Register' : 'Sign In'}
        </button>
      </p>
    </div>
  );
}

function CartView({ cart, onUpdateQty, onRemove, onClear, onPlaceOrder }) {
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const total = cart.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);

  if (!cart.length) {
    return <div className="empty"><h2>Your Cart is Empty</h2><p>Add products or restaurant dishes from the catalog.</p></div>;
  }

  return (
    <div>
      <div className="section-header">
        <h2>Your Shopping Cart</h2>
        <button className="btn btn-secondary btn-sm" onClick={onClear}>Clear Cart</button>
      </div>
      <div className="cart-layout">
        <div className="panel">
          {cart.map((item) => (
            <div key={item.key} className="cart-row">
              <div style={{ flex: 1, minWidth: 160 }}>
                <span className="tag">{item.item_type === 'product' ? 'Product' : 'Menu'}</span>
                <div style={{ fontWeight: 700 }}>{item.item_name}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>₹{Number(item.price).toFixed(2)} each</div>
              </div>
              <div className="qty">
                <button onClick={() => onUpdateQty(item.key, -1)}>−</button>
                <span>{item.quantity}</span>
                <button onClick={() => onUpdateQty(item.key, 1)}>+</button>
              </div>
              <strong>₹{(Number(item.price) * item.quantity).toFixed(2)}</strong>
              <button className="btn btn-danger btn-sm" onClick={() => onRemove(item.key)}>Remove</button>
            </div>
          ))}
        </div>

        <div className="panel">
          <h3 style={{ marginBottom: '0.85rem' }}>Order Summary</h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
            <span>Subtotal</span><strong>₹{total.toFixed(2)}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.85rem', color: 'var(--success)' }}>
            <span>Delivery</span><strong>FREE</strong>
          </div>
          <div style={{ background: '#f0fdfa', border: '1px solid #99f6e4', color: '#115e59', padding: '0.6rem 0.8rem', borderRadius: 8, fontSize: '0.84rem', marginBottom: '0.9rem' }}>
            <strong>Payment:</strong> Cash on Delivery (No online payment)
          </div>
          <form onSubmit={(e) => { e.preventDefault(); onPlaceOrder({ address, phone }); }}>
            <div className="field">
              <label>Phone Number</label>
              <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </div>
            <div className="field">
              <label>Delivery Address</label>
              <textarea className="input" rows="3" value={address} onChange={(e) => setAddress(e.target.value)} required />
            </div>
            <button className="btn btn-primary btn-block" type="submit">Place Order (₹{total.toFixed(2)})</button>
          </form>
        </div>
      </div>
    </div>
  );
}

function OrdersView({ orders }) {
  return (
    <div>
      <div className="section-header"><h2>Orders</h2></div>
      {orders.length === 0 ? (
        <div className="empty">No orders placed yet.</div>
      ) : (
        orders.map((o) => (
          <div key={o.id} className="panel" style={{ marginBottom: '0.9rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
              <strong>Order #{o.id} &middot; {o.username}</strong>
              <span className={`tag tag-${o.status.toLowerCase()}`}>{o.status}</span>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
              {o.delivery_address} | {o.phone} | {new Date(o.created_at).toLocaleString()}
            </p>
            <ul style={{ listStyle: 'none', borderTop: '1px dashed var(--border)', marginTop: '0.6rem', paddingTop: '0.5rem', fontSize: '0.9rem' }}>
              {o.items.map((i, idx) => (
                <li key={idx} style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>{i.item_name} &times;{i.quantity}</span>
                  <span>₹{(Number(i.price) * i.quantity).toFixed(2)}</span>
                </li>
              ))}
            </ul>
            <div style={{ marginTop: '0.6rem', display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
              <span style={{ color: 'var(--primary)', fontSize: '0.85rem' }}>{o.payment_method}</span>
              <span>Total: ₹{Number(o.total_amount).toFixed(2)}</span>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

function AdminView({ products, setProducts, restaurants, setRestaurants, orders, setOrders, notify }) {
  const [tab, setTab] = useState('products');
  const [prod, setProd] = useState({ id: null, name: '', category: 'General', price: '', stock: 10, description: '', image_url: '' });
  const [rest, setRest] = useState({ id: null, name: '', cuisine: '', address: '', rating: 4.5, image_url: '' });
  const [menu, setMenu] = useState({ id: null, restaurantId: '', name: '', price: '', description: '', is_veg: true, is_available: true });

  const saveProduct = (e) => {
    e.preventDefault();
    const record = { ...prod, price: Number(prod.price), stock: Number(prod.stock) };
    if (prod.id) {
      setProducts((prev) => prev.map((p) => (p.id === prod.id ? record : p)));
      notify('Product updated.', 'success');
    } else {
      setProducts((prev) => [{ ...record, id: Date.now() }, ...prev]);
      notify('Product added.', 'success');
    }
    setProd({ id: null, name: '', category: 'General', price: '', stock: 10, description: '', image_url: '' });
  };

  const saveRestaurant = (e) => {
    e.preventDefault();
    if (rest.id) {
      setRestaurants((prev) => prev.map((r) => (r.id === rest.id ? { ...r, ...rest, rating: Number(rest.rating) } : r)));
      notify('Restaurant updated.', 'success');
    } else {
      setRestaurants((prev) => [...prev, { ...rest, id: Date.now(), rating: Number(rest.rating), menu_items: [] }]);
      notify('Restaurant added.', 'success');
    }
    setRest({ id: null, name: '', cuisine: '', address: '', rating: 4.5, image_url: '' });
  };

  const saveMenuItem = (e) => {
    e.preventDefault();
    const rId = Number(menu.restaurantId);
    setRestaurants((prev) =>
      prev.map((r) => {
        if (r.id !== rId) return r;
        const item = { id: menu.id || Date.now(), name: menu.name, price: Number(menu.price), description: menu.description, is_veg: menu.is_veg, is_available: menu.is_available };
        const updatedItems = menu.id
          ? r.menu_items.map((m) => (m.id === menu.id ? item : m))
          : [...r.menu_items, item];
        return { ...r, menu_items: updatedItems };
      })
    );
    notify(menu.id ? 'Menu item updated.' : 'Menu item added.', 'success');
    setMenu({ id: null, restaurantId: '', name: '', price: '', description: '', is_veg: true, is_available: true });
  };

  return (
    <div>
      <div className="section-header"><h2>Admin Management Panel</h2></div>
      <div className="pills" style={{ marginBottom: '1rem' }}>
        {['products', 'restaurants', 'menu', 'orders'].map((k) => (
          <button key={k} className={`pill ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>
            {k.charAt(0).toUpperCase() + k.slice(1)}
          </button>
        ))}
      </div>

      {tab === 'products' && (
        <div className="panel">
          <form onSubmit={saveProduct}>
            <div className="form-grid">
              <input className="input" placeholder="Name" value={prod.name} onChange={(e) => setProd({ ...prod, name: e.target.value })} required />
              <input className="input" placeholder="Category" value={prod.category} onChange={(e) => setProd({ ...prod, category: e.target.value })} required />
              <input className="input" type="number" placeholder="Price" value={prod.price} onChange={(e) => setProd({ ...prod, price: e.target.value })} required />
              <input className="input" type="number" placeholder="Stock" value={prod.stock} onChange={(e) => setProd({ ...prod, stock: e.target.value })} required />
              <input className="input" placeholder="Description" value={prod.description} onChange={(e) => setProd({ ...prod, description: e.target.value })} />
              <input className="input" placeholder="Image URL" value={prod.image_url} onChange={(e) => setProd({ ...prod, image_url: e.target.value })} />
            </div>
            <button className="btn btn-primary" type="submit">{prod.id ? 'Update Product' : 'Add Product'}</button>
          </form>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td><td>{p.category}</td><td>₹{p.price}</td><td>{p.stock}</td>
                    <td style={{ display: 'flex', gap: '0.4rem' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => setProd(p)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => setProducts((prev) => prev.filter((x) => x.id !== p.id))}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'restaurants' && (
        <div className="panel">
          <form onSubmit={saveRestaurant}>
            <div className="form-grid">
              <input className="input" placeholder="Restaurant Name" value={rest.name} onChange={(e) => setRest({ ...rest, name: e.target.value })} required />
              <input className="input" placeholder="Cuisine" value={rest.cuisine} onChange={(e) => setRest({ ...rest, cuisine: e.target.value })} required />
              <input className="input" placeholder="Address" value={rest.address} onChange={(e) => setRest({ ...rest, address: e.target.value })} required />
              <input className="input" type="number" step="0.1" placeholder="Rating" value={rest.rating} onChange={(e) => setRest({ ...rest, rating: e.target.value })} />
            </div>
            <button className="btn btn-primary" type="submit">{rest.id ? 'Update Restaurant' : 'Add Restaurant'}</button>
          </form>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Cuisine</th><th>Rating</th><th>Actions</th></tr></thead>
              <tbody>
                {restaurants.map((r) => (
                  <tr key={r.id}>
                    <td>{r.name}</td><td>{r.cuisine}</td><td>★ {r.rating}</td>
                    <td style={{ display: 'flex', gap: '0.4rem' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => setRest(r)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => setRestaurants((prev) => prev.filter((x) => x.id !== r.id))}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'menu' && (
        <div className="panel">
          <form onSubmit={saveMenuItem}>
            <div className="form-grid">
              <select className="input" value={menu.restaurantId} onChange={(e) => setMenu({ ...menu, restaurantId: e.target.value })} required>
                <option value="">Select Restaurant</option>
                {restaurants.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
              <input className="input" placeholder="Dish Name" value={menu.name} onChange={(e) => setMenu({ ...menu, name: e.target.value })} required />
              <input className="input" type="number" placeholder="Price" value={menu.price} onChange={(e) => setMenu({ ...menu, price: e.target.value })} required />
              <input className="input" placeholder="Description" value={menu.description} onChange={(e) => setMenu({ ...menu, description: e.target.value })} />
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.88rem' }}>
                <input type="checkbox" checked={menu.is_veg} onChange={(e) => setMenu({ ...menu, is_veg: e.target.checked })} /> Vegetarian
              </label>
            </div>
            <button className="btn btn-primary" type="submit">{menu.id ? 'Update Dish' : 'Add Dish'}</button>
          </form>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Restaurant</th><th>Dish</th><th>Price</th><th>Type</th><th>Actions</th></tr></thead>
              <tbody>
                {restaurants.flatMap((r) =>
                  r.menu_items.map((m) => (
                    <tr key={m.id}>
                      <td>{r.name}</td><td>{m.name}</td><td>₹{m.price}</td><td>{m.is_veg ? 'Veg' : 'Non-Veg'}</td>
                      <td style={{ display: 'flex', gap: '0.4rem' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => setMenu({ ...m, restaurantId: r.id })}>Edit</button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => setRestaurants((prev) => prev.map((x) => x.id === r.id ? { ...x, menu_items: x.menu_items.filter((i) => i.id !== m.id) } : x))}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="panel">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td>#{o.id}</td><td>{o.username}</td><td>₹{Number(o.total_amount).toFixed(2)}</td>
                    <td>
                      <select
                        className="input"
                        style={{ width: 'auto', padding: '0.3rem 0.5rem' }}
                        value={o.status}
                        onChange={(e) => setOrders((prev) => prev.map((x) => (x.id === o.id ? { ...x, status: e.target.value } : x)))}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
