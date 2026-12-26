import { Camera, type MediaResult, MediaTypeSelection } from '@capacitor/camera'
import { defineStore } from 'pinia'
import { toCover } from '@/store/image'
import { useLoggerStore } from '@/store/logger.store'

const photo = { quality: 80, targetWidth: 1200, targetHeight: 1200, correctOrientation: true, editable: 'in-app' } as const

export const useCameraStore = defineStore('CameraStore', () => {
  const { error } = useLoggerStore()
  const getCover = async (getPhoto: () => Promise<MediaResult | undefined>) => {
    try {
      const { webPath } = (await getPhoto()) || {}
      return webPath && (await toCover(webPath))
    } catch (err: any) {
      // closing the camera or the gallery ends up here too
      error(err.message)
    }
  }
  const takePicture = () => getCover(() => Camera.takePhoto(photo))
  const choosePicture = () =>
    getCover(async () => {
      const { results } = await Camera.chooseFromGallery({ ...photo, mediaType: MediaTypeSelection.Photo })
      return results[0]
    })

  return {
    takePicture,
    choosePicture
  }
})
