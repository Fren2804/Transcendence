# Major Module of Choice — Music Player

This module covers the full music‑player subsystem, including playback state, queue logic, listening modes, and persistent behavior across navigation. It is a core part of the user experience and supports both individual listening and shared room playback.

## Why this module matters
The music player is central to the application. It is not a decorative UI element: it drives how users listen, navigate, and interact with content. A weak player would undermine the entire product, so it must behave predictably, persist state, and support multiple playback contexts.

## Our solution
- **Persistent playback state**: current track, repeat, shuffle, volume, and playback mode are restored and kept in sync.
- **Multiple playback modes**: the player supports global playback, playlist playback, and room playback.
- **Context-aware behavior**: in room mode, pause behaves differently so shared listening stays consistent.
- **Listen tracking**: tracks are counted only after the user has listened long enough to be meaningful.
- **Queue logic**: next/previous, shuffle, repeat, and track transitions must behave predictably across navigation.
- **State synchronization**: player state is stored in a shared context so the rest of the app can read and update it.

## Where it is implemented
- `src/frontend/src/context/MusicContext.jsx`
- `src/frontend/src/App.jsx`
- `src/frontend/src/components/`

## Why it deserves 2 points
The music player is a foundational subsystem that spans UI, state management, and application logic. It handles complex behavior such as persistent playback, synchronized room listening, and multi‑context queue handling. Its scope and impact on the user experience justify its status as a major module.