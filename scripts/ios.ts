import { $, Glob } from 'bun'
import { version } from '../package.json'

// What this app needs on top of the project that `cap add ios` generates. `bun run sync` runs it every time
const PLIST = 'ios/App/App/Info.plist'
const PROJECT = 'ios/App/App.xcodeproj/project.pbxproj'
const SPLASH = 'ios/App/App/Assets.xcassets/Splash.imageset'
// iOS shows a black screen instead of a launch image over about 25 MB in memory, and the generated ones have 30
const SPLASH_SIZE = 1366
const ANCHOR = '\t<key>LSRequiresIPhoneOS</key>'

const text = (value: string) => `\t<string>${value}</string>`
const KEYS: Record<string, string> = {
  NSLocalNetworkUsageDescription: text('SongNumber looks for the Chromecast on your Wi-Fi network.'),
  // the number is APPLICATION_ID in crome-cast.store.ts. Without these iOS finds no Chromecast, and says nothing about it
  NSBonjourServices: `\t<array>\n\t\t<string>_googlecast._tcp</string>\n\t\t<string>_20CAA3A2._googlecast._tcp</string>\n\t</array>`,
  NSCameraUsageDescription: text('SongNumber takes pictures of book covers.'),
  NSPhotoLibraryUsageDescription: text('SongNumber uses your pictures as book covers.')
}

if (await Bun.file(PLIST).exists()) {
  let plist = await Bun.file(PLIST).text()
  if (!plist.includes(ANCHOR)) throw new Error(`${PLIST}: ${ANCHOR.trim()} not found, the template has changed`)
  for (const [key, value] of Object.entries(KEYS)) {
    if (!plist.includes(`<key>${key}</key>`)) plist = plist.replace(ANCHOR, () => `\t<key>${key}</key>\n${value}\n${ANCHOR}`)
  }
  await Bun.write(PLIST, plist)

  const project = await Bun.file(PROJECT).text()
  const code = version.split('.').join('')
  await Bun.write(
    PROJECT,
    project
      .replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${version};`)
      .replace(/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${code};`)
  )
  for await (const image of new Glob('*.png').scan({ cwd: SPLASH, absolute: true })) await $`sips -Z ${SPLASH_SIZE} ${image}`.quiet()
  console.log(`${PLIST}: version ${version} (${code})`)
}
