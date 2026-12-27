# Plan

What is still open. How things work, and why, is in `AGENTS.md`.

## 1. Release 6.0.1

Uploaded to Play's internal testing. A debug build works on a Xiaomi with Android 17 and the Sony TV. In the version from Play:

- [ ] connect, show a song with its cover and a note, lock the phone for 30 seconds and come back, disconnect
- [ ] a device that still shows the old interface after its update to 6.0.0 (seen on a Lenovo tablet) shows the new one, at the latest on
      the second start
- [ ] promote it to production

## 2. iPhone

It works in the simulator with the Sony TV: connect, a song with its cover, 20 s in the background, a killed app, disconnect, and the hint
when no TV is found.

- [ ] on a real iPhone: the question about the local network, and a phone that stays locked for minutes. A free Apple account is enough to
      install it from Xcode, for 7 days at a time
- [ ] the App Store needs an Apple Developer account for 99 USD a year. Apple can waive that for a recognised non-profit with free apps: ask
      whether the church qualifies

## 3. Later

- [ ] The English catalog is empty, so English isn't offered: add a collection.
- [ ] `bun run check` fails for every `.vue` file on the Mac (Bun 1.5.0, `stdout._handle.fd`), and passes in CI.
- [ ] Sharper covers, only if needed. They are about 600x600 and go out at that size, so there is nothing to gain today. If larger ones
      come, publish them as files in `downloads/` and send the URL: the page on the TV already accepts one.
