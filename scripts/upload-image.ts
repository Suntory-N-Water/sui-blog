import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const BUCKET = 'sui-blog-media';
const PUBLIC_ORIGIN = 'https://assets.blog.suise.dev';
const QUALITY = '80';

function isGif(file: string): boolean {
  const header = readFileSync(file).subarray(0, 6).toString('latin1');
  return header === 'GIF87a' || header === 'GIF89a';
}

function toWebp(source: string, output: string): void {
  if (isGif(source)) {
    execFileSync('gif2webp', ['-quiet', '-q', QUALITY, '-mixed', source, '-o', output]);
    return;
  }
  execFileSync('cwebp', ['-quiet', '-q', QUALITY, '-metadata', 'none', source, '-o', output]);
}

function upload(file: string): string {
  const digest = createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 20);
  const key = `images/${digest}.webp`;
  execFileSync(
    join(ROOT, 'node_modules', '.bin', 'wrangler'),
    [
      'r2',
      'object',
      'put',
      `${BUCKET}/${key}`,
      '--file',
      file,
      '--content-type',
      'image/webp',
      '--cache-control',
      'public, max-age=31536000, immutable',
      '--remote',
    ],
    { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] },
  );
  return `${PUBLIC_ORIGIN}/${key}`;
}

const sources = process.argv.slice(2);
if (sources.length === 0) {
  throw new Error('使い方: pnpm run image <画像のパス> [<画像のパス> ...]');
}

const workDir = mkdtempSync(join(tmpdir(), 'sui-blog-image-'));
try {
  for (const [index, source] of sources.entries()) {
    const output = join(workDir, `${index}.webp`);
    toWebp(source, output);
    console.log(upload(output));
  }
} finally {
  rmSync(workDir, { recursive: true, force: true });
}
