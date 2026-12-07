import dotenv from 'dotenv';

dotenv.config();

const requiredInProd = ['MONGO_URI', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET'];

const nodeEnv = process.env.NODE_ENV || 'development';
const isProd = nodeEnv === 'production';

if (isProd) {
  for (const key of requiredInProd) {
    if (!process.env[key]) {
      throw new Error(`Missing required environment variable in production: ${key}`);
    }
  }
}

const serveClient =
  process.env.SERVE_CLIENT !== undefined
    ? process.env.SERVE_CLIENT === 'true'
    : isProd;

const cookieSameSite =
  process.env.COOKIE_SAME_SITE || (isProd ? (serveClient ? 'lax' : 'none') : 'lax');

export const env = {
  PORT: Number(process.env.PORT) || 5000,
  NODE_ENV: nodeEnv,
  IS_PROD: isProd,
  SERVE_CLIENT: serveClient,
  COOKIE_SAME_SITE: cookieSameSite,
  MONGO_URI: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/secureshare',
  JWT_ACCESS_SECRET:
    process.env.JWT_ACCESS_SECRET || 'dev_only_access_secret_change_in_production_64chars',
  JWT_REFRESH_SECRET:
    process.env.JWT_REFRESH_SECRET || 'dev_only_refresh_secret_change_in_production_64chars',
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  CLIENT_ORIGIN: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
};
