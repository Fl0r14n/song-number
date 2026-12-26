// a Cast channel takes 64 KB per message, and an Android TV drops the whole connection above that
const MAX_MESSAGE_BYTES = 60_000

const bytes = (value: any) => new TextEncoder().encode(JSON.stringify(value)).length

const draw = (image: HTMLImageElement, maxSide: number) => {
  const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.naturalWidth * scale)
  canvas.height = Math.round(image.naturalHeight * scale)
  canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas
}

const encode = (canvas: HTMLCanvasElement, quality: number) => {
  const webp = canvas.toDataURL('image/webp', quality)
  // Safari can't write webp and answers with a much larger png
  return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', quality)
}

const load = async (src: string) => {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

/** A photo as a cover of the size the catalog uses */
export const toCover = async (src: string) => encode(draw(await load(src), 600), 0.8)

/** Makes a book's cover small enough to be cast. The receiver page is 720 px high, so the first size loses no detail */
export const fitCover = async <T extends { book: { thumb?: string } }>(message: T) => {
  if (bytes(message) <= MAX_MESSAGE_BYTES) return message
  const withCover = (thumb?: string) => ({ ...message, book: { ...message.book, thumb } })
  const room = MAX_MESSAGE_BYTES - bytes(withCover(''))
  try {
    const image = await load(message.book.thumb || '')
    for (const maxSide of [720, 480, 320]) {
      const canvas = draw(image, maxSide)
      for (const quality of [0.8, 0.6]) {
        const thumb = encode(canvas, quality)
        if (thumb.length <= room) return withCover(thumb)
      }
    }
  } catch {
    // not an image: the song is what matters
  }
  return withCover()
}
