import { join } from 'node:path'
import type { BunPlugin } from 'bun'

// Bun reads the `@/` path from tsconfig.json, but bun-plugin-vue3 resolves .vue imports itself and ignores it.
// Has to come before bun-plugin-vue3 in every plugin list.
const alias: BunPlugin = {
  name: 'alias',
  setup: build => {
    build.onResolve({ filter: /^@\/.*\.vue$/ }, ({ path }) => ({ path: join(import.meta.dir, '../src', path.slice(2)) }))
  }
}

export default alias
