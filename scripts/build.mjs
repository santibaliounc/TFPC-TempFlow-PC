import { readFile, readdir, writeFile } from 'node:fs/promises';

const app = new URL('../app/', import.meta.url);
const output = new URL(process.argv[2] ?? '../TempFlow-PC.html', import.meta.url);
const entry = 'app.js';
const files = (await readdir(app)).filter(name => name.endsWith('.mjs') || name === entry);
const imports = {};

for (const file of files) {
  const source = await readFile(new URL(file, app), 'utf8');
  // A file:// page can load self-contained data modules via an import map.
  const module = source.replace(/^(import\s+\{[^\n]+\}\s+from\s+['"])\.\/([^'"]+)(['"];?)$/gm,
    (_, start, dependency, end) => {
      if (!files.includes(dependency)) throw new Error(`Unknown module: ${dependency}`);
      return `${start}tfpc/${dependency}${end}`;
    });
  imports[`tfpc/${file}`] = `data:text/javascript;base64,${Buffer.from(module).toString('base64')}`;
}

const template = await readFile(new URL('index.html', app), 'utf8');
const stylesheet = await readFile(new URL('style.css', app), 'utf8');
const license = await readFile(new URL('../LICENSE', import.meta.url), 'utf8');
const portable = template
  .replace('<!doctype html>', () => `<!doctype html>\n<!--\n${license}--> `)
  .replace('<link rel="stylesheet" href="./style.css">', () => `<style>\n${stylesheet}\n</style>`)
  .replace('<script src="./app.js" type="module"></script>', () =>
    `<script type="importmap">\n${JSON.stringify({ imports }, null, 2)}\n</script>\n` +
    `<script type="module">import 'tfpc/${entry}';</script>`);

if (portable === template || portable.includes('href="./style.css"') || portable.includes('src="./app.js"')) {
  throw new Error('The portable build could not inline the application entry points.');
}

await writeFile(output, portable);
