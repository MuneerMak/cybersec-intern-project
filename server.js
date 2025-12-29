// server.js - Intentionally Vulnerable Application
// You will secure this throughout your internship tasks

const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
// Rate limiting configuration - SECURITY FIX
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes window
  max: 5, // Maximum 5 login attempts per 15 minutes
  message: {
    success: false,
    message: 'Too many login attempts. Please try again after 15 minutes.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Maximum 100 requests per 15 minutes
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again later.'
  }
});

// Middleware - INSECURE (You'll fix this in Week 4)
// Secure CORS configuration - SECURITY FIX
const corsOptions = {
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'], // Only allow our own domain
  credentials: true, // Allow cookies
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE'], // Allowed HTTP methods
  allowedHeaders: ['Content-Type', 'Authorization'] // Allowed headers
};

app.use(cors(corsOptions));
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"], // Allow inline scripts (needed for our frontend)
      styleSrc: ["'self'", "'unsafe-inline'"],  // Allow inline styles
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"], // Prevent iframe embedding
    },
  },
  strictTransportSecurity: {
    maxAge: 31536000,        // 1 year in seconds
    includeSubDomains: true,  // Apply to all subdomains
    preload: true             // Submit to browser preload list
  },
  xssFilter: true,            // Enable XSS filter
  noSniff: true,              // Prevent MIME type sniffing
  referrerPolicy: { policy: 'same-origin' }
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
// Apply rate limiter to all API routes
app.use('/api/', apiLimiter);

// In-memory storage (for demo without MySQL)
let users = [];
let products = [
  { id: 1, name: 'Laptop', price: 999 },
  { id: 2, name: 'Phone', price: 699 },
  { id: 3, name: 'Tablet', price: 399 }
];

// VULNERABLE: No rate limiting - Week 4 Task
app.post('/api/login', loginLimiter, async (req, res) => {
  const { username, email, password } = req.body;
  
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = {
      id: users.length + 1,
      username,
      email,
      password: hashedPassword
    };
    users.push(user);
    
    res.json({ success: true, message: 'User registered successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Registration failed' });
  }
});

// VULNERABLE: No rate limiting, brute force possible - Week 4 Task
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  
  const user = users.find(u => u.username === username);
  
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
  
  const validPassword = await bcrypt.compare(password, user.password);
  
  if (!validPassword) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
  
  const token = jwt.sign({ id: user.id, username: user.username }, 'weak-secret-key', { expiresIn: '1h' });
  
  res.json({ success: true, token, message: 'Login successful' });
});

// VULNERABLE: SQL Injection possible - Week 5 Task
app.get('/api/search', (req, res) => {
  const searchTerm = req.query.q || '';
  
  // For demo without DB, using in-memory search
  const results = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  res.json({ success: true, products: results });
});

// VULNERABLE: No CSRF protection - Week 5 Task
app.post('/api/transfer', (req, res) => {
  const { from, to, amount } = req.body;
  
  // Simulated money transfer - CSRF vulnerable
  res.json({ 
    success: true, 
    message: `Transferred $${amount} from ${from} to ${to}` 
  });
});

// VULNERABLE: No authentication check
app.get('/api/admin/users', (req, res) => {
  res.json({ 
    success: true, 
    users: users.map(u => ({ 
      id: u.id, 
      username: u.username, 
      email: u.email 
    })) 
  });
});

// VULNERABLE: Information disclosure
app.get('/api/debug', (req, res) => {
  res.json({
    environment: process.env,
    users: users,
    message: 'This endpoint exposes sensitive information!'
  });
});

// Basic route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handling - VULNERABLE: Exposes stack traces
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: err.message,
    stack: err.stack // DANGEROUS: Exposing stack trace
  });
});

app.listen(PORT, () => {
  console.log('Server started on port ' + PORT);
});