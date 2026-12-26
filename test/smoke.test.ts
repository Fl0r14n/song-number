import { afterAll, beforeAll, expect, test } from 'bun:test'
import { existsSync } from 'node:fs'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// the real app in Chrome (BUN_CHROME_PATH points to one Bun doesn't find), with the book catalog of this repo instead of GitHub
const server = Bun.serve({
  port: 0,
  fetch: async req => {
    const { pathname } = new URL(req.url)
    const file = Bun.file(pathname.startsWith('/downloads/') ? `.${pathname}` : `dist${pathname}`)
    return new Response((await file.exists()) ? file : Bun.file('dist/index.html'))
  }
})
let view: Bun.WebView
let profile: string

const until = async (expression: string) => {
  for (let i = 0; i < 100; i++) {
    const value = await view.evaluate(expression).catch(() => undefined)
    if (value) return value
    await Bun.sleep(50)
  }
  throw new Error(`never happened: ${expression}`)
}
const page = `document.querySelector('.ion-page:not(.ion-page-hidden) > ion-content')?.parentElement`
const click = async (selector: string, root = page) => {
  await until(`!!${root}?.querySelector('${selector}')`)
  await view.evaluate(`${root}.querySelector('${selector}').click()`)
}

beforeAll(async () => {
  profile = await mkdtemp(join(tmpdir(), 'song-number-test-'))
  view = new Bun.WebView({ width: 412, height: 915, backend: 'chrome', dataStore: { directory: profile } })
  await view.navigate(server.url.href)
  await view.evaluate(`localStorage.setItem('CapacitorStorage.song-number-settings-downloads', '"${server.url.origin}/downloads"')`)
  await view.navigate(`${server.url.href}books`)
}, 60_000)
afterAll(async () => {
  view?.close()
  Bun.WebView.closeAll()
  await server.stop(true)
  // Bun leaves the browser's profile behind, up to 100 MB a run, and the dying browser still writes into it
  for (let i = 0; i < 20 && existsSync(profile); i++) {
    await rm(profile, { recursive: true, force: true, maxRetries: 5 })
    await Bun.sleep(100)
  }
})

test('import a collection, pick a book, and find it again after a reload', async () => {
  await click('.empty ion-button')
  await until(`document.querySelectorAll('ion-modal ion-checkbox').length > 3`)
  await view.evaluate(`document.querySelectorAll('ion-modal ion-checkbox')[1].click()`)
  await until(`!document.querySelector('ion-modal ion-button[expand=block]').disabled`)
  await click('ion-button[expand=block]', `document.querySelector('ion-modal')`)
  await until(`!document.querySelector('ion-modal') && ${page}.querySelectorAll('ion-thumbnail').length > 0`)
  await click('ion-fab ion-fab-button')
  expect(await until(`document.querySelectorAll('ion-action-sheet:not(.overlay-hidden) button:not(.action-sheet-cancel)').length`)).toBe(2)
  await view.evaluate(`document.querySelectorAll('ion-action-sheet button')[1].click()`)
  await until(`document.querySelectorAll('ion-modal:not(.overlay-hidden) ion-checkbox').length > 3`)
  await click('ion-header ion-button', `document.querySelector('ion-modal')`)
  await until(`!document.querySelector('ion-modal')`)
  await Bun.sleep(300)

  await view.navigate(`${server.url.href}main`)
  await click('.details ion-item')
  const title = await until(`document.querySelector('ion-modal:not(.overlay-hidden) ion-label h2')?.textContent`)
  await click('ion-list ion-item', `document.querySelector('ion-modal')`)
  await until(`${page}?.querySelector('.details h3')?.textContent === ${JSON.stringify(title)}`)
  await Bun.sleep(300)

  await view.navigate(`${server.url.href}main`)
  await until(`${page}?.querySelector('.details h3')?.textContent === ${JSON.stringify(title)}`)
  await click('.details ion-item')
  expect(await until(`document.querySelectorAll('ion-modal ion-thumbnail').length`)).toBeGreaterThan(0)
}, 30_000)
