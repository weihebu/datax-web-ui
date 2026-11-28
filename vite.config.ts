import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'

/**
 * Lightweight zero-dependency SVG sprite plugin for Vite with build-time sanitization.
 * Compiles `.svg` files under `src/icons/svg` into `<symbol id="icon-<name>">`
 * definitions injected once into `document.body` via `virtual:svg-icons-register`.
 */
function svgIconsPlugin(iconDir: string): Plugin {
  const virtualModuleId = 'virtual:svg-icons-register'
  const resolvedVirtualModuleId = '\0' + virtualModuleId

  function sanitizeSvgInner(rawInner: string): string {
    return rawInner
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<title[\s\S]*?<\/title>/gi, '')
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/\s(?:xlink:)?href\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*'|javascript:[^\s>]+)/gi, '')
      .trim()
  }

  function buildSymbols(): string {
    if (!fs.existsSync(iconDir)) return ''
    const files = fs.readdirSync(iconDir).filter((file) => file.endsWith('.svg')).sort()
    const symbols: string[] = []
    for (const file of files) {
      const safeName = path.basename(file, '.svg').replace(/[^a-zA-Z0-9_-]/g, '')
      if (!safeName) continue
      const raw = fs.readFileSync(path.join(iconDir, file), 'utf-8')
      const viewBoxMatch = raw.match(/viewBox=["']([^"']+)["']/i)
      const rawViewBox = viewBoxMatch ? viewBoxMatch[1].trim() : '0 0 128 128'
      const viewBox = /^[0-9.\s,-]+$/.test(rawViewBox) ? rawViewBox : '0 0 128 128'
      const innerMatch = raw.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i)
      const inner = sanitizeSvgInner(innerMatch ? innerMatch[1] : '')
      symbols.push(`<symbol id="icon-${safeName}" viewBox="${viewBox}">${inner}</symbol>`)
    }
    return symbols.join('')
  }

  return {
    name: 'datax-svg-icons',
    resolveId(id) {
      if (id === virtualModuleId) return resolvedVirtualModuleId
      return null
    },
    load(id) {
      if (id !== resolvedVirtualModuleId) return null
      const svgContent = buildSymbols()
      return `
const svgMarkup = ${JSON.stringify(svgContent)};
if (typeof document !== 'undefined') {
  const mountSprite = () => {
    if (document.getElementById('__svg__icons__dom__')) return;
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.id = '__svg__icons__dom__';
    svg.setAttribute('aria-hidden', 'true');
    svg.style.position = 'absolute';
    svg.style.width = '0';
    svg.style.height = '0';
    svg.style.overflow = 'hidden';
    svg.innerHTML = svgMarkup;
    document.body.insertBefore(svg, document.body.firstChild);
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountSprite, { once: true });
  } else {
    mountSprite();
  }
}
`
    }
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiPrefix = env.VITE_API_PREFIX || '/dev-api/api'
  const escapedApiPrefix = apiPrefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const apiTarget = env.VITE_API_TARGET || 'http://localhost:8080/api'
  const devPort = Number(env.VITE_PORT || 8082)

  return {
    base: '/',
    plugins: [
      vue(),
      AutoImport({
        dts: false,
        resolvers: [ElementPlusResolver({ importStyle: 'css' })]
      }),
      Components({
        dts: false,
        resolvers: [ElementPlusResolver({ importStyle: 'css' })]
      }),
      svgIconsPlugin(fileURLToPath(new URL('./src/icons/svg', import.meta.url)))
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      }
    },
    css: {
      preprocessorOptions: {
        scss: {
          api: 'modern-compiler'
        }
      }
    },
    server: {
      host: '127.0.0.1',
      port: devPort,
      open: false,
      proxy: {
        [apiPrefix]: {
          target: apiTarget,
          changeOrigin: true,
          rewrite: (reqPath) => reqPath.replace(new RegExp(`^${escapedApiPrefix}`), '')
        }
      }
    },
    build: {
      outDir: 'dist',
      assetsDir: 'static',
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return
            if (id.includes('/echarts/') || id.includes('/zrender/')) return 'chunk-echarts'
            if (id.includes('/@codemirror/') || id.includes('/codemirror/') || id.includes('/@lezer/')) {
              return 'chunk-codemirror'
            }
            if (id.includes('/element-plus/') || id.includes('/@element-plus/')) return 'chunk-element-plus'
            if (/[\\/]node_modules[\\/](vue|@vue|pinia|vue-router)[\\/]/.test(id)) return 'chunk-vue'
          }
        }
      }
    }
  }
})
