import dns from 'dns';
import mongoose from 'mongoose';
import { ENV } from './env.js';

export async function connectDatabase() {
  if (!ENV.MONGODB_URI) {
    console.error('[MongoDB] MONGO_URI / MONGODB_URI is missing in .env');
    return;
  }

  const connectOptions = { serverSelectionTimeoutMS: 5000 };

  try {
    await mongoose.connect(ENV.MONGODB_URI, connectOptions);
    console.log(`[MongoDB] Connected to ${ENV.MONGODB_URI}`);
  } catch (err) {
    // Some local/ISP DNS resolvers refuse SRV lookups required by mongodb+srv:// URIs.
    if (ENV.MONGODB_URI.startsWith('mongodb+srv://') && /querySrv/i.test(err.message)) {
      try {
        dns.setServers(['8.8.8.8', '1.1.1.1']);
        await mongoose.connect(ENV.MONGODB_URI, connectOptions);
        console.log(`[MongoDB] Connected (via fallback DNS) to ${ENV.MONGODB_URI}`);
        return;
      } catch (retryErr) {
        console.error('[MongoDB] Connection error:', retryErr.message);
        return;
      }
    }
    console.error('[MongoDB] Connection error:', err.message);
  }
}

export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

export function getMongoUri() {
  return ENV.MONGODB_URI;
}
