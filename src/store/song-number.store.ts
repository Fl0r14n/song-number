import { defineStore, storeToRefs } from 'pinia'
import { computed, ref, watch } from 'vue'
import { type Book, type Digit, fitCover, storageRef, toSongNumber, useChromeCastStore } from '@/store'

const STORAGE_ID_DIGITS = 'song-number-settings-digits'
const STORAGE_ID_NOTES = 'song-number-settings-notes'
const STORAGE_ID_BOOK = 'song-number-settings-book'
const STORAGE_ID_INFO = 'song-number-settings-info'

const ASK_EVERY = 1000
const ASK_TIMES = 15

enum MessageType {
  READ,
  SONG,
  INFO,
  CLEAR,
  LEAVE
}

// what the receiver reports to be on the screen
export interface OnTv {
  type: MessageType
  number: string
  title: string
  description: string
  hasCover: boolean
  notes: string
  info: string
}

// the receiver answers READ with the HTML of its page, so "&" comes back as "&amp;"
const htmlToText = (html: string) => new DOMParser().parseFromString(html, 'text/html').body.textContent || ''

export const useSongNumberStore = defineStore('SongNumberStore', () => {
  const chromeCastStore = useChromeCastStore()
  const { send, close, open } = chromeCastStore
  const { message, state } = storeToRefs(chromeCastStore)
  const onTv = ref<OnTv>()
  const isAskedEnough = ref(false)
  // the session starts before the page on the TV listens, and what is sent until then is lost without an error
  const connected = computed(() => state.value === 'connected' && (!!onTv.value || isAskedEnough.value))
  // on the way to a connection, or back to one that dropped
  const connecting = computed(() => !connected.value && ['connecting', 'connected', 'suspended'].includes(state.value))
  watch(
    message,
    data => {
      if (!data) {
        onTv.value = undefined
        return
      }
      const text = (v?: string) => (data.isFeedback && v ? htmlToText(v) : v || '')
      // a song without a book leaves the one on the TV in place
      const last = data.type === MessageType.SONG && !data.book ? onTv.value : undefined
      onTv.value = {
        type: data.type,
        number: text(data.number),
        title: last?.title || text(data.book?.title),
        description: last?.description || text(data.book?.description),
        hasCover: last?.hasCover || !!data.book?.thumb,
        notes: text(data.notes),
        info: text(data.message)
      }
    },
    { flush: 'sync' }
  )
  const presenting = computed(() => onTv.value?.type === MessageType.SONG || onTv.value?.type === MessageType.INFO)
  const castButton = computed(() => ({
    disabled: state.value === 'disabled',
    color: (connected.value && 'success') || 'primary',
    src: 'icon/cast-icon.svg'
  }))
  const digits = storageRef<Digit[]>(STORAGE_ID_DIGITS, [
    {
      pos: 0,
      val: 0
    },
    {
      pos: 1,
      val: 0
    },
    {
      pos: 2,
      val: 0
    }
  ])
  const digitsLength = computed({
    get: () => digits.value.length,
    set: size => {
      const value: Digit[] = []
      for (let i = 0; i < size; i++) {
        value.push({
          pos: i,
          val: 0
        })
      }
      digits.value = value
    }
  })
  const number = computed(() => toSongNumber(digits.value))
  const info = storageRef(STORAGE_ID_INFO, '')
  const notes = storageRef(STORAGE_ID_NOTES, '')
  const book = storageRef<Book>(STORAGE_ID_BOOK, {})
  // counts what was sent to the screen, so that a cover never follows after something newer
  let shows = 0
  const show = (msg: any) => {
    shows++
    return send(msg)
  }
  const clear = () => show({ type: MessageType.CLEAR })
  const cast = () => {
    if (state.value === 'available') return open()
    return state.value === 'connected' ? send({ type: MessageType.LEAVE }).then(close) : close()
  }
  const readPresented = () => send({ type: MessageType.READ })
  const presentInfo = () => show({ type: MessageType.INFO, message: info.value })
  const isBookOnTv = computed(() => {
    const tv = onTv.value
    const { title, description } = book.value
    return tv?.type === MessageType.SONG && tv.title === (title || '') && tv.description === (description || '')
  })
  const presentNumber = async () => {
    const song = { type: MessageType.SONG, number: number.value, notes: notes.value }
    const { thumb, ...text } = book.value
    if (isBookOnTv.value && (onTv.value?.hasCover || !thumb)) {
      await show(song)
      return
    }
    // a cover can take seconds to arrive, so the number goes ahead of it
    await show({ ...song, book: text })
    if (!thumb) return
    const own = shows
    const withCover = await fitCover({ ...song, book: { ...text, thumb } })
    if (own === shows && withCover.book.thumb) await send(withCover)
  }
  const isNumberShown = computed(() => isBookOnTv.value && onTv.value?.number === number.value && onTv.value.notes === notes.value)
  const isInfoShown = computed(() => onTv.value?.type === MessageType.INFO && onTv.value.info === info.value)
  watch(state, (now, _, onCleanup) => {
    isAskedEnough.value = false
    if (now !== 'connected') return
    let asked = 0
    const ask = () => {
      if (onTv.value || asked === ASK_TIMES) {
        isAskedEnough.value = true
        clearInterval(timer)
        return
      }
      asked++
      void readPresented()
    }
    const timer = setInterval(ask, ASK_EVERY)
    onCleanup(() => clearInterval(timer))
    ask()
  })
  return {
    connected,
    connecting,
    presenting,
    castButton,
    info,
    notes,
    book,
    digits,
    onTv,
    isNumberShown,
    isInfoShown,
    clear,
    cast,
    readPresented,
    presentInfo,
    presentNumber,
    digitsLength,
    number
  }
})
