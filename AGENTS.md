# AGENTS.md - SongNumber

An Ionic Vue and Capacitor app that shows a song number on a Chromecast. For Android, and for Chrome and Edge on a computer. The
iPhone app works in the simulator and isn't released. `README.md` is for people who use or build the app, `plan.md` holds what is still open.

## Commands

```bash
bun i                    # Install dependencies (needs Bun 1.5 or newer)
bun run dev              # Dev server on :3000 (PORT overrides), HTTPS when .cert has a certificate
bun run build            # Type check + production build
bun run bundle           # Production build without type checking
bun run desktop          # One executable with the app inside: dist-desktop/song-number
bun run check            # Type check, .vue files included
bun run lint             # bun lint (type-aware)
bun run format           # bun fmt (write)
bun run test             # Build + all tests
bun run sync             # Build + copy to the native project, version included
```

## Project Structure

Feature-based organization under `src/`:

```
src/
  main/        # Song number selection feature
  books/       # Song book management feature
  config/      # App configuration feature
  info/        # Information display feature
  layout/      # Shared: tabs, the bar at the bottom, menus, swiping
  store/       # Pinia stores (barrel export via index.ts)
  i18n/        # Translations (en, ro)
  theme.css    # Global styles
```

Each feature folder contains `pages/`, and `components/` if it needs any. Outside `src/`: `plugins/` (native code), `receiver/` (the page on
the TV), `scripts/`, `test/` and `downloads/` (the book catalog).

## Code Style

### Formatting and linting

- `bun fmt`, configured by `[fmt]` in `bunfig.toml`: no semicolons, single quotes, 140 columns, no trailing commas, `x => x`, sorted imports
- `bun lint`, configured by `.oxlintrc.json` and not `[lint]` in `bunfig.toml`: only that form lints the script of a `.vue` file
- A promise must be awaited or marked `void`. Logger calls return nothing, so they need neither

### Conventions

Taken over from oidcraft:

- Arrow functions only, also in `receiver/index.html`. `bun lint` enforces it, except in that page
- No commentary in code. One exception: a fact the code cannot state and a reader could violate, such as a limit, a constraint or a deliberate omission. Keep it short
- No explicit return type where it can be inferred
- No file extension on a relative import

### TypeScript

- Strict mode enabled via `@vue/tsconfig`
- Use `type` imports when only needed for types
- Path alias: `@/*` resolves to `./src/*`
- `any` is allowed
- Define types/interfaces in `src/store/models.ts` for shared types
- Use `Record<string, string>` for dynamic object types

### Vue Components

- Use Composition API with `<script setup lang="ts">`
- Ionic components imported from `@ionic/vue`
- Use `defineModel<T>()` for v-model bindings
- Lazy load route components: `component: () => import('@/path/Component.vue')`
- Page components use `IonPage` as root element
- Use `useI18n()` for translations: `{{ t('pages.tabs.songs') }}`
- Modals created via `modalController.create()` and `await modal.present()`

### State Management (Pinia)

- Use `defineStore` with setup function pattern
- Barrel export all stores from `src/store/index.ts`
- Use `storeToRefs` for reactive store properties in components
- Destructure actions directly from store (not via `storeToRefs`)
- Use `storageRef` for persistent state, small values only (see _Persistence_)
- Store names: `useXxxStore()` (e.g., `useSongNumberStore`)

### Naming Conventions

- Components: PascalCase (`SongNumber.vue`, `SelectBookModal.vue`)
- Store files: kebab-case with `.store.ts` suffix (`song-number.store.ts`)
- Variables/functions: camelCase
- Constants: UPPER_SNAKE_CASE (e.g., `APPLICATION_ID`, `STORAGE_ID_DIGITS`)
- Enums: PascalCase (`MessageType`, `LogLevel`)
- Route names: lowercase (`main`, `books`, `config`, `info`)

### Error Handling

- Try/catch for async operations (e.g., Capacitor APIs)
- Silent failures acceptable for non-critical features
- Use `useLoggerStore()` for structured logging with levels: `info`, `warn`, `error`, `debug`
- Log levels persisted via `STORAGE_ID_DEBUG`
- Toast notifications for user-facing messages via logger store

### Styling

- Plain CSS (no Sass). Avoid CSS nesting (iOS 16.0-16.4, still supported by Ionic 9, lacks it); keep selectors flat
- Global styles in `src/theme.css` (Ionic CSS imports + overrides)
- Shadow-DOM Ionic components (e.g. `ion-toast`) ignore global selectors for their internals: style them via their CSS variables (`--background`, ...) or `::part()`. Scoped ones (e.g. `ion-alert`) accept plain selectors
- Component-scoped styles preferred
- A tab's `ion-content` has the class `page` (`theme.css`): a centred column on wide screens. Add `with-fab` when the page has a floating button
- Main and Info end in `src/layout/components/PresentBar.vue`: what is on the TV with an x that clears it, and one round button for the selected song: show it, or stop it when it is the one on the TV. `onTv` in `song-number.store.ts` is what the receiver last reported, never what was sent
- List items sit in `src/layout/components/SwipeItem.vue`: swipe right edits, left deletes. The swipe is only a shortcut, so each item also needs a visible button (`⋮` or x) for the same
- Use Ionic CSS utilities when possible (e.g., `ion-padding`, `ion-padding-start`)

### i18n

- Vue I18n with composition API (`legacy: false`)
- Translation files: `src/i18n/{locale}.ts` (en, ro)
- The i18n instance lives in `src/i18n/index.ts`; the locale is the device language (`navigator.languages`), falling back to `en`
- Use `useI18n()` composable in components; outside component setup (e.g. Pinia stores) use `i18n.global.t`
- Translation key pattern: `pages.{feature}.{key}` or `providers.{service}.{key}`

## Build and test

- Type checking is `bun check` with `@vue/content-mapper` for `.vue` files. The mapper is in `tsconfig.vue.json` because type-aware `bun lint` refuses a `tsconfig.json` that names one
- `scripts/build.ts` builds with `Bun.build`, `scripts/server.ts` serves. Both need the plugins `alias`, then `bun-plugin-vue3`: the build passes them itself. The dev server reads its own from `bunfig.toml`: `scripts/vue-hot.ts` wraps `bun-plugin-vue3` there, so that an edited component is swapped without reloading the page
- Environment values: write `process.env.PUBLIC_X` literally. Bun inlines only that form, and `import.meta.env` is undefined in a production build
- `bun run test` builds the app, then runs `test/`: the logic with fake plugins (`test/fakes.ts`), the TV page's script with a clock of its own, and one smoke test in Chrome. `BUN_CHROME_PATH` points to a Chrome that Bun doesn't find
- `bun run desktop` serves the app on 127.0.0.1:32142 and opens the browser. The port is part of the origin that saved books belong to, so don't change it
- Casting needs a secure page: `localhost` counts as one, another device needs HTTPS with a certificate in `.cert/`
- There is no service worker: the PWA setup went with Vite. `public/sw.js` only removes the one that apps before 6.0.0 installed, which survives updates and keeps serving the old app. Don't delete it

## Android

- `android/` is gitignored and generated, so anything native that must last belongs in `plugins/cast`: code, permissions, dependencies. It is on the Capacitor 9 template (min SDK 26, compile and target SDK 37, AGP 9.4, Gradle 9.8; the CLI needs Node 24+, or `bun run --bun`)
- The build needs a JDK 21 with `jlink`, which the Java inside IntelliJ lacks
- Native builds: `bun run sync`, then `bunx cap open android`. The Android version comes from `package.json` (6.0.0 is 600), `scripts/android.ts` writes it on every sync; regenerate icons/splash with `bun run assets`
- The plugin is Java, not Kotlin: the Cast SDK is compiled with a newer Kotlin than the one inside AGP can read
- Release builds are minified by R8: test casting in a release build after changing the plugin or upgrading Capacitor
- Target SDK 37 blocks the local network on Android 17, and with it Chromecast discovery, until the user allows `ACCESS_LOCAL_NETWORK`. The plugin asks on the first tap on connect

## iOS

- `ios/` is gitignored and generated like `android/`: `bun run ios` adds it, `scripts/ios.ts` writes the version and the `Info.plist` keys on every sync, and shrinks the splash images. Without the Bonjour names there iOS finds no Chromecast and reports no error
- `plugins/cast` gets the Cast SDK through its `Package.swift`. Google no longer publishes to CocoaPods. `cap sync` rewrites its path to Capacitor, always to the same one, so keep it that way
- Without Node, `bun run --bun ios` and `bun run --bun sync` do
- The Cast SDK suspends and resumes the session by itself, also after the app was killed (3 s in the simulator), so there is no code for rejoining as on Android
- iOS asks for the local network when the first search starts, so that waits for the first tap on connect

## App

- Chromecast integration via our own Capacitor plugin in `plugins/cast` (workspace package `cast-plugin`): Java on Android, Swift on iOS, Google's sender script on the web. No build step: the app bundles its TypeScript, `cap sync` picks up `plugins/cast/android`
- Chromecast app ID: `20CAA3A2`, namespace: `urn:x-cast:ro.biserica2.cast.songnumber`
- The accent colour is the phone's own on Android 12 and later: `plugins/theme` (workspace package `theme-plugin`) reads the wallpaper palette, `src/phone-colors.ts` sets Ionic's primary from it before the app mounts. Everywhere else the amber in `theme.css` stays. Green (connected, show) and red (stop) are fixed, because they mean something
- Books are compared by content with `isSameBook` (persisted/re-imported copies are different objects); reorderable lists use `objectKey()` for `v-for` keys since collection names may repeat
- `@ionic/pwa-elements` is the camera dialog in a browser

## Architecture

- **Bootstrapping** — `src/main.ts` defines the router, i18n and Pinia inline (there is no `router/` folder). Every page is a child of `LayoutPage.vue`; unknown paths redirect to `/main`.
- **Stores import each other through the `@/store` barrel.** `src/store/index.ts` re-exports in a deliberate order (models → ref → collections → key → image → logger → camera → song-books → song-number → chromecast → song-list → form). Adding a store means adding it there, and keeping in mind that barrel order matters for circular imports.
- **Persistence** — `storageRef(key, initial, map?)` in `src/store/ref.ts` is a `ref` backed by Capacitor Preferences (JSON-serialized). It starts at `initial`, loads asynchronously, and only begins writing back (deep watch) _after_ the first load. Code that reads a `storageRef` right at startup may see the initial value. Storage keys are `STORAGE_ID_*` constants prefixed `song-number-settings-`.
- **Book storage** — `collectionsRef` in `src/store/collections.ts` keeps each collection, covers included, in a file of its own, and a list of the files in Preferences. A changed collection goes to a new file, then the list is written, then the old file is deleted, so a killed app never loses books. Don't put covers into Preferences: Android rewrites all of them on any change. `isLoaded` tells "no books" from "not loaded yet". The selected book is the exception: it is a copy with its cover in Preferences, on purpose, so it can still be shown after it was deleted from its collection
- **Today's songs** — `song-list.store.ts`. A song names its book by title and description, and the cover comes from the collections
- **Chromecast flow** — `crome-cast.store.ts` (the filename really is misspelled) wraps `Cast` from `cast-plugin` and exposes `state` / `open` / `close` / `send` / `message`. `state` is `disabled`, `available`, `connecting`, `connected` or `suspended`, and only ever comes from the Cast SDK. `song-number.store.ts` sits on top of it: it owns the digits, book, notes and info, sends messages whose `type` comes from its `MessageType` enum (`READ=0, SONG=1, INFO=2, CLEAR=3, LEAVE=4`), and asks the TV what it shows (`READ`) after every connect. The session starts before the receiver page listens, and messages sent until then are lost without an error, so it asks every second and counts as `connected` only once the TV answered
- **Message size** — a Cast channel takes 64 KB per message. Above that a Sony TV closes the whole connection instead of refusing the message (measured: 64,511 bytes arrive, 67,583 don't). `fitCover` in `src/store/image.ts` shrinks the cover until the whole message is under 60 KB. In a browser Google's script stops at 32 KB, which `passScriptLimit` in `plugins/cast/src/web.ts` works around. A browser also gets no replies from the TV when it joins a session that another device started (Chromium 159 drops them, seen in its own log), so start the session from the browser when testing there
- **Covers are slow** — from a browser one can take seconds to arrive, a song without it a fraction of a second. So `presentNumber` sends the song first and then again with its cover, and leaves out `book` when the TV already shows it: the receiver then keeps the title and cover it has. A new receiver page must keep doing that
- **Rejoining on Android** — a locked phone switches its Wi-Fi off (a Xiaomi after 18 s), and the Cast SDK then ends the session instead of suspending it. After the app was killed, the SDK's own resume never found the TV, so it is off. `CastPlugin.java` does both: it remembers the route and waits for it, a minute after a drop and 20 s whenever the app is opened, with the state `suspended`. It selects the route only while the TV reports our receiver as running, which it recognises by `RECEIVER_NAME`, the name in the Cast console. The receiver page keeps the song for an hour without any phone (`CLOSE_AFTER`)
- **No TV found** — `requestSession` resolves when the device picker closes, with `nothingFound` when it was open for 5 seconds and listed nothing. Then `PresentBar.vue` shows a hint that opens `NoTvModal.vue`. The web can't tell, so it never shows there
- **Disconnecting** — several phones can be connected at once, so the app only leaves and never stops the receiver. It sends `LEAVE` first, and the receiver closes when the last connection goes within 10 s of that. It can't count phones: one Android phone has two connections. The disconnect reason can't be used for that: Google's script reports every cleanly closed connection as requested by the sender
- **Notes on the TV** — they run across the whole width below the cover and the number. Beside the cover a sentence was unreadable on a 15" monitor, and the page can't tell that from a large TV: both are 1280x720
- **Receiver** — `receiver/index.html` is the standalone Cast receiver page. A push to `master` that changes it goes live at https://fl0r14n.github.io/song-number/ (`.github/workflows/receiver.yml`), the URL registered under the app ID. It switches on the same numeric `type` values, so changing the message protocol means editing `MessageType` in `song-number.store.ts` **and** the receiver together. It stays on the v2 SDK on purpose: v3 stops the page as soon as the last connection closes cleanly, with no way to turn that off, and it has nothing this page needs. Its status text must stay the app's name, which is how `CastPlugin.java` recognises it. While something is shown it asks the browser to stay awake, because nothing plays on it and a TV would start its screensaver. It answers `READ` with its size and whether that worked, which the app shows in debug mode
- **Song book catalog** — `song-books.store.ts` fetches remote JSON from a user-configurable endpoint. It defaults to `PUBLIC_DOWNLOADS` in `.env`, which points at this repo's `downloads/` folder on GitHub raw. The layout is `languages.json` → `index/<lang>/collections.json` → the collection files listed in `paths`. `downloads/` is data served from `master`, not app code. The default cover comes from `public/json/cover.json`.
- **Forms** — `src/store/form.ts` provides `useForm` plus validation rules (`requiredRule`, `minLengthRule`), which toggle Ionic's `ion-valid`, `ion-invalid` and `ion-touched` classes.
- **Logging** — `useLoggerStore` shows toasts instead of writing to the console. `info` always shows; `warn`, `error` and `debug` only show at or above the persisted log level.
