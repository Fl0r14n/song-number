import { expect, test } from 'bun:test'

const html = await Bun.file('receiver/index.html').text()
const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1] || ''

/** Runs the page's own script against a fake TV with a clock of its own */
const open = (wakeLock?: { request: (type: string) => Promise<unknown> }) => {
  const answers: any[] = []
  const timers = new Map<number, { at: number; run: () => void }>()
  let [now, id, senders] = [0, 0, 0]
  let closed: number | undefined
  const bus: any = { send: (_: string, data: any) => answers.push(data), broadcast: (data: any) => answers.push(data) }
  const manager: any = { getSenders: () => Array(senders), getCastMessageBus: () => bus, start: () => {} }
  const elements: Record<string, any> = {}
  const listeners: Record<string, () => void> = {}
  const document = {
    visibilityState: 'visible',
    addEventListener: (name: string, run: () => void) => (listeners[name] = run),
    querySelector: (name: string) =>
      (elements[name] ??= {
        style: {},
        removeAttribute: () => {},
        getBoundingClientRect: () => ({ width: 1, height: 1 }),
        scrollWidth: 0,
        scrollHeight: 0
      })
  }
  const window: any = { innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1.5, close: () => (closed ??= now) }
  const receiver = {
    logger: { setLevelValue: () => {} },
    CastReceiverManager: { getInstance: () => manager },
    CastMessageBus: { MessageType: {} }
  }
  const setTimer = (run: () => void, ms: number) => {
    timers.set(++id, { at: now + ms, run })
    return id
  }
  // oxlint-disable-next-line typescript/no-implied-eval
  new Function('window', 'cast', 'document', 'setTimeout', 'clearTimeout', 'Date', 'navigator', script)(
    window,
    { receiver },
    document,
    setTimer,
    (timer: number) => timers.delete(timer),
    { now: () => now + 1e12 },
    { wakeLock }
  )
  window.onload()
  return {
    answers,
    text: (name: string) => elements[name]?.textContent,
    closedAt: () => closed,
    comeBack: () => listeners.visibilitychange(),
    send: (data: any) => bus.onMessage({ senderId: 'a', data }),
    connect: (count = 1) => (senders += count),
    disconnect: (count = 1) => {
      for (let i = 0; i < count; i++) {
        senders--
        manager.onSenderDisconnected({})
      }
    },
    wait: (seconds: number) => {
      const end = now + seconds * 1000
      while (now < end) {
        now += 1000
        for (const [key, timer] of timers) {
          if (timer.at > now) continue
          timers.delete(key)
          timer.run()
        }
      }
    }
  }
}
const HOUR = 3600

test('closes when the only phone leaves, which has two connections', () => {
  const tv = open()
  tv.connect(2)
  tv.wait(5)
  tv.send({ type: 4 })
  tv.disconnect()
  expect(tv.closedAt()).toBeUndefined()
  tv.disconnect()
  expect(tv.closedAt()).toBe(5000)
})

test('stays for the other phone, also when that one is locked later', () => {
  const tv = open()
  tv.connect(4)
  tv.send({ type: 4 })
  tv.disconnect(2)
  tv.wait(60)
  tv.disconnect(2)
  tv.wait(HOUR - 1)
  expect(tv.closedAt()).toBeUndefined()
  tv.wait(1)
  expect(tv.closedAt()).toBe((HOUR + 60) * 1000)
})

test('a phone that comes back within the hour finds its song', () => {
  const tv = open()
  tv.connect(2)
  tv.send({ type: 1, number: '45', notes: '', book: { title: 'Glorie', thumb: 'data:' } })
  tv.disconnect(2)
  tv.wait(HOUR - 10)
  tv.connect(2)
  tv.wait(HOUR)
  expect(tv.closedAt()).toBeUndefined()
  tv.send({ type: 0 })
  expect(tv.answers.at(-1)).toEqual({
    type: 1,
    number: '45',
    notes: '',
    book: { title: 'Glorie', description: undefined, thumb: true },
    screen: '1280x720 @1.5, unsupported'
  })
})

test('a song without a book keeps the title and the cover', () => {
  const tv = open()
  tv.send({ type: 1, number: '45', notes: 'a', book: { title: 'Glorie', description: 'b', thumb: 'data:' } })
  tv.send({ type: 1, number: '46', notes: '' })
  expect(tv.answers.at(-1)).toEqual({ type: 1, number: '46', notes: '', book: { title: 'Glorie', description: 'b', thumb: true } })
  expect([tv.text('.number'), tv.text('.title'), tv.text('.notes')]).toEqual(['46', 'Glorie', ''])
})

test('a message replaces the song, and clearing leaves nothing', () => {
  const tv = open()
  tv.send({ type: 1, number: '45', book: { title: 'Glorie' } })
  tv.send({ type: 2, message: 'a < b & c' })
  expect(tv.answers.at(-1)).toEqual({ type: 2, message: 'a < b & c' })
  expect([tv.text('.number'), tv.text('.title'), tv.text('.info')]).toEqual(['', '', 'a < b & c'])
  tv.send({ type: 3 })
  expect(tv.answers.at(-1)).toEqual({ type: 3 })
  expect(tv.text('.info')).toBe('')
})

test('keeps the TV awake while something is shown, and only then', async () => {
  const locks: any[] = []
  const tv = open({
    request: async () => {
      const lock = { released: false, release: async () => void (lock.released = true) }
      locks.push(lock)
      return lock
    }
  })
  const state = async () => {
    await Bun.sleep(1)
    tv.send({ type: 0 })
    return [locks.length, locks.filter(l => !l.released).length, tv.answers.at(-1).screen.split(', ')[1]]
  }
  expect(await state()).toEqual([0, 0, 'may sleep'])
  tv.send({ type: 1, number: '1' })
  tv.send({ type: 1, number: '2' })
  expect(await state()).toEqual([1, 1, 'awake'])
  locks[0].released = true
  tv.comeBack()
  expect(await state()).toEqual([2, 1, 'awake'])
  tv.send({ type: 3 })
  expect(await state()).toEqual([2, 0, 'may sleep'])
})

test('a TV that refuses to stay awake still shows the song', async () => {
  const tv = open({ request: () => Promise.reject(new DOMException('no', 'NotAllowedError')) })
  tv.send({ type: 1, number: '7' })
  await Bun.sleep(1)
  tv.send({ type: 0 })
  expect([tv.text('.number'), tv.answers.at(-1).screen]).toEqual(['7', '1280x720 @1.5, NotAllowedError'])
})
