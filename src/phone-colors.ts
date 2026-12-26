import { type Accent, getPhoneColors, type PhoneColors } from 'theme-plugin'

const toRgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).join(', ')

const toVariables = ({ color, contrast, shade, tint }: Accent) =>
  Object.entries({
    '': color,
    '-rgb': toRgb(color),
    '-contrast': contrast,
    '-contrast-rgb': toRgb(contrast),
    '-shade': shade,
    '-tint': tint
  })
    .map(([name, value]) => `--ion-color-primary${name}: ${value};`)
    .join(' ')

export const toCss = ({ light, dark }: PhoneColors) =>
  `:root { ${toVariables(light)} } @media (prefers-color-scheme: dark) { :root { ${toVariables(dark)} } }`

/** Without colours from the phone, those in theme.css stay */
export const usePhoneColors = async () => {
  try {
    const colors = await getPhoneColors()
    if (!colors) return
    const style = document.createElement('style')
    style.textContent = toCss(colors)
    document.head.append(style)
  } catch {}
}
