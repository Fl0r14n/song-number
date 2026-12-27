import { type PluginListenerHandle, registerPlugin } from '@capacitor/core'

/**
 * disabled: casting is not possible here
 * available: ready to connect
 * suspended: the connection dropped and is being restored, the TV still shows what it did
 */
export type CastState = 'disabled' | 'available' | 'connecting' | 'connected' | 'suspended'

/** code of the error `requestSession` rejects with when the user refused access to the local network (Android 17) */
export const PERMISSION_DENIED = 'PERMISSION_DENIED'

export interface CastPlugin {
  /** add the listeners first: a session that is still running is picked up right away */
  initialize(options: { appId: string; namespace: string; receiverName: string }): Promise<void>
  /**
   * shows the device picker and resolves when it closes. A connection arrives as a state.
   * nothingFound: the picker was open long enough to find a device, and none turned up. Always false on the web, which can't tell
   */
  requestSession(): Promise<{ nothingFound: boolean }>
  /** disconnects. The receiver stays for the others that are connected, and has to close itself after the last one */
  endSession(): Promise<void>
  /** a JSON string. Rejects when it was not delivered */
  send(options: { message: string }): Promise<void>
  /** the system settings of this app, where a refused permission can be granted */
  openSettings(): Promise<void>
  addListener(event: 'state', listener: (event: { state: CastState }) => void): Promise<PluginListenerHandle>
  addListener(event: 'message', listener: (event: { message: string }) => void): Promise<PluginListenerHandle>
}

export const Cast = registerPlugin<CastPlugin>('Cast', {
  web: () => import('./web').then(m => new m.CastWeb())
})
