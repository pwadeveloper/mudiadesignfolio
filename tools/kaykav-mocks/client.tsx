import { createRoot } from 'react-dom/client';
import { TREES } from './trees';
const name = document.body.dataset.mock!;
const t = TREES[name];
(globalThis as any).__PATH__ = t.path;
const root = document.getElementById('root')!;
createRoot(root).render(t.el());
