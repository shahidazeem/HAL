const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss');
const { createServer } = require('http');
const { Server } = require('socket.io');
const cron = require('node-cron');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const lawyerRoutes = require('./routes/lawyers');
const cityRoutes = require('./routes/cities');
const courtRoutes = require('./routes/courts');
const caseRoutes = require('./routes/cases');
const notificationRoutes = require('./routes/notifications');
const reviewRoutes = require('./routes/reviews');
const scheduleRoutes = require('./routes/schedule');
const adminRoutes = require('./routes/admin');
const adRoutes = require('./routes/ads');
const chatRoutes = require('./routes/chat');
const dashboardRoutes = require('./routes/dashboard');

// Import middleware
const { errorHandler } = require('./middleware/errorHandler');
const { authenticateToken } = require('./middleware/auth');

// Import services with error handling
let notificationService = null;
let adService = null;

try {
  notificationService = require('./services/notificationService');
  console.log('Notification service loaded successfully');
} catch (error) {
  console.warn('Notification service failed to load:', error.message);
}

try {
  adService = require('./services/adService');
  console.log('Advertisement service loaded successfully');
} catch (error) {
  console.warn('Advertisement service failed to load:', error.message);
}

const app = express();
const server = createServer(app);

// Socket.IO setup
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:5174",
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Global middleware
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
  optionsSuccessStatus: 200
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15, // limit each IP to 50 auth attempts per windowMs (increased for testing)
  message: 'Too many authentication attempts, please try again later.',
  skipSuccessfulRequests: true,
});

// app.use(limiter);
// app.use('/api/auth', authLimiter);

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Data sanitization against NoSQL query injection
app.use(mongoSanitize());

// XSS Protection middleware
app.use((req, res, next) => {
  if (req.body) {
    for (const key in req.body) {
      if (typeof req.body[key] === 'string') {
        req.body[key] = xss(req.body[key]);
      }
    }
  }
  next();
});

// Static file serving for uploads
app.use('/uploads', express.static('uploads'));

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/online-lawyer-hiring', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected successfully'))
.catch(err => {
  console.error('MongoDB connection error:', err);
  console.log('Please ensure MongoDB is running on your system');
});

// Socket.IO chat handling
try {
  const chatHandler = require('./socketHandlers/chatHandler');
  chatHandler(io);
  console.log('Socket.IO chat handler loaded successfully');
} catch (error) {
  console.warn('Socket.IO chat handler failed to load:', error.message);
}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/lawyers', lawyerRoutes);
app.use('/api/cities', cityRoutes);
app.use('/api/courts', courtRoutes);
app.use('/api/cases', caseRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/schedule', scheduleRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ads', adRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ 
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    services: {
      mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      notification: notificationService ? 'loaded' : 'failed',
      advertisement: adService ? 'loaded' : 'failed'
    }
  });
});

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    success: false, 
    message: 'Route not found' 
  });
});

// Cron jobs for notifications and ad management (only if services are loaded)
if (notificationService) {
  cron.schedule('*/5 * * * *', () => {
    // Check for upcoming hearings every 5 minutes
    try {
      notificationService.checkUpcomingHearings();
    } catch (error) {
      console.error('Error in hearing reminder cron job:', error);
    }
  });

  cron.schedule('0 6 * * *', () => {
    // Send daily schedules at 6 AM
    try {
      notificationService.sendDailySchedules();
    } catch (error) {
      console.error('Error in daily schedule cron job:', error);
    }
  });
}

if (adService) {
  cron.schedule('0 0 * * *', () => {
    // Check for expired ads daily at midnight
    try {
      adService.expireAds();
    } catch (error) {
      console.error('Error in ad expiration cron job:', error);
    }
  });
}

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check available at: http://localhost:${PORT}/api/health`);
});

module.exports = { app, io };

