# Plan

In order: each step makes the next one easier. iOS is parked.

## 1. Test casting on real devices

Works from a browser on the Sony TV: the number shows in about 0.03 s, the largest cover (44 KB) in 0.13 s. From a phone with
Android 17 (debug build) the number takes about 0.06 s and the largest cover 0.18 s:

- our own plugin in `plugins/cast` instead of `cordova-chromecast`, and target SDK 37 with it
- covers shrunk until the whole message is under 60 KB, the largest was 147 KB (the measured limits are in `AGENTS.md`)

Done when, on the Chromecast (2nd gen) and the Sony TV, from a phone:

- [x] the receiver URL in the Cast Developer Console is https://fl0r14n.github.io/song-number/
- [ ] with nobody connected the song stays for an hour, then the app on the TV closes
- [x] connect, show a song, show another one without stopping, stop (Sony, release build)
- [x] "Dosare Albastre" (Biserica 2 Timișoara), the largest cover, arrives (Sony, release build)
- [x] the app follows along after Wi-Fi off and on, and an app restart
- [x] the same after a phone was locked for 6 minutes without Wi-Fi
- [x] disconnecting one of two phones keeps the song on the TV, disconnecting the last one closes the app there
- [x] discovery works on a phone with Android 17, after allowing it and after first refusing it
- [x] the same in a release build
- [ ] all of it on the Chromecast (2nd gen)

## 2. Sharper covers, only if needed

Covers are about 600x600 and go out at that size, so there is nothing to gain today. If larger ones come, publish them as files in
`downloads/` and send the URL. The receiver page already accepts one. The TV needs internet for it.

## 3. After the release

- [ ] `htmlToText` in `song-number.store.ts` undoes the HTML the old receiver page answered with. It can go once no TV has that page in its cache.
- [ ] The English catalog is empty, so English isn't offered: add a collection.
- [ ] Editing a `.vue` file reloads the page instead of swapping the component. That needs hot reload support in `bun-plugin-vue3`.
- [ ] A Sony TV starts its screensaver over the song after a while.

## 4. iOS, parked

The App Store needs an Apple Developer account for 99 USD a year.

- The Swift half of `plugins/cast`, plus the local network usage texts in `Info.plist`.
- `cap add ios`, on a Mac with Xcode 27. Minimum iOS 16.
