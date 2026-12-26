import { cp, rm } from 'node:fs/promises'
import { pluginVue3 } from 'bun-plugin-vue3'
import alias from './alias'

// `bun run bundle` writes the web app to dist/, which Capacitor copies into the native project.
// `bun run desktop` compiles scripts/server.ts and the web app into one executable.
const desktop = process.argv.includes('--desktop')

const shared = {
  minify: true,
  env: 'PUBLIC_*',
  define: { 'process.env.NODE_ENV': '"production"' },
  // the oldest WebViews Capacitor 9 and Ionic 9 support; lowers CSS nesting among others
  cssTarget: ['chrome111', 'safari16', 'ios16'],
  plugins: [alias, pluginVue3({ isProduction: true })]
} satisfies Partial<Bun.BuildConfig>

if (!desktop) await rm('dist', { recursive: true, force: true })

const { outputs } = await Bun.build(
  desktop
    ? {
        ...shared,
        entrypoints: ['scripts/server.ts'],
        target: 'bun',
        compile: { outfile: 'dist-desktop/song-number', aot: true, assets: ['public'] }
      }
    : {
        ...shared,
        entrypoints: ['index.html'],
        outdir: 'dist',
        splitting: true,
        publicPath: '/',
        naming: { chunk: 'assets/[name]-[hash].[ext]', asset: 'assets/[name]-[hash].[ext]' }
      }
)

if (!desktop) await cp('public', 'dist', { recursive: true })

if (desktop) {
  console.log(`dist-desktop: ${Math.round(Bun.file(outputs[0].path).size / 1e6)} MB`)
} else {
  const size = (ext: string) => Math.round(outputs.filter(o => o.path.endsWith(ext)).reduce((sum, o) => sum + o.size, 0) / 1000)
  console.log(`dist: ${size('.js')} kB js, ${size('.css')} kB css`)
}
