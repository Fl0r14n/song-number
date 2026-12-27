# SongNumber

Pick a song number from a song book on your phone and show it on a TV or monitor with Chromecast, large enough to read from the
back row.

- **Songs:** the number, with the book's cover and your notes. Line up today's songs beforehand and show them with one tap
- **Announcements:** any text instead of a song
- **Books:** your own, with a photo as the cover, or ready-made collections to import
- **Several phones at once:** each one sees what is on the TV and can change it
- **The song stays on the TV** when the phone is locked or loses its Wi-Fi

In English and Romanian, following the language of the phone. For Android 8 or newer, and in Chrome or Edge on a computer.

Want to share a book collection? See [downloads](downloads/README.md).

## Development

Needs [Bun](https://bun.com) 1.5 or newer.

```bash
bun i              # install
bun run dev        # http://localhost:3000, edited components are swapped without reloading the page
bun run test       # build, then all tests, one of them in Chrome
bun run check      # types
bun run lint
bun run format
```

Casting works on `localhost`. To open the dev server from another device it needs HTTPS, so create a [certificate](.cert/README.md).

[AGENTS.md](AGENTS.md) explains how the app is built and why, [plan.md](plan.md) what comes next.

## Android

Needs JDK 21, the Android SDK, and Node 24 or newer. The `android/` folder is generated and not in git. Without Node, write
`bun run --bun` instead of `bun run` for `android`, `assets` and `sync`.

```bash
bun run build      # cap needs the built app to start from
bun run android    # once: create the android folder
bun run assets     # once: icon and splash screen
bun run sync       # after every change: build and copy the app into it
bunx cap open android
```

`cap open` starts Android Studio. For IntelliJ, put its path in front:
`CAPACITOR_ANDROID_STUDIO_PATH=/usr/bin/intellij-idea-ultimate-edition`, or open the `android/` folder in it.

The version comes from `package.json`: 6.0.0 becomes version code 600. A debug build installs next to the one from the Play Store.

To release, set the version, run `bun run sync`, and choose _Build → Generate Signed App Bundle_ in the IDE. Release builds are
minified, so try casting with one from Play's internal testing before it goes to production.

## Desktop

```bash
bun run desktop    # dist-desktop/song-number
```

One executable for this machine, with the app inside. It opens in the default browser, and casting needs Chrome or Edge.

## iPhone

Not in the App Store yet. It works in the simulator, on a Mac with Xcode:

```bash
bun run build         # cap needs the built app to start from
bun run ios           # once: create the ios folder, icon and splash screen included
bun run sync          # after every change
bunx cap open ios
```

## The page on the TV

`receiver/index.html` is what the Chromecast shows. A push to `master` that changes it publishes it to
https://fl0r14n.github.io/song-number/ with GitHub Pages. A Chromecast or TV may keep the old page until it is restarted.

To run your own:

1. Host the page over HTTPS. In a fork, GitHub Pages does it once it is turned on with _GitHub Actions_ as the source
2. Register a _Custom Receiver_ with its URL in the [Google Cast console](https://cast.google.com/publish)
3. Put the application ID and the name you gave it into `APPLICATION_ID` and `RECEIVER_NAME` in `src/store/crome-cast.store.ts`, and
   the same name into `STATUS` in the page
4. Until the receiver is published, add your Chromecast as a test device in the console, and restart it

## License

[GPLv2](LICENSE)
