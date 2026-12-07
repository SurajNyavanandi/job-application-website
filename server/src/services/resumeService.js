import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SERVER_RESUME_DIR = path.resolve(__dirname, '../../resume');
const ROOT_RESUME_DIR = path.resolve(__dirname, '../../../resume');
export const RESUME_DIR = fs.existsSync(SERVER_RESUME_DIR) ? SERVER_RESUME_DIR : ROOT_RESUME_DIR;

export function getDetectedResume() {
  try {
    const dirsToCheck = [SERVER_RESUME_DIR, ROOT_RESUME_DIR];
    for (const dir of dirsToCheck) {
      if (!fs.existsSync(dir)) continue;
      const files = fs.readdirSync(dir);
      const resumeFile =
        files.find((f) => /\.(pdf|docx|doc)$/i.test(f)) ||
        files.find((f) => !/\.txt$/i.test(f));

      if (resumeFile) {
        const fullPath = path.join(dir, resumeFile);
        const stat = fs.statSync(fullPath);
        return {
          filename: resumeFile,
          path: fullPath,
          sizeBytes: stat.size,
          sizeFormatted: `${(stat.size / (1024 * 1024)).toFixed(2)} MB`
        };
      }
    }
  } catch (err) {
    console.error('Error scanning resume directory:', err.message);
  }
  return null;
}
