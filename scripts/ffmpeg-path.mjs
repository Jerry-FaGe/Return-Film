import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const local = fileURLToPath(
  new URL(
    '../node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe',
    import.meta.url,
  ),
);
export const ffmpeg =
  process.env.FFMPEG_PATH ||
  (process.platform === 'win32' && existsSync(local) ? local : 'ffmpeg');
