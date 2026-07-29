require('dotenv').config();

const express = require('express'); // Or import app if declared in app.js
const cors = require('cors');
const dns = require('dns');

const connectDB = require('./config/db');
const app = require('./app');

// Fix DNS resolution order & servers
dns.setDefaultResultOrder('ipv4first');
dns.setServers(['8.8.8.8', '8.8.4.4']);

// CORS Middleware Configuration
app.use(
  cors({
    origin: [
      'https://designhivebd1-2l91jklg5-tahsin4.vercel.app/', // Removed trailing slash
      'http://localhost:5173', // Changed to http unless using local SSL
    ],
    credentials: true,
  })
);

// Environment Variables Validation
const requiredEnv = ['MONGO_URI', 'JWT_SECRET'];
const missingEnv = requiredEnv.filter((name) => {
  const value = process.env[name];
  return !value || !value.trim() || value.includes('<');
});

if (missingEnv.length) {
  console.error(`Missing or invalid environment variables: ${missingEnv.join(', ')}`);
  console.error('Copy .env.example to .env and fill in the real values before starting the server.');
  process.exit(1);
}

// Database Connection & Server Launch
connectDB();

const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || '0.0.0.0';

app.listen(PORT, HOST, () => {
  console.log(
    `DesignHive BD API running in ${process.env.NODE_ENV || 'development'} mode on http://${HOST}:${PORT}`
  );
});
