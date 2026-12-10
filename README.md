# Persian Hermes (font-controls) for Hermes Desktop

Desktop plugin that controls the Persian and English typography of Hermes Desktop.

- Persian font presets (Abar, Vazirmatn, Estedad, System) and a system font picker; presets flag fonts that are not installed
- Separate English (Latin) face via a `unicode-range` scoped `@font-face`
- Separate text sizes for Hermes replies and your own messages (`Same` = follow replies), line height, body and heading weights
- Independent sizes for the tab strip titles and the sidebar session titles (`Auto` = app default)
- Chat width: presets (Claude 680, Gemini 768, Wide 840, Roomy 960, Full), slider 480 to 1400px and a custom CSS length. Replaces the standalone `chat-width` plugin and migrates its saved value once
- Live preview of chat text, tabs and session rows
- Opens from an icon-only status bar chip (text-size icon, next to Glasswork) or ⌘K → `Persian Hermes: fonts & chat width`

## Install

Copy `desktop/plugin.js` to `~/.hermes/desktop-plugins/font-controls/plugin.js`.
The app hot-reloads it within a few seconds.

## Versions

- `v2.3.0`: separate font size for your own messages vs Hermes replies (`Same` = follow replies)
- `v2.2.0`: chat width folded in; replaces the standalone `chat-width` plugin and migrates its saved value once
- `v2.1.0`: moved to a status bar popover (icon only), renamed Persian Hermes; font browser opens inside the popover
- `v2.0.0`: redesigned panel, tab and session title sizes, shared store (pane and route stay in sync), custom English font reachable, two-step Reset
- `v1.0.0`: original backup (Aug 2026), tag `v1.0.0-backup`
