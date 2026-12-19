import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.AUDIT_PORT || 4174);
const URL = `http://127.0.0.1:${PORT}/`;

async function up(url) {
  try {
    const response = await fetch(url);
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Ensures `vite preview` is answering on the audit port. If a preview server
 * is already running (for example, started by hand) it is reused and left
 * running; otherwise one is started and stopped by the returned cleanup.
 */
export async function ensurePreview() {
  if (await up(URL)) return { url: URL, stop: async () => {}, reused: true };

  const viteBin = join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
  if (!existsSync(viteBin)) throw new Error('vite is not installed. Run npm install first.');
  if (!existsSync(join(ROOT, 'dist', 'index.html'))) {
    throw new Error('dist/ is missing. Run npm run build first.');
  }

  const child = spawn(
    process.execPath,
    [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'],
    { cwd: ROOT, stdio: 'ignore', windowsHide: true },
  );
  child.unref();

  const deadline = Date.now() + 20_000;
  while (Date.now() < deadline) {
    if (await up(URL)) break;
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  if (!(await up(URL))) {
    child.kill();
    throw new Error('vite preview did not start in time.');
  }

  return {
    url: URL,
    reused: false,
    stop: async () => {
      child.kill();
    },
  };
}
