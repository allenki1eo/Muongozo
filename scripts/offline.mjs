import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const { outputFiles } = await build({
  stdin: {
    contents: `import { createRoot } from 'react-dom/client';
      import Academy from './src/academy/Academy';
      createRoot(document.querySelector('#root')).render(<Academy/>);`,
    resolveDir: process.cwd(),
    loader: 'tsx',
  },
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
  bundle: true,
  minify: true,
  write: false,
  legalComments: 'inline',
});
const styles = await readFile('src/academy/academy.css', 'utf8');
const code = outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
await mkdir('build', { recursive: true });
await writeFile(
  'build/Muongozo-Academy.html',
  `<!doctype html>
<html lang="sw"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'">
<title>Muongozo · Hanki</title>
<style>body{margin:0}${styles}</style></head>
<body><div id="root"></div><script>${code}</script></body></html>`,
);
