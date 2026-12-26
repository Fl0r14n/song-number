import { rewriteDefault } from '@vue/compiler-sfc'
import type { BunPlugin } from 'bun'
import vue from 'bun-plugin-vue3'

const swap = (path: string) => `
if (import.meta.hot) {
  const id = ${JSON.stringify(Bun.hash(path).toString(36))}
  const runtime = (globalThis as any).__VUE_HMR_RUNTIME__
  Object.assign(script, { __hmrId: id })
  if (runtime && !runtime.createRecord(id, script)) runtime.reload(id, script)
  import.meta.hot.accept()
}`

// bun-plugin-vue3 for the dev server: an edited component is swapped in place, instead of reloading the page
const vueHot: BunPlugin = {
  name: 'vue-hot',
  setup: async build => {
    const loads = new Map<string, (args: any) => any>()
    const onLoad: typeof build.onLoad = ({ filter }, load) => {
      loads.set(filter.source, load)
      return build
    }
    await vue.setup({ config: build.config, onLoad, onResolve: build.onResolve.bind(build) } as typeof build)
    const [loadFile, loadScript, loadStyle] = [String.raw`\.vue$`, String.raw`\.vue\?type=script`, String.raw`\.vue\?type=style`].map(
      source => {
        const load = loads.get(source)
        if (!load) throw new Error(`bun-plugin-vue3 has no loader for ${source} any more`)
        return load
      }
    )

    build.onLoad({ filter: /\.vue$/ }, async args => {
      const file = await loadFile(args)
      const script = await loadScript({ ...args, path: `${args.path}?type=script` })
      // Bun runs an edited file before the parts it imports, so the script has to be in the file itself
      const rest = file.contents.replace(/^(import script|export \*) from .*$/gm, '')
      return { ...script, contents: rewriteDefault(script.contents, 'script', ['typescript']) + rest + swap(args.path) }
    })
    build.onLoad({ filter: /\.vue\?type=style/ }, loadStyle)
  }
}

export default vueHot
