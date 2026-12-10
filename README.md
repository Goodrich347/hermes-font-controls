# Persian Hermes (font-controls) for Hermes Desktop

Desktop plugin that controls the Persian and English typography of Hermes Desktop.

- Favorite font chips for Persian and English: every font you pick from the browser stays as a chip for one-click switching (`×` removes it, up to 10)
- Import font files (`.ttf`, `.otf`, `.woff`, `.woff2`) from Finder; family, weight, italic and variable range are read from the file, cached locally in IndexedDB, no system install needed
- System font browser with `Rescan`; chips flag fonts that are missing on this Mac
- Separate English (Latin) face via a `unicode-range` scoped `@font-face`
- Separate text sizes for Hermes replies and your own messages (`Same` = follow replies), line height, body and heading weights
- Independent sizes for the tab strip titles and the sidebar session titles (`Auto` = app default)
- Chat width: presets (Claude 680, Gemini 768, Wide 840, Roomy 960, Full), slider 480 to 1400px and a custom CSS length.
- Live preview of chat text, tabs and session rows
- Opens from an icon-only status bar chip (text-size icon, next to Glasswork) or ⌘K → `Persian Hermes: fonts & chat width`

## Privacy

No network access, no self-update and no reads outside the plugin's own `ctx.storage` and its own IndexedDB database (`hermes-font-controls`, imported font files only). Everything is CSS injected into the app plus a React popover built on the plugin SDK.

## Install

From the Hermes plugin catalog, or manually: copy `desktop/plugin.js` to `~/.hermes/desktop-plugins/font-controls/plugin.js`.
The app hot-reloads it within a few seconds.

## Versions

- `v2.5.1`: favorite chips for the English font too; removed unused preset constants
- `v2.5.0`: favorite chips replace the fixed Persian presets (Vazirmatn/Estedad were often not installed)
- `v2.4.0`: import font files from Finder (IndexedDB cache), `Rescan`, regenerated system font list, safe quoting for font names with apostrophes
- `v2.3.1`: catalog cleanup; removed the one-time read of the standalone `chat-width` plugin's storage key, so the plugin only reads its own `ctx.storage`
- `v2.3.0`: separate font size for your own messages vs Hermes replies (`Same` = follow replies)
- `v2.2.0`: chat width folded in; replaces the standalone `chat-width` plugin and migrates its saved value once
- `v2.1.0`: moved to a status bar popover (icon only), renamed Persian Hermes; font browser opens inside the popover
- `v2.0.0`: redesigned panel, tab and session title sizes, shared store (pane and route stay in sync), custom English font reachable, two-step Reset
- `v1.0.0`: original backup (Aug 2026), tag `v1.0.0-backup`
