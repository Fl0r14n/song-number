import { IonicVue } from '@ionic/vue'
import { createRouter, createWebHistory } from '@ionic/vue-router'
import { createApp } from 'vue'
import App from './App.vue'

import './theme.css'

import { defineCustomElements } from '@ionic/pwa-elements/loader'
import { createPinia } from 'pinia'
import { i18n } from '@/i18n'
import LayoutPage from '@/layout/pages/LayoutPage.vue'
import { usePhoneColors } from '@/phone-colors'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: LayoutPage,
      children: [
        {
          path: '',
          redirect: '/main'
        },
        {
          path: 'main',
          name: 'main',
          component: () => import('@/main/pages/MainPage.vue')
        },
        {
          path: 'info',
          name: 'info',
          component: () => import('@/info/pages/InfoPage.vue')
        },
        {
          path: 'books',
          name: 'books',
          component: () => import('@/books/pages/BooksPage.vue')
        },
        {
          path: 'config',
          name: 'config',
          component: () => import('@/config/pages/ConfigPage.vue')
        },
        {
          path: '/:catchAll(.*)',
          redirect: '/main'
        }
      ]
    }
  ]
})
const pinia = createPinia()

const app = createApp(App)
  .use(pinia)
  .use(IonicVue, {
    // no experimentalCloseWatcher: the Capacitor WebView supports CloseWatcher but never fires it for the
    // hardware back button (it sends the `backbutton` event), so Ionic's back handlers would never run
  })
  .use(router)
  .use(i18n)

// the service worker of apps before 6.0.0 serves the old app from its cache, see public/sw.js
const dropServiceWorker = async () => {
  if (!('serviceWorker' in navigator)) return
  for (const registration of await navigator.serviceWorker.getRegistrations()) await registration.unregister()
  for (const key of await caches.keys()) await caches.delete(key)
}
void dropServiceWorker().catch(() => {})

void router.isReady().then(async () => {
  await Promise.all([defineCustomElements(globalThis.window), usePhoneColors()])
  app.mount('#app')
})
