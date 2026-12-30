import mongoose from 'mongoose';
import { createApp } from './app.js';
import { env } from './config/env.js';

try {
  await mongoose.connect(env.mongoUri);
  createApp().listen(env.port, () => console.log(`API running on port ${env.port}`));
} catch (error) {
  console.error('Could not start:', error.message);
  process.exit(1);
}
