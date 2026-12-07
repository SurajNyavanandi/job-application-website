import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const serverEnvPath = path.resolve(__dirname, '../../.env');
const rootEnvPath = path.resolve(__dirname, '../../../.env');

if (fs.existsSync(serverEnvPath)) {
  dotenv.config({ path: serverEnvPath });
} else if (fs.existsSync(rootEnvPath)) {
  dotenv.config({ path: rootEnvPath });
}

export const ENV = {
  PORT: process.env.PORT || 5000,
  MONGODB_URI: (process.env.MONGODB_URI || process.env.MONGO_URI || '').trim(),
  EMAIL: process.env.EMAIL?.trim() || '',
  PASSKEY: process.env.PASSKEY?.trim() || ''
};
