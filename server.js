const cors= repuire('cors');
app.use(cors({
  origin: [
    'https://designhivebd1-exd6x6ogd-tahsin4.vercel.app/',
    'https://localhost:5173'
  ],
  credentials: true
}));

const dns = require('dns');
dns.setDefaultResultOrder('ipv4first');
dns.setServers(['8.8.8.8', '8.8.4.4']); // Google Public DNS ব্যবহার করা হচ্ছে
require('dotenv').config();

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

const connectDB = require('./config/db');
const app = require('./app');

connectDB();

const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || '0.0.0.0';
app.listen(PORT, HOST, () => {
  console.log(`DesignHive BD API running in ${process.env.NODE_ENV || 'development'} mode on http://${HOST}:${PORT}`);
});
