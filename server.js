import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { connectDatabase } from './src/config/database.js';
import authRoutes from './src/routes/authRoutes.js';
import projectRoutes from './src/routes/projectRoutes.js';
import fileRoutes from './src/routes/fileRoutes.js';
import { errorHandler, notFoundHandler } from './src/middleware/errorMiddleware.js';

dotenv.config();

const app = express();
let PORT = Number(process.env.PORT) || 8080;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

app.use(helmet());
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true); // allow non-browser or same-origin
    if (process.env.NODE_ENV !== 'production') {
      // Allow common dev hosts and any port during development
      const devOrigins = [
        /^http:\/\/localhost:\d+$/,
        /^http:\/\/127\.0\.0\.1:\d+$/,
        /^http:\/\/192\.168\.[0-9]{1,3}\.[0-9]{1,3}:\d+$/
      ];
      if (devOrigins.some((re) => re.test(origin))) return callback(null, true);
    }
    const allowed = (CORS_ORIGIN || '').split(',').map(o => o.trim()).filter(Boolean);
    if (allowed.includes(origin)) return callback(null, true);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));
app.use(express.json({ limit: '1mb' }));
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api', fileRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const start = async () => {
  try {
    await connectDatabase();

    const MAX_RETRIES = 5;
    let attempts = 0;

    const tryListen = () => {
      const server = app.listen(PORT, () => {
        console.log(`Server listening on port ${PORT}`);
      });

      server.on('error', (err) => {
        if (err && (err.code === 'EADDRINUSE' || err.code === 'EACCES') && attempts < MAX_RETRIES) {
          attempts += 1;
          const nextPort = PORT + 1;
          console.warn(`Port ${PORT} in use. Retrying on ${nextPort} (attempt ${attempts}/${MAX_RETRIES})...`);
          PORT = nextPort;
          setTimeout(tryListen, 300);
        } else {
          console.error('Failed to start server', err);
          process.exit(1);
        }
      });
    };

    tryListen();
  } catch (err) {
    console.error('Failed to start server', err);
    process.exit(1);
  }
};

start();
