require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
// Optional MongoDB support
let mongoClient = null;
let usersCol = null;
let bookingsCol = null;

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret_in_production';

// In-memory stores (used as fallback when MongoDB is not configured)
const users = [];
const bookings = [];

// Seed admin user (in-memory fallback)
async function seedAdmin() {
  try {
    const username = 'admin';
    const existing = users.find(u => u.username === username);
    if (!existing) {
      const hashed = await bcrypt.hash('admin123', 10);
      users.push({ id: 1, username: 'admin', passwordHash: hashed, role: 'admin' });
      console.log('✓ Seeded admin user -> username: admin, password: admin123 (in-memory)');
    } else {
      console.log('✓ Admin user already exists (in-memory)');
    }
  } catch (err) {
    console.error('✗ Error seeding admin user:', err.message);
  }
}

// Try connecting to MongoDB driver only when explicitly enabled.
async function connectMongo() {
  const uri = process.env.MONGO_URI;
  const useDriver = (process.env.USE_MONGODB_DRIVER || 'false').toLowerCase() === 'true';
  if (!useDriver) {
    console.log('MongoDB driver disabled via USE_MONGODB_DRIVER. Using in-memory store.');
    // still seed in-memory admin for fallback
    await seedAdmin();
    return;
  }

  if (!uri) {
    console.log('MongoDB driver enabled but MONGO_URI not set. Using in-memory stores.');
    await seedAdmin();
    return;
  }

  try {
    const { MongoClient } = require('mongodb');
    mongoClient = new MongoClient(uri);
    await mongoClient.connect();
    const dbName = process.env.MONGO_DBNAME || 'repairmate';
    const db = mongoClient.db(dbName);
    usersCol = db.collection('users');
    bookingsCol = db.collection('bookings');
    console.log('✓ Connected to MongoDB (driver)', dbName);

    // ensure admin exists in DB
    const admin = await usersCol.findOne({ username: 'admin' });
    if (!admin) {
      const hashed = await bcrypt.hash('admin123', 10);
      await usersCol.insertOne({ username: 'admin', passwordHash: hashed, role: 'admin', createdAt: new Date() });
      console.log('✓ Seeded admin user into MongoDB -> username: admin, password: admin123');
    } else {
      console.log('✓ Admin already exists in MongoDB');
    }
  } catch (err) {
    console.error('✗ MongoDB driver connection failed. Falling back to in-memory stores. Error:', err.message);
    mongoClient = null;
    usersCol = null;
    bookingsCol = null;
    await seedAdmin();
  }
}

// Start connection attempt (non-blocking). This will seed in-memory admin when driver disabled.
connectMongo();

// Atlas Data API helpers (HTTP) — used when ATLAS_DATA_API_URL and ATLAS_DATA_API_KEY are provided
const dataApiUrl = process.env.ATLAS_DATA_API_URL || '';
const dataApiKey = process.env.ATLAS_DATA_API_KEY || '';
const useDataApi = Boolean(dataApiUrl && dataApiKey);

async function atlasDataApiFindOne(collection, filter) {
  if (!useDataApi) return null;
  try {
    const body = {
      dataSource: process.env.ATLAS_DATA_SOURCE || 'Cluster0',
      database: process.env.MONGO_DBNAME || 'repairmate',
      collection,
      filter
    };
    const res = await fetch(dataApiUrl + '/action/findOne', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'api-key': dataApiKey },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error('Data API responded ' + res.status);
    const json = await res.json();
    return json.document || null;
  } catch (err) {
    console.error('Atlas Data API findOne error:', err.message);
    return null;
  }
}

async function atlasDataApiInsertOne(collection, doc) {
  if (!useDataApi) return null;
  try {
    const body = {
      dataSource: process.env.ATLAS_DATA_SOURCE || 'Cluster0',
      database: process.env.MONGO_DBNAME || 'repairmate',
      collection,
      document: doc
    };
    const res = await fetch(dataApiUrl + '/action/insertOne', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'api-key': dataApiKey },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error('Data API responded ' + res.status);
    const json = await res.json();
    return json.insertedId || null;
  } catch (err) {
    console.error('Atlas Data API insertOne error:', err.message);
    return null;
  }
}

function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '8h' });
}

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ message: 'Missing token' });
  const token = auth.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

// Auth endpoints
app.post('/auth/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'username and password required' });

  try {
    if (usersCol) {
      const user = await usersCol.findOne({ username });
      if (!user) return res.status(401).json({ message: 'Invalid credentials' });
      const ok = await bcrypt.compare(password, user.passwordHash);
      if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
      const token = signToken({ id: user._id, username: user.username, role: user.role });
      return res.json({ token, user: { id: user._id, username: user.username, role: user.role } });
    }

    if (useDataApi) {
      // Use Atlas Data API to find user document
      const user = await atlasDataApiFindOne('users', { username });
      if (!user) return res.status(401).json({ message: 'Invalid credentials' });
      const ok = await bcrypt.compare(password, user.passwordHash);
      if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
      const token = signToken({ id: user._id || user._id, username: user.username, role: user.role });
      return res.json({ token, user: { id: user._id || null, username: user.username, role: user.role } });
    }

    // Fallback to in-memory
    const user = users.find(u => u.username === username);
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    const token = signToken({ id: user.id, username: user.username, role: user.role });
    res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
  } catch (err) {
    console.error('Auth error:', err.message);
    res.status(500).json({ message: 'Internal error' });
  }
});

app.post('/auth/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'username and password required' });
  try {
    if (usersCol) {
      const existing = await usersCol.findOne({ username });
      if (existing) return res.status(409).json({ message: 'Username already exists' });
      const hashed = await bcrypt.hash(password, 10);
      const result = await usersCol.insertOne({ username, passwordHash: hashed, role: 'user', createdAt: new Date() });
      const user = { id: result.insertedId, username, role: 'user' };
      const token = signToken({ id: user.id, username: user.username, role: user.role });
      return res.json({ token, user });
    }

    if (useDataApi) {
      const existing = await atlasDataApiFindOne('users', { username });
      if (existing) return res.status(409).json({ message: 'Username already exists' });
      const hashed = await bcrypt.hash(password, 10);
      const insertedId = await atlasDataApiInsertOne('users', { username, passwordHash: hashed, role: 'user', createdAt: new Date() });
      const user = { id: insertedId, username, role: 'user' };
      const token = signToken({ id: user.id, username: user.username, role: user.role });
      return res.json({ token, user });
    }

    if (users.find(u => u.username === username)) return res.status(409).json({ message: 'Username already exists' });
    const hashed = await bcrypt.hash(password, 10);
    const id = users.length + 1;
    const user = { id, username, passwordHash: hashed, role: 'user' };
    users.push(user);
    const token = signToken({ id: user.id, username: user.username, role: user.role });
    res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
  } catch (err) {
    console.error('Register error:', err.message);
    res.status(500).json({ message: 'Internal error' });
  }
});

app.get('/auth/verify', authMiddleware, (req, res) => {
  res.json({ valid: true, user: req.user });
});

// Simple bookings endpoints (used later) - minimal functionality
app.post('/queue/join', (req, res) => {
  const data = req.body;
  const id = 'BK' + String(bookings.length + 1).padStart(4, '0');
  const booking = { id, ...data, createdAt: new Date().toISOString(), otp: Math.random().toString().slice(2,8), status: 'waiting' };
  bookings.push(booking);
  res.json({ ticket: booking });
});

app.get('/queue', (req, res) => {
  res.json({ queue: bookings, currentServing: bookings[0] || null });
});

app.get('/queue/ticket/:id', (req, res) => {
  const b = bookings.find(x => x.id === req.params.id);
  if (!b) return res.status(404).json({ message: 'Not found' });
  res.json({ ticket: b });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n✓ Repairmate backend listening on http://localhost:${PORT}`);
  console.log(`✓ API: http://localhost:${PORT}/auth/login (POST)\n`);
}).on('error', (err) => {
  console.error('✗ Server error:', err.message);
  process.exit(1);
});
