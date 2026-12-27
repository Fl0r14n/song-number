import { alertController } from '@ionic/vue'
import { Cast, type CastState, PERMISSION_DENIED } from 'cast-plugin'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { i18n } from '@/i18n'
import { useLoggerStore } from '@/store'

const APPLICATION_ID = '20CAA3A2'
const NAMESPACE = 'urn:x-cast:ro.biserica2.cast.songnumber'
// the name in the Cast Developer Console
const RECEIVER_NAME = 'SongNumber'

export const useChromeCastStore = defineStore('ChromeCastStore', () => {
  const log = useLoggerStore()
  const { t } = i18n.global
  const state = ref<CastState>('disabled')
  const event = ref<string>()
  const noTvFound = ref(false)
  const message = computed(() => (event.value && JSON.parse(event.value)) || undefined)

  const logError = (err: any) => log.error(`${t('providers.chromecast.error')}${err.message}`)

  const init = async () => {
    try {
      await Cast.addListener('message', e => {
        log.debug(`${t('providers.chromecast.messageReceived')}${e.message}`)
        event.value = e.message
      })
      await Cast.addListener('state', e => {
        log.debug(`${t('providers.chromecast.session')}${e.state}`)
        // what the TV showed before says nothing about now: it is asked again after connecting
        if (e.state !== 'connected') event.value = undefined
        if (e.state !== 'available') noTvFound.value = false
        state.value = e.state
      })
      await Cast.initialize({ appId: APPLICATION_ID, namespace: NAMESPACE, receiverName: RECEIVER_NAME })
    } catch (err) {
      logError(err)
    }
  }

  const askForPermission = async () => {
    const alert = await alertController.create({
      header: t('providers.chromecast.permissionTitle'),
      message: t('providers.chromecast.permission'),
      buttons: [
        { text: t('providers.chromecast.cancel'), role: 'cancel' },
        { text: t('providers.chromecast.settings'), handler: () => void Cast.openSettings() }
      ]
    })
    await alert.present()
  }

  const open = async () => {
    noTvFound.value = false
    try {
      noTvFound.value = (await Cast.requestSession()).nothingFound
    } catch (err: any) {
      if (err.code === PERMISSION_DENIED) await askForPermission()
      else log.debug(`${t('providers.chromecast.error')}${err.message}`)
    }
  }

  const close = () => Cast.endSession().catch(logError)

  const send = (msg: any) => Cast.send({ message: JSON.stringify(msg) }).catch(logError)

  void init()

  return {
    open,
    close,
    message,
    noTvFound,
    state,
    send
  }
})
