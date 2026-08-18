import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

import { initDB } from './db/index.js';
import authRoutes from './routes/auth.js';
import thumbnailRoutes from './routes/thumbnails.js';
import projectRoutes from './routes/projects.js';
import creditRoutes from './routes/credits.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Setup directories
const uploadsDir = path.resolve(process.cwd(), 'uploads');
const generatedDir = path.resolve(process.cwd(), 'generated');
const publicDir = path.resolve(process.cwd(), 'public');

if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
if (!fs.existsSync(generatedDir)) fs.mkdirSync(generatedDir, { recursive: true });

// Middleware
app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Static Assets
app.use('/uploads', express.static(uploadsDir));
app.use('/generated', express.static(generatedDir));
app.use(express.static(publicDir));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/thumbnails', thumbnailRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/credits', creditRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'Banana Pro AI Thumbnail Generator',
    provider: 'Nano Banana',
    timestamp: new Date().toISOString()
  });
});

// SPA fallback
app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API endpoint not found' });
  }
  res.sendFile(path.join(publicDir, 'index.html'));
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    code: err.code || 'SERVER_ERROR'
  });
});

// Initialize database and start listening
initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`  🚀 Banana Pro — AI Thumbnail Generator SaaS`);
    console.log(`  🔗 Server running at: http://localhost:${PORT}`);
    console.log(`  🎨 AI Provider: Nano Banana Engine`);
    console.log(`=======================================================`);
  });
}).catch((err) => {
  console.error('Fatal: Could not initialize database schema:', err);
  process.exit(1);
});
