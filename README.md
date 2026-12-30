<p align="center">
  <img src="https://raw.githubusercontent.com/kjanas/ha-homelab-map/main/docs/assets/icon.png" width="96" alt="Homelab Map icon">
</p>

<h1 align="center">Homelab Map</h1>

<p align="center">
  A live, hand-drawn map of your homelab for Home Assistant.
</p>

<p align="center">
  <a href="https://github.com/hacs/integration"><img src="https://img.shields.io/badge/HACS-Default-41BDF5.svg" alt="HACS Default"></a>
  <img src="https://img.shields.io/github/v/release/kjanas/ha-homelab-map?include_prereleases" alt="Release">
</p>

![Homelab Map](https://raw.githubusercontent.com/kjanas/ha-homelab-map/main/docs/assets/hero.png)

Homelab Map is a Lovelace card that draws your racks, servers, switches and cables, and brings them to life with Home Assistant data: live values, link and port states, container status, disk health, fans, and animated network and power cables whose speed follows real traffic.

You place everything yourself with pixel coordinates, so the map looks exactly like your setup – no auto-layout to fight with. Drag things into place in the [visual editor](#visual-editor), or write the YAML by hand.

## Features

- **Visual editor** – drag and resize items, draw and reconnect cables, and edit every option in forms, with undo/redo, grid, zoom and full screen. Every change is checked with the card's own rules and written back to the same YAML.
- **Racks and devices** – 19" racks with rackdevices placed by U (half-U heights and half-width devices side by side), free-standing devices and small endpoints; frames turn orange or red from any status entity.
- **Live values** – badges with icons, fixed widths so rows never jump, and colour thresholds (e.g. CPU above 80 % orange, above 90 % red).
- **Entities or attributes** – every value can come from an entity's state or from one of its attributes, for integrations that report e.g. a switch port's rates as attributes.
- **Network cables** – datalines animated in your VLAN colours, faster with more traffic, direction from rx/tx, red and dashed when the link is down (or grey for devices that are often switched off), optional rate labels; open-ended cables fade out "to the internet".
- **Power cables** – animated gold dots from your UPS.
- **Ports** – port icons coloured by link state: active, slower than expected, no cable, fault (no link where a cable is expected), disabled. Works great with the MikroTik Router integration; ports on unmanaged switches take a fixed state.
- **Logos and containers** – round chips with blinking status/update rings, CPU and memory gauges, small parent logos, pending-update counts; drawers that roll out a row or grid of containers and flag updates and stopped containers while closed; groups you can show and hide with a click.
- **Storage** – ZFS/RAID pools with a usage fill, HDDs with spinning platters, SSDs, empty bays, temperatures and health LEDs.
- **Fans** – rack fan panels and single fans whose speed follows a temperature or RPM sensor.
- **VLAN LEDs** with captions, labels, and a bundled **JetBrains Mono** font for a technical look.
- **Looks** – decorative backgrounds (blueprint, pegboard, vignette, a colour or your own image) and device textures, including styles inspired by TP-Link Omada, MikroTik, UniFi, Dell and HPE hardware.
- **Pan & zoom** – pinch, wheel or double-tap to zoom and drag to move, so a big map stays usable on a phone.
- **Built for daily use** – switches for VLANs / Power / Animations / Gauges / Debug (folded into a ⚙ button on narrow screens), a debug grid with coordinates and item ids, clear error messages, animation paused when the card is out of view, and updates only for items whose entities changed.

## Installation

### HACS (recommended)

Homelab Map is in the default HACS store.

[![Open your Home Assistant instance and open the repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=kjanas&repository=ha-homelab-map&category=plugin)

1. Open **HACS** in Home Assistant.
2. Search for **Homelab Map** and download it.
3. Reload the browser.

#### Fallback: custom repository

If **Homelab Map** does not show up in the search (an older HACS, or a store list that has not refreshed yet), add it by hand:

1. Open **HACS** → menu (⋮) → **Custom repositories**.
2. Add `https://github.com/kjanas/ha-homelab-map` with type **Dashboard**.
3. Search for **Homelab Map**, download it and reload the browser.

Already installed it this way? Nothing to change – updates keep coming through HACS.

### Manual

1. Download `ha-homelab-map.js`, `ha-homelab-map-editor.js` and the `JetBrainsMono-*.woff2` files from the [latest release](https://github.com/kjanas/ha-homelab-map/releases) (or the `dist` folder). The editor file is only loaded when you open the card editor.
2. Copy them together into `config/www/ha-homelab-map/`.
3. Add a dashboard resource: **Settings → Dashboards → ⋮ → Resources → Add resource**, URL `/local/ha-homelab-map/ha-homelab-map.js`, type **JavaScript module**.
4. Reload the browser.

Put your logos in `config/www/` – for example `config/www/ha-homelab-map/logos/` – and reference them as `/local/ha-homelab-map/logos/<file>`.

## Quick start

Add a **Manual** card to a dashboard (a view in **Panel** mode gives the map the full width):

```yaml
type: custom:ha-homelab-map
font: JetBrains Mono
vlans: {LAN: "#6c9cda"}
debug_toggle: true
items:
  - type: device
    id: router
    at: [0, 0]
    size: [180, 50]
    status_entity: binary_sensor.router_online
    items:
      - {type: label, id: router_name, at: [8, 6], text: Router, size: 12, bold: true}
      - {type: badge, id: router_cpu, at: [8, 28], entity: sensor.router_cpu, icon: "mdi:cpu-64-bit", size: 10, show_border: true, thresholds: [{above: 80, color: orange}, {above: 90, color: red}]}
  - type: device
    id: nas
    at: [300, 0]
    size: [180, 50]
    items:
      - {type: label, id: nas_name, at: [8, 6], text: NAS, size: 12, bold: true}
datalines:
  - id: router-nas
    start_device: router
    start_edge: right
    end_device: nas
    end_edge: left
    vlans: [LAN]
    flow: dominant
    rx: sensor.router_ether2_tx
    tx: sensor.router_ether2_rx
    rates_at: start
```

Replace the entity ids with your own, then turn on the **Debug** switch: it shows a grid, the coordinates under the cursor and the id of the item you hover, which makes placing things quick.

## Visual editor

YAML stays the reference, but the card editor now opens in a visual mode: the map is shown with an editing layer on top, and every change is written back to the same YAML. To edit the YAML directly, use **Show code editor** in the dialog, as with any card.

![Visual editor](https://raw.githubusercontent.com/kjanas/ha-homelab-map/main/docs/assets/visual-editor.gif)

- **Move** an item by dragging it. Nested items stay relative to their parent. **Alt** moves freely, the arrow keys nudge by 1 px (**Shift**: 10 px).
- **Rack devices and fan panels** move and resize in half units: drag them, or use **Up** and **Down** (half a unit per press). **Left**, **Right**, **Shift** and **Alt** have no effect on them.
- **Resize** devices, pools, disks, LEDs, chips and fans with the handle at the bottom-right corner; racks and rack devices resize in units.
- **Draw a cable**: select a device, then **Shift**+click another device or port. This always draws a data cable; turn it into a power cable with **Make power cable** in the Cables tab. On a selected cable, drag the waypoints, drop an orange end on another device or port to reconnect it, and double-click to add or remove a waypoint.
- **Items**, **Cables** and **Card** tabs: the item tree (add an item where it is allowed, duplicate, delete, reorder), and a form for the selected item, cable or card. The forms are built from the same key lists the card validates, so they only offer options that exist; renaming an id updates the cables and toggles that use it, and renaming a VLAN updates the LEDs and cables that use it.
- **Undo / redo** (Ctrl+Z / Ctrl+Y), a 1, 5 or 10 px grid, zoom, and a **full screen** mode with the settings in a side column.

Every change is checked with the card's own validation before it is written: a change the card would reject is not applied, and the editor shows why.

> Saving from the visual editor rewrites the YAML: comments and custom formatting (flow style, key order, blank lines) are not kept. Keep a copy if you rely on them.

## Documentation

- [Configuration](docs/configuration.md) – every option, with screenshots.
- [Examples](docs/examples.md) – three complete setups to start from: two devices, a home network, and a full rack.
- [AGENTS.md](AGENTS.md) – a guide for AI assistants (ChatGPT, Claude, …) helping you build and maintain your map: rules, geometry, method and recipes. Point your assistant at it before asking for a config.

## Requirements

- A recent Home Assistant with the default frontend (any modern browser).
- The data comes from your existing entities – the card has no integration of its own. Useful sources: [MikroTik Router](https://github.com/tomaae/homeassistant-mikrotik_router), [Glances](https://www.home-assistant.io/integrations/glances/), [NUT](https://www.home-assistant.io/integrations/nut/), [Scrutiny](https://github.com/AnalogJ/scrutiny) or SMART sensors, and Docker/Portainer integrations.

## Credits

- Icons: [Material Design Icons](https://pictogrammers.com/library/mdi/) (Apache 2.0), via Home Assistant.
- Font: [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) (SIL Open Font License 1.1, included as `dist/JetBrainsMono-OFL.txt`).
- No logos are included in this repository or the card. Screenshots show a letter where a logo would be; bring your own images (for example from [dashboard-icons](https://github.com/homarr-labs/dashboard-icons) or [Simple Icons](https://simpleicons.org)) and respect their licences and trademarks.

## License

[MIT](LICENSE). The bundled JetBrains Mono font is under the SIL Open Font License 1.1.
