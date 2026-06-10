import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import axios from 'axios';

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState(JSON.parse(localStorage.getItem('cart')) || []);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const fetchProducts = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/products?search=${search}`);
      setProducts(res.data);
    } catch (err) {
      console.error("Error fetching products:", err);
    }
  };

  const addToCart = (product) => setCart([...cart, product]);

  return (
    <Router>
      <nav style={{ padding: '20px', background: '#232f3e', color: 'white', display: 'flex', gap: '20px', alignItems: 'center' }}>
        <Link to="/" style={{ color: 'white', textDecoration: 'none', fontWeight: 'bold' }}>Home Shop</Link>
        <Link to="/cart" style={{ color: 'white', textDecoration: 'none' }}>Cart ({cart.length})</Link>
        <Link to="/admin" style={{ color: 'white', textDecoration: 'none' }}>Admin Panel</Link>
        <div style={{ marginLeft: 'auto' }}>
          <input 
            placeholder="Search products..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)} 
            style={{ padding: '5px 10px', borderRadius: '4px', border: 'none' }}
          />
          <button onClick={fetchProducts} style={{ padding: '5px 10px', marginLeft: '5px', cursor: 'pointer' }}>Search</button>
        </div>
      </nav>

      <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
        <Routes>
          <Route path="/" element={
            <div>
              <h2>Featured Products</h2>
              <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginTop: '20px' }}>
                {products.length === 0 ? <p>No products found. Go to the Admin Panel to add some!</p> : 
                  products.map(p => (
                    <div key={p._id} style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '15px', width: '200px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
                      <h3>{p.name}</h3>
                      <p style={{ color: '#b12704', fontWeight: 'bold' }}>${p.price}</p>
                      <p style={{ color: '#555', fontSize: '14px' }}>Category: {p.category}</p>
                      <button onClick={() => addToCart(p)} style={{ background: '#f0c14b', border: '1px solid #a88734', padding: '5px 10px', cursor: 'pointer', width: '100%', marginTop: '10px' }}>Add to Cart</button>
                    </div>
                  ))
                }
              </div>
            </div>
          } />
          
          <Route path="/cart" element={
            <div>
              <h2>Your Shopping Cart</h2>
              {cart.length === 0 ? <p>Your cart is empty.</p> : (
                <div style={{ marginTop: '20px' }}>
                  {cart.map((item, idx) => (
                    <div key={idx} style={{ padding: '10px', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between' }}>
                      <span>{item.name} ({item.category})</span>
                      <strong>${item.price}</strong>
                    </div>
                  ))}
                  <h3 style={{ marginTop: '20px' }}>Total: ${cart.reduce((sum, item) => sum + item.price, 0)}</h3>
                  <button onClick={() => setCart([])} style={{ background: '#d9534f', color: 'white', border: 'none', padding: '10px 15px', cursor: 'pointer', marginTop: '10px' }}>Clear Cart</button>
                </div>
              )}
            </div>
          } />

          <Route path="/admin" element={
            <div>
              <h2>Admin Controls</h2>
              <p>Click below to inject a sample product into your local MongoDB database for testing.</p>
              <button 
                onClick={async () => {
                  try {
                    const sampleProducts = [
                      { name: 'Wireless Headphones', price: 89, category: 'Electronics' },
                      { name: 'Running Shoes', price: 120, category: 'Apparel' },
                      { name: 'Coffee Maker', price: 45, category: 'Home Appliances' }
                    ];
                    const randomProduct = sampleProducts[Math.floor(Math.random() * sampleProducts.length)];
                    await axios.post('http://localhost:5000/api/products', randomProduct);
                    alert(`Successfully added: ${randomProduct.name}! Go to Home page to see it.`);
                    fetchProducts();
                  } catch (err) {
                    alert("Make sure your backend server is running on port 5000!");
                  }
                }} 
                style={{ background: '#5cb85c', color: 'white', border: 'none', padding: '10px 20px', fontSize: '16px', cursor: 'pointer', marginTop: '10px' }}
              >
                Add Random Sample Product
              </button>
            </div>
          } />
        </Routes>
      </div>
    </Router>
  );
}