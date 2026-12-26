import { WebPlugin } from '@capacitor/core'
import type { CastPlugin, CastState } from './index'

const SENDER_SCRIPT = 'https://www.gstatic.com/cv/js/sender/v1/cast_sender.js'
// 32,768 characters, of which the script needs a few hundred for itself
const SCRIPT_LIMIT = 32_000

const loadScript = (src: string) =>
  new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.addEventListener('load', resolve)
    script.addEventListener('error', () => reject(new Error(`${src} did not load`)))
    script.src = src
    document.head.append(script)
  })

/**
 * Google's script refuses messages over 32 KB, though a TV takes 64. The limit is a constant in a private function, which then
 * hands the message to the browser's own `send`: so the script gets a placeholder, and the message takes its place there.
 */
const passScriptLimit = (message: string, send: (placeholder: string) => void) => {
  const connection = (window as any).PresentationConnection.prototype
  const browserSend = connection.send
  const placeholder = 'large message'
  connection.send = function (data: string) {
    return browserSend.call(
      this,
      data.replace(JSON.stringify(placeholder), () => message)
    )
  }
  try {
    send(placeholder)
  } finally {
    connection.send = browserSend
  }
}

const toError = (err: any) => new Error(err?.description || err?.code || 'unknown')

/** Google's Cast sender for Chrome and Edge. In other browsers the state stays `disabled` */
export class CastWeb extends WebPlugin implements CastPlugin {
  private namespace = ''
  private session: any

  private get cast() {
    return (window as any).chrome?.cast
  }

  async initialize({ appId, namespace }: { appId: string; namespace: string }) {
    this.namespace = namespace
    // called by the script
    ;(window as any).__onGCastApiAvailable = (isAvailable: boolean) => isAvailable && this.start(appId)
    await loadScript(SENDER_SCRIPT)
  }

  async requestSession() {
    await new Promise<void>((resolve, reject) =>
      this.cast.requestSession(
        (session: any) => {
          this.attach(session)
          resolve()
        },
        (err: any) => reject(toError(err))
      )
    )
  }

  async endSession() {
    // whatever the answer, this session is over for us
    await new Promise<void>(resolve => (this.session ? this.session.stop(resolve, resolve) : resolve()))
    this.detach()
  }

  async send({ message }: { message: string }) {
    if (!this.session) throw new Error('not connected')
    await new Promise<void>((resolve, reject) => {
      const send = (content: any) => this.session.sendMessage(this.namespace, content, resolve, (err: any) => reject(toError(err)))
      if (message.length < SCRIPT_LIMIT) send(JSON.parse(message))
      else passScriptLimit(message, send)
    })
  }

  async openSettings() {
    throw this.unavailable('only on Android')
  }

  private start(appId: string) {
    const { ApiConfig, SessionRequest, initialize } = this.cast
    initialize(
      new ApiConfig(
        new SessionRequest(appId),
        (session: any) => this.attach(session),
        // whether a receiver is in sight does not matter: the picker searches on its own, and a running session outlives a bad moment
        () => {}
      ),
      () => this.session || this.setState('available'),
      () => this.setState('disabled')
    )
  }

  private attach(session: any) {
    this.session = session
    session.addUpdateListener((isAlive: boolean) => {
      // a late word from a session that was replaced
      if (this.session !== session) return
      if (isAlive) this.setState(session.status === 'disconnected' ? 'suspended' : 'connected')
      else this.detach()
    })
    session.addMessageListener(this.namespace, (_namespace: string, message: string) => this.notifyListeners('message', { message }))
    this.setState('connected')
  }

  private detach() {
    this.session = undefined
    this.setState('available')
  }

  private setState(state: CastState) {
    this.notifyListeners('state', { state })
  }
}
