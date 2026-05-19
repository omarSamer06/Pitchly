import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import clientsRoutes from './routes/clients.routes.js';
import teamRoutes from './routes/team.routes.js';
import campaignsRoutes from './routes/campaigns.routes.js';
import portalRoutes from './routes/portal.routes.js';
import invoicesRoutes from './routes/invoices.routes.js';
import aiRoutes from './routes/ai.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import { stripeWebhook } from './controllers/invoices.controller.js';

const app = express();

connectDB();

app.use(helmet());
app.use(cors());
app.use(morgan('dev'));

// Stripe requires the raw body to verify webhook signatures — must run before express.json()
app.post(
  '/api/v1/invoices/webhook',
  express.raw({ type: 'application/json' }),
  stripeWebhook
);

app.use(express.json());

// Limit auth endpoints to reduce brute-force attempts
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: {
    success: false,
    message: 'Too many requests, please try again later',
    data: null,
  },
});

app.use('/api/v1/auth', authLimiter, authRoutes);
app.use('/api/v1/clients', clientsRoutes);
app.use('/api/v1/team', teamRoutes);
app.use('/api/v1/campaigns', campaignsRoutes);
app.use('/api/v1/portal', portalRoutes);
app.use('/api/v1/invoices', invoicesRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    data: null,
  });
});

app.use((err, req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    data: null,
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
