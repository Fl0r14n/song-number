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

Covers are about 600x600 and go out at that size, so there is nothing to gain today. If larger ones come:

- Publish them as files in `downloads/` and send the URL. The receiver page already accepts one. The TV needs internet for it.
- For photos taken on the phone: send the image in pieces and let the receiver put them together and remember it, so each book is sent
  once. Needs the new receiver page below.

## 3. Receiver on the v3 SDK

- Move `receiver/index.html` from `cast_receiver.js` (v2) to the Web Receiver SDK v3 (`cast.framework`). No shutdown date for v2 was
  found, so this isn't urgent.
- Use `textContent` instead of `innerHTML`: any phone on the network can currently inject HTML, and a `<` in the notes breaks the text.
- Keep the state in a JS object rather than reading it back from the page.
- `htmlToText` in `song-number.store.ts` undoes the HTML the current page answers with. It can go once this page is live.
- Make it readable from the back row: the cover on one side, a much larger number on plain black. Text now sits on the cover image, so
  the contrast depends on the photo.
- Set `disableIdleTimeout`: v3 closes an app that plays no media.
- Lay the page out in `vw`/`vh` instead of a fixed 1280x720.
- Register it under a second app ID for testing, so the live one keeps working meanwhile.

## 4. Book storage

All collections, covers included, are one JSON value in Preferences, rewritten in full on every edit.

- One key per collection plus an index key, or covers as files through `@capacitor/filesystem` with only the path stored.
- Migrate on first start: read the old key, write the new ones, then delete the old key.
- In `storageRef`, a change made before the first load finishes is overwritten by the stored value. Fix it in the same step.

## 5. Tests and CI

- `bun test` for the logic without a UI: song number and leading zeros, `isSameBook`, `storageRef`, the cast message format.
- One smoke test with `Bun.WebView`: import a collection, pick a book, check it is still there after a reload.
- Add `bun test` to `.github/workflows/ci.yml`, which already runs the format, type and lint checks and the build.

## 6. Design

- **Songs for today:** line up the numbers before the service, then tap through them. Each entry has a number, a book and notes; "Show"
  moves on to the next one. The list is saved, and emptied by hand. The biggest addition here, and probably the most useful.
- **Labels on the tabs:** Song, Message, Books, Settings.
- **Visible edit and delete:** a `⋮` menu on each book and collection. Today they only appear on a swipe.
- **A look of its own:** one accent colour taken from the app icon instead of Ionic's default blue, and a dark theme tuned for dim rooms.

## 7. Smaller things

- [ ] Replace the deprecated `Camera.getPhoto` with `takePhoto` and `chooseFromGallery`. They return a file, so read it through `webPath`.
- [ ] Cancelling an import should stay on Settings instead of jumping to Books.
- [ ] `manifest.webmanifest` points to `../icons/`, but the icons are in `/icon/`. It says png for webp files, and `index.html` doesn't
      link to it. Fix all three or delete it.
- [ ] The English catalog is empty: add a collection, or hide languages that have none.
- [ ] Importing the same collection twice adds it twice.
- [ ] The Android version is set by hand in the generated project. A small script after `cap add` could take it from `package.json`
      (5.0.3 → 503) and set the `.debug` suffix, so `android/` can be recreated at any time.
- [ ] Editing a `.vue` file reloads the page instead of swapping the component. That needs hot reload support in `bun-plugin-vue3`.

## 8. iOS, parked

The App Store needs an Apple Developer account for 99 USD a year.

- The Swift half of `plugins/cast`, plus the local network usage texts in `Info.plist`.
- `cap add ios`, on a Mac with Xcode 27. Minimum iOS 16.
