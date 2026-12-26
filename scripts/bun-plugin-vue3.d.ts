// The package ships TypeScript source that doesn't compile under TypeScript 7; tsconfig.vue.json points here instead.
import type { BunPlugin } from 'bun'

export function pluginVue3(options?: { isProduction?: boolean }): BunPlugin
declare const plugin: BunPlugin
export default plugin
