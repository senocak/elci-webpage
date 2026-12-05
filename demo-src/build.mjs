// Regenerate the distributable demo without writing to the Elçi checkout.
// node demo-src/build.mjs /path/to/posman/elci  (the app's npm ci must have run)
import { cp, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'

if (!process.argv[2]) throw new Error('Pass the Elçi app directory as the first argument.')
const app = path.resolve(process.argv[2])
const site = fileURLToPath(new URL('../', import.meta.url))
const tmp = await mkdtemp(path.join(tmpdir(), 'elci-web-demo-'))
const requireApp = createRequire(path.join(app, 'package.json'))
const load = name => import(pathToFileURL(requireApp.resolve(name)).href)
try {
  await cp(path.join(app, 'src'), path.join(tmp, 'src'), { recursive: true })
  await cp(path.join(site, 'demo-src/workbench.jsx'), path.join(tmp, 'demo.jsx'))
  await symlink(path.join(app, 'node_modules'), path.join(tmp, 'node_modules'), 'dir')
  // Reveal the active request inside the demo sidebar without scrolling the host page.
  const sidebarFile = path.join(tmp, 'src/components/sidebar/Sidebar.tsx')
  const sidebar = await readFile(sidebarFile, 'utf8')
  const reveal = "el?.scrollIntoView({ block: 'nearest' })"
  if (!sidebar.includes(reveal)) throw new Error('Review the demo sidebar scroll adapter for this Elçi version.')
  await writeFile(sidebarFile, sidebar.replace(reveal, `const list = el?.closest('[data-slot="scroll-area"]')
    if (!el || !list) return
    const row = el.getBoundingClientRect(), bounds = list.getBoundingClientRect()
    if (row.top < bounds.top) list.scrollTop += row.top - bounds.top
    else if (row.bottom > bounds.bottom) list.scrollTop += row.bottom - bounds.bottom`))
  const fontFile = path.join(tmp, 'src/styles/fonts.css')
  let fonts = await readFile(fontFile, 'utf8')
  for (const [,name] of fonts.matchAll(/url\(\/fonts\/([\w.-]+)\)/g)) {
    const bytes = await readFile(path.join(app, 'public/fonts', name))
    fonts = fonts.replace(`/fonts/${name}`, `data:font/woff2;base64,${bytes.toString('base64')}`)
  }
  await writeFile(fontFile, fonts)
  const logoFile = path.join(tmp,'src/components/ElciLogo.tsx')
  await writeFile(logoFile,(await readFile(logoFile,'utf8')).replace('`${import.meta.env.BASE_URL}pwa-icon.svg`',JSON.stringify('data:image/svg+xml;base64,'+(await readFile(path.join(site,'assets/emblem.svg'))).toString('base64'))))
  const { build } = await load('vite')
  const tailwind = (await load('@tailwindcss/vite')).default
  const react = (await load('@vitejs/plugin-react')).default
  const outDir = path.join(tmp, 'dist')
  const version = JSON.parse(await readFile(path.join(app,'package.json'),'utf8')).version
  await build({ configFile: false, envDir: false, root: tmp, base: './', publicDir: false,
    plugins: [react(), tailwind(), {
      name: 'demo-license-notices',
      async generateBundle(_, bundle) {
        const dirs = new Set()
        for (const chunk of Object.values(bundle)) if (chunk.type === 'chunk') {
          for (const id of Object.keys(chunk.modules)) {
            const match = id.match(/(.*\/node_modules\/(?:@[^/]+\/)?[^/]+)/)
            if (match && path.isAbsolute(match[1])) dirs.add(match[1])
          }
        }
        const notices = []
        for (const dir of [...dirs].sort()) {
          const pkg = JSON.parse(await readFile(path.join(dir,'package.json'),'utf8'))
          let text = `## ${pkg.name} ${pkg.version}\n${JSON.stringify(pkg.license ?? pkg.licenses ?? '')}\n`
          for (const item of await readdir(dir,{withFileTypes:true})) if (/^(licen[cs]e|notice|copying)/i.test(item.name)) {
            const file = path.join(dir,item.name)
            if (item.isFile()) text += '\n' + await readFile(file,'utf8')
            else if (item.isDirectory()) for (const sub of await readdir(file,{withFileTypes:true})) if (sub.isFile()) text += '\n' + await readFile(path.join(file,sub.name),'utf8')
          }
          notices.push(text)
        }
        this.emitFile({type:'asset',fileName:'licenses.md',source:notices.join('\n\n')})
      },
    }], resolve: { alias: { '@': path.join(tmp, 'src') } },
    define: { __APP_VERSION__: JSON.stringify(version), 'process.env.NODE_ENV': '"production"' },
    build: { outDir, minify: true, sourcemap: false, license: false,
      lib: { entry: path.join(tmp, 'demo.jsx'), name: 'ElciDemo', formats: ['iife'], fileName: () => 'workbench.js', cssFileName: 'workbench' },
      rolldownOptions: { output: { codeSplitting: false } } } })
  const dest = path.join(site, 'assets/demo'); await mkdir(dest, {recursive:true})
  for (const file of ['workbench.js','workbench.css','licenses.md']) await cp(path.join(outDir,file),path.join(dest,file))
  await cp(path.join(app,'public/fonts/inter-LICENSE.txt'),path.join(dest,'inter-LICENSE.txt'))
} finally { await rm(tmp,{recursive:true,force:true}) }
