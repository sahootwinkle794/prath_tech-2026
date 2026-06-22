// import express, { Application } from 'express';
// import cors from 'cors';
// import helmet from 'helmet';
// import morgan from 'morgan';
// import rateLimit from 'express-rate-limit';
// import dotenv from 'dotenv';

// import chatRoutes from './routes/chat.routes';
// import leadRoutes from './routes/lead.routes';
// import bookingRoutes from './routes/booking.routes';
// import supportRoutes from './routes/support.routes';
// import { errorHandler, notFoundHandler } from './middleware/errorHandler';

// dotenv.config();

// const app: Application = express();

// // ── SECURITY MIDDLEWARE ────────────────────────────────────────────
// app.use(helmet());

// // ── CORS ───────────────────────────────────────────────────────────
// const allowedOrigins = [
//   process.env.FRONTEND_URL || 'http://localhost:3000',
//   'http://192.168.0.24:5432',
//   'https://gov.silicontechlab.com/prathtech_website/',
//   'https://gov.silicontechlab.com/',
//   'http://localhost',
//   'http://103.39.241.183',
//   'http://103.39.241.183:8080',
//   'http://localhost:3000',
//   'http://localhost:3001',
//   'http://localhost:8080',
// ];

// app.use(cors({
//   origin: true,
//   credentials: true
// }));

// app.use(cors({
//   origin: (origin, callback) => {
//     // Allow requests with no origin (mobile apps, Postman, etc.)
//     if (!origin) return callback(null, true);
//     if (allowedOrigins.includes(origin)) {
//       callback(null, true);
//     } else {
//       callback(new Error(`CORS policy: Origin ${origin} not allowed`));
//     }
//   },
//   methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
//   allowedHeaders: ['Content-Type', 'Authorization'],
//   credentials: true,
// }));

// // ── RATE LIMITING ─────────────────────────────────────────────────
// const limiter = rateLimit({
//   windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 min
//   max: parseInt(process.env.RATE_LIMIT_MAX || '100'),
//   message: { success: false, message: 'Too many requests. Please try again later.' },
//   standardHeaders: true,
//   legacyHeaders: false,
// });
// app.use('/api/', limiter);

// // ── BODY PARSING ──────────────────────────────────────────────────
// app.use(express.json({ limit: '10kb' }));
// app.use(express.urlencoded({ extended: true }));

// // ── LOGGING ───────────────────────────────────────────────────────
// if (process.env.NODE_ENV !== 'test') {
//   app.use(morgan(process.env.NODE_ENV === 'development' ? 'dev' : 'combined'));
// }

// // ── HEALTH CHECK ──────────────────────────────────────────────────
// app.get('/health', (_req, res) => {
//   res.status(200).json({
//     success: true,
//     message: '🟢 Prath Tech Chatbot API is running',
//     timestamp: new Date().toISOString(),
//     environment: process.env.NODE_ENV || 'development',
//   });
// });

// // ── API ROUTES ────────────────────────────────────────────────────
// app.use('/api/chat', chatRoutes);
// app.use('/api/leads', leadRoutes);
// app.use('/api/bookings', bookingRoutes);
// app.use('/api/support', supportRoutes);

// // ── ERROR HANDLERS ────────────────────────────────────────────────
// app.use(notFoundHandler);
// app.use(errorHandler);

// export default app;



// new code test code
import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

import chatRoutes from './routes/chat.routes';
import leadRoutes from './routes/lead.routes';
import bookingRoutes from './routes/booking.routes';
import supportRoutes from './routes/support.routes';

import { errorHandler, notFoundHandler } from './middleware/errorHandler';

dotenv.config();

const app: Application = express();

/**
 * 🔥 TRUST PROXY (Fix for rate-limit + nginx)
 */
app.set('trust proxy', 1);

/**
 * 🔐 SECURITY
 */
app.use(helmet());

/**
 * 🌐 CORS CONFIG
 */
const allowedOrigins = [
  'https://gov.silicontechlab.com',
  'http://192.168.0.24:5432',
  'http://103.39.241.183',
  'http://103.39.241.183:8080',
  'http://localhost',
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:8080',
  process.env.FRONTEND_URL || ''
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow no-origin (Postman, curl, mobile apps)
      if (!origin) return callback(null, true);

      const cleanOrigin = origin.replace(/\/$/, '');
      const normalizedAllowed = allowedOrigins
        .filter(Boolean)
        .map(o => o.replace(/\/$/, ''));

      if (normalizedAllowed.includes(cleanOrigin)) {
        return callback(null, true);
      } else {
        return callback(
          new Error(`CORS policy: Origin ${origin} not allowed`)
        );
      }
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

/**
 * 🚦 RATE LIMIT
 */
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
  max: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);

/**
 * 📦 BODY PARSER
 */
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

/**
 * 📊 LOGGER
 */
if (process.env.NODE_ENV !== 'test') {
  app.use(
    morgan(process.env.NODE_ENV === 'development' ? 'dev' : 'combined')
  );
}

/**
 * ❤️ HEALTH CHECK
 */
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: '🟢 Prath Tech Chatbot API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

/**
 * 🚀 ROUTES
 */
app.use('/api/chat', chatRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/support', supportRoutes);

/**
 * ❌ ERROR HANDLING
 */
app.use(notFoundHandler);
app.use(errorHandler);

export default app;