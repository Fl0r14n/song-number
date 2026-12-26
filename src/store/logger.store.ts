import { toastController } from '@ionic/vue'
import { defineStore } from 'pinia'
import { storageRef } from '@/store'

const STORAGE_ID_DEBUG = 'song-number-settings-log-level'

export enum LogLevel {
  INFO,
  WARN,
  ERROR,
  DEBUG
}

const present = async (msg: any, cssClass?: string) => {
  const toastSettings: any = {
    message: msg,
    duration: 3000
  }
  if (cssClass) {
    toastSettings.cssClass = cssClass
  }
  const toast = await toastController.create(toastSettings)
  return toast.present()
}

// fire and forget: no caller has a use for when the toast is up
const toast = (msg: any, cssClass: string) => void present(msg, cssClass)

export const useLoggerStore = defineStore('LoggerStore', () => {
  const logLevel = storageRef(STORAGE_ID_DEBUG, LogLevel.INFO, value => Number(value) as LogLevel)
  const info = (message: any) => toast(message, 'toast-info')
  const warn = (message: any) => {
    if (logLevel.value >= LogLevel.WARN) toast(message, 'toast-warn')
  }
  const error = (message: any) => {
    if (logLevel.value >= LogLevel.ERROR) toast(message, 'toast-error')
  }
  const debug = (message: any) => {
    if (logLevel.value >= LogLevel.DEBUG) toast(message, 'toast-debug')
  }

  return {
    logLevel,
    info,
    warn,
    error,
    debug
  }
})
