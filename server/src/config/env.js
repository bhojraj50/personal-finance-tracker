import 'dotenv/config';

const { PORT, MONGO_URI, JWT_SECRET, JWT_EXPIRES_IN, CLIENT_URL } = process.env;

// Stop at startup with a clear message instead of running with an insecure or missing secret.
if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be set to at least 32 characters. See .env.example.');
}

export const env = {
  port: Number(PORT) || 4000,
  mongoUri: MONGO_URI || 'mongodb://127.0.0.1:27017/finance-tracker',
  jwtSecret: JWT_SECRET,
  jwtExpiresIn: JWT_EXPIRES_IN || '7d',
  clientUrls: (CLIENT_URL || 'http://localhost:5173').split(',').map((url) => url.trim().replace(/\/$/, '')),
};
