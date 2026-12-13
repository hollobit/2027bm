import { readFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
const { build } = await import(
  process.env.ESBUILD_PATH ? pathToFileURL(process.env.ESBUILD_PATH).href : 'esbuild'
)
const result = await build({
  entryPoints: ['app.js'],
  bundle: true,
  write: false,
  format: 'iife',
  minify: true,
  legalComments: 'eof',
})
const html = await readFile('index.html', 'utf8'),
  css = await readFile('styles.css', 'utf8')
const script = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')
const output = html
  .replace('<link rel="stylesheet" href="styles.css" />', () => '<style>' + css + '</style>')
  .replace(
    '<link rel="stylesheet" href="embark.css" />',
    '<style>' + (await readFile('embark.css', 'utf8')) + '</style>',
  )
  .replace('<script type="module" src="app.js"></script>', () => '<script>' + script + '</script>')
if (!output.includes('<style>') || !output.includes('<script>') || output.includes('src="app.js"')) {
  throw new Error('Standalone bundle is missing embedded styles or code')
}
await writeFile('play.html', output)
console.log('Built standalone play.html', Buffer.byteLength(output), 'bytes.')
