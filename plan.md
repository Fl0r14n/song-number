# Plan

What is still open. How things work, and why, is in `AGENTS.md`.

## 1. Try 6.0.0 on the Chromecast (2nd gen) in church

It works on the Sony TV, from a phone and from a browser. On the Chromecast, after restarting it so that it loads the new page:

- [ ] connect, show a song, show another one, clear the TV, disconnect
- [ ] the largest cover arrives: "Dosare Albastre" (Biserica 2 Timișoara)
- [ ] the song stays while the phone is locked, and the app finds it again afterwards
- [ ] the cover is square and readable from the back row. The monitor is 4:3, and with _Debug_ on the app says which size the page got.
      If that is 1280x720 and the picture is squeezed, the page needs a "this TV is 4:3" setting
- [ ] a phone that still has the old app can show a song too

On any TV:

- [ ] with nobody connected the song stays for an hour, then the page closes
- [ ] the Sony's screensaver stays off while a song is shown. The page asks for it and the TV agrees (`awake` in the debug message)

## 2. A hint when no TV is found

Some phones don't find the Chromecast although it is there. The search runs in Google Play services and asks on the local network, so with
several connections at once the question can leave on the wrong one, and the app can't choose. When nothing is found after a few seconds,
say what to try:

1. Turn off mobile data for a moment
2. Turn off dual-band Wi-Fi, switching between networks, and network acceleration (seen on a Xiaomi, exact combination unknown.
   Dual-band and switching alone do work at home)
3. Be on the same Wi-Fi as the Chromecast, not on a guest network
4. Allow access to the local network (Android 17)

The device picker is Google's own dialog, so the hint has to appear next to it or after it was closed without a choice.

## 3. Later

- [ ] The English catalog is empty, so English isn't offered: add a collection.
- [ ] Sharper covers, only if needed. They are about 600x600 and go out at that size, so there is nothing to gain today. If larger ones
      come, publish them as files in `downloads/` and send the URL: the page on the TV already accepts one.

## 4. iPhone, parked

The App Store needs an Apple Developer account for 99 USD a year.

- The Swift half of `plugins/cast`, plus the local network usage texts in `Info.plist`
- `cap add ios`, on a Mac with Xcode 27. Minimum iOS 16
