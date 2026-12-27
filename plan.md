# Plan

What is still open. How things work, and why, is in `AGENTS.md`.

## 1. Try 6.0.0 on the Chromecast (2nd gen) in church

It works on the Sony TV, from a phone and from a browser. On the Chromecast, after restarting it so that it loads the new page:

- [x] connect, show a song, show another one, clear the TV, disconnect
- [x] the largest cover arrives: "Dosare Albastre" (Biserica 2 Timișoara)
- [x] the song stays while the phone is locked, and the app finds it again afterwards
- [x] the cover is square and readable from the back row. The 15" monitor gets 1280x720 @1.5
- [x] notes are readable from the back row now that they sit in a footer across the whole width
- [x] a phone that still has the old app can show a song too

- [ ] 6.0.1 with `public/sw.js`: on a Lenovo tablet the update to 6.0.0 kept showing the old interface until the app's cache was cleared.
      The app before April 2026 had a service worker, which survives updates. Check that an update from such a version shows the new one

On any TV:

- [x] with nobody connected the song stays for an hour, then the page closes
- [x] the Sony's screensaver stays off while a song is shown. The page asks for it and the TV agrees (`awake` in the debug message)

## 2. The hint when no TV is found

Built, but the plugin's Java was never compiled: that Mac had no Android SDK. In a release build on a phone:

- [ ] with no Chromecast around, close the picker after 5 seconds or more: the hint shows in the bar at the bottom, and _Try again_ opens
      the picker
- [ ] with one in the list, or closed right away: no hint

## 3. Later

- [ ] The English catalog is empty, so English isn't offered: add a collection.
- [ ] Sharper covers, only if needed. They are about 600x600 and go out at that size, so there is nothing to gain today. If larger ones
      come, publish them as files in `downloads/` and send the URL: the page on the TV already accepts one.

## 4. iPhone

It works in the simulator with the Sony TV: connect, a song with its cover, 20 s in the background, a killed app, disconnect, and the hint
when no TV is found.

- [ ] on a real iPhone: the question about the local network, and a phone that stays locked for minutes
- [ ] once, the page on the TV stayed after the simulator disconnected. Five tries from a clean TV closed it, so another device may have been
      connected. Watch for it
- [ ] The App Store needs an Apple Developer account for 99 USD a year
