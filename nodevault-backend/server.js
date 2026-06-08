require('dotenv').config();
require('express-async-errors');

const http = require('http');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const cron = require('node-cron');
const { Server } = require('socket.io');
const winston = require('winston');

const connectDB = require('./config/db');
const { connectRedis } = require('./config/redis');
const { configureCloudinary } = require('./config/cloudinary');
const errorHandler = require('./middleware/errorHandler');
const { seedSubjects, subjects } = require('./utils/seedSubjects');
const { seedTracker, decayTrackerScores } = require('./utils/trackerDecay');
const registerTrackerSocket = require('./sockets/trackerSocket');

const authRoutes = require('./routes/authRoutes');
const subjectRoutes = require('./routes/subjectRoutes');
const noteRoutes = require('./routes/noteRoutes');
const todoRoutes = require('./routes/todoRoutes');
const trackerRoutes = require('./routes/trackerRoutes');
const searchRoutes = require('./routes/searchRoutes');
const adminRoutes = require('./routes/adminRoutes');

const chatbotRoutes = require('./routes/chatbotRoutes');
const tutorialRoutes = require('./routes/tutorialRoutes');

global.logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  transports: [new winston.transports.Console({ format: winston.format.combine(winston.format.timestamp(), winston.format.json()) })]
});

const required = [
  'JWT_SECRET',
  'JWT_REFRESH_SECRET',
  'CLIENT_URL'
];
const validateEnv = () => {
  required.forEach((key) => {
    if (!process.env[key]) throw new Error(`${key} is required`);
  });
  //if (process.env.AI_PROVIDER === 'anthropic' && !process.env.ANTHROPIC_API_KEY) throw new Error('ANTHROPIC_API_KEY is required for Anthropic.');
  if (!process.env.OPENAI_API_KEY) global.logger.warn('OPENAI_API_KEY is not set; AI fallback will be unavailable.');
};

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.CLIENT_URL, credentials: true } });

app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('combined', { stream: { write: (message) => global.logger.info(message.trim()) } }));

app.get('/health', (req, res) => res.json({ status: 'ok', product: 'NoteVault' }));
app.use('/api/auth', authRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/todos', todoRoutes);
app.use('/api/tracker', trackerRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/tutorials', tutorialRoutes);
app.use(errorHandler);

const start = async () => {
  validateEnv();

  // await connectDB();
  // connectRedis();

  // configureCloudinary();

  // await seedSubjects();
  // await seedTracker(subjects);

  registerTrackerSocket(io);

  cron.schedule('*/30 * * * *', decayTrackerScores);

  const port = Number(process.env.PORT || 5000);

  server.listen(port, () =>
    global.logger.info(`NoteVault API listening on ${port}`)
  );
};

start().catch((error) => {
  global.logger.error('Startup failed', { message: error.message });
  process.exit(1);
});
