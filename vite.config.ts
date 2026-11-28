import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'

/**
 * Lightweight zero-dependency SVG sprite plugin for Vite.
 * Compiles all `.svg` files under `src/icons/svg` into inline `<symbol id="icon-<name>">`
 * definitions injected once into `document.body` via `virtual:svg-icons-register`.
 */
function svgIconsPlugin(iconDir: string): Plugin {
  const virtualModuleId = 'virtual:svg-icons-register'
  const resolvedVirtualModuleId = '\0' + virtualModuleId

  function buildSymbols(): string {
    if (!fs.existsSync(iconDir)) return ''
    const files = fs.readdirSync(iconDir).filter((file) => file.endsWith('.svg')).sort()
    const symbols: string[] = []
    for (const file of files) {
      const name = path.basename(file, '.svg')
      const raw = fs.readFileSync(path.join(iconDir, file), 'utf-8')
      const viewBoxMatch = raw.match(/viewBox=["']([^"']+)["']/i)
      const viewBox = viewBoxMatch ? viewBoxMatch[1] : '0 0 128 128'
      const innerMatch = raw.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i)
      const inner = (innerMatch ? innerMatch[1] : '')
        .replace(/<style[\s\S]*?<\/style>/gi, '')
        .replace(/<title[\s\S]*?<\/title>/gi, '')
        .trim()
      symbols.push(`<symbol id="icon-${name}" viewBox="${viewBox}">${inner}</symbol>`)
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
  const apiTarget = env.VITE_API_TARGET || 'http://localhost:8080/api'
  const devPort = Number(env.VITE_PORT || 8082)

  return {
    base: '/',
    plugins: [
      vue(),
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
          rewrite: (reqPath) => reqPath.replace(new RegExp(`^${apiPrefix}`), '')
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
            if (id.includes('echarts')) return 'chunk-echarts'
            if (id.includes('@codemirror') || id.includes('codemirror')) return 'chunk-codemirror'
            if (id.includes('element-plus') || id.includes('@element-plus')) return 'chunk-element-plus'
            if (id.includes('vue') || id.includes('pinia') || id.includes('vue-router')) return 'chunk-vue'
          }
        }
      }
    }
  }
})
