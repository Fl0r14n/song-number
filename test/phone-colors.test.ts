import { expect, test } from 'bun:test'
import { toCss } from '@/phone-colors'

test('writes both themes, and the phone picks one', () => {
  const css = toCss({
    light: { color: '#595b81', contrast: '#ffffff', shade: '#414468', tint: '#72749b' },
    dark: { color: '#c2c3ee', contrast: '#2b2d50', shade: '#a6a8d2', tint: '#e0e0ff' }
  })
  const [light, dark] = css.split('@media (prefers-color-scheme: dark)')
  expect(light).toContain('--ion-color-primary: #595b81; --ion-color-primary-rgb: 89, 91, 129; --ion-color-primary-contrast: #ffffff;')
  expect(dark).toContain('--ion-color-primary: #c2c3ee; --ion-color-primary-rgb: 194, 195, 238;')
  expect(dark).toContain(
    '--ion-color-primary-contrast-rgb: 43, 45, 80; --ion-color-primary-shade: #a6a8d2; --ion-color-primary-tint: #e0e0ff;'
  )
})
