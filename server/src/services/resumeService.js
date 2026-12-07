import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const RESUME_DIR = path.resolve(__dirname, '../../../resume');

export function getDetectedResume() {
  try {
    if (!fs.existsSync(RESUME_DIR)) {
      fs.mkdirSync(RESUME_DIR, { recursive: true });
    }
    const files = fs.readdirSync(RESUME_DIR);
    const resumeFile =
      files.find((f) => /\.(pdf|docx|doc)$/i.test(f)) ||
      files.find((f) => !/\.txt$/i.test(f));

    if (resumeFile) {
      const fullPath = path.join(RESUME_DIR, resumeFile);
      const stat = fs.statSync(fullPath);
      return {
        filename: resumeFile,
        path: fullPath,
        sizeBytes: stat.size,
        sizeFormatted: `${(stat.size / (1024 * 1024)).toFixed(2)} MB`
      };
    }
  } catch (err) {
    console.error('Error scanning resume directory:', err.message);
  }
  return null;
}
