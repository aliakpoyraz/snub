# Changelog

## 1.0.0 (2026-12-20)

The first release of **Snub**, a full rewrite of **1 Click Block (X)** under a new name.

### Added

- Mute as well as block. Pick one for the button; Shift-click does the other.
- Undo in a toast after every block, and a history in the popup you can reverse anytime.
- The button in people lists: followers, following, likes, reposts and search results.
- Posts from an account you block leave the page right away.
- Optional second-click confirmation and a hover-only mode.
- A popup with a counter, history and settings, in light and dark.
- English and Turkish.
- A website with a live demo and the privacy policy: https://snub.aliakpoyraz.com

### Changed

- Works with the web app X shipped in December 2026, and still with the older layout.
- Blocks through the same request X's own menu sends, and falls back to clicking X's menu if that fails.
- A red, fixed-size button that never shifts the row it sits in.

### Fixed

- The button was missing on the post you opened on its own page. It now sits next to the author's name.
- The button was missing on ads and other posts without a timestamp.
