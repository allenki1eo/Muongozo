import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

await mkdir('build', { recursive: true });

async function bundle(component, path, styles, template) {
  const entry = component === 'Player';
  const { outputFiles } = await build({
    stdin: {
      contents: `import { createRoot } from 'react-dom/client';
      import Entry from './src/${path}';
      const props = ${entry ? "JSON.parse(document.querySelector('#lesson').textContent)" : '{}'};
      createRoot(document.querySelector('#root')).render(<Entry {...props}/>);`,
      resolveDir: process.cwd(),
      loader: 'tsx',
    },
    jsx: 'automatic',
    define: {
      'process.env.NODE_ENV': '"production"',
      ...(template ? { LEARNER_TEMPLATE: JSON.stringify(template) } : {}),
    },
    bundle: true,
    minify: true,
    write: false,
    legalComments: 'inline',
  });
  const css = (
    await Promise.all(
      styles.map((s) =>
        readFile('src/' + s + '/' + (s === 'enterprise' ? 'style' : s) + '.css', 'utf8'),
      ),
    )
  ).join('\n');
  const code = outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  const html = `<!doctype html>
<html lang="${path === 'enterprise/Demo' ? 'en' : 'sw'}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'">
<title>Muongozo · Hanki</title>
<style>body{margin:0}${css}</style></head>
<body><div id="root"></div>${entry ? '<script type="application/json" id="lesson"><!--LESSON_JSON--></script>' : ''}<script>${code}</script></body></html>`;
  if (entry) return html;
  await writeFile('build/Muongozo-' + component + '.html', html);
}
await bundle('Academy', 'academy/Academy', ['academy']);
await bundle('Live', 'live/Live', ['live']);
const learner = await bundle('Player', 'studio/Player', ['live', 'studio']);
await bundle('Studio', 'studio/Studio', ['live', 'studio'], learner);
await import('./connector.mjs');
const warehouse = await readFile('build/Muongozo-Connector.html', 'utf8');
await bundle('Brain', 'brain/Demo', ['brain'], warehouse);

await bundle('Studio-9', 'enterprise/Demo', ['enterprise', 'brain']);
