import fs from 'node:fs';
import path from 'node:path';

const TYPES: Record<string, string> = {
  svg: 'image/svg+xml',
  png: 'image/png',
  jpg: 'image/jpeg',
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  glb: 'model/gltf-binary',
};

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: parts } = await params;
  const file = path.join(process.cwd(), 'content', 'assets', ...parts);
  if (!fs.existsSync(file)) return new Response('not found', { status: 404 });
  const ext = path.extname(file).slice(1);
  return new Response(fs.readFileSync(file), {
    headers: { 'content-type': TYPES[ext] ?? 'application/octet-stream' },
  });
}
