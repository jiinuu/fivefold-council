import { mkdir, cp, rm } from 'node:fs/promises';
import { build } from 'esbuild';
await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
for (const path of ['index.html', 'styles.css', 'countries.css', 'assets']) {
  await cp(path, 'dist/' + path, { recursive: true });
}
await build({ entryPoints: ['app.js'], bundle: true, minify: true, format: 'esm', target: ['es2022'], outfile: 'dist/app.js' });
console.log('Fivefold: static production site built in dist/. Only the Supabase publishable key is included.');
