const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5001;
const JWT_SECRET = process.env.JWT_SECRET || 'simple_dev_secret';
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());

// Helpers to read/write JSON file
async function readData() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    return { users: [], services: [], hires: [], tickets: [] };
  }
}

async function writeData(data) {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
}

// Simple auth middleware
function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ error: 'Missing token' });
  const token = auth.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload; // { id, email, role }
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// Health
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Register
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });

  const data = await readData();
  const exists = data.users.find(u => u.email === email.toLowerCase());
  if (exists) return res.status(400).json({ error: 'Email already registered' });

  const hashed = await bcrypt.hash(password, 10);
  const user = {
    id: Date.now().toString(),
    name,
    email: email.toLowerCase(),
    password: hashed,
    role: role || 'user',
    createdAt: new Date().toISOString()
  };
  data.users.push(user);
  await writeData(data);

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role }, token });
});

// Login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Missing fields' });

  const data = await readData();
  const user = data.users.find(u => u.email === email.toLowerCase());
  if (!user) return res.status(400).json({ error: 'Invalid credentials' });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ error: 'Invalid credentials' });

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role }, token });
});

// Get services (public)
app.get('/api/professional/services', async (req, res) => {
  const data = await readData();
  res.json({ services: data.services });
});

// Create service (auth required)
app.post('/api/professional/services', authMiddleware, async (req, res) => {
  const { name, rate, description, category, tags } = req.body;
  if (!name || typeof rate === 'undefined') return res.status(400).json({ error: 'Missing fields' });

  const data = await readData();
  const service = {
    id: Date.now().toString(),
    userId: req.user.id,
    name,
    rate,
    description: description || '',
    category: category || '',
    tags: Array.isArray(tags) ? tags : [],
    createdAt: new Date().toISOString()
  };
  data.services.push(service);
  await writeData(data);
  res.json({ service });
});

// Simple admin: list users (auth + role)
app.get('/api/admin/users', authMiddleware, async (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  const data = await readData();
  res.json({ users: data.users.map(u => ({ id: u.id, name: u.name, email: u.email, role: u.role })) });
});

// Fallback
app.use((req, res) => res.status(404).json({ error: 'Not found' }));

app.listen(PORT, () => {
  console.log(`Simple backend running on http://localhost:${PORT}`);
  console.log(`Data file: ${DATA_FILE}`);
});
