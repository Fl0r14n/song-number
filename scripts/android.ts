import { version } from '../package.json'

// What this app needs on top of the project that `cap add android` generates. `bun run sync` runs it every time
const FILE = 'android/app/build.gradle'

const parts = version.split('.').map(Number)
// 6.0.0 is 600, so a two-digit part would collide with another version
if (parts.length !== 3 || parts.some(part => !(part < 10))) throw new Error(`version ${version} has no Android version code`)

const DEBUG = `        debug {
            // installs next to the Play Store build (different signing key) without touching its data
            applicationIdSuffix ".debug"
            versionNameSuffix "-debug"
        }
`
const change = (text: string, from: RegExp, to: string) => {
  if (!from.test(text)) throw new Error(`${FILE}: ${from} not found, the template has changed`)
  return text.replace(from, to)
}

if (await Bun.file(FILE).exists()) {
  let gradle = await Bun.file(FILE).text()
  gradle = change(gradle, /versionCode \d+/, `versionCode ${parts.join('')}`)
  gradle = change(gradle, /versionName "[^"]*"/, `versionName "${version}"`)
  if (!gradle.includes('applicationIdSuffix')) gradle = change(gradle, /buildTypes \{\n/, `buildTypes {\n${DEBUG}`)
  await Bun.write(FILE, gradle)
  console.log(`${FILE}: version ${version} (${parts.join('')})`)
}
