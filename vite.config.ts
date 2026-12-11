import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { dirname, join, relative, isAbsolute } from 'node:path'
import { fileURLToPath, URL } from 'node:url'

const ROOT = dirname(fileURLToPath(import.meta.url))

/**
 * Dev only: when a file under ./assets is added or replaced (e.g. a new pond.png), re-run the image
 * pipeline so src/assets is regenerated and Vite hot-reloads it. If the file is a cutout source,
 * rembg runs first (needs the project .venv; see scripts/remove-bg.py).
 */
function assetPipeline(): Plugin {
  const assetsDir = join(ROOT, 'assets')
  const CUTOUT = /^story[\\/](leaves|black-seed|makhana-\d|truck|sack|kadai-cutout)\.png$/
  const python = () => {
    const venv = process.platform === 'win32' ? join(ROOT, '.venv', 'Scripts', 'python.exe') : join(ROOT, '.venv', 'bin', 'python')
    return process.env.FOXBOWL_PYTHON || (existsSync(venv) ? venv : 'python')
  }
  const run = (cmd: string, args: string[]) =>
    new Promise<number>(resolve => {
      const p = spawn(cmd, args, { cwd: ROOT, stdio: 'inherit' })
      p.on('error', err => {
        console.error(`[images] could not start ${cmd}: ${err.message}`)
        resolve(1)
      })
      p.on('exit', code => resolve(code ?? 1))
    })

  return {
    name: 'foxbowl-asset-pipeline',
    apply: 'serve',
    configureServer(server) {
      server.watcher.add(assetsDir)
      const pending = new Set<string>()
      let timer: ReturnType<typeof setTimeout> | undefined
      let queue = Promise.resolve()

      const flush = () => {
        const files = [...pending]
        pending.clear()
        queue = queue.then(async () => {
          const cutouts = files.map(f => CUTOUT.exec(f)?.[1]).filter((n): n is string => Boolean(n))
          console.log(`[images] changed: ${files.join(', ')}`)
          if (cutouts.length && (await run(python(), ['scripts/remove-bg.py', ...cutouts])) !== 0)
            console.warn('[images] rembg failed; cutouts keep their old version. Set up .venv (see scripts/remove-bg.py).')
          if (files.some(f => !/\.mp4$/i.test(f))) await run(process.execPath, ['scripts/process-images.mjs'])
          if (files.some(f => /\.mp4$/i.test(f))) await run(process.execPath, ['scripts/extract-frames.mjs'])
        })
      }
      const onFile = (file: string) => {
        const rel = relative(assetsDir, file)
        if (rel.startsWith('..') || isAbsolute(rel) || !/\.(png|jpe?g|webp|svg|ico|mp4)$/i.test(rel)) return
        pending.add(rel)
        clearTimeout(timer)
        timer = setTimeout(flush, 500) // let the file finish copying
      }
      server.watcher.on('add', onFile)
      server.watcher.on('change', onFile)
    },
  }
}

/**
 * Build only: each page is a lazy chunk, which would normally start downloading only after the main
 * bundle has run. This adds a tiny inline script to index.html that preloads the chunk (and its
 * shared imports) for the URL being opened, in parallel with the main bundle.
 */
function routePreload(): Plugin {
  // [path regex, page module, optional above-the-fold image to preload (asset name prefix)]
  const PAGES: [string, string, string?][] = [
    ['^/$', 'src/pages/HomePage.tsx'],
    ['^/shop/?$', 'src/pages/ShopPage.tsx', 'packet-front-sm-'],
    ['^/product/', 'src/pages/ProductPage.tsx'],
    ['^/recipes/?$', 'src/pages/RecipesPage.tsx'],
    ['^/recipes/.+', 'src/pages/RecipePage.tsx'],
  ]
  return {
    name: 'foxbowl-route-preload',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const bundle = ctx.bundle
        if (!bundle) return html
        const chunks = Object.values(bundle).filter(c => c.type === 'chunk')
        const entry = chunks.find(c => c.isEntry)
        const files = (page: string) => {
          const chunk = chunks.find(c => c.facadeModuleId?.replaceAll('\\', '/').endsWith(page))
          if (!chunk) return []
          return [chunk.fileName, ...chunk.imports.filter(f => f !== entry?.fileName)].map(f => `/${f}`)
        }
        const image = (prefix?: string) => {
          const a = prefix && Object.values(bundle).find(f => f.type === 'asset' && f.fileName.startsWith(`assets/${prefix}`))
          return a ? `/${a.fileName}` : ''
        }
        const routes = PAGES.map(([re, page, img]) => [re, files(page), image(img)])
        const script = `<script>(function(){var r=${JSON.stringify(routes)},p=location.pathname,d=document;function L(rel,h,as){var l=d.createElement('link');l.rel=rel;l.href=h;if(as){l.as=as;l.fetchPriority='high'}d.head.appendChild(l)}for(var i=0;i<r.length;i++)if(new RegExp(r[i][0]).test(p)){r[i][1].forEach(function(h){L('modulepreload',h)});if(r[i][2])L('preload',r[i][2],'image');break}})()</script>`
        return html.replace('</head>', `    ${script}\n  </head>`)
      },
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), assetPipeline(), routePreload()],
  server: {
    // the Python venv and the image cache are not app source
    watch: { ignored: ['**/.venv/**', '**/.cache/**'] },
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
})
