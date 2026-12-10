import { renderToStaticMarkup } from 'react-dom/server';
import { writeFileSync } from 'node:fs';
import { TREES } from './trees';
const OUT = process.argv[2] ?? '.';
for (const [name, t] of Object.entries(TREES)) {
  (globalThis as any).__PATH__ = t.path;
  writeFileSync(`${OUT}/${name}.frag.html`, renderToStaticMarkup(t.el()));
  console.log('rendered', name);
}
