# Open Intelligent NSH

[English](README.md) · [中文](README.zh-CN.md)

**The Open Intelligent UI component inventory, ported to [NSH](https://nsh.dev) as a native TSX component library in the solid-glass visual language.**

NSH 0.8 · 55/55 source entries addressed · 55 ported · 0 blocked · MIT

This repository is an NSH app **and** a component library:

- `src/ui/` — the library: tokens, solid-glass materials, Lucide icons, and every ported component.
- `src/demo/` — the catalog app that renders every entry in representative states.
- `theme.json` — the solid-glass token set (dark-first; light values included).
- `docs/screenshots/` — real screenshots of the packaged web build, inspected one by one.

The source inventory is [wzc520pyfm/open-intelligent-ui](https://github.com/wzc520pyfm/open-intelligent-ui) (MIT): 55 UI SDK entries plus 15 layout primitives and six content widgets. This port keeps the inventory and the behavior contracts, but re-expresses the API idiomatically for NSH and TSX: `nsh/base` owns interaction semantics, and every surface is painted from one theme.

![Foundations](docs/screenshots/01-foundations.png)

| Forms | Data |
| --- | --- |
| ![Forms](docs/screenshots/03-forms.png) | ![Data](docs/screenshots/18-data.png) |

| Dialog | Select |
| --- | --- |
| ![Dialog](docs/screenshots/08-dialog-open.png) | ![Select](docs/screenshots/06-select-open.png) |

## Why this exists

Open Intelligent UI proves that an agent can compose an interface from a small behavior library and a design document. NSH proves that the same interface can render natively, without a webview, from TSX. This repository is the bridge: the same component inventory, the same solid-glass design tokens, the same Lucide icon language, but every control is an NSH component and every surface reads `token()`.

The visual language is a style reference from Keel (`web/theme.json`, `web/src/ui/kit`, `web/src/screens`). No Keel component code was copied; the token values and the material recipe (rim light → inner edge → contact shadow → shade) are reproduced as design data.

## Quick start

Requirements:

- NSH CLI 0.8.x (`nsh --version`).
- Rust 1.100.1 for the NSH runner, installed through rustup. A custom `cargo` fork may come first on `PATH`; use the shim below so NSH's runner builds with the pinned toolchain.
- Chrome/Chromium and `playwright-core` only for regenerating screenshots.

```bash
git clone https://github.com/jixoai/open-intelligent-nsh
cd open-intelligent-nsh

# Toolchain shim (macOS example; the host suffix comes from rustup)
rustup toolchain install "1.100.1-$(rustup run stable rustc -vV | sed -n 's/^host: //p')" --profile minimal
./scripts/nsh-with-rustup.sh check
./scripts/nsh-with-rustup.sh run --target web --port 13690
```

Open `http://127.0.0.1:13690`. The demo has ten catalog sections; the sidebar switches between them.

Package and verify:

```bash
./scripts/nsh-with-rustup.sh check
./scripts/nsh-with-rustup.sh test
./scripts/nsh-with-rustup.sh package --target web -o dist/web
cd "dist/web/Open Intelligent NSH" && python3 -m http.server 13691 --bind 127.0.0.1
```

## Use the library in another NSH app

The library is plain TSX; there is no build step or runtime package.

1. Copy `src/ui/` and `theme.json` into your app, or add this repository as a git submodule and import from `src/ui`.
2. Point `nsh.json` at the theme: `"theme": "theme.json"`, `"appearance": "dark"`.
3. Import from the library root:

```tsx
import { Button, Card, CardHeader, Input, Select, Tabs, Toast } from "./src/ui";

<Card>
  <CardHeader title="Deploy" description="Production · main" />
  <Input placeholder="Release name" />
  <Button icon="upload" label="Deploy" onPress={() => {}} />
</Card>
```

Every component accepts `style`/`hoverStyle`/`activeStyle`/`focusStyle` overrides and forwards `accessibilityLabel`, so an app can adapt density without forking the look. Components never read a raw color; retune `theme.json` instead.

> The demo app is the integration test. Removing or renaming a token breaks the catalog, not just a type.

## Component inventory

Status legend:

- **ported** — the entry's core behavior and visual states are implemented; the scope column lists the parts that are intentionally delegated to `nsh/base`, the platform or the host.

All 55 entries are ported. Two platform handoffs stay explicit: a desktop drop may supply a path without bytes (`FileInput.onReadPath`), and pixel encoding needs an offscreen canvas (`cropImage` rejects with `ERR_FEATURE_UNAVAILABLE_ON_PLATFORM` where the host has none, while the cropper still reports the crop rectangle). Neither is a blocked entry. Crop drags hold the responder for the whole gesture so a parent `Scroll` cannot take it; touch behavior should still be checked on a real device.

### UI SDK 55 entries

| # | Source entry | Status | NSH implementation | Scope / notes |
|---|---|---|---|---|
| 1 | Accordion | ported | `Accordion` | Single/multiple, reveal, disabled; native trigger semantics. |
| 2 | Alert Dialog | ported | `AlertDialog` | Destructive confirm, modal focus, Escape/backdrop close. |
| 3 | Autocomplete | ported | `Autocomplete` | Free text + filtered suggestions; no group/status parts. |
| 4 | Avatar | ported | `Avatar` | Image, initials fallback, presence dot. |
| 5 | Button | ported | `Button`, `IconButton`, `ButtonGroup` | 6 variants, 4 sizes, loading, disabled, selected, invalid. |
| 6 | Calendar | ported | `Calendar` | Single/range grid, month/year toggles, keyboard; weekday/month labels via `renderItem`. |
| 7 | Carousel | ported | `Carousel` | Swipe, wheel, previous/next, pagination, native index. |
| 8 | Checkbox | ported | `Checkbox`, `CheckboxGroup` | Checked, indeterminate, disabled; group of options. |
| 9 | Collapsible | ported | `Collapsible` | Reveal, preserved content, expanded state for AT. |
| 10 | Color Picker | ported | `ColorPicker` | Area, hue/alpha sliders, hex field, presets, eyedropper (platform-gated). |
| 11 | Combobox | ported | `Combobox` | Search, single/multiple, chips, clear; no create/select-all parts. |
| 12 | Command | ported | `Command` | Virtualized rows, groups, shortcuts, loading and empty states; no pages subpart. |
| 13 | Date Input | ported | `DateInput` | ISO text entry with invalid/disabled states; a segmented editor is not exposed by `nsh/base`. |
| 14 | Date Picker | ported | `DatePicker` | Popover calendar, range, presets, clearable. |
| 15 | Dialog | ported | `Dialog` | Centered modal, blurred backdrop, Escape/backdrop close. |
| 16 | Drawer | ported | `Drawer` | Bottom/side sheet, grabber, footer; no detents. |
| 17 | Field | ported | `Field`, `FieldLabel`, `FieldDescription`, `FieldError`, `FieldSet`, `FieldGroup` | Label/description/error/set/group. |
| 18 | File Input | ported | `FileInput` | Native picker, drag/drop and clipboard paste; accept/size/count validation, removable glass file rows. Desktop paths resolve through `onReadPath`; the app owns upload/form submission. |
| 19 | Hover Card | ported | `HoverCard` | Hover and keyboard preview; native placement. |
| 20 | Image Cropper | ported | `ImageCropper`, `cropImage` | Box/frame modes, draggable selection + 8 handles, zoom/rotate/flip, keyboard. `cropImage` renders real pixels with OffscreenCanvas; a host without offscreen canvases still gets the crop rectangle. |
| 21 | Input | ported | `Input`, `InputGroup`, `InputClear` | Sizes, clear group, invalid/disabled; native typing/IME. |
| 22 | Label | ported | `Label` | Accessible naming for a control. |
| 23 | Listbox | ported | `Listbox` | Always-visible single choice with selected row. |
| 24 | Menu | ported | `Menu` | Actions, checks, shortcuts, destructive items, separators; no submenu part. |
| 25 | Menubar | ported | `Menubar` | Cross-platform row of menus; the OS application menu is not used on macOS. |
| 26 | Meter | ported | `Meter` | Low/high thresholds and semantic tone. |
| 27 | Navigation Menu | ported | `NavigationMenu` | Trigger panels and links; no animated viewport indicator. |
| 28 | Number Input | ported | `NumberInput` | Step, min/max, suffix, disabled. |
| 29 | OTP Input | ported | `OTPInput` | Paste/autofill, masked, groups, complete event. |
| 30 | Pagination | ported | `Pagination` | Ellipses, previous/next, disabled ends, current page. |
| 31 | Password Input | ported | `PasswordInput` | Reveal toggle, invalid and disabled states. |
| 32 | Popover | ported | `Popover` | Anchored glass surface, Escape/outside close. |
| 33 | Preferences | ported | `Preferences` | Real settings panel persisted in NSH Storage; appearance applies through `setColorScheme`. The source's DOM data-attribute controller has no direct NSH analogue, so the panel exposes the record and a live preview. |
| 34 | Progress | ported | `Progress` | Determinate, indeterminate, success/warning/danger tone. |
| 35 | Radio | ported | `Radio`, `RadioGroup` | Group arrow keys, disabled, checked/unchecked. |
| 36 | Rating | ported | `Rating` | Whole stars, readonly, each star a named control. |
| 37 | Resizable | ported | `Resizable` | Native drag between panels, keyboard-accessible handles. |
| 38 | Scroll Area | ported | `ScrollArea` | Native scrolling with a themed thumb and edge clipping. |
| 39 | Segmented Control | ported | `SegmentedControl` | One-of-few with a native sliding indicator. |
| 40 | Select | ported | `Select` | Searchable, clearable, disabled; item-array API over `nsh/base`. |
| 41 | Separator | ported | `Separator`, `Divider` | Horizontal/vertical hairline. |
| 42 | Slider | ported | `Slider` | Single value and range, min/max/step, disabled. |
| 43 | Switch | ported | `Switch` | On/off, disabled, sm/default. |
| 44 | Tabs | ported | `Tabs` | Pill and line variants, native indicator, disabled tab. |
| 45 | Textarea | ported | `Textarea` | Multiline, rows, invalid, disabled. |
| 46 | Time Input | ported | `TimeInput` | Segmented hour/minute(/second), 12/24-hour. |
| 47 | Timeline | ported | `Timeline` | Complete/current/upcoming marks and connectors. |
| 48 | Toast | ported | `Toast`, `ToastStack` | Tone, description, action, dismiss; the host owns the queue (as in the source). |
| 49 | Toggle | ported | `Toggle`, `ToggleGroup` | Pressed state and arrow-key group. |
| 50 | Token Input | ported | `TokenInput` | Removable chips and inline entry. |
| 51 | Toolbar | ported | `Toolbar`, `ToolbarButton`, `ToolbarGroup`, `ToolbarSeparator` | One tab stop, arrow keys, groups. |
| 52 | Tooltip | ported | `Tooltip` | Hover delay, keyboard focus, shortcut, Escape. |
| 53 | Tree | ported | `Tree` | Virtualized hierarchy, expand/collapse, selection, typeahead. |
| 54 | Trigger Menu | ported | `TriggerMenu` | `@`/`#`/`/` triggers at the caret; no group/status parts. |
| 55 | Waterfall | ported | `Waterfall` | Shared time axis, start/duration, slow/error tone; no expandable spans. |

### IUI layout primitives (15)

`Box`, `Row`, `Grid`, `GridItem`, `Card`, `Title`, `BodyText`, `Badge`, `Icon`, `Divider`, `Spacer`, `MediaImage`, `Link`, `List`, `ListItem` — all exported from `src/ui`. They read the same tokens and are used by the demo.

### Content widgets (6)

| Source widget | NSH implementation | Notes |
|---|---|---|
| Chart | `Chart` | Canvas bar/line/area/donut; chart-1…5 tokens; no webview. |
| Stat | `Stat` | Metric, delta, trend, detail. |
| Number | `NumberValue` | Number/currency/percent/compact. |
| DataTable | `DataTable` | Wraps `nsh/base`'s virtualized table; only visible cells are made. |
| CodeBlock | `CodeBlock` | Monospace, selectable, copy, scroll. |
| Skeleton | `Skeleton` | Pulse on the groove material. |

## Design tokens

The single source is `theme.json`; `src/ui/tokens.ts` exposes typed getters and scale constants. No component writes a raw hex value.

| Group | Values |
|---|---|
| Surfaces | `background #161616`, `card rgba(72,72,72,.46)`, `popover rgba(45,45,45,.96)`, `panel rgba(255,255,255,.045)` |
| Ink | `foreground #d4d4d4`, `muted-foreground #b5b5b5`, `primary #f2f2f2`, `primary-foreground #171717` |
| Glass | `glass-rim / inner / edge`, `glass-shade / lift / contact`, `field`, `field-rim`, `field-edge`, `well-shade`, `well-rim` |
| Status | `success #46bf72`, `warning #ff8a30`, `danger #ff5c5c`, `info #4099ff`, with `*-tint` variants |
| Charts | `chart-1…5` |
| Spacing | 2, 4, 6, 8, 12, 16, 24, 32, 40 pt |
| Type | 9, 10, 11, 12, 13, 14, 16, 18, 20, 24, 30 pt; 400/500/600/700 |
| Radius | 4, 6, 8, 12, 16, 20, pill; semantic `radius` 12, `radius-card` 12, `radius-control` 6 |
| Motion | 120 / 180 / 260 ms + standard/emphasis/exit curves |

The material recipe (shared with Keel's solid-glass):

1. A 1 px glass edge (`border`), plus an inner 1 px rim (`inset 0 0 0 1px`).
2. A top rim light (`inset 0 1px 0 glass-rim`).
3. A contact shadow underneath (`0 1px 2px glass-contact`).
4. A popover shade for panels (`0 24px 60px -18px glass-shade`).
5. A backdrop blur for panels and popovers.

Light values are present in `theme.json`; the demo is dark-first. Appearance switching uses NSH's theme machinery, not per-component branches.

## Evidence

All screenshots are real renders of the **packaged** web build, not mockups.

```bash
./scripts/nsh-with-rustup.sh check          # 0 errors
./scripts/nsh-with-rustup.sh test           # 33 component tests, 32 passed (1 known desktop-drop failure)
./scripts/nsh-with-rustup.sh package --target web -o dist/web
(cd "dist/web/Open Intelligent NSH" && python3 -m http.server 13691 --bind 127.0.0.1)
node scripts/screenshots.mjs                # 27 screenshots into docs/screenshots/
```

`Spacing.test.tsx` locks the popup padding and gap values to the upstream
Open Intelligent derivation through real layout (`app.layout`), so a revert of
any one value fails the suite. `Evidence.test.tsx` captures the same seven
popup states as `scripts/screenshots.mjs` at 2x for before/after comparison:

```bash
./scripts/nsh-with-rustup.sh test --target macos Evidence.test.tsx   # writes docs/screenshots/evidence/241-p1-popup-spacing/after
```

A headless run (`nsh test`) still runs those assertions; it only skips the PNG
write, because a headless engine lays out but does not draw.

Each section renders the default plus the states that are meaningful for that control; not every entry exposes all five (a static Timeline has no loading state, a Color Picker has no empty state). The state matrix lives in `src/demo/sections-*.tsx`. The screenshot run also dispatches a real browser drop of a 4 KB file onto the 1 KB FileInput and fails if the rejection is missing.

I inspected the images one by one and fixed what they showed: dialog centering and backdrop, nested trigger presses, combobox icon/clear placement, calendar weekday/month headers, radio layout, cropper viewport/crop framing, and card growth.

| Screenshot | What it proves |
|---|---|
| `01-foundations.png` | Button variants/sizes/states, badges, avatars, loading, empty, surfaces, progress, tooltip/popover, toasts |
| `02-foundations-hover.png` | A real pointer-hover state on an outline button |
| `03-forms.png` / `04-forms-lower.png` | Inputs, field errors, checkbox/switch/radio, sliders, rating, number/OTP/password/token |
| `05-selection.png` / `06-select-open.png` | Select, combobox, autocomplete, listbox, segmented control, toggle, toolbar; open select |
| `07-overlays.png` / `08-dialog-open.png` / `08b-alert-open.png` / `09-drawer-open.png` / `10-popover-open.png` / `11-tooltip-hover.png` | Every overlay, closed and open |
| `12-menus.png` / `13-menu-open.png` | Menu, menubar, command palette, trigger menu; open menu |
| `14-dates.png` / `15-datepicker-open.png` | Calendar, date picker, date input, time input |
| `16-navigation.png` / `17-tree.png` | Tabs, accordion, collapsible, pagination, navigation menu, selected tree row |
| `18-data.png` / `19-data-lower.png` | DataTable loading/empty, Canvas charts, stats, timeline, waterfall, code, progress |
| `20-media.png` | Carousel, color picker, resizable, scroll area, image placeholders |
| `21-files.png` | Full image cropper with selection, handles and controls; File Input and Preferences below |
| `21b-cropper-result.png` | The cropper after a real OffscreenCanvas pixel crop, with the rendered preview |
| `21d-cropper-rotate-flip.png` | Rotate 90° + flip horizontally: selection and pixel preview agree |
| `21c-preferences-grid.png` | Preferences restored to Grid/Compact with the live preview reflowed |
| `21e-web-drop-reject.png` | A real browser drop of a 4 KB file rejected by the 1 KB cap (the byte-size regression) |
| `22-narrow.png` | Responsive shell at 900 px; cards stack |

## nshm decision (Rust components)

No custom Rust nshm is needed for this catalog today:

- **DataTable** is the one genuinely high-frequency surface. It delegates to `nsh/base`'s `DataTable`, whose rows and cells are virtualized in Rust; only visible cells are created. The TSX wrapper only styles parts.
- **Chart and Waterfall** draw in a single Canvas pass; there is no per-frame JS, no virtual DOM diff, and no per-row component. A nshm would move the same drawing to Rust without changing the frame budget.
- A Rust nshm adds a toolchain and build-cache burden to every consumer. The benefit is not justified without profiling data.

Revisit when a real app shows a bottleneck: a waterfall with thousands of spans that needs hit-testing/expansion, or a table that needs client-side computation (sort/aggregate) over millions of rows. Then the candidate is an nshm for `Waterfall` (layout + hit-testing) or a richer `DataTable` model, not a wholesale rewrite.

## Roadmap

- [ ] Package `src/ui` as a versioned TSX library (or an `nsh`-consumable module) with semver and an import map.
- [ ] Add light-theme screenshots and a real appearance switch test.
- [ ] Add `nsh test` coverage for every interactive entry (keyboard, disabled, open/close); the current suite covers rendering, press state, dialog, select, file pick/drop/validation, handle placement, ratio retention, clipboard failure, cropper geometry and preferences persistence.
- [ ] Add visual regression: compare the 27 screenshots in CI.
- [ ] Fill the partial parts: Combobox create/select-all, Command pages, Menu submenus, Drawer detents, NavigationMenu viewport indicator, Waterfall expandable spans.
- [ ] Keel plugin integration (see below).

## Keel plugin integration — what remains

This repository is **not** integrated into Keel yet, by design. The next steps, in order:

1. **Adopt the package**: add `src/ui` + `theme.json` to Keel as an internal workspace package (or a git submodule) and expose `@keel/open-intelligent-nsh`.
2. **Start with five high-frequency components**: `Button`, `Input`, `Dialog`, `Tabs`, `DataTable`. Replace Keel's kit imports one screen at a time; keep Keel's gates (`scripts/kit-imports.mjs`, theme-only colors, focus rings).
3. **Prove parity**: run Keel's visual/behavior checks and screenshot the same five components in Keel's shell; do not remove the old kit until the five are green.
4. **Wire the renderer**: register this library as the `components` map for `open-intelligent-ui`'s `<IntelligentUI>` so IUI markup resolves `Button`, `Dialog`, `Tabs`, … to NSH components instead of UI SDK web parts.
5. **Native check**: build the macOS app through the rustup shim (`scripts/package-native.sh` pattern) and capture AppKit screenshots; the web target is already verified.
6. **Release**: version the library, document the breaking surface, and only then make it the default.

The non-goal is a big-bang replacement: the catalog is intentionally a superset, so Keel can adopt it component by component.

## Project layout

```
App.tsx                     demo entry
src/ui/                     library
  tokens.ts styles.ts icons.tsx
  primitives.tsx selection.tsx overlays.tsx navigation.tsx
  menus.tsx forms.tsx files.tsx cropper.tsx preferences.tsx media.tsx data.tsx layout.tsx
src/demo/                   catalog shell + sections
docs/screenshots/           real packaged-build screenshots
scripts/nsh-with-rustup.sh  pinned toolchain shim
scripts/screenshots.mjs     Playwright evidence run
theme.json                  solid-glass tokens
```

## Contributing

1. Read the NSH design guides (`https://nsh.dev/docs/design-guides/`) and the nshm docs (`https://nsh.dev/zh-CN/docs/nshm/`).
2. Use `nsh/base` for behavior. Do not hand-roll a shadcn visual copy; if NSH has no primitive, compose NSH primitives and document the gap.
3. Tokens only: no raw hex, px font size, or z-index in a component. Add a token to `theme.json` if a role is missing.
4. Every control needs: rest, hover, active, focus-visible, disabled, plus loading/empty/error where meaningful; keyboard and accessible names.
5. Add a demo state and regenerate screenshots. A visual change without a new screenshot is not accepted.
6. Run `nsh check`, `nsh test`, `nsh package --target web`, and inspect the images before opening a PR.

## License and attribution

MIT. See [LICENSE](LICENSE) and [NOTICE](NOTICE).

- Component inventory and behavior contracts: [Open Intelligent UI](https://github.com/wzc520pyfm/open-intelligent-ui), MIT.
- Lucide icon path data: [Lucide](https://lucide.dev), ISC.
- NSH and nsh/base: [nsh.dev](https://nsh.dev).
- Solid-glass visual language and token values: Keel design reference; no source code copied.
