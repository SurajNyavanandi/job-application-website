import dns from 'dns';
import mongoose from 'mongoose';
import { ENV } from './env.js';

let connectionPromise = null;

export async function connectDatabase() {
  if (isDbConnected()) return;

  if (!ENV.MONGODB_URI) {
    console.error('[MongoDB] MONGO_URI / MONGODB_URI is missing in .env');
    return;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  const connectOptions = { serverSelectionTimeoutMS: 5000 };

  connectionPromise = (async () => {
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
    } finally {
      if (!isDbConnected()) {
        connectionPromise = null;
      }
    }
  })();

  return connectionPromise;
}

export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

export function getMongoUri() {
  return ENV.MONGODB_URI;
}
