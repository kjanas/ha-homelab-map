# Changelog

## Unreleased

### Features

- Datalines: `can_be_off: true` for devices that are often switched off, such as a TV or a game console. Without a link the cable and its port are grey instead of red. They still turn red when the sensor is unavailable or missing.
- Thresholds: an entry can have its own `entity`, so another sensor decides the colour, e.g. a client count that turns red when an unknown device joins. On badges, `blink: true` makes the value fade slowly in and out while that entry is reached.

### Fixes

- Badges with `show_border: true` are now opaque: the moving dashes of a cable no longer run across a badge placed on top of it.

## 1.5.0

### Features

- `drawer`: a round button that rolls out into a row or grid of chips on click, e.g. all containers of a server. `grid: [rows, columns]` and `chip_size` lay the chips out automatically (chips inside have no `at` or `size`); with two or more rows it opens to a rectangle with rounded corners. Closed, it shows how many of its chips have an update and blinks red while a hidden chip is down. Drawers start closed and each browser remembers which ones it opened. The map reserves the open size, so nothing moves when a drawer opens.
- Chip gauges: `cpu_entity` and `ram_entity` (% values) draw two thin rings inside a chip – CPU outside, memory inside – orange from 70 % and red from 90 %, hidden at 0 or without data. Both values are in the chip's tooltip. `gauge_toggle: true` adds a **Gauges** switch that hides them.
- Visual editor: drawers with `grid` and `chip_size` fields; chips in a drawer have no position or size fields and can't be dragged; chips of a closed drawer can't be clicked on the empty canvas beside it, and picking one in the list frames its drawer. A grid too small for its chips, and a switches panel position without any switch, are refused with a clear message.

### Fixes

- Visual editor: when Home Assistant's form controls can't be loaded, the side panel says "Form controls unavailable – use Show code editor" and the browser console gets one warning with the reason, instead of silently showing empty forms ([#9](https://github.com/kjanas/ha-homelab-map/issues/9)).
- Visual editor: closing the dialog or switching to the code editor mid-drag cancels pending animation frames and stops the resize observer, so nothing changes the configuration after the editor is gone ([#10](https://github.com/kjanas/ha-homelab-map/issues/10)).

### Development

- `test/editor.js` runs the editor element on stubbed DOM nodes to check that disconnecting cancels its frames, that the resize observer follows connect and disconnect, and that a failed form load warns once.

## 1.4.0

### Features

- Visual editor: the card editor shows the map with an editing layer. Drag items (rack devices snap to half units), resize them, draw cables with Shift+click, move waypoints and reconnect cable ends by drag and drop, and edit every option in forms generated from the card's own key lists. Undo/redo, grid, zoom and a full-screen mode are included. Every change is validated with the card's own rules before it is written, and a refused change says why. The editor lives in `ha-homelab-map-editor.js`, next to the card, and is only loaded when the editor opens; if that file is missing or from another version, the card falls back to the code editor.

### Development

- `test/editor.js` checks that the editor only offers keys the card accepts and labels every field, that every new item it creates is valid, that its forms read every scene back unchanged, and its rename, delete, duplicate, reorder, reverse, VLAN rename and half-filled pair logic.
- A release now bumps `VERSION` in both `ha-homelab-map.js` and `ha-homelab-map-editor.js`; a test fails if they differ.

## 1.3.0

### Features

- Values from entity attributes: every entity option (`entity`, `status_entity`, `update_entity`, `small_entity`, `usage_entity`, `temperature`, and a dataline's `status`, `rx` and `tx`) also takes `{entity: …, attribute: …, unit: …}`, for integrations that report values such as a switch port's rates as attributes rather than separate sensors ([#6](https://github.com/kjanas/ha-homelab-map/issues/6)). `unit` is optional and replaces the unit that attributes don't have. Clicking opens the entity, and a missing attribute is reported once in the browser console.

### Fixes

- When the card is added twice as a dashboard resource (e.g. through HACS and as a manual copy), the copy that loads second no longer stays silent: the browser console names both versions and says which file was ignored.
- `icon_color` on a chip with `image`, an endpoint without `icon` or a badge with `icon: none` is rejected with "has no effect", like other options that do nothing; so is `speed` on a port with a fixed `state`.
- A port with neither `entity` nor `state` says "no entity" in its tooltip instead of "missing".

### Development

- Tests run with Deno (`deno task test`) and in CI on Ubuntu, macOS and Windows.

## 1.2.0

### Features

- Ports without a link entity, such as on an unmanaged switch: a `port` no longer needs `entity`, and the new `state` sets a fixed state instead (`active`, `warn`, `inactive`, `fault` or `disabled`) ([#3](https://github.com/kjanas/ha-homelab-map/issues/3)). A port without an entity can't be clicked.
- Half-width rackdevices: `side: left` or `side: right` puts a rackdevice in that half of the rack, so two can sit side by side on a shelf ([#4](https://github.com/kjanas/ha-homelab-map/issues/4)). It works with half-U heights, so four 0.5U half-width devices fill one U.
- Icon colour: `icon_color` on the card colours every MDI icon (endpoints, badges, chips, ports), and `icon_color` on an endpoint, badge, chip, `ports` or `port` overrides it for that item ([#5](https://github.com/kjanas/ha-homelab-map/issues/5)). This replaces overriding `--hhm-text-dim` with card-mod, which also recoloured labels and cables.

### Fixes

- Panning a zoomed map with one finger no longer stops after a few pixels.

## 1.1.0

### Features

- Rackdevices and fan panels can be half a U high or start halfway down a U: `u` and `units` accept steps of 0.5 (`u: 2.5`, `units: 1.5`) for custom-built or half-height equipment ([#1](https://github.com/kjanas/ha-homelab-map/issues/1)). Racks stay whole numbers of U, and two items still can't share any part of a U.

## 1.0.0

First stable release. Homelab Map is now in the default HACS store, so it can be installed by searching for it in HACS, without adding a custom repository. Same features and fixes as 0.103.0.

## 0.103.0

Everything from the 0.102.1 pre-release (below), plus:

### Fixes

- Rate sensors in `Mbps`, `Gbps` or `Kbps` (as listed in the docs) are read instead of showing `—` and stopping the cable animation.
- After panning or pinching on a touch screen, the first tap on ⤢, ⚙ or a switch is no longer swallowed.
- Screen readers see the map's items instead of a single image, the ⤢ and ⚙ buttons have proper names, and ⚙ says whether the panel is open.
- The switches in the panel are at least 24 px tall, easier to hit on touch screens.
- With `debug_toggle`, moving the mouse over the map no longer does work while Debug is off.

## 0.102.1 – pre-release

### Fixes

- An entity id that does not exist in Home Assistant is reported once in the browser console instead of silently looking like an outage.
- `status_map` can now map `unavailable` and `unknown` (e.g. `{unavailable: warn}`), its keys match regardless of case (unquoted `on:`/`off:` keys too, here and in a ports `states` map), keys with a space such as `not home` match the whole state, and a state it doesn't list is reported once in the console – as is a port state missing from a `states` map.
- A chip's `small_entity` shows `?` while it has no data instead of disappearing, and the tooltip says when the `update_entity` is unavailable.
- A state that is neither up nor a usual down state on a chip or LED (e.g. `online`) is reported once in the console, since it is drawn as down.
- Hovering a cable shows its status and rates; the tooltip says when its `rx`/`tx` sensors have no data or an unknown unit, and an unknown unit is reported once in the console.
- A line's `vlans` given as text or a map gets a clear error instead of `unknown VLAN 'L'` or a JavaScript error.
- Rackdevices and fan panels can no longer share a U in the same rack.
- Empty `items`, `datalines` and `powerlines` (YAML `null`) are accepted like empty lists.
- Links: a chip's `url` needs a scheme or a single leading `/` (`nas:8080`, `nas.lan:5000` and `//host` are rejected, `tel:` numbers still work), and `blob:` and `about:` links, control characters and `\` are rejected; image URLs reject `\`, so `/\host` can no longer reach another site.
- Badges reserve the right width for values with a thousands separator (`1,234 W`) and follow the Home Assistant number format (e.g. decimal comma, or no grouping for “none”), the reserve table ignores names such as `constructor`, and `Infinity`, `0x10`, `0b11` and `0o7` are no longer read as numbers.
- Changing the Home Assistant language or number format refreshes the badges right away.
- A bare port rate of `0.0` means no link instead of a slow link, and a MikroTik port without a readable rate is shown as a warning with the reason.
- Two cards (or the dashboard and the editor preview) hiding different groups no longer undo each other's choice.
- Icons are looked up outside the card, so removing a card while an icon loads no longer leaves the icon blank on other cards, and a failed icon is retried every minute, up to five times – paused while the card is off the page – before giving up with a console message.
- Clicking a label or LED on a device with `status_entity` opens the device's dialog. Badges, chips with a link, ports, devices, disks, pools and fans can be reached with Tab and opened with Enter or Space (a held key neither repeats nor scrolls the page).
- An error while redrawing stops the animation loop, a failing item is named in the console and each distinct error is logged once instead of on every update, a font that is not available is reported, and a colour the animations can't read is reported.
- A pool `usage_entity` that is not in % is reported in the console and its tooltip shows the real unit.
- Mouse drags that end outside the card no longer leave the map panning on hover.
- CI now runs `deno lint`, `deno fmt --check` and the test suite, with every GitHub action pinned to a commit.
- The docs screenshot script renders everything before replacing the images, never reuses a stale render, and works on a fresh clone.

## 0.102.0 – alpha

- `background` – `blueprint`, `pegboard`, `vignette`, a colour or an image URL behind the map.
- Pan & zoom – pinch, ctrl/⌘ + wheel, trackpad pinch or double-tap to zoom (up to 4 screen px per map px), drag to move, ⤢ to reset.
- Device textures – `texture` and `texture_opacity` on devices, rackdevices and fan panels: `hex`, `mesh`, `slots`, `grille`, `carbon`, `ribbed`, `brushed`, `glass`, and vendor-inspired `tpl`, `mtk`, `unf`, `dll`, `hpe`.
- The switches moved to a panel in the top-right corner; on screens narrower than 520 px they fold into a ⚙ button. `toggles_at: [x, y]` places the panel anywhere on the map.
- Colours are taken from the Home Assistant theme in one place.

### Fixes

- An error while drawing the map shows a message in the card instead of leaving it blank, and one element that fails to update no longer stops the others.
- Names such as `constructor` or `toString` in `type`, `texture`, `vlan` or a line's `vlans` are now rejected as unknown instead of passing validation and breaking the card.
- The card accepts the dashboard's own keys `visibility`, `layout_options` and `card_mod` instead of rejecting them as unknown.
- An empty entity state is shown as `—` on disks, pools and chip counts instead of being read as 0; unavailable, unknown and empty states are recognised the same way everywhere.
- The animation loop runs only while something actually moves (traffic on a cable, a flickering LED, a spinning disk or fan, a lit chip ring) and stops when everything is idle, saving CPU and battery on wall tablets.
- Switching the Home Assistant theme or dark mode now also recolours the animated cables, LEDs and chip rings, which used to keep the old theme's colours until the card was reloaded.
- Colour names and `hsl()` colours work like hex colours for LED flicker and faded cable ends (these used to be invisible or grey).
- Rate units: bit units are also recognised in lower case (`mbit/s`), `kb/s`, `Mb/s` and `Gb/s` are read as bits, and a sensor with an unknown unit shows `—` instead of being silently read as kB/s.
- The animation layer is drawn at most at 2× screen density, which cuts its memory and drawing work on 3× phones and tablets without a visible difference.
- A chip's `url` can no longer be a `javascript:`, `data:`, `vbscript:` or `file:` link (app links such as `obsidian://` still work), and `image` / `small_image` must be image URLs starting with `/` or `http(s)://`, like the background.
- VLAN, LED, label and threshold colours are checked: any CSS colour, `var(--…)` or the named choices work, anything else (a number, `url(…)`, extra CSS) is rejected with a clear error.
- `scale: 0` is rejected instead of silently meaning 1; the docs now say that the map never gets wider than the card.
- Badges, labels and rates in a group that starts hidden get their real width when the group is shown, instead of keeping an estimate until their value changes.
- A card that is off-screen or on another dashboard view skips state updates and catches up once when it becomes visible again.
- Badge, label and rate widths are measured together before any layout is changed, so one state update causes one browser layout instead of one per badge.
- Window and card resizes are combined into one re-fit per frame, and the resize observer is released when the card is removed.
- An icon that can't be loaded is reported once in the browser console and not looked up again for a minute, instead of being polled for 10 seconds on every redraw.
- The card reports its real height to masonry dashboards instead of always 10 rows, so cards below it are placed correctly.
- Images (background, chip logos) and the bundled font that fail to load are reported in the browser console.
- If the browser blocks local storage (some private modes), the card says once in the console that switches and groups won't be remembered.
- A pool whose usage entity is unavailable, unknown or missing is drawn hatched instead of looking empty (0 % used).
- A fan whose sensor is unavailable, unknown or missing stops instead of spinning slowly.
- Less work per update and per frame: number formats and the reduced-motion setting are looked up once instead of on every badge update and every frame.

## 0.101.0 – alpha

First full (non-pre-release) GitHub release, so HACS lists it without "Show beta versions". Same features as 0.100.0.

## 0.100.0 – first public alpha

First public release. Everything is placed by hand with pixel coordinates.

- Racks, rackdevices, devices and endpoints; device frames coloured from a status entity, click opens more-info.
- Badges with fixed widths, frames and colour thresholds; chips with status/update rings, small parent logos and update counts; VLAN LEDs with captions; labels; show/hide groups.
- Ports with five link states (active, slower, no cable, fault, disabled), MikroTik connection sensors supported, state maps for other devices.
- Datalines with VLAN-coloured animation, traffic-driven speed and direction, link status, rate labels and open ends; powerlines.
- Storage: pools with usage fill, spinning HDDs, SSDs, empty bays.
- Fans: rack fan panels and single fans with speed from a sensor.
- Switches for VLANs, Power, Animations and Debug; debug grid with coordinates and item ids.
- Bundled JetBrains Mono font; targeted updates and paused animation when out of view.
