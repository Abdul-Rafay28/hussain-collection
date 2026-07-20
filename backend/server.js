import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';

import prisma from './src/config/prisma.js';
import routes from './src/routes/routes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const FRONTEND_URL =
  process.env.FRONTEND_URL || 'http://localhost:5173';

// Hostinger reverse proxy ke peeche app chalegi
app.set('trust proxy', 1);

app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

app.get('/', (req, res) => {
  res.status(200).send('API is running');
});

app.use('/', routes);

const startServer = async () => {
  try {
    await prisma.$connect();
    console.log('MySQL/MariaDB database connected successfully');

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Database connection failed:', error.message);
    process.exit(1);
  }
};

startServer();