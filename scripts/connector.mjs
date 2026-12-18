import { mkdir, readFile, writeFile } from 'node:fs/promises';
await mkdir('build', { recursive: true });

const sdk = await readFile('public/muongozo.js', 'utf8');
for (const [source, output] of [
  ['connector-example', 'Connector'],
  ['copilot', 'Copilot'],
]) {
  const page = await readFile('public/' + source + '.html', 'utf8');
  await writeFile(
    'build/Muongozo-' + output + '.html',
    page.replace(
      '<script src="./muongozo.js"></script>',
      () => '<script>' + sdk.replace(/<\/script/gi, '<\\/script') + '</script>',
    ),
  );
}
const kit = 'build/connector-kit/';
await mkdir(kit, { recursive: true });
for (const [source, name] of [
  ['public/copilot.html', 'copilot.html'],
  ['examples/inventory.html', 'inventory.html'],
  ['examples/muongozo-setup.js', 'muongozo-setup.js'],
  ['public/muongozo.js', 'muongozo.js'],
  ['public/connector-example.html', 'connector-example.html'],
  ['docs/connectors.md', 'README.md'],
]) {
  await writeFile(kit + name, await readFile(source));
}
