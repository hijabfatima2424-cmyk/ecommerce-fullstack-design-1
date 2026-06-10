const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

// Using local MongoDB connection string
const MONGO_URI = 'mongodb://127.0.0.1:27017/ecommerce';
mongoose.connect(MONGO_URI).then(() => console.log('DB Connected'));

// --- MODELS ---
const Product = mongoose.model('Product', new mongoose.Schema({
  name: String,
  price: Number,
  category: String,
  image: String
}));

const User = mongoose.model('User', new mongoose.Schema({
  username: String,
  password: String 
}));

// --- AUTH ROUTES ---
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username, password });
  if (user) {
    const token = jwt.sign({ id: user._id }, 'secretkey');
    res.json({ token });
  } else {
    res.status(401).json({ message: 'Invalid credentials' });
  }
});

// --- PRODUCT ROUTES ---
app.get('/api/products', async (req, res) => {
  const { search } = req.query;
  const query = search ? { name: new RegExp(search, 'i') } : {};
  const products = await Product.find(query);
  res.json(products);
});

app.post('/api/products', async (req, res) => {
  const product = new Product(req.body);
  await product.save();
  res.json(product);
});

app.delete('/api/products/:id', async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

app.listen(5000, () => console.log('Backend running on port 5000'));