// Run from this folder:  KAYKAV_LMS=/path/to/kaykavlms node build.mjs
// (the LMS checkout needs `npm ci` first). Then: python3 wrap.py
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const here = path.resolve('.');
const LMS = path.resolve(process.env.KAYKAV_LMS ?? '../../../kaykavlms');
const esbuild = createRequire(path.join(LMS, 'package.json'))('esbuild');
const PORTFOLIO = path.resolve('../..');
const MAP = [
  [/[\\/]src[\\/]components[\\/]player[\\/]hls-player(\.tsx)?$/, 'shims/mock-player.tsx'],
  [/[\\/]src[\\/]lib[\\/]quiz[\\/]actions(\.ts)?$/, 'shims/client/quiz-actions.ts'],
  [/[\\/]src[\\/]lib[\\/]progress[\\/]actions(\.ts)?$/, 'shims/client/progress-actions.ts'],
  [/[\\/]src[\\/]lib[\\/]orders[\\/]actions(\.ts)?$/, 'shims/client/orders-actions.ts'],
];
const plugin = {
  name: 'kk',
  setup(b) {
    b.onResolve({ filter: /^server-only$/ }, () => ({ path: path.join(here, 'shims/empty.ts') }));
    b.onLoad({ filter: /\.(tsx?|mjs|js)$/ }, (a) => {
      if (a.path.startsWith(here) || a.path.includes('node_modules')) return;
      for (const [re, to] of MAP)
        if (re.test(a.path))
          return { contents: `export * from ${JSON.stringify(path.join(here, to))};`, loader: 'ts', resolveDir: here };
      if (/[\\/]actions\.tsx?$/.test(a.path)) {
        const src = fs.readFileSync(a.path, 'utf8');
        const fns = [...src.matchAll(/export\s+(?:async\s+)?function\s+(\w+)/g)].map((m) => m[1]);
        const consts = [...src.matchAll(/export\s+const\s+(\w+)/g)].map((m) => m[1]);
        return {
          contents:
            fns.map((n) => `export async function ${n}(){ return { ok: true, error: null, success: null }; }`).join('\n') +
            consts.map((n) => `\nexport const ${n} = undefined;`).join(''),
          loader: 'ts',
        };
      }
    });
  },
};
const common = {
  bundle: true,
  tsconfig: path.join(LMS, 'tsconfig.json'), nodePaths: [path.join(LMS, 'node_modules')],
  jsx: 'automatic',
  logLevel: 'warning',
  plugins: [plugin],
  alias: { 'next/link': './shims/link.tsx', 'next/navigation': './shims/navigation.ts', 'next/image': './shims/image.tsx' },
  define: { 'process.env.NODE_ENV': '"production"' },
};
await esbuild.build({
  ...common,
  entryPoints: ['render.tsx'],
  platform: 'node',
  format: 'esm',
  outfile: 'out/render.mjs',
  banner: { js: "import { createRequire } from 'module'; const require = createRequire(import.meta.url);" },
});
const r = await esbuild.build({
  ...common,
  entryPoints: ['client.tsx'],
  platform: 'browser',
  format: 'iife',
  minify: true,
  metafile: true,
  outfile: path.join(PORTFOLIO, 'kk/live/mocks.js'),
});
fs.mkdirSync('out/frags', { recursive: true });
console.log('built');
