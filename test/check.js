load(H + "/harness.js");
window.addEventListener = () => {};
window.removeEventListener = () => {};
const motionPref = { matches: false };
window.matchMedia = () => motionPref;
window.innerHeight = 900;
var frames = [],
  frameIds = new Map(),
  requestAnimationFrame = (f) => {
    frames.push(f);
    frameIds.set(frameIds.size + 1, f);
    return frameIds.size;
  },
  cancelAnimationFrame = (id) => {
    const at = frames.indexOf(frameIds.get(id));
    if (at >= 0) frames.splice(at, 1);
  },
  performance = { now: () => 0 },
  setTimeout = () => 1,
  clearTimeout = () => {};
var getComputedStyle = () => ({ getPropertyValue: () => "" });
var Path2D = class {
  constructor(d) {
    if (typeof d !== "string") throw new TypeError("Path2D d");
    this.d = d;
  }
};
const fin = (name, a) =>
  a.forEach((v, i) => {
    if (typeof v === "number" && !Number.isFinite(v)) throw new TypeError(`${name} arg ${i} non-finite`);
  });
let calls = 0;
const arcs = [];
const paintOps = [];
const asyncChecks = [];
Node_.prototype.getContext = () =>
  new Proxy({}, {
    get: (t, k) => (k in t ? t[k] : (...a) => {
      calls++;
      fin(String(k), a);
      if (k === "stroke" || k === "clearRect") paintOps.push(k === "stroke" ? k : a.join(","));
      if (k === "arc") arcs.push(a.slice(0, 3).map((v) => Math.round(v * 10) / 10).join(","));
      if (k === "setLineDash") fin("dash", a[0]);
      if (k === "createLinearGradient") return { addColorStop: (o) => fin("stop", [o]) };
    }),
    set: (t, k, v) => {
      if (typeof v === "number") fin(String(k), [v]);
      t[k] = v;
      return true;
    },
  });
loadString(readFile(CARD).replace(/import\.meta\.url/g, JSON.stringify("file://" + CARD)));
let failed = 0;
const expect = (name, cfg, part) => {
  try {
    validateConfig(cfg);
    print(`FAIL ${name}: no error`);
    failed++;
  } catch (e) {
    if (e.message.includes(part)) print(`ok   ${name}: ${e.message}`);
    else {
      print(`FAIL ${name}: ${e.message}`);
      failed++;
    }
  }
};
const D = (extra = {}) => ({ type: "device", id: "a", at: [0, 0], size: [10, 10], ...extra });
const R = (items, extra = {}) => ({ type: "rack", id: "r", at: [0, 0], units: 4, items, ...extra });
const B = (extra = {}) => ({ type: "badge", id: "b1", at: [0, 0], entity: "sensor.t", icon: "mdi:thermometer", ...extra });
const L = (extra = {}) => ({ id: "l", start_device: "a", start_edge: "right", end_device: "b", end_edge: "left", ...extra });
const two = [D(), D({ id: "b", at: [50, 0] })];
expect("no items", {}, "'items' list is required");
expect("old devices key", { items: [], devices: [] }, "card.devices: unknown property");
expect("bad type", { items: [{ type: "switch", id: "x" }] }, "items[0].type");
expect("missing id", { items: [{ type: "device", at: [0, 0], size: [1, 1] }] }, "items[0].id: required");
expect("missing at", { items: [{ type: "device", id: "x", size: [1, 1] }] }, "items[0].at: expected [x, y]");
expect("missing size", { items: [{ type: "device", id: "x", at: [0, 0] }] }, "items[0].size");
expect("unknown key", { items: [D({ name: "Router" })] }, "items[0].name: unknown property");
expect("rack units", { items: [{ type: "rack", id: "r", at: [0, 0] }] }, "items[0].units");
expect("rackdevice at top", { items: [{ type: "rackdevice", id: "x", u: 1 }] }, "'rackdevice' must be inside a rack's items");
expect("rack_id gone", { items: [R([{ type: "rackdevice", id: "x", u: 1, rack_id: "r" }])] }, "items[0].items[0].rack_id: unknown property");
expect("rackdevice overflow", { items: [R([{ type: "rackdevice", id: "x", u: 3, units: 3 }])] }, "U3–U5 does not fit in the 4U rack 'r'");
expect(
  "endpoint in rack",
  { items: [R([{ type: "endpoint", id: "e", at: [0, 0], icon: "mdi:tv" }])] },
  "a rack can contain only: rackdevice, device, badge, chip, led",
);
expect("device in device", { items: [D({ items: [D({ id: "x" })] })] }, "a device can contain only: badge");
expect("endpoint icon and chip", {
  items: [{ type: "endpoint", id: "e", at: [0, 0], icon: "mdi:tv", items: [{ type: "chip", id: "c", at: [4, 4], icon: "mdi:xbox" }] }],
}, "either an mdi 'icon' or a chip in 'items'");
expect("endpoint badge", {
  items: [{ type: "endpoint", id: "e", at: [0, 0], items: [{ type: "badge", id: "b", at: [0, 0], entity: "sensor.x", icon: "none" }] }],
}, "an endpoint can contain only: chip, label");
expect("endpoint image gone", { items: [{ type: "endpoint", id: "e", at: [0, 0], image: "/x.png" }] }, "items[0].image: unknown property");
expect("endpoint neither", { items: [{ type: "endpoint", id: "e", at: [0, 0] }] }, "either an mdi 'icon' or a chip in 'items'");
expect("duplicate nested id", { items: [D({ items: [B({ id: "a" })] })] }, "items[0].items[0].id: duplicate id 'a'");
expect("badge no entity", { items: [B({ entity: undefined })] }, "items[0].entity");
expect("badge icon required", { items: [{ type: "badge", id: "b", at: [0, 0], entity: "sensor.t" }] }, "items[0].icon: required");
expect("badge icon not mdi", { items: [B({ icon: "thermometer" })] }, "items[0].icon: expected an mdi icon");
expect("badge units", { items: [B({ units: 5 })] }, "items[0].units");
expect("badge decimals", { items: [B({ decimals: 1.5 })] }, "items[0].decimals");
expect("badge size", { items: [B({ size: "8pt" })] }, "items[0].size: expected a font size in px");
expect("badge border", { items: [B({ show_border: "yes" })] }, "items[0].show_border");
expect("line to badge", { items: [D(), B({ id: "b" })], datalines: [L()] }, "'b' is not a device – lines connect devices and ports only");
expect("line unknown device", { items: two, datalines: [L({ end_device: "zz" })] }, "datalines[0].end_device: unknown device 'zz'");
expect("line bad edge", { items: two, datalines: [L({ start_edge: "up" })] }, "datalines[0].start_edge");
expect("line bad point", { items: two, datalines: [L({ start_point: 120 })] }, "percentage 0–100");
expect("dominant needs rx tx", { items: two, datalines: [L({ flow: "dominant", rx: "sensor.a" })] }, "'dominant' needs both 'rx' and 'tx'");
expect("status not binary", { items: two, datalines: [L({ status: "sensor.a" })] }, "datalines[0].status");
expect("power has no status", { items: two, powerlines: [L({ status: "active" })] }, "powerlines[0].status: unknown property");
expect("line id clashes with item", { items: two, datalines: [L({ id: "a" })] }, "duplicate id 'a'");
try {
  validateConfig({
    items: [],
    visibility: [{ condition: "screen", media_query: "(min-width: 0px)" }],
    card_mod: { style: "" },
    layout_options: {},
    grid_options: {},
    view_layout: {},
  });
  print("ok   dashboard keys (visibility, card_mod, layout_options, grid_options, view_layout)");
} catch (e) {
  print(`FAIL dashboard keys: ${e.message}`);
  failed++;
}
expect(
  "chip javascript url",
  { items: [{ type: "chip", id: "c", at: [0, 0], icon: "mdi:server", url: "javascript:alert(1)" }] },
  "items[0].url: expected a link",
);
try {
  validateConfig({ items: [{ type: "chip", id: "c", at: [0, 0], icon: "mdi:server", url: "obsidian://open?vault=x" }] });
  print("ok   chip app link (obsidian://)");
} catch (e) {
  print(`FAIL chip app link: ${e.message}`);
  failed++;
}
expect(
  "chip protocol-relative image",
  { items: [{ type: "chip", id: "c", at: [0, 0], image: "//evil.example/x.svg" }] },
  "items[0].image: expected an image URL",
);
expect(
  "chip data small_image",
  { items: [{ type: "chip", id: "c", at: [0, 0], icon: "mdi:server", small_image: "data:image/svg+xml,x" }] },
  "items[0].small_image: expected an image URL",
);
expect("vlan colour not a colour", { items: [], vlans: { LAN: 123 } }, "vlans.LAN: expected a colour");
expect("led colour url()", { items: [{ type: "led", id: "e", at: [0, 0], color: "url(https://x/y)" }] }, "items[0].color: expected a colour");
expect(
  "label colour with css",
  { items: [{ type: "label", id: "t", at: [0, 0], text: "x", color: "red; display: none" }] },
  "items[0].color: expected primary, secondary",
);
expect("threshold colour empty", { items: [B({ thresholds: [{ above: 1, color: " " }] })] }, "items[0].thresholds[0].color: expected red");
try {
  validateConfig({
    vlans: { LAN: "tomato", IoT: "hsl(120, 50%, 40%)" },
    items: [{ type: "label", id: "t", at: [0, 0], text: "x", color: "var(--accent-color)" }, B({ thresholds: [{ above: 1, color: "yellow" }] })],
  });
  print("ok   named, hsl() and var() colours accepted");
} catch (e) {
  print(`FAIL colour names: ${e.message}`);
  failed++;
}
expect("scale zero", { items: [], scale: 0 }, "scale: expected a number above 0");
expect("toggle not boolean", { items: [], vlan_toggle: "yes" }, "vlan_toggle: expected true or false");
expect("power toggle not boolean", { items: [], power_toggle: 1 }, "power_toggle: expected true or false");
const C = (extra = {}) => ({ type: "chip", id: "c1", at: [0, 0], icon: "mdi:docker", ...extra });
expect("chip neither", { items: [{ type: "chip", id: "c", at: [0, 0] }] }, "a chip needs either 'icon' or 'image'");
expect("chip both", { items: [C({ image: "/x.png" })] }, "a chip needs either 'icon' or 'image'");
expect("chip bad icon", { items: [C({ icon: "docker" })] }, "items[0].icon: expected an mdi icon");
expect("chip status not entity", { items: [C({ status_entity: "running" })] }, "items[0].status_entity: expected an entity id");
expect("chip update not entity", { items: [C({ update_entity: 5 })] }, "items[0].update_entity: expected an entity id");
expect("chip size", { items: [C({ size: 0 })] }, "items[0].size: expected a diameter in px");

expect("line to chip", { items: [D(), C({ id: "b" })], datalines: [L()] }, "'b' is not a device – lines connect devices and ports only");
const E = (extra = {}) => ({ type: "led", id: "e1", at: [0, 0], color: "#66b771", ...extra });
expect("led neither", { items: [{ type: "led", id: "e", at: [0, 0] }] }, "a led needs either 'vlan' or 'color'");
expect("led both", { items: [E({ vlan: "LAN" })], vlans: { LAN: "#fff" } }, "a led needs either 'vlan' or 'color'");
expect("led unknown vlan", { items: [E({ color: undefined, vlan: "IoT" })], vlans: { LAN: "#fff" } }, "items[0].vlan: unknown VLAN 'IoT'");
expect(
  "led vlan named like a built-in",
  { items: [E({ color: undefined, vlan: "toString" })], vlans: { LAN: "#fff" } },
  "items[0].vlan: unknown VLAN 'toString'",
);
expect("line vlan named like a built-in", { items: two, datalines: [L({ vlans: ["constructor"] })] }, "datalines[0].vlans: unknown VLAN 'constructor'");
expect("texture named like a built-in", { items: [D({ texture: "constructor" })] }, "items[0].texture: expected one of");
expect("type named like a built-in", { items: [{ type: "toString", id: "x" }] }, "items[0].type: expected one of");
expect("led bad effect", { items: [E({ effect: "pulse" })] }, "items[0].effect: expected one of flicker, blink, none");
expect("led bad size", { items: [E({ size: 3 })] }, "items[0].size: expected [width, height] in px");
expect("led bad entity", { items: [E({ entity: "on" })] }, "items[0].entity: expected an entity id");
expect("line to led", { items: [D(), E({ id: "b" })], datalines: [L()] }, "'b' is not a device");
const T = (extra = {}) => ({ type: "label", id: "t1", at: [0, 0], text: "LAN", ...extra });
expect("label no text", { items: [{ type: "label", id: "t", at: [0, 0] }] }, "items[0].text: required");
expect("label size", { items: [T({ size: "8pt" })] }, "items[0].size: expected a font size in px");
expect("label bold", { items: [T({ bold: "yes" })] }, "items[0].bold: expected true or false");
expect("label vertical", { items: [T({ vertical: 1 })] }, "items[0].vertical: expected true or false");
expect("label unknown key", { items: [T({ align: "right" })] }, "items[0].align: unknown property");
expect("endpoint label only", { items: [{ type: "endpoint", id: "e", at: [0, 0], items: [T()] }] }, "either an mdi 'icon' or a chip in 'items'");
for (
  const cfg of [{ items: [{ type: "endpoint", id: "e", at: [0, 0], icon: "mdi:tv", items: [T()] }] }, {
    items: [D({ items: [T({ color: "secondary", vertical: true, bold: true, size: 6 })] })],
  }]
) {
  try {
    validateConfig(cfg);
    print("ok   label accepted");
  } catch (e) {
    print(`FAIL label: ${e.message}`);
    failed++;
  }
}
const A = (attribute, extra = {}) => ({ entity: "sensor.port1", attribute, ...extra });
expect("attribute ref needs attribute", { items: [B({ entity: { entity: "sensor.port1" } })] }, "items[0].entity.attribute: required");
expect(
  "attribute ref unknown key",
  { items: [B({ entity: A("rx", { attr: "x" }) })] },
  "items[0].entity.attr: unknown property – allowed: entity, attribute, unit",
);
expect("attribute ref bad entity", { items: [B({ entity: A("rx", { entity: "port1" }) })] }, "items[0].entity.entity: expected an entity id");
expect("attribute ref bad unit", { items: [B({ entity: A("rx", { unit: 5 }) })] }, "items[0].entity.unit: expected a unit");
expect("entity as a list", { items: [B({ entity: ["sensor.a"] })] }, "items[0].entity: expected an entity id, or {entity, attribute}");
expect("line rx attribute ref", { items: two, datalines: [L({ rx: A("") })] }, "datalines[0].rx.attribute: required");
expect("line status text", { items: two, datalines: [L({ status: "sensor.port1" })] }, "or {entity, attribute}");
try {
  validateConfig({
    items: [
      D({ status_entity: A("status") }),
      { type: "chip", id: "c", at: [0, 0], icon: "mdi:docker", status_entity: A("up"), update_entity: A("upd"), small_entity: A("n") },
      { type: "pool", id: "p", at: [0, 0], size: [20, 20], usage_entity: A("used", { unit: "%" }) },
      { type: "hdd", id: "h", at: [0, 0], temperature: A("temp", { unit: "°C" }) },
      { type: "led", id: "le", at: [0, 0], color: "#fff", entity: A("up") },
      { type: "fan", id: "f", at: [0, 0], entity: A("rpm") },
      { type: "ports", id: "ps", at: [0, 0], items: [{ type: "port", id: "pp", at: [0, 0], entity: A("speed") }] },
      D({ id: "b", at: [50, 0] }),
    ],
    datalines: [L({ status: A("link"), rx: A("rx", { unit: "Mbit/s" }), tx: A("tx") })],
  });
  print("ok   attribute refs accepted in every entity field");
} catch (e) {
  print(`FAIL attribute refs in every entity field: ${e.message}`);
  failed++;
}
expect("rates_at bad", { items: two, datalines: [L({ rx: "sensor.r", rates_at: "middle" })] }, "rates_at: expected start, end or a percentage 0–100");
expect("rates_at no sensors", { items: two, datalines: [L({ rates_at: "start" })] }, "rates_at: needs 'rx' and/or 'tx' to show");
expect(
  "rates_placement bad",
  { items: two, datalines: [L({ rx: "sensor.r", rates_at: 50, rates_placement: "left" })] },
  "rates_placement: expected one of middle, above, below",
);
expect("rates_size without at", { items: two, datalines: [L({ rx: "sensor.r", rates_size: 9 })] }, "rates_size: has no effect without 'rates_at'");
expect("rates on powerline", { items: two, powerlines: [L({ rates_at: "start" })] }, "powerlines[0].rates_at: unknown property");
const G = (items = [], extra = {}) => ({ type: "group", id: "g1", at: [0, 0], items, ...extra });
expect("toggle unknown group", { items: [B({ toggle: "nope" })] }, "items[0].toggle: 'nope' is not a group");
expect("toggle to a device", { items: [D(), B({ toggle: "a" })] }, "items[1].toggle: 'a' is not a group");
expect("device in group", { items: [G([D({ id: "x" })])] }, "a group can contain only: badge, chip, led, label");
expect("group in endpoint", { items: [{ type: "endpoint", id: "e", at: [0, 0], icon: "mdi:tv", items: [G()] }] }, "an endpoint can contain only: chip, label");
expect("group in group", { items: [G([G([], { id: "g2" })])] }, "a group can contain only");
expect("group no at", { items: [{ type: "group", id: "g", items: [] }] }, "items[0].at: expected [x, y]");
try {
  validateConfig({ items: [D({ items: [G([C()]), B({ toggle: "g1" })] })] });
  print("ok   group + toggle accepted");
} catch (e) {
  print(`FAIL group: ${e.message}`);
  failed++;
}
expect("debug_toggle not boolean", { items: [], debug_toggle: "yes" }, "debug_toggle: expected true or false");
expect("animation_toggle not boolean", { items: [], animation_toggle: 1 }, "animation_toggle: expected true or false");
expect("led caption without size", { items: [{ type: "led", id: "e", at: [0, 0], color: "#fff", caption: "LAN" }] }, "items[0].caption: needs 'size'");
expect("look removed", { items: [], look: "depth" }, "card.look: unknown property");
expect("background bad", { items: [], background: "stars" }, "background: expected none, blueprint, pegboard, vignette");
expect(
  "texture bad",
  { items: [D({ texture: "dell" })] },
  "items[0].texture: expected one of hex, mesh, slots, grille, carbon, ribbed, brushed, glass, tpl, mtk, dll, hpe, unf",
);
expect("toggles_at shape", { debug_toggle: true, toggles_at: [10], items: [D()] }, "toggles_at: expected [x, y]");
expect("toggles_at without switch", { toggles_at: [10, 10], items: [D()] }, "toggles_at: has no effect without a switch");
expect("texture_opacity without texture", { items: [D({ texture_opacity: 0.5 })] }, "items[0].texture_opacity: has no effect without 'texture'");
expect("texture_opacity range", { items: [D({ texture: "hex", texture_opacity: 2 })] }, "items[0].texture_opacity: expected a number from 0 to 1");
expect("font not a name", { items: [], font: 12 }, "font: expected a font family name");
expect("font with quotes", { items: [], font: 'x"; color: red' }, "font: expected a font family name");
expect(
  "chip small_image not string",
  { items: [{ type: "chip", id: "c", at: [0, 0], image: "/a.svg", small_image: 5 }] },
  "items[0].small_image: expected an image URL",
);
expect("chip small_image and small_entity", {
  items: [{ type: "chip", id: "c", at: [0, 0], image: "/a.svg", small_image: "/b.svg", small_entity: "sensor.x" }],
}, "not both");
expect(
  "chip small_entity bad",
  { items: [{ type: "chip", id: "c", at: [0, 0], image: "/a.svg", small_entity: "x" }] },
  "items[0].small_entity: expected an entity id",
);
expect(
  "chip cpu_entity bad",
  { items: [{ type: "chip", id: "c", at: [0, 0], image: "/a.svg", cpu_entity: "cpu" }] },
  "items[0].cpu_entity: expected an entity id",
);
expect(
  "chip ram_entity bad",
  { items: [{ type: "chip", id: "c", at: [0, 0], image: "/a.svg", ram_entity: 5 }] },
  "items[0].ram_entity: expected an entity id",
);
const DR = (items, extra = {}) => ({ type: "drawer", id: "dr", at: [0, 0], icon: "mdi:docker", chip_size: 28, items, ...extra });
const DC = (id) => ({ type: "chip", id, image: "/a.svg" });
expect("drawer without icon", { items: [{ type: "drawer", id: "dr", at: [0, 0], items: [DC("c1")] }] }, "items[0].icon: required");
expect("drawer without chips", { items: [DR([])] }, "items[0].items: a drawer needs at least one chip");
expect("drawer with a badge", { items: [DR([B()])] }, "a drawer can contain only: chip");
expect("drawer in a group", { items: [G([DR([DC("c1")])])] }, "a group can contain only");
expect("drawer chip with at", { items: [DR([{ ...DC("c1"), at: [0, 0] }])] }, "items[0].items[0].at: the drawer places its chips");
expect("drawer chip with size", { items: [DR([{ ...DC("c1"), size: 20 }])] }, "items[0].items[0].size: the drawer sizes its chips");
expect("drawer grid too small", { items: [DR([DC("c1"), DC("c2"), DC("c3")], { grid: [1, 2] })] }, "items[0].grid: 3 chips do not fit in 1 × 2");
expect("drawer grid not whole", { items: [DR([DC("c1")], { grid: [1.5, 2] })] }, "items[0].grid: expected [rows, columns]");
expect("drawer chip_size", { items: [DR([DC("c1")], { chip_size: 0 })] }, "items[0].chip_size: expected a chip diameter in px");
const PS = (items = [], extra = {}) => ({ type: "ports", id: "ps", at: [0, 0], items, ...extra });
const P = (extra = {}) => ({ type: "port", id: "p1", at: [0, 0], entity: "sensor.p1_rate", ...extra });
expect("port outside ports", { items: [D({ items: [P()] })] }, "a device can contain only");
expect("ports bad speed", { items: [D({ items: [PS([P()], { speed: "fast" })] })] }, "items[0].items[0].speed: expected a link speed");
expect("port bad speed", { items: [D({ items: [PS([P({ speed: "1 Gig" })])] })] }, "items[0].items[0].items[0].speed: expected a link speed");
expect("port icon not allowed", { items: [D({ items: [PS([P({ icon: "mdi:cctv" })])] })] }, "items[0].items[0].items[0].icon: unknown property");
expect("port bad entity", { items: [D({ items: [PS([P({ entity: "up" })])] })] }, "items[0].items[0].items[0].entity: expected an entity id");
expect(
  "port entity and state",
  { items: [D({ items: [PS([P({ state: "inactive" })])] })] },
  "items[0].items[0].items[0]: a port can have 'entity' or 'state', not both",
);
expect(
  "port bad state",
  { items: [D({ items: [PS([P({ entity: undefined, state: "off" })])] })] },
  "items[0].items[0].items[0].state: expected one of active, warn, inactive, fault, disabled",
);
expect("rackdevice bad side", { items: [R([{ type: "rackdevice", id: "x", u: 1, side: "middle" }])] }, "items[0].items[0].side: expected left or right");
expect("fanpanel has no side", { items: [R([{ type: "fanpanel", id: "f", u: 1, side: "left" }])] }, "items[0].items[0].side: unknown property");
expect(
  "half-width overlap on one side",
  { items: [R([{ type: "rackdevice", id: "x", u: 1, units: 1.5, side: "left" }, { type: "rackdevice", id: "y", u: 2, units: 0.5, side: "left" }])] },
  "items[0].items[1].u: U2 (left) of rack 'r' is already used by 'x'",
);
expect(
  "full width over a half-width device",
  { items: [R([{ type: "rackdevice", id: "x", u: 2, side: "right" }, { type: "rackdevice", id: "y", u: 2 }])] },
  "items[0].items[1].u: U2 of rack 'r' is already used by 'x'",
);
expect(
  "half width over a full-width device",
  { items: [R([{ type: "fanpanel", id: "f", u: 1, units: 1 }, { type: "rackdevice", id: "y", u: 1.5, units: 0.5, side: "right" }])] },
  "items[0].items[1].u: U1.5 (right) of rack 'r' is already used by 'f'",
);
expect("card icon_color not a colour", { icon_color: "url(x)", items: [] }, "icon_color: expected a colour");
expect("badge icon_color not a colour", { items: [B({ icon_color: 5 })] }, "items[0].icon_color: expected a colour");
expect("device has no icon_color", { items: [D({ icon_color: "#fff" })] }, "items[0].icon_color: unknown property");
expect(
  "icon_color on an image chip",
  { items: [{ type: "chip", id: "c", at: [0, 0], image: "/local/x.svg", icon_color: "#fff" }] },
  "items[0].icon_color: has no effect without an mdi 'icon'",
);
expect(
  "icon_color on an endpoint with a chip",
  { items: [{ type: "endpoint", id: "e", at: [0, 0], icon_color: "#fff", items: [{ type: "chip", id: "c", at: [4, 4], icon: "mdi:xbox" }] }] },
  "items[0].icon_color: has no effect without an mdi 'icon'",
);
expect("icon_color on a badge without icon", { items: [B({ icon: "none", icon_color: "#fff" })] }, "items[0].icon_color: has no effect without an mdi 'icon'");
expect(
  "speed on a port with a fixed state",
  { items: [D({ items: [PS([P({ entity: undefined, state: "active", speed: "100Mbps" })])] })] },
  "items[0].items[0].items[0].speed: has no effect with a fixed 'state'",
);
expect("ports bad icon", { items: [D({ items: [PS([P()], { icon: "ethernet" })] })] }, "items[0].items[0].icon: expected an mdi icon");
expect(
  "line device and port",
  { items: [D({ items: [PS([P()])] }), D({ id: "b", at: [50, 0] })], datalines: [L({ start_port: "p1" })] },
  "use either 'start_device' or 'start_port', not both",
);
expect(
  "powerline open end",
  { items: [D(), D({ id: "b", at: [50, 0] })], powerlines: [L({ end_device: undefined, end_edge: undefined, points: [[80, 0]] })] },
  "needs either 'end_device' or 'end_port'",
);
expect(
  "open end with edge",
  { items: [D(), D({ id: "b", at: [50, 0] })], datalines: [L({ end_device: undefined, points: [[80, 0]] })] },
  "end_edge: has no effect on an open end",
);
expect(
  "open end no points",
  { items: [D(), D({ id: "b", at: [50, 0] })], datalines: [L({ end_device: undefined, end_edge: undefined })] },
  "an open end needs at least one point",
);
expect("both ends open", { items: [D()], datalines: [{ id: "l", points: [[0, 0], [10, 0]] }] }, "only one end can be open");
for (
  const [name, line] of [["open end", L({ end_device: undefined, end_edge: undefined, points: [[10, -40]] })], [
    "open start",
    L({ start_device: undefined, start_edge: undefined, points: [[60, -40], [60, 5]] }),
  ]]
) {
  try {
    validateConfig({ items: [D(), D({ id: "b", at: [50, 0] })], datalines: [line] });
    print(`ok   ${name} accepted`);
  } catch (e) {
    print(`FAIL ${name}: ${e.message}`);
    failed++;
  }
}
expect(
  "line unknown port",
  { items: [D(), D({ id: "b", at: [50, 0] })], datalines: [L({ start_device: undefined, start_port: "zz" })] },
  "start_port: unknown port 'zz'",
);
try {
  validateConfig({
    items: [
      D({ items: [PS([P(), P({ id: "p2", at: [14, 0], speed: "100Mbps" })], { size: 16, speed: "2.5Gbps", icon: "mdi:ethernet" })] }),
      D({ id: "b", at: [50, 0] }),
    ],
    datalines: [L({ start_device: undefined, start_port: "p2", start_edge: "top" })],
  });
  print("ok   ports + port line accepted");
} catch (e) {
  print(`FAIL ports: ${e.message}`);
  failed++;
}
let okNeg = true;
try {
  validateConfig({ items: [R([B({ at: [-10, -8] })])] });
} catch (e) {
  okNeg = false;
  print(`FAIL negative at: ${e.message}`);
  failed++;
}
if (okNeg) print("ok   negative relative coordinates accepted");
for (const icon of [false, "none", null]) {
  try {
    validateConfig({ items: [B({ icon })] });
    print(`ok   icon ${icon} accepted`);
  } catch (e) {
    print(`FAIL icon ${icon}: ${e.message}`);
    failed++;
  }
}
const good = JSON.parse(readFile(CFG));
validateConfig(good);
print("ok   demo config valid");
const states = {};
for (const [id, v] of Object.entries(JSON.parse(readFile(STATES)))) states[id] = { entity_id: id, state: String(v.state ?? v), attributes: v.attributes || {} };
const card = new CardClass();
card.setConfig(good);
card.connectedCallback();
card.hass = { states };
for (let i = 0; i < 3; i++) frames.splice(0).forEach((f) => f(100 * (i + 1)));
const next = { ...states };
for (const k of Object.keys(next)) next[k] = { ...next[k], state: k.startsWith("binary_sensor") ? "off" : "0" };
card.hass = { states: next };
card.hass = { states: next };
card.disconnectedCallback();
const motionCfg = {
  animation_toggle: true,
  vlans: { LAN: "#6c9cda" },
  items: [D({ items: [{ type: "led", id: "led1", at: [2, 2], vlan: "LAN" }] }), D({ id: "b", at: [50, 0] })],
  datalines: [L({ flow: "forward", vlans: ["LAN"] })],
};
const queuedFrames = {};
for (const stored of ["1", "0"]) {
  window.localStorage = { getItem: (k) => (k === "ha-homelab-map:animate" ? stored : null), setItem: () => {} };
  frames.splice(0);
  const m = new CardClass();
  m.setConfig(motionCfg);
  m.connectedCallback();
  m.hass = { states };
  queuedFrames[stored] = frames.length;
  m.disconnectedCallback();
  frames.splice(0);
}
if (queuedFrames["1"] === queuedFrames["0"] + 1) print("ok   animations switch off stops the loop");
else {
  print(`FAIL animations switch: frames on ${queuedFrames["1"]}, off ${queuedFrames["0"]}`);
  failed++;
}
{
  frames.splice(0);
  const ic = new CardClass();
  ic.setConfig({ items: [{ type: "chip", id: "c", at: [0, 0], icon: "mdi:server", status_entity: "binary_sensor.up" }] });
  ic.connectedCallback();
  const up = (state) => ({ states: { "binary_sensor.up": { entity_id: "binary_sensor.up", state, attributes: {} } } });
  ic.hass = up("on");
  const idle = frames.length;
  ic.hass = up("off");
  const down = frames.length;
  ic.disconnectedCallback();
  frames.splice(0);
  if (down === idle + 1) print("ok   no animation loop while nothing moves, starts when a chip goes down");
  else {
    print(`FAIL idle loop: frames idle ${idle}, down ${down}`);
    failed++;
  }
}
{
  frames.splice(0);
  const strokes = [];
  const getContext = Node_.prototype.getContext;
  Node_.prototype.getContext = () =>
    new Proxy({}, {
      get: (t, k) => (k in t ? t[k] : () => ({ addColorStop: () => {} })),
      set: (t, k, v) => {
        if (k === "strokeStyle") strokes.push(v);
        t[k] = v;
        return true;
      },
    });
  let red = "#111111";
  const css = getComputedStyle;
  getComputedStyle = () => ({ getPropertyValue: (name) => (name === "--error-color" ? red : "") });
  const tc = new CardClass();
  tc.setConfig({ items: [{ type: "chip", id: "c", at: [0, 0], icon: "mdi:server", status_entity: "binary_sensor.up" }] });
  const hs = (dark) => ({
    themes: { darkMode: dark, theme: "default" },
    states: { "binary_sensor.up": { entity_id: "binary_sensor.up", state: "off", attributes: {} } },
  });
  const run = () => {
    for (const f of frames.splice(0)) f(0);
  };
  tc.hass = hs(true);
  run();
  const before = strokes.at(-1);
  red = "#222222";
  tc.hass = hs(true);
  run();
  const same = strokes.at(-1);
  tc.hass = hs(false);
  run();
  const after = strokes.at(-1);
  getComputedStyle = css;
  Node_.prototype.getContext = getContext;
  frames.splice(0);
  if (before === "#111111" && same === "#111111" && after === "#222222") print("ok   theme switch re-resolves canvas colours");
  else {
    print(`FAIL theme switch: ${before} ${same} ${after}`);
    failed++;
  }
}
{
  const getContext = Node_.prototype.getContext;
  const named = { tomato: "#ff6347", "hsl(120, 100%, 25%)": "#008000" };
  Node_.prototype.getContext = () => {
    let fill = "#000000";
    return {
      set fillStyle(v) {
        if (named[v] || /^#/.test(v)) fill = named[v] || v;
      },
      get fillStyle() {
        return fill;
      },
    };
  };
  const got = [mixColor("tomato", "#000000", 0.5), mixColor("hsl(120, 100%, 25%)", "#000000", 1), mixColor("nonsense", "#000000", 0.5)].join(" ");
  Node_.prototype.getContext = getContext;
  if (got === "rgb(128,50,36) rgb(0,128,0) nonsense") print("ok   named and hsl() colours mix like hex colours");
  else {
    print(`FAIL colour names: ${got}`);
    failed++;
  }
}
{
  const r = (state, unit) => toKBps({ state, attributes: unit === undefined ? {} : { unit_of_measurement: unit } });
  const got = [
    r("8", "Mbit/s"),
    r("8", "mbit/s"),
    r("8", "Mb/s"),
    r("8", "MB/s"),
    r("8"),
    r("8", "B"),
    r("8", "MBps"),
    r("8", "mbps"),
    r("8", "Mbps"),
    r("8", "Gbps"),
    r("8", "Kbps"),
  ].map(String).join(" ");
  if (got === "1000 1000 1000 8000 8 NaN NaN 1000 1000 1000000 1") print("ok   rate units (case, Mb/s, no unit = kB/s, unknown = —)");
  else {
    print(`FAIL rate units: ${got}`);
    failed++;
  }
}
{
  window.devicePixelRatio = 3;
  frames.splice(0);
  const dc = new CardClass();
  dc.setConfig({ items: [{ type: "chip", id: "c", at: [0, 0], icon: "mdi:server" }] });
  dc.hass = { states: {} };
  dc.connectedCallback();
  for (const f of frames.splice(0)) f(0);
  const canvas = dc.shadowRoot.querySelectorAll("canvas")[0];
  dc.disconnectedCallback();
  delete window.devicePixelRatio;
  if (canvas && canvas.width === 1620 * 2) print("ok   canvas density capped at 2x");
  else {
    print(`FAIL canvas density: ${canvas && canvas.width}`);
    failed++;
  }
}
{
  const measure = Node_.prototype.getComputedTextLength;
  Node_.prototype.getComputedTextLength = function () {
    for (let n = this; n; n = n.parentNode) if (n.style && n.style._p && n.style._p.display === "none") return 0;
    return this.textContent.length * 5.5;
  };
  window.localStorage = { getItem: (k) => (k === HIDDEN_GROUPS_KEY ? JSON.stringify(["g1"]) : null), setItem: () => {} };
  const gc = new CardClass();
  gc.setConfig({
    items: [
      D({
        size: [200, 100],
        items: [G([B({ id: "inner", entity: "sensor.inner", show_border: true })]), B({ id: "switch", at: [0, 60], entity: "sensor.inner", toggle: "g1" })],
      }),
    ],
  });
  gc.hass = { states: { "sensor.inner": { entity_id: "sensor.inner", state: "123456", attributes: {} } } };
  const frameW = () => gc.shadowRoot.querySelectorAll("rect").filter((r) => /\bbframe\b/.test(r.attrs.class || "")).map((r) => r.attrs.width)[0];
  const hiddenW = frameW();
  const target = gc.shadowRoot.querySelectorAll("g").find((g) => g.dataset && g.dataset.toggle === "g1");
  gc.shadowRoot.querySelectorAll("ha-card")[0].dispatch("click", { target: { closest: () => target }, stopPropagation() {}, preventDefault() {} });
  const shownW = frameW();
  Node_.prototype.getComputedTextLength = measure;
  delete window.localStorage;
  if (Number(shownW) > Number(hiddenW)) print("ok   badges in a hidden group are measured when the group is shown");
  else {
    print(`FAIL hidden group badge width: hidden ${hiddenW}, shown ${shownW}`);
    failed++;
  }
}
{
  let seen = null;
  IntersectionObserver = class {
    constructor(fn) {
      seen = fn;
    }
    observe() {}
    disconnect() {}
  };
  frames.splice(0);
  const vc = new CardClass();
  vc.setConfig({ items: [B({ entity: "sensor.v" })] });
  const st = (v) => ({ states: { "sensor.v": { entity_id: "sensor.v", state: v, attributes: {} } } });
  vc.hass = st("1");
  vc.connectedCallback();
  for (const f of frames.splice(0)) f(0);
  const text = () => vc.shadowRoot.querySelectorAll("text").map((t) => t.textContent).filter((t) => /^\d+$/.test(t))[0];
  seen([{ isIntersecting: false }]);
  vc.hass = st("2");
  const hidden = text();
  seen([{ isIntersecting: true }]);
  const shown = text();
  vc.disconnectedCallback();
  delete globalThis.IntersectionObserver;
  frames.splice(0);
  if (hidden === "1" && shown === "2") print("ok   off-screen card skips updates and catches up when shown");
  else {
    print(`FAIL off-screen updates: hidden ${hidden}, shown ${shown}`);
    failed++;
  }
}
{
  const oc = new CardClass();
  oc.setConfig({ items: [0, 1, 2].map((i) => B({ id: `o${i}`, at: [0, i * 20], entity: `sensor.o${i}`, show_border: true })) });
  const st = (v) => ({ states: Object.fromEntries([0, 1, 2].map((i) => [`sensor.o${i}`, { entity_id: `sensor.o${i}`, state: v, attributes: {} }])) });
  oc.hass = st("1");
  const order = [];
  const measure = Node_.prototype.getComputedTextLength;
  const setAttr = Node_.prototype.setAttribute;
  Node_.prototype.getComputedTextLength = function () {
    order.push("r");
    return measure.call(this);
  };
  Node_.prototype.setAttribute = function (k, v) {
    if (k === "width" || k === "transform") order.push("w");
    return setAttr.call(this, k, v);
  };
  oc.hass = st("12345");
  Node_.prototype.getComputedTextLength = measure;
  Node_.prototype.setAttribute = setAttr;
  const seq = order.join("");
  if (/^r+w+$/.test(seq)) print("ok   one state update measures all text before writing layout");
  else {
    print(`FAIL measure order: ${seq}`);
    failed++;
  }
}
{
  const log = [];
  let notify = null;
  ResizeObserver = class {
    constructor(fn) {
      notify = fn;
      log.push("new");
    }
    observe() {
      log.push("observe");
    }
    disconnect() {
      log.push("disconnect");
    }
  };
  frames.splice(0);
  const rc = new CardClass();
  rc.setConfig({ items: [D()] });
  rc.hass = { states: {} };
  for (const f of frames.splice(0)) f(0);
  rc.connectedCallback();
  const connected = frames.length;
  notify([]);
  notify([]);
  const queued = frames.length - connected;
  for (const f of frames.splice(0)) f(0);
  rc.disconnectedCallback();
  rc.connectedCallback();
  rc.disconnectedCallback();
  delete globalThis.ResizeObserver;
  frames.splice(0);
  const got = `${queued} ${log.join(",")}`;
  if (got === "0 new,observe,disconnect,new,observe,disconnect") print("ok   resizes coalesce into one frame, observer follows connect/disconnect");
  else {
    print(`FAIL resize handling: ${got}`);
    failed++;
  }
}
{
  const sc = new CardClass();
  const before = sc.getCardSize();
  sc.setConfig({ items: [{ type: "device", id: "tall", at: [0, 0], size: [100, 1000] }] });
  sc.hass = { states: {} };
  const small = new CardClass();
  small.setConfig({ items: [{ type: "device", id: "flat", at: [0, 0], size: [1000, 40] }] });
  small.hass = { states: {} };
  const got = `${before} ${sc.getCardSize() > 10} ${small.getCardSize() < 10}`;
  if (got === "10 true true") print("ok   getCardSize follows the map height");
  else {
    print(`FAIL getCardSize: ${got} (${sc.getCardSize()}, ${small.getCardSize()})`);
    failed++;
  }
}
{
  const warn = console.warn;
  const warned = [];
  console.warn = (m) => warned.push(String(m));
  const mc = new CardClass();
  mc.setConfig({
    items: [{ type: "chip", id: "c", at: [0, 0], image: "/local/missing.svg" }, { type: "chip", id: "c2", at: [20, 0], image: "/local/missing.svg" }],
  });
  mc.hass = { states: {} };
  for (const image of mc.shadowRoot.querySelectorAll("image")) image.dispatch("error", {});
  console.warn = warn;
  const hits = warned.filter((m) => m.includes("/local/missing.svg"));
  if (hits.length === 1) print("ok   a missing image is reported once");
  else {
    print(`FAIL missing image: ${hits.length} warnings`);
    failed++;
  }
}
{
  const warn = console.warn;
  const warned = [];
  console.warn = (m) => warned.push(String(m));
  storageWarned = false;
  window.localStorage = {
    getItem: () => {
      throw new Error("blocked");
    },
    setItem: () => {
      throw new Error("blocked");
    },
  };
  storedOn("x");
  storeOn("x", true);
  storedGroups();
  delete window.localStorage;
  console.warn = warn;
  if (warned.filter((m) => m.includes("browser storage")).length === 1) print("ok   blocked storage is reported once");
  else {
    print(`FAIL blocked storage: ${warned.length} warnings`);
    failed++;
  }
}
delete window.localStorage;
const portCard = new CardClass();
portCard.setConfig({ items: [D({ items: [PS([P({ entity: "sensor.cam_link" })], { speed: "100Mbps" })] })] });
portCard.hass = { states: { "sensor.cam_link": { entity_id: "sensor.cam_link", state: "100", attributes: {} } } };
const portG = portCard.shadowRoot.querySelectorAll("g").find((g) => /\bport\b/.test(g.attrs.class || ""));
if (portG && /\bup\b/.test(portG.attrs.class)) print("ok   bare port speed 100 = 100 Mbps up");
else {
  print(`FAIL bare port speed: ${portG && portG.attrs.class}`);
  failed++;
}
const fadeCard = new CardClass();
fadeCard.setConfig({
  vlans: { WAN: "#2d4abe" },
  items: [D({ size: [40, 20] })],
  datalines: [L({ end_device: undefined, end_edge: undefined, start_edge: "top", points: [[20, -40]], vlans: ["WAN"], flow: "forward" })],
});
fadeCard.hass = { states: {} };
frames.splice(0).forEach((f) => f(500));
const fadePath = fadeCard.shadowRoot.querySelectorAll("path").find((p) => /\blnk\b/.test(p.attrs.class || ""));
if (fadePath && /url\(#hhm-fade-0\)/.test(fadePath.attrs.mask || "")) print("ok   open end line is masked to fade");
else {
  print(`FAIL open end mask: ${fadePath && fadePath.attrs.mask}`);
  failed++;
}
expect("status_map without entity", { items: [D({ status_map: { OL: "ok" } })] }, "items[0].status_map: has no effect without 'status_entity'");
expect(
  "status_map bad value",
  { items: [D({ status_entity: "sensor.ups", status_map: { OL: "green" } })] },
  "items[0].status_map.OL: expected ok, warn or down",
);
expect(
  "endpoint status",
  { items: [{ type: "endpoint", id: "e", at: [0, 0], icon: "mdi:tv", status_entity: "sensor.x" }] },
  "items[0].status_entity: unknown property",
);
{
  const frameCard = new CardClass();
  frameCard.setConfig({
    items: [
      D({ status_entity: "sensor.ups", status_map: { LB: "down", OB: "warn", OL: "ok" } }),
      D({ id: "b", at: [50, 0], status_entity: "sensor.cpu" }),
      D({ id: "c", at: [100, 0], status_entity: "sensor.gone" }),
    ],
  });
  const cls = (st) => {
    frameCard.hass = { states: st };
    return frameCard.shadowRoot.querySelectorAll("g").filter((g) => /\bdev\b/.test(g.attrs.class || "")).map((g) =>
      (g.attrs.class.match(/\b(warn|down)\b/) || ["ok"])[0]
    );
  };
  const mk = (ups, cpu) => ({
    "sensor.ups": { entity_id: "sensor.ups", state: ups, attributes: {} },
    "sensor.cpu": { entity_id: "sensor.cpu", state: cpu, attributes: {} },
  });
  const got = [cls(mk("OL CHRG", "5")), cls(mk("OB DISCHRG", "unavailable")), cls(mk("OB LB", "0")), cls(mk("BYPASS", "5"))].map((a) => a.join(",")).join(
    " | ",
  );
  const want = "ok,ok,down | warn,down,down | down,ok,down | warn,ok,down";
  if (got === want) print("ok   frame status (map words, first key wins, default rule, missing)");
  else {
    print(`FAIL frame status: ${got}`);
    failed++;
  }
}
expect("threshold both", { items: [B({ thresholds: [{ above: 1, below: 2, color: "red" }] })] }, "items[0].thresholds[0]: needs either 'above' or 'below'");
expect("threshold no color", { items: [B({ thresholds: [{ above: 1 }] })] }, "items[0].thresholds[0].color");
expect("threshold not number", { items: [B({ thresholds: [{ above: "80%", color: "red" }] })] }, "items[0].thresholds[0].above: expected a number");
expect(
  "threshold bad entity",
  { items: [B({ thresholds: [{ entity: "nope", above: 1, color: "red" }] })] },
  "items[0].thresholds[0].entity: expected an entity id",
);
expect(
  "threshold bad blink",
  { items: [B({ thresholds: [{ above: 1, color: "red", blink: "slow" }] })] },
  "items[0].thresholds[0].blink: expected true or false",
);
expect(
  "threshold blink only on badges",
  { items: [{ type: "fan", id: "f", at: [0, 0], entity: "sensor.f", thresholds: [{ above: 1, color: "red", blink: true }] }] },
  "items[0].thresholds[0].blink: unknown property",
);
expect("threshold unknown key", { items: [B({ thresholds: [{ over: 1, color: "red" }] })] }, "items[0].thresholds[0].over: unknown property");
{
  const tc = new CardClass();
  tc.setConfig({
    items: [
      B({ id: "t", entity: "sensor.t", icon: "none", thresholds: [{ above: 70, color: "orange" }, { above: 85, color: "red" }] }),
      B({ id: "bat", at: [0, 20], entity: "sensor.bat", icon: "none", thresholds: [{ below: 50, color: "orange" }, { below: 20, color: "#123456" }] }),
    ],
  });
  const fills = (t, bat) => {
    tc.hass = {
      states: { "sensor.t": { entity_id: "sensor.t", state: t, attributes: {} }, "sensor.bat": { entity_id: "sensor.bat", state: bat, attributes: {} } },
    };
    return tc.shadowRoot.querySelectorAll("text").filter((n) => /\bbtext\b/.test(n.attrs.class || "") && n.attrs.visibility !== "hidden").map((n) =>
      n.style._p.fill || "-"
    ).join(",");
  };
  const got = [fills("50", "80"), fills("70", "50"), fills("90", "20"), fills("unavailable", "x")].join(" | ");
  const want = "-,- | var(--warning-color, #ffa600),var(--warning-color, #ffa600) | var(--error-color, #db4437),#123456 | -,-";
  if (got === want) print("ok   thresholds colour (above/below, last wins, equal reaches, non-numeric)");
  else {
    print(`FAIL thresholds: ${got}`);
    failed++;
  }
}
expect(
  "ports bad states",
  { items: [D({ items: [PS([P()], { states: { recording: "green" } })] })] },
  "items[0].items[0].states.recording: expected one of active, warn, inactive, fault, disabled",
);
expect(
  "can_be_off must be a boolean",
  { items: two, datalines: [L({ status: "binary_sensor.x", can_be_off: "yes" })] },
  "datalines[0].can_be_off: expected true or false",
);
expect(
  "can_be_off without a status entity or a port",
  { items: two, datalines: [L({ can_be_off: true })] },
  "datalines[0].can_be_off: has no effect here – add a 'status' entity or connect an end to a port",
);
{
  const ids = ["p1", "p2", "p3", "p4", "p5", "p6", "p7"];
  const pc = new CardClass();
  pc.setConfig({
    items: [
      D({ size: [200, 20], items: [PS(ids.map((id, i) => P({ id, at: [i * 14, 0], entity: `binary_sensor.${id}` })))] }),
      PS([P({ id: "c1", entity: "sensor.c1" }), P({ id: "c2", at: [14, 0], entity: "sensor.c2" })], {
        id: "cams",
        at: [0, 40],
        states: { recording: "active", online: "warn", offline: "fault", empty: "inactive" },
      }),
      D({ id: "b", at: [300, 0] }),
    ],
    datalines: [
      L({ start_device: undefined, start_port: "p2", start_edge: "top" }),
      L({ id: "l2", start_device: undefined, start_port: "p6", start_edge: "top" }),
    ],
  });
  const mt = (enabled, status, rate, duplex, extra = {}) => ({
    state: status === "link-ok" ? "on" : "off",
    attributes: { enabled, status, rate, full_duplex: duplex, ...extra },
  });
  const st = {
    p1: mt(true, "no-link", "unknown", "unknown"),
    p2: mt(true, "no-link", "unknown", "unknown"),
    p3: mt(false, "no-link", "unknown", "unknown"),
    p4: mt(true, "link-ok", "1Gbps", 1),
    p5: mt(true, "link-ok", "100Mbps", 1),
    p6: mt(true, "link-ok", "1Gbps", 0, { link_partner_advertising: "100M-baseT-half,1G-baseT-full" }),
    p7: mt(true, "link-ok", "1Gbps", 1, { sfp_rx_loss: true }),
  };
  const states = {};
  for (const [id, v] of Object.entries(st)) states[`binary_sensor.${id}`] = { entity_id: `binary_sensor.${id}`, ...v };
  states["sensor.c1"] = { entity_id: "sensor.c1", state: "Recording", attributes: {} };
  states["sensor.c2"] = { entity_id: "sensor.c2", state: "offline", attributes: {} };
  pc.hass = { states };
  const got = pc.shadowRoot.querySelectorAll("g").filter((g) => /\bport\b/.test(g.attrs.class || "")).map((g) =>
    (g.attrs.class.match(/\b(up|slow|fault|disabled)\b/) || ["dim"])[0]
  ).join(",");
  const want = "dim,fault,disabled,up,slow,slow,fault,up,fault";
  pc.hass = {
    states: {
      ...states,
      "binary_sensor.p6": { entity_id: "binary_sensor.p6", ...mt(true, "link-ok", "1Gbps", 0, { link_partner_advertising: "1G-baseT-half" }) },
    },
  };
  if (got === want) print("ok   port states (no cable, cable expected, disabled, speed, duplex, sfp, states map)");
  else {
    print(`FAIL port states: ${got}`);
    failed++;
  }
  const p6 = pc.shadowRoot.querySelectorAll("g").filter((g) => /\bport\b/.test(g.attrs.class || ""))[5];
  if (!/\b(slow|fault)\b/.test(p6.attrs.class)) print("ok   half duplex on a half-only partner is not a warning");
  else {
    print(`FAIL half-only partner: ${p6.attrs.class}`);
    failed++;
  }
}
expect("pool no size", { items: [{ type: "pool", id: "p", at: [0, 0] }] }, "items[0].size: expected [width, height]");
expect(
  "pool thresholds without usage",
  { items: [{ type: "pool", id: "p", at: [0, 0], size: [40, 40], thresholds: [{ above: 80, color: "red" }] }] },
  "items[0].thresholds: has no effect without 'usage_entity'",
);
expect(
  "disk outside allowed",
  { items: [{ type: "endpoint", id: "e", at: [0, 0], items: [{ type: "hdd", id: "h", at: [0, 0] }] }] },
  "an endpoint can contain only: chip, label",
);
expect("pool child badge", { items: [{ type: "pool", id: "p", at: [0, 0], size: [40, 40], items: [B()] }] }, "a pool can contain only: hdd, ssd, bay");
expect("bay with temperature", { items: [{ type: "bay", id: "b", at: [0, 0], temperature: "sensor.t" }] }, "items[0].temperature: unknown property");
expect(
  "disk bad status map",
  { items: [{ type: "hdd", id: "h", at: [0, 0], status_entity: "binary_sensor.h", status_map: { on: "fine" } }] },
  "items[0].status_map.on: expected ok, warn or down",
);
{
  const sc = new CardClass();
  sc.setConfig({
    items: [D({
      size: [200, 80],
      items: [
        {
          type: "pool",
          id: "tank",
          at: [4, 4],
          size: [66, 48],
          label: "TANK",
          usage_entity: "sensor.use",
          status_entity: "sensor.zfs",
          status_map: { ONLINE: "ok", DEGRADED: "warn" },
          thresholds: [{ above: 80, color: "red" }],
          items: [{
            type: "hdd",
            id: "d1",
            at: [4, 4],
            temperature: "sensor.t1",
            status_entity: "binary_sensor.h1",
            thresholds: [{ above: 50, color: "orange" }],
          }, { type: "hdd", id: "d2", at: [35, 4], temperature: "sensor.t2", status_entity: "binary_sensor.h2" }],
        },
        { type: "ssd", id: "s1", at: [80, 8], temperature: "sensor.t3", status_entity: "binary_sensor.h3" },
        { type: "bay", id: "e1", at: [120, 8] },
      ],
    })],
  });
  const st = (o) => Object.fromEntries(Object.entries(o).map(([id, state]) => [id, { entity_id: id, state, attributes: {} }]));
  sc.hass = {
    states: st({
      "sensor.use": "85",
      "sensor.zfs": "DEGRADED",
      "sensor.t1": "55",
      "binary_sensor.h1": "on",
      "sensor.t2": "40",
      "binary_sensor.h2": "off",
      "sensor.t3": "38",
      "binary_sensor.h3": "on",
    }),
  };
  frames.splice(0).forEach((f) => f(700));
  const gs = sc.shadowRoot.querySelectorAll("g");
  const pool = gs.find((g) => /\bpool\b/.test(g.attrs.class || ""));
  const disks = gs.filter((g) => /\bdisk\b/.test(g.attrs.class || ""));
  const fill = pool.children.find((c) => c.attrs.class === "pfill");
  const temps = disks.map((g) => g.children.find((c) => c.attrs.class === "dtemp"));
  const got = [
    pool.attrs.class,
    fill.attrs.height,
    fill.style._p.fill ? "red" : "-",
    disks.map((g) => g.attrs.class).join("/"),
    temps.map((t) => (t ? `${t.textContent}${t.style._p.fill ? "!" : ""}` : "-")).join("/"),
  ].join(" | ");
  const want = "pool clickable warn | 39.1 | red | disk hdd clickable ok/disk hdd clickable down/disk ssd clickable ok/disk bay | 55°!/40°/38°/-";
  if (got === want) print("ok   pool fill/status/threshold, disk status/temperature/threshold, bay");
  else {
    print(`FAIL storage: ${got}`);
    failed++;
  }
}
expect("fanpanel at top", { items: [{ type: "fanpanel", id: "f", u: 1 }] }, "'fanpanel' must be inside a rack's items");
expect("fanpanel overflow", { items: [R([{ type: "fanpanel", id: "f", u: 4 }])] }, "U4–U5 does not fit in the 4U rack 'r'");
expect("fan bad range", { items: [{ type: "fan", id: "f", at: [0, 0], entity: "sensor.t", range: [30, 30] }] }, "items[0].range: expected [slow, fast]");
expect("fan range without entity", { items: [{ type: "fan", id: "f", at: [0, 0], range: [0, 100] }] }, "items[0].range: has no effect without 'entity'");
{
  const fc = new CardClass();
  fc.setConfig({
    items: [R([{ type: "fanpanel", id: "fp", u: 1, count: 3, entity: "sensor.temp", range: [27, 35] }]), {
      type: "fan",
      id: "f1",
      at: [400, 0],
      size: 30,
      entity: "sensor.rpm",
      range: [0, 3000],
      thresholds: [{ below: 500, color: "red" }],
    }],
  });
  const st = (t, rpm) => ({
    "sensor.temp": { entity_id: "sensor.temp", state: t, attributes: { unit_of_measurement: "°C" } },
    "sensor.rpm": { entity_id: "sensor.rpm", state: rpm, attributes: {} },
  });
  const info = () =>
    fc.shadowRoot.querySelectorAll("g").filter((g) => /\bfan-item\b/.test(g.attrs.class || "")).map((g) => {
      const rotors = g.children.filter((c) => c.attrs.class === "fan-rotor");
      return `${rotors.length}:${g.children.find((c) => c.tag === "title").textContent.split(" · ").pop()}:${rotors[0].style._p.fill ? "red" : "-"}`;
    }).join(" ");
  fc.hass = { states: st("31", "1500") };
  const a = info();
  fc.hass = { states: st("20", "0") };
  const b = info();
  fc.hass = { states: st("unavailable", "400") };
  const c = info();
  const got = [a, b, c].join(" | ");
  const want = "3:speed 50%:- 1:speed 50%:- | 3:speed 0%:- 1:stopped:red | 3:stopped (no reading):- 1:speed 13%:red";
  if (got === want) print("ok   fan speed mapping, stopped, no reading, thresholds");
  else {
    print(`FAIL fans: ${got}`);
    failed++;
  }
}
{
  const ic = new CardClass();
  ic.setConfig({ items: [B({ id: "bad", entity: "sensor.bad" }), B({ id: "good", at: [0, 40], entity: "sensor.good" })] });
  const states = { "sensor.good": { entity_id: "sensor.good", state: "21" } };
  Object.defineProperty(states, "sensor.bad", {
    enumerable: true,
    get: () => {
      throw new Error("broken entity");
    },
  });
  const logged = [];
  const error = console.error;
  console.error = (...a) => logged.push(a.join(" "));
  ic.hass = { states };
  console.error = error;
  const texts = ic.shadowRoot.querySelectorAll("text").map((t) => t.textContent);
  const box = ic.shadowRoot.querySelectorAll("div").find((d) => d.attrs.class === "error");
  if (texts.includes("21") && !box && logged.length === 1) print("ok   one failing element does not stop the others");
  else {
    print(`FAIL update isolation: texts ${texts} error box ${Boolean(box)} logged ${logged.length}`);
    failed++;
  }
}
{
  const nc = new CardClass();
  nc.setConfig({
    items: [{
      type: "pool",
      id: "p",
      at: [0, 0],
      size: [80, 60],
      usage_entity: "sensor.used",
      items: [{ type: "hdd", id: "d", at: [4, 4], temperature: "sensor.temp" }],
    }],
  });
  nc.hass = {
    states: { "sensor.used": { entity_id: "sensor.used", state: "", attributes: {} }, "sensor.temp": { entity_id: "sensor.temp", state: "", attributes: {} } },
  };
  const titles = nc.shadowRoot.querySelectorAll("title").map((t) => t.textContent).join(" | ");
  const temps = nc.shadowRoot.querySelectorAll("text").map((t) => t.textContent).join(" ");
  const hatched = nc.shadowRoot.querySelectorAll("g").some((g) => /\bpool\b/.test(g.attrs.class || "") && /\bnodata\b/.test(g.attrs.class));
  if (hatched && titles.includes("usage —") && titles.includes("temperature —") && temps.includes("—") && !temps.includes("0°")) {
    print("ok   empty states show — instead of 0");
  } else {
    print(`FAIL empty states: ${titles} / ${temps}`);
    failed++;
  }
}
{
  const host = readFile(CARD).split("const STYLES = `")[1].split(":host {")[1].split("}")[0];
  const loops = [...host.matchAll(/(--[\w-]+):\s*([^;]+);/g)].filter(([, name, value]) => value.includes(`var(${name})`) || value.includes(`var(${name},`)).map(
    ([, name]) => name,
  );
  const undefinedRefs = [...host.matchAll(/var\((--hhm-[\w-]+)/g)].map((m) => m[1]).filter((name) => !new RegExp(`^\\s*${name}:`, "m").test(host));
  if (!loops.length && !undefinedRefs.length) print("ok   :host colour defaults resolve (no self-references)");
  else {
    print(`FAIL :host defaults: self ${loops} undefined ${undefinedRefs}`);
    failed++;
  }
}
const check = (name, got, want) => {
  if (got === want) print(`ok   ${name}`);
  else {
    print(`FAIL ${name}: got ${got}, want ${want}`);
    failed++;
  }
};
const S = (o) => Object.fromEntries(Object.entries(o).map(([id, v]) => [id, { entity_id: id, state: String(v.state ?? v), attributes: v.attributes || {} }]));
{
  const run = (line, link, extraLines = []) => {
    const oc = new CardClass();
    oc.setConfig({
      items: [D({ items: [PS([P({ entity: "binary_sensor.p1" })])] }), D({ id: "b", at: [300, 0] })],
      datalines: [
        L({ start_device: undefined, start_port: "p1", start_edge: "top", status: "binary_sensor.p1", flow: "forward", ...line }),
        ...extraLines,
      ],
    });
    oc.hass = { states: link === undefined ? {} : S({ "binary_sensor.p1": link }) };
    const cls = (tag, base, names) =>
      oc.shadowRoot.querySelectorAll(tag).filter((n) => new RegExp(`\\b${base}\\b`).test(n.attrs.class || "")).map((n) =>
        names.find((name) => n.attrs.class.split(" ").includes(name)) ?? "-"
      )[0];
    return `${cls("path", "lnk", ["down", "off"])}/${cls("g", "port", ["fault", "up"])}`;
  };
  const other = [L({ id: "l2", start_device: undefined, start_port: "p1", start_edge: "bottom" })];
  check(
    "can_be_off: grey without a link, red without data, normal with a link",
    [
      run({}, "off"),
      run({ can_be_off: false }, "off"),
      run({ can_be_off: true }, "off"),
      run({ can_be_off: true }, "on"),
      run({ can_be_off: true }, "unavailable"),
      run({ can_be_off: true }, undefined),
      run({ can_be_off: true }, "off", other),
    ].join(" "),
    "down/fault down/fault off/- -/up down/fault down/fault off/fault",
  );
}
const captureWarnings = (fn) => {
  const warn = console.warn;
  const warned = [];
  console.warn = (...a) => warned.push(a.join(" "));
  try {
    fn();
  } finally {
    console.warn = warn;
  }
  return warned;
};
const captureWarningsAsync = async (fn) => {
  const warn = console.warn;
  const warned = [];
  console.warn = (...a) => warned.push(a.join(" "));
  try {
    await fn();
  } finally {
    console.warn = warn;
  }
  return warned;
};
const chipUrl = (url) => ({ items: [{ type: "chip", id: "c", at: [0, 0], icon: "mdi:server", url }] });
expect("chip url with a leading control character", chipUrl("\u0001javascript:alert(1)"), "items[0].url: expected a link");
expect("chip url with a tab in the scheme", chipUrl("java\tscript:alert(1)"), "items[0].url: expected a link");
expect("chip url without a scheme", chipUrl("grafana.example.com"), "items[0].url: expected a link");
expect("chip blob url", chipUrl("blob:https://x/y"), "items[0].url: expected a link");
expect("chip backslash image", { items: [{ type: "chip", id: "c", at: [0, 0], image: "/\\evil.example/x.svg" }] }, "items[0].image: expected an image URL");
expect("background backslash image", { items: [], background: "/\\evil.example/x.jpg" }, "background: expected");
check("chip links (https, relative path, app scheme)", ["https://grafana.example.com", "/lovelace/servers", "obsidian://open"].every(isLink), true);
expect("vlan colour misspelled", { items: [], vlans: { LAN: "bluee" } }, "vlans.LAN: expected a colour");
expect("line vlans as text", { items: two, vlans: { LAN: "#fff" }, datalines: [L({ vlans: "LAN" })] }, "datalines[0].vlans: expected a list of VLAN names");
expect("line vlans as map", { items: two, vlans: { LAN: "#fff" }, datalines: [L({ vlans: { LAN: 1 } })] }, "datalines[0].vlans: expected a list of VLAN names");
expect("chip url host and port without a scheme", chipUrl("nas.lan:5000/x"), "items[0].url: expected a link");
expect("chip protocol-relative url", chipUrl("//evil.example/x"), "items[0].url: expected a link");
check("tel: and localhost links", [isLink("tel:123456"), isLink("localhost:8123"), isLink("http://localhost:8123")].join(" "), "true false true");
check(
  "numbers: hex, binary, octal and Infinity are not numbers",
  ["0x10", "0b11", "0o7", "Infinity", "1e400", "1e3", " -2.5 "].map(parseNumber).join(" "),
  "NaN NaN NaN NaN NaN 1000 -2.5",
);
try {
  validateConfig({ items: two, datalines: [L({ rx: "sensor.r", tx: "sensor.t" })] });
  print("ok   rx/tx without flow or rates accepted (shown in the cable tooltip)");
} catch (e) {
  print(`FAIL rx/tx tooltip only: ${e.message}`);
  failed++;
}
expect(
  "rackdevices overlap",
  { items: [R([{ type: "rackdevice", id: "x", u: 1, units: 2 }, { type: "rackdevice", id: "y", u: 2 }])] },
  "items[0].items[1].u: U2 of rack 'r' is already used by 'x'",
);
expect(
  "fanpanel overlaps a rackdevice",
  { items: [R([{ type: "rackdevice", id: "x", u: 3 }, { type: "fanpanel", id: "f", u: 2 }])] },
  "U3 of rack 'r' is already used by 'x'",
);
expect("rackdevice u not a half", { items: [R([{ type: "rackdevice", id: "x", u: 1.3 }])] }, "items[0].items[0].u: expected a number from 1 in steps of 0.5");
expect(
  "rackdevice units below half",
  { items: [R([{ type: "rackdevice", id: "x", u: 1, units: 0.25 }])] },
  "items[0].items[0].units: expected a number from 0.5 in steps of 0.5",
);
expect(
  "rackdevice units zero",
  { items: [R([{ type: "rackdevice", id: "x", u: 1, units: 0 }])] },
  "items[0].items[0].units: expected a number from 0.5 in steps of 0.5",
);
expect(
  "fanpanel units not a half",
  { items: [R([{ type: "fanpanel", id: "f", u: 1, units: 1.75 }])] },
  "items[0].items[0].units: expected a number from 0.5 in steps of 0.5",
);
expect("rack units stay whole", { items: [R([], { units: 4.5 })] }, "items[0].units: expected a whole number of U");
expect("half-U overflow", { items: [R([{ type: "rackdevice", id: "x", u: 4, units: 1.5 }])] }, "U4–U5 does not fit in the 4U rack 'r'");
expect(
  "half-U overlap",
  { items: [R([{ type: "rackdevice", id: "x", u: 1, units: 1.5 }, { type: "rackdevice", id: "y", u: 2 }])] },
  "items[0].items[1].u: U2 of rack 'r' is already used by 'x'",
);
expect(
  "half-U overlap inside a unit",
  { items: [R([{ type: "rackdevice", id: "x", u: 2 }, { type: "fanpanel", id: "f", u: 2.5, units: 0.5 }])] },
  "items[0].items[1].u: U2.5 of rack 'r' is already used by 'x'",
);
const expectPlaced = (name, rackItems, want) => {
  try {
    const items = [R(rackItems)];
    validateConfig({ items });
    const placed = placeItems(items, [0, 0], []);
    const got = rackItems.map(({ id }) => placed.find((p) => p.dev.id === id)).map((b) => `${b.dev.id}:${b.x},${b.y},${b.w},${b.h}`).join(" ");
    if (got !== want) throw new Error(`boxes ${got}, expected ${want}`);
    print(`ok   ${name}`);
  } catch (e) {
    print(`FAIL ${name}: ${e.message}`);
    failed++;
  }
};
expectPlaced(
  "half-U rackdevices and fan panel accepted and placed",
  [
    { type: "rackdevice", id: "x", u: 1, units: 1.5 },
    { type: "rackdevice", id: "y", u: 2.5, units: 0.5 },
    { type: "fanpanel", id: "f", u: 3, units: 0.5 },
    { type: "rackdevice", id: "z", u: 3.5, units: 1.5 },
  ],
  "x:21,11,305,46 y:21,59,305,14 f:21,75,305,14 z:21,91,305,46",
);
expectPlaced(
  "default 2U fan panel at a half U, whole U filling the rack bottom",
  [
    { type: "fanpanel", id: "f", u: 1.5 },
    { type: "rackdevice", id: "y", u: 3.5, units: 0.5 },
    { type: "rackdevice", id: "z", u: 4 },
  ],
  "f:21,27,305,62 y:21,91,305,14 z:21,107,305,30",
);
expectPlaced(
  "four half-U half-width devices in one U",
  [
    { type: "rackdevice", id: "a", u: 1, units: 0.5, side: "left" },
    { type: "rackdevice", id: "b", u: 1, units: 0.5, side: "right" },
    { type: "rackdevice", id: "c", u: 1.5, units: 0.5, side: "left" },
    { type: "rackdevice", id: "d", u: 1.5, units: 0.5, side: "right" },
  ],
  "a:21,11,151.5,14 b:174.5,11,151.5,14 c:21,27,151.5,14 d:174.5,27,151.5,14",
);
expectPlaced(
  "1.5U half-width next to stacked halves, full width below",
  [
    { type: "rackdevice", id: "a", u: 1, units: 1.5, side: "left" },
    { type: "rackdevice", id: "b", u: 1, units: 1, side: "right" },
    { type: "rackdevice", id: "c", u: 2, units: 0.5, side: "right" },
    { type: "rackdevice", id: "d", u: 2.5, units: 1.5 },
  ],
  "a:21,11,151.5,46 b:174.5,11,151.5,30 c:174.5,43,151.5,14 d:21,59,305,46",
);
expectPlaced("half U filling the rack bottom", [{ type: "rackdevice", id: "x", u: 4.5, units: 0.5 }], "x:21,123,305,14");
expectPlaced(
  "whole-U placement unchanged",
  [{ type: "rackdevice", id: "x", u: 1 }, { type: "rackdevice", id: "y", u: 2, units: 2 }],
  "x:21,11,305,30 y:21,43,305,62",
);
expect("rackdevice u zero", { items: [R([{ type: "rackdevice", id: "x", u: 0 }])] }, "items[0].items[0].u: expected a number from 1 in steps of 0.5");
expect("rackdevice u half below 1", { items: [R([{ type: "rackdevice", id: "x", u: 0.5 }])] }, "items[0].items[0].u: expected a number from 1 in steps of 0.5");
expect("fanpanel u not a half", { items: [R([{ type: "fanpanel", id: "f", u: 1.3 }])] }, "items[0].items[0].u: expected a number from 1 in steps of 0.5");
expect("rackdevice u as text", { items: [R([{ type: "rackdevice", id: "x", u: "2" }])] }, "items[0].items[0].u: expected a number from 1 in steps of 0.5");
expect(
  "rackdevice units as text",
  { items: [R([{ type: "rackdevice", id: "x", u: 1, units: "1.5" }])] },
  "items[0].items[0].units: expected a number from 0.5 in steps of 0.5",
);
expect(
  "rackdevice units infinite",
  { items: [R([{ type: "rackdevice", id: "x", u: 1, units: Infinity }])] },
  "items[0].items[0].units: expected a number from 0.5 in steps of 0.5",
);
expect(
  "rackdevice units NaN",
  { items: [R([{ type: "rackdevice", id: "x", u: 1, units: NaN }])] },
  "items[0].items[0].units: expected a number from 0.5 in steps of 0.5",
);
expect("half U below the rack bottom", { items: [R([{ type: "rackdevice", id: "x", u: 5, units: 0.5 }])] }, "U5–U5 does not fit in the 4U rack 'r'");
expect("whole U from a half start overflows", { items: [R([{ type: "rackdevice", id: "x", u: 4.5 }])] }, "U4.5–U5 does not fit in the 4U rack 'r'");
expect("default fan panel overflows from a half start", { items: [R([{ type: "fanpanel", id: "f", u: 3.5 }])] }, "U3.5–U5 does not fit in the 4U rack 'r'");
expect(
  "whole-U overflow message unchanged",
  { items: [R([{ type: "rackdevice", id: "x", u: 4, units: 2 }])] },
  "items[0].items[0].u: U4–U5 does not fit in the 4U rack 'r'",
);
expect(
  "whole-U overlap message unchanged",
  { items: [R([{ type: "rackdevice", id: "x", u: 3, units: 2 }, { type: "rackdevice", id: "y", u: 4 }])] },
  "items[0].items[1].u: U4 of rack 'r' is already used by 'x'",
);
expect(
  "default fan panel at a half U overlaps",
  { items: [R([{ type: "fanpanel", id: "f", u: 1.5 }, { type: "rackdevice", id: "y", u: 3 }])] },
  "items[0].items[1].u: U3 of rack 'r' is already used by 'f'",
);
expect(
  "later item at a lower U overlaps",
  { items: [R([{ type: "rackdevice", id: "y", u: 2 }, { type: "rackdevice", id: "x", u: 1, units: 1.5 }])] },
  "items[0].items[1].u: U2 of rack 'r' is already used by 'y'",
);
expect(
  "two half starts overlap",
  { items: [R([{ type: "rackdevice", id: "x", u: 1.5 }, { type: "rackdevice", id: "y", u: 2 }])] },
  "items[0].items[1].u: U2 of rack 'r' is already used by 'x'",
);
expect(
  "half U inside a taller item",
  { items: [R([{ type: "rackdevice", id: "x", u: 1, units: 3 }, { type: "rackdevice", id: "y", u: 2.5, units: 0.5 }])] },
  "items[0].items[1].u: U2.5 of rack 'r' is already used by 'x'",
);
try {
  validateConfig({ items: [D({ items: null }), D({ id: "b", at: [50, 0] })], datalines: null, powerlines: null });
  validateConfig({ items: [R([{ type: "rackdevice", id: "x", u: 1 }, { type: "rackdevice", id: "y", u: 2 }])] });
  print("ok   empty lists and adjacent rackdevices accepted");
} catch (e) {
  print(`FAIL empty lists: ${e.message}`);
  failed++;
}
{
  let built = true;
  try {
    validateConfig(CardClass.getStubConfig());
  } catch (e) {
    built = false;
  }
  const grid = new CardClass().getGridOptions();
  check("stub config is valid, grid options are full width", `${built} ${grid.columns} ${grid.min_columns}`, "true full 12");
}
{
  const fc = new CardClass();
  fc.setConfig({
    items: [
      D({ status_entity: "sensor.ups", status_map: { unavailable: "warn", online: "ok", OB: "down" } }),
      D({ id: "b", at: [50, 0], status_entity: "sensor.gone", status_map: { online: "ok" } }),
    ],
  });
  const cls = (ups) => {
    fc.hass = { states: S({ "sensor.ups": ups }) };
    return fc.shadowRoot.querySelectorAll("g").filter((g) => /\bdev\b/.test(g.attrs.class || "")).map((g) =>
      (g.attrs.class.match(/\b(warn|down)\b/) || ["ok"])[0]
    )
      .join(",");
  };
  check(
    "status_map can map unavailable and matches case-insensitively",
    [cls("unavailable"), cls("ONLINE"), cls("ob lb"), cls("bypass")].join(" | "),
    "warn,down | ok,down | down,down | warn,down",
  );
}
{
  WARNED.clear();
  const warned = captureWarnings(() => {
    const mc = new CardClass();
    mc.setConfig({
      items: [B({ entity: "sensor.typo" }), B({ id: "b2", at: [0, 20], entity: "sensor.typo" }), B({ id: "b3", at: [0, 40], entity: "sensor.real" })],
    });
    mc.hass = { states: S({ "sensor.real": "1" }) };
    mc.hass = { states: S({ "sensor.real": "2" }) };
  });
  check(
    "a missing entity is reported once",
    warned.filter((m) => m.includes("sensor.typo")).length + warned.filter((m) => m.includes("sensor.real")).length,
    1,
  );
}
{
  WARNED.clear();
  const cc = new CardClass();
  let warned;
  cc.setConfig({
    items: [{ type: "chip", id: "c", at: [0, 0], icon: "mdi:server", status_entity: "sensor.st", update_entity: "sensor.upd", small_entity: "sensor.cnt" }],
  });
  warned = captureWarnings(() => {
    cc.hass = { states: S({ "sensor.st": "online", "sensor.upd": "unavailable", "sensor.cnt": "unavailable" }) };
  });
  const count = cc.shadowRoot.querySelectorAll("text").find((t) => /\bchip-count\b/.test(t.attrs.class || ""));
  const title = cc.shadowRoot.querySelectorAll("title").map((t) => t.textContent).find((t) => t.startsWith("c "));
  check(
    "chip without data shows ?, unknown update and unrecognised up state are reported",
    `${count.textContent} ${title.includes("update status unknown")} ${warned.some((m) => m.includes("'online'"))}`,
    "? true true",
  );
}
{
  let stored = null;
  window.localStorage = {
    getItem: (k) => (k === "ha-homelab-map:open-drawers" ? stored : null),
    setItem: (k, v) => {
      if (k === "ha-homelab-map:open-drawers") stored = v;
    },
  };
  const dc = new CardClass();
  dc.setConfig({ items: [DR([DC("c1"), DC("c2")], { size: 32 })] });
  dc.hass = { states: {} };
  const frame = () => dc.shadowRoot.querySelectorAll("rect").find((r) => r.parentNode && /\bdrawer\b/.test(r.parentNode.attrs.class || ""));
  const shownIn = (c) => c.shadowRoot.querySelectorAll("g").filter((g) => /\bchip\b/.test(g.attrs.class || "") && g.style.display !== "none").length;
  const closed = `${frame().attrs.width}/${frame().attrs.rx} ${shownIn(dc)}`;
  const button = dc.shadowRoot.querySelectorAll("g").find((g) => g.dataset && g.dataset.drawer === "dr");
  const click = () => {
    dc.shadowRoot.querySelectorAll("ha-card")[0].dispatch("click", { target: { closest: () => button }, stopPropagation() {}, preventDefault() {} });
    for (const f of frames.splice(0)) f(1000);
  };
  click();
  const opened = `${frame().attrs.width} ${shownIn(dc)} ${stored}`;
  const again = new CardClass();
  again.setConfig({ items: [DR([DC("c1"), DC("c2")], { size: 32 })] });
  again.hass = { states: {} };
  const remembered = shownIn(again);
  click();
  const rolledIn = `${frame().attrs.width} ${shownIn(dc)} ${stored}`;
  delete window.localStorage;
  check(
    "drawer: round when closed, oval with chips when open, remembered, rolls back in",
    `${closed} | ${opened} | ${remembered} | ${rolledIn}`,
    '32/16 0 | 98 2 ["dr"] | 2 | 32 0 []',
  );
}
{
  const timer = setTimeout;
  let resume = null;
  setTimeout = (fn) => {
    resume = fn;
    return 1;
  };
  try {
    frames.length = 0;
    const bc = new CardClass();
    const alert = { entity: "sensor.new", above: 1, color: "red", blink: true };
    bc.setConfig({ items: [B({ id: "n", entity: "sensor.n", icon: "none", thresholds: [alert] })] });
    const set = (
      n,
      fresh,
    ) => (bc.hass = {
      states: { "sensor.n": { entity_id: "sensor.n", state: n, attributes: {} }, "sensor.new": { entity_id: "sensor.new", state: fresh, attributes: {} } },
    });
    const look = () => {
      const text = bc.shadowRoot.querySelectorAll("text").find((t) => t.attrs.class === "btext" && t.attrs.visibility !== "hidden");
      return `${text.textContent} ${text.style._p.fill ? "red" : "plain"} ${text.parentNode.style._p?.opacity || text.parentNode.style.opacity || "full"}`;
    };
    let now = 0;
    const run = (steps) => {
      for (let i = 0; i < steps; i++) {
        if (resume) resume();
        resume = null;
        now += 250;
        for (const f of frames.splice(0)) f(now);
      }
    };
    set("11", "0");
    run(2);
    const calm = `${look()} ${frames.length}`;
    set("11", "1");
    run(6);
    const low = look();
    const title = bc.shadowRoot.querySelectorAll("title").map((t) => t.textContent).find((t) => t.includes("above"));
    run(6);
    const high = look();
    run(3);
    set("11", "0");
    const cleared = look();
    set("11", "unavailable");
    const missing = look();
    check(
      "threshold entity: another entity colours and slowly blinks the badge, clears to full",
      `${calm} | ${low} | ${high} | ${cleared} | ${missing} | ${title}`,
      "11 plain full 0 | 11 red 0.20 | 11 red 1.00 | 11 plain full | 11 plain full | sensor.n: 11 · sensor.new above 1",
    );
    resume = null;
    frames.length = 0;
    motionPref.matches = true;
    set("11", "2");
    run(4);
    check("threshold blink: steady with reduced motion", look(), "11 red full");
  } finally {
    motionPref.matches = false;
    setTimeout = timer;
    frames.length = 0;
  }
}
{
  const gc = new CardClass();
  gc.setConfig({ items: [DR([DC("c1"), DC("c2"), DC("c3")], { size: 24, chip_size: 16, grid: [2, 2] })] });
  gc.hass = { states: {} };
  const frame = () => gc.shadowRoot.querySelectorAll("rect").find((r) => r.parentNode && /\bdrawer\b/.test(r.parentNode.attrs.class || ""));
  const shape = () => ["width", "height", "rx"].map((k) => frame().attrs[k]).join("/");
  const cells = gc.shadowRoot.querySelectorAll("circle").filter((c) => /\bchip-bg\b/.test(c.attrs.class || "")).map((c) => `${c.attrs.cx},${c.attrs.cy}`);
  const closed = shape();
  const button = gc.shadowRoot.querySelectorAll("g").find((g) => g.dataset && g.dataset.drawer === "dr");
  gc.shadowRoot.querySelectorAll("ha-card")[0].dispatch("click", { target: { closest: () => button }, stopPropagation() {}, preventDefault() {} });
  for (const f of frames.splice(0)) f(1000);
  check(
    "drawer grid: chips fill rows of 2, closed circle, open rounded rectangle",
    `${cells.join(" ")} | ${closed} | ${shape()}`,
    "36,10 56,10 36,30 | 24/24/12 | 66/40/10",
  );
}
{
  let stored = "[]";
  window.localStorage = { getItem: (k) => (k === "ha-homelab-map:animate" ? "0" : stored), setItem: (k, v) => (stored = v) };
  const rc = new CardClass();
  const st = (id) => ({ ...DC(id), status_entity: `sensor.${id}` });
  rc.setConfig({ animation_toggle: true, items: [DR([st("c1"), st("c2")], { size: 32 })] });
  const draw = (states) => {
    arcs.length = 0;
    rc.hass = { states: S(states) };
    return [...new Set(arcs.filter((a) => /,(17|15)$/.test(a)))].join(" ") || "none";
  };
  const bad = { "sensor.c1": "running", "sensor.c2": "exited" };
  rc.hass = { states: {} };
  for (const f of frames.splice(0)) f(0);
  const fine = draw({ "sensor.c1": "running", "sensor.c2": "running" });
  const closed = draw(bad);
  const title = rc.shadowRoot.querySelectorAll("title").map((t) => t.textContent).find((t) => t.startsWith("dr "));
  const button = rc.shadowRoot.querySelectorAll("g").find((g) => g.dataset && g.dataset.drawer === "dr");
  rc.shadowRoot.querySelectorAll("ha-card")[0].dispatch("click", { target: { closest: () => button }, stopPropagation() {}, preventDefault() {} });
  const open = draw({ ...bad, "sensor.c1": "on" });
  delete window.localStorage;
  check(
    "drawer: a down chip blinks red on the closed drawer, on the chip itself once open",
    `${fine} | ${closed} | ${title} | ${open}`,
    "none | 16,16,17 | dr · 2 items · 1 down · click to roll out | 82,16,15",
  );
}
{
  let stored = "[]";
  window.localStorage = { getItem: (k) => (k === "ha-homelab-map:animate" ? "0" : stored), setItem: (k, v) => (stored = v) };
  try {
    const cc = new CardClass();
    const st = (id) => ({ ...DC(id), status_entity: `sensor.${id}`, update_entity: `binary_sensor.${id}` });
    cc.setConfig({ animation_toggle: true, items: [DR([st("c1"), st("c2")], { size: 32 })] });
    arcs.length = 0;
    cc.hass = { states: S({ "sensor.c1": "exited", "binary_sensor.c1": "off", "sensor.c2": "running", "binary_sensor.c2": "on" }) };
    const at = (a) => arcs.lastIndexOf(a);
    check("drawer: the red ring is cut around the update count", at("27.5,27.5,6.3") >= 0 && at("27.5,27.5,6.3") < at("16,16,17"), true);
  } finally {
    delete window.localStorage;
  }
}
{
  const paint = (extra, hidden = "[]") => {
    window.localStorage = { getItem: (k) => (k === "ha-homelab-map:hidden-groups" ? hidden : null), setItem: () => {} };
    try {
      const bc = new CardClass();
      const badge = B({ at: [20, 2], icon: "none", units: "none", ...extra });
      bc.setConfig({ items: [...two, { type: "group", id: "g1", at: [0, 0], items: [badge] }], datalines: [L({ flow: "forward" })] });
      bc.hass = { states: S({ "sensor.t": "21" }) };
      paintOps.length = 0;
      for (const f of frames.splice(0)) f(0);
      const frame = bc.shadowRoot.querySelectorAll("rect").find((r) => r.attrs.class === "bframe");
      const masks = paintOps.filter((op) => op !== "stroke" && !op.startsWith("0,0,"));
      const want = frame && [19.5, 1.5, Number(frame.attrs.width) + 1, Number(frame.attrs.height) + 1].join(",");
      return `${paintOps.includes("stroke")} ${
        masks.length ? masks.every((m) => m === want) && paintOps.lastIndexOf(want) > paintOps.lastIndexOf("stroke") : "none"
      }`;
    } finally {
      delete window.localStorage;
    }
  };
  check(
    "badge: a frame hides the cable dashes behind it, not without a frame or in a hidden group",
    `${paint({ show_border: true })} | ${paint({})} | ${paint({ show_border: true }, '["g1"]')}`,
    "true true | true none | true none",
  );
}
{
  const many = Array.from({ length: 100 }, (_, i) => ({ ...DC(`m${i}`), update_entity: "binary_sensor.u" }));
  const mc = new CardClass();
  mc.setConfig({ items: [{ type: "drawer", id: "dr", at: [0, 0], icon: "mdi:docker", items: many }] });
  mc.hass = { states: S({ "binary_sensor.u": "on" }) };
  const badge = mc.shadowRoot.querySelectorAll("g").find((g) => /\bdrawer-count\b/.test(g.attrs.class || ""));
  const frame = mc.shadowRoot.querySelectorAll("rect").find((r) => r.parentNode && /\bdrawer\b/.test(r.parentNode.attrs.class || ""));
  check(
    "drawer: defaults (32 px, 16 px chips, one row) and a 99+ count",
    `${frame.attrs.width}/${frame.attrs.height} ${badge.querySelectorAll("text")[0].textContent}`,
    "32/32 99+",
  );
}
{
  let stored = "[]";
  window.localStorage = { getItem: () => stored, setItem: (k, v) => (stored = v) };
  try {
    const pc = new CardClass();
    const cfg = { items: [DR([DC("c1"), DC("c2")], { size: 32 })] };
    pc.setConfig(cfg);
    pc.hass = { states: {} };
    for (const f of frames.splice(0)) f(0);
    const frame = () => pc.shadowRoot.querySelectorAll("rect").find((r) => r.parentNode && /\bdrawer\b/.test(r.parentNode.attrs.class || ""));
    const button = () => pc.shadowRoot.querySelectorAll("g").find((g) => g.dataset && g.dataset.drawer === "dr");
    const click = () =>
      pc.shadowRoot.querySelectorAll("ha-card")[0].dispatch("click", { target: { closest: () => button() }, stopPropagation() {}, preventDefault() {} });
    click();
    for (const f of frames.splice(0)) f(175);
    const half = Number(frame().attrs.width);
    click();
    for (let i = 0; i < 3; i++) for (const f of frames.splice(0)) f(1000);
    const back = `${frame().attrs.width} ${stored}`;
    click();
    const old = frame();
    const before = old.attrs.width;
    const cancel = cancelAnimationFrame;
    cancelAnimationFrame = () => {};
    pc.setConfig({ ...cfg });
    pc.hass = { states: {} };
    cancelAnimationFrame = cancel;
    let thrown = "";
    try {
      for (let i = 0; i < 3; i++) for (const f of frames.splice(0)) f(1000);
    } catch (error) {
      thrown = error.message;
    }
    check(
      "drawer: reverses mid-way, a rebuild during the roll-out stops the old animation",
      `${half > 32 && half < 98} | ${back} | old ${old.attrs.width === before} new ${frame().attrs.width} ${thrown || "ok"}`,
      "true | 32 [] | old true new 98 ok",
    );
    const dc = new CardClass();
    stored = "[]";
    dc.setConfig(cfg);
    dc.hass = { states: {} };
    for (const f of frames.splice(0)) f(0);
    const dframe = () => dc.shadowRoot.querySelectorAll("rect").find((r) => r.parentNode && /\bdrawer\b/.test(r.parentNode.attrs.class || ""));
    const dbutton = dc.shadowRoot.querySelectorAll("g").find((g) => g.dataset && g.dataset.drawer === "dr");
    dc.shadowRoot.querySelectorAll("ha-card")[0].dispatch("click", { target: { closest: () => dbutton }, stopPropagation() {}, preventDefault() {} });
    for (const f of frames.splice(0)) f(175);
    const mid = Number(dframe().attrs.width);
    dc.disconnectedCallback();
    const snapped = dframe().attrs.width;
    for (let i = 0; i < 3; i++) for (const f of frames.splice(0)) f(1000);
    check("drawer: removing the card mid-way snaps the drawer open", `${mid > 32 && mid < 98} ${snapped} ${dframe().attrs.width}`, "true 98 98");
  } finally {
    delete window.localStorage;
  }
}
{
  let gauges = "0";
  window.localStorage = { getItem: (k) => (k === "ha-homelab-map:gauges" ? gauges : null), setItem: () => {} };
  try {
    const chip = { type: "chip", id: "c", at: [0, 0], size: 28, icon: "mdi:server", cpu_entity: "sensor.cpu" };
    const look = () => {
      const gc = new CardClass();
      gc.setConfig({ gauge_toggle: true, items: [chip] });
      gc.hass = { states: S({ "sensor.cpu": "50" }) };
      const stage = gc.shadowRoot.querySelectorAll("div").find((el) => el.classList.contains("stage"));
      const logo = gc.shadowRoot.querySelectorAll("g").find((g) => g.parentNode && /\bchip\b/.test(g.parentNode.attrs.class || "") && !g.attrs.class);
      return `${stage.classList.contains("no-gauges")} ${logo.attrs.transform ?? "none"}`;
    };
    const off = look();
    gauges = "1";
    check(
      "gauges switch: off hides the rings and keeps the full logo, on shrinks it",
      `${off} | ${look()}`,
      "true none | false matrix(0.6857142857142857 0 0 0.6857142857142857 4.4 4.4)",
    );
  } finally {
    delete window.localStorage;
  }
}
{
  const bc = new CardClass();
  bc.setConfig({
    items: [{ type: "chip", id: "c0", at: [0, 0], size: 20, image: "/a.svg" }, DR([DC("c1"), DC("c2"), DC("c3"), DC("c4")], { at: [200, 100], size: 32 })],
  });
  bc.hass = { states: {} };
  const box = bc.shadowRoot.querySelectorAll("svg").find((el) => el.attrs.viewBox)?.attrs.viewBox.split(" ").map(Number);
  check("map bounds reserve the open drawer", `${box[0] + box[2] >= 362} ${box[1] + box[3] >= 132}`, "true true");
  const ec = new CardClass();
  ec.setConfig({ items: [{ type: "chip", id: "c0", at: [0, 0], size: 20, image: "/a.svg" }, DR([DC("c1")], { at: [200, 100], size: 32, grid: [2, 4] })] });
  ec.hass = { states: {} };
  const [x, y, w, h] = ec.shadowRoot.querySelectorAll("svg").find((el) => el.attrs.viewBox).attrs.viewBox.split(" ").map(Number);
  const margin = -2 - x;
  check("map bounds reserve the whole open frame, also its empty cells", `${x + w - margin} ${y + h - margin}`, "362 164");
}
{
  const wc = new CardClass();
  wc.setConfig({ items: [{ type: "chip", id: "c", at: [0, 0], size: 28, icon: "mdi:server", cpu_entity: "sensor.cpu" }] });
  wc.hass = { states: S({ "sensor.cpu": "75" }) };
  const cpu = wc.shadowRoot.querySelectorAll("circle").find((c) => /\bchip-gauge\b/.test(c.attrs.class || ""));
  check("chip gauges: orange from 70 %", cpu.attrs.class, "chip-gauge cpu warn");
}
{
  const mk = () => {
    const card = new CardClass();
    card.setConfig({ items: [DR([DC("c1"), DC("c2"), DC("c3")], { size: 24, chip_size: 16, grid: [2, 2] })] });
    card.hass = { states: {} };
    for (const f of frames.splice(0)) f(0);
    const frame = () => card.shadowRoot.querySelectorAll("rect").find((r) => r.parentNode && /\bdrawer\b/.test(r.parentNode.attrs.class || ""));
    const button = card.shadowRoot.querySelectorAll("g").find((g) => g.dataset && g.dataset.drawer === "dr");
    const chip = (id) => card.shadowRoot.querySelectorAll("g").find((g) => g.attrs["data-id"] === id);
    const click = () =>
      card.shadowRoot.querySelectorAll("ha-card")[0].dispatch("click", { target: { closest: () => button }, stopPropagation() {}, preventDefault() {} });
    return { frame, chip, click };
  };
  const rows = mk();
  rows.click();
  for (const f of frames.splice(0)) f(110);
  const h = Number(rows.frame().attrs.height);
  check(
    "drawer grid: mid roll-out hides the rows the frame has not reached",
    `${h > 24 && h < 38} ${rows.chip("c1").style.display === ""} ${rows.chip("c3").style.display}`,
    "true true none",
  );
  for (let i = 0; i < 3; i++) for (const f of frames.splice(0)) f(1000);
  motionPref.matches = true;
  try {
    const rm = mk();
    rm.click();
    check("drawer: reduced motion opens at once", `${rm.frame().attrs.width} ${frames.length}`, "66 0");
  } finally {
    motionPref.matches = false;
  }
}
{
  const fc = new CardClass();
  fc.setConfig({ items: [DR([{ ...DC("c1"), status_entity: "sensor.c1" }], { size: 32 })] });
  fc.hass = { states: S({ "sensor.c1": "running" }) };
  for (let i = 0; i < 3; i++) for (const f of frames.splice(0)) f(0);
  const idle = frames.length;
  fc.hass = { states: S({ "sensor.c1": "exited" }) };
  check("drawer: a down chip in a closed drawer keeps the animation running", `${idle} ${frames.length > 0}`, "0 true");
  fc.disconnectedCallback();
  frames.splice(0);
}
{
  const mk = (chip) => {
    const card = new CardClass();
    card.setConfig({ items: [DR([chip, DC("c2")], { size: 32 })] });
    card.hass = { states: S({ "binary_sensor.u": "on" }) };
    for (let i = 0; i < 3; i++) for (const f of frames.splice(0)) f(0);
    const frame = () => card.shadowRoot.querySelectorAll("rect").find((r) => r.parentNode && /\bdrawer\b/.test(r.parentNode.attrs.class || ""));
    const button = card.shadowRoot.querySelectorAll("g").find((g) => g.dataset && g.dataset.drawer === "dr");
    const click = () =>
      card.shadowRoot.querySelectorAll("ha-card")[0].dispatch("click", { target: { closest: () => button }, stopPropagation() {}, preventDefault() {} });
    const run = (t) => {
      for (const f of frames.splice(0)) f(t);
    };
    return { card, frame, click, run };
  };
  const up = mk({ ...DC("c1"), update_entity: "binary_sensor.u" });
  const idle = frames.length;
  up.click();
  up.run(1000);
  check("drawer: rolling out a chip with an update starts the animation loop", `${idle} ${frames.length > 0}`, "0 true");
  up.card.disconnectedCallback();
  frames.splice(0);
  const plain = mk(DC("c1"));
  plain.click();
  plain.run(110);
  const during = calls;
  plain.run(110);
  const stepDrew = calls > during;
  const end = calls;
  plain.run(1000);
  check("drawer: every roll-out step and the last one redraw the canvas", `${stepDrew} ${calls > end} ${plain.frame().attrs.width}`, "true true 98");
  const rev = mk(DC("c1"));
  rev.click();
  rev.run(110);
  const mid = Number(rev.frame().attrs.width);
  rev.click();
  const pending = frames.length;
  rev.run(240);
  const closed = rev.frame().attrs.width;
  rev.run(1000);
  check(
    "drawer: a second click mid-way replaces the roll-out and takes only the way back",
    `${mid > 32 && mid < 98} ${pending} ${closed} ${rev.frame().attrs.width} ${frames.length}`,
    "true 1 32 32 0",
  );
}
{
  const writes = {};
  window.localStorage = { getItem: (k) => writes[k] ?? null, setItem: (k, v) => (writes[k] = v) };
  try {
    const gc = new CardClass();
    gc.setConfig({ gauge_toggle: true, items: [{ type: "chip", id: "c", at: [0, 0], size: 28, icon: "mdi:server", cpu_entity: "sensor.cpu" }] });
    gc.hass = { states: S({ "sensor.cpu": "50" }) };
    const stage = gc.shadowRoot.querySelectorAll("div").find((el) => el.classList.contains("stage"));
    const logo = gc.shadowRoot.querySelectorAll("g").find((g) => g.parentNode && /\bchip\b/.test(g.parentNode.attrs.class || "") && !g.attrs.class);
    const label = gc.shadowRoot.querySelectorAll("label").find((l) => l.textContent === "Gauges");
    const input = label.querySelectorAll("input")[0];
    const state = () => `${stage.classList.contains("no-gauges")} ${logo.attrs.transform ? "shrunk" : "full"}`;
    const on = state();
    input.checked = false;
    input.dispatch("change");
    const off = `${state()} ${writes["ha-homelab-map:gauges"]}`;
    input.checked = true;
    input.dispatch("change");
    check(
      "gauges switch: flipping it at runtime hides and shows the rings and is remembered",
      `${on} | ${off} | ${state()}`,
      "false shrunk | true full 0 | false shrunk",
    );
  } finally {
    delete window.localStorage;
  }
}
expect("gauge_toggle not boolean", { items: [], gauge_toggle: "yes" }, "gauge_toggle: expected true or false");
{
  let error = "";
  try {
    validateConfig({ gauge_toggle: true, toggles_at: [10, 10], items: [] });
  } catch (e) {
    error = e.message;
  }
  check("toggles_at works with only the gauges switch", error, "");
}
{
  const keys = { "ha-homelab-map:animate": "0", "ha-homelab-map:hidden-groups": '["dr"]', "ha-homelab-map:open-drawers": '["dr"]' };
  window.localStorage = { getItem: (k) => keys[k] ?? null, setItem: () => {} };
  try {
    const hc = new CardClass();
    hc.setConfig({ animation_toggle: true, items: [DR([{ ...DC("c1"), status_entity: "sensor.c1" }], { size: 32 })] });
    arcs.length = 0;
    hc.hass = { states: S({ "sensor.c1": "exited" }) };
    check("a stored hidden group with the drawer's id does not hide its chips' rings", arcs.includes("50,16,15"), true);
  } finally {
    delete window.localStorage;
  }
}
{
  const uc = new CardClass();
  const up = (id) => ({ ...DC(id), update_entity: `binary_sensor.${id}` });
  uc.setConfig({ items: [DR([up("c1"), up("c2"), DC("c3")])] });
  const badge = () => uc.shadowRoot.querySelectorAll("g").find((g) => /\bdrawer-count\b/.test(g.attrs.class || ""));
  const title = () => uc.shadowRoot.querySelectorAll("title").map((t) => t.textContent).find((t) => t.startsWith("dr "));
  const seen = (states) => {
    uc.hass = { states: S(states) };
    const b = badge();
    return `${b.style.display === "none" ? "hidden" : b.querySelectorAll("text")[0].textContent}`;
  };
  const none = seen({ "binary_sensor.c1": "off", "binary_sensor.c2": "unavailable" });
  const one = seen({ "binary_sensor.c1": "on", "binary_sensor.c2": "off" });
  const two = seen({ "binary_sensor.c1": "on", "binary_sensor.c2": "on" });
  check(
    "drawer: update count from its chips on the closed drawer, in the title",
    `${none} ${one} ${two} | ${title()}`,
    "hidden 1 2 | dr · 3 items · 2 updates available · click to roll out",
  );
}
{
  const gc = new CardClass();
  gc.setConfig({
    items: [{
      type: "chip",
      id: "c",
      at: [0, 0],
      size: 28,
      icon: "mdi:server",
      cpu_entity: "sensor.cpu",
      ram_entity: { entity: "sensor.mem", attribute: "pct" },
    }],
  });
  const gauges = () => gc.shadowRoot.querySelectorAll("circle").filter((c) => /\bchip-gauge\b/.test(c.attrs.class || ""));
  const tracks = () => gc.shadowRoot.querySelectorAll("circle").filter((c) => /\bchip-track\b/.test(c.attrs.class || ""));
  const title = () => gc.shadowRoot.querySelectorAll("title").map((t) => t.textContent).find((t) => t.startsWith("c "));
  gc.hass = { states: S({ "sensor.cpu": "25", "sensor.mem": { state: "x", attributes: { pct: 95 } } }) };
  const [cpu, ram] = gauges();
  const len = (c) => Number(c.attrs["stroke-dasharray"].split(" ")[0]);
  const full = (c) => Number(c.attrs["stroke-dasharray"].split(" ")[1]);
  check(
    "chip gauges: cpu quarter ring, ram above crit, two tracks, values in title",
    `${tracks().length} ${Math.round((len(cpu) / full(cpu)) * 100)} ${cpu.attrs.class} | ${
      Math.round((len(ram) / full(ram)) * 100)
    } ${ram.attrs.class} | ${title()}`,
    "2 25 chip-gauge cpu | 95 chip-gauge ram crit | c · CPU 25 % · RAM 95 %",
  );
  gc.hass = { states: S({ "sensor.cpu": "150", "sensor.mem": "unavailable" }) };
  check(
    "chip gauges: cpu capped at a full ring in crit colour, unavailable ram hidden",
    `${Math.round((len(cpu) / full(cpu)) * 100)} ${cpu.attrs.class} | ${ram.style.display} | ${title()}`,
    "100 chip-gauge cpu crit | none | c · CPU 150 % · RAM unavailable",
  );
}
{
  const pc = new CardClass();
  pc.setConfig({ items: [D({ size: [100, 20], items: [PS([P({ entity: "sensor.bare" }), P({ id: "p2", at: [14, 0], entity: "binary_sensor.mt" })])] })] });
  pc.hass = { states: S({ "sensor.bare": "0.0", "binary_sensor.mt": { state: "on", attributes: { enabled: true, status: "link-ok", full_duplex: true } } }) };
  const ports = pc.shadowRoot.querySelectorAll("g").filter((g) => /\bport\b/.test(g.attrs.class || ""));
  const got = ports.map((g) =>
    `${(g.attrs.class.match(/\b(up|slow|fault|disabled)\b/) || ["dim"])[0]}:${g.children.find((c) => c.tag === "title").textContent}`
  ).join(" | ");
  check("port rate 0.0 is no link, a missing MikroTik rate is a warning", got, "dim:p1 · 0.0 | slow:p2 · link up, no rate reported");
}
{
  const bc = new CardClass();
  bc.setConfig({ items: [B({ entity: "sensor.w", icon: "none" }), B({ id: "b2", at: [0, 20], entity: "sensor.n", icon: "none", units: "constructor" })] });
  const probes = () => bc.shadowRoot.querySelectorAll("text").filter((t) => t.attrs.visibility === "hidden").map((t) => t.textContent).join(" | ");
  bc.hass = {
    locale: { language: "en" },
    formatEntityState: (st) =>
      Number.isFinite(Number(st.state))
        ? `${new Intl.NumberFormat("en").format(Number(st.state))} ${st.attributes.unit_of_measurement || ""}`.trim()
        : st.state,
    states: S({ "sensor.w": { state: "1234", attributes: { unit_of_measurement: "W" } }, "sensor.n": "Infinity" }),
  };
  const texts = bc.shadowRoot.querySelectorAll("text").filter((t) => t.attrs.visibility !== "hidden").map((t) => t.textContent).join(" | ");
  check("badge reserve ignores thousands separators, 'constructor' unit and Infinity", `${probes()} / ${texts}`, "9,999 W |  / 1,234 W | Infinity");
}
{
  const lc = new CardClass();
  lc.setConfig({ items: [B({ entity: "sensor.v", icon: "none", decimals: 1 })] });
  const st = S({ "sensor.v": "1234.5" });
  const text = () => lc.shadowRoot.querySelectorAll("text").find((t) => t.attrs.visibility !== "hidden").textContent;
  lc.hass = { locale: { language: "en" }, states: st };
  const en = text();
  lc.hass = { locale: { language: "de" }, states: st };
  check("a locale change refreshes badges", `${en} ${text()}`, "1,234.5 1.234,5");
}
{
  let stored = "[]";
  window.localStorage = {
    getItem: (k) => (k === HIDDEN_GROUPS_KEY ? stored : null),
    setItem: (k, v) => {
      if (k === HIDDEN_GROUPS_KEY) stored = v;
    },
  };
  const groupCard = (gid) => {
    const c = new CardClass();
    c.setConfig({ items: [D({ size: [100, 60], items: [G([], { id: gid }), B({ id: `t_${gid}`, entity: "sensor.x", toggle: gid })] })] });
    c.hass = { states: {} };
    return c;
  };
  const a = groupCard("ga");
  const b = groupCard("gb");
  const click = (c, gid) => {
    const target = c.shadowRoot.querySelectorAll("g").find((g) => g.dataset && g.dataset.toggle === gid);
    c.shadowRoot.querySelectorAll("ha-card")[0].dispatch("click", { target: { closest: () => target }, stopPropagation() {} });
  };
  click(a, "ga");
  click(b, "gb");
  delete window.localStorage;
  check("two cards hiding different groups keep both", JSON.parse(stored).sort().join(","), "ga,gb");
}
{
  const kc = new CardClass();
  const opened = [];
  kc.dispatchEvent = (ev) => opened.push(ev.detail.entityId);
  kc.setConfig({ items: [D({ size: [100, 40], status_entity: "sensor.dev", items: [T(), E({ at: [40, 0] }), B({ at: [60, 0], entity: "sensor.b" })] })] });
  kc.hass = { states: S({ "sensor.dev": "on", "sensor.b": "1" }) };
  const g = (cls) => kc.shadowRoot.querySelectorAll("g").find((n) => new RegExp(`\\b${cls}\\b`).test(n.attrs.class || ""));
  const card = kc.shadowRoot.querySelectorAll("ha-card")[0];
  let prevented = 0;
  for (const target of [g("label"), g("led")]) card.dispatch("click", { target: { closest: () => target }, stopPropagation() {} });
  card.dispatch("keydown", {
    key: "Enter",
    target: { closest: () => g("badge") },
    stopPropagation() {},
    preventDefault() {
      prevented++;
    },
  });
  for (const extra of [{ key: "a" }, { key: " " }, { key: "Enter", repeat: true }]) {
    card.dispatch("keydown", {
      ...extra,
      target: { closest: () => g("badge") },
      stopPropagation() {},
      preventDefault() {
        prevented++;
      },
    });
  }
  check(
    "labels and LEDs open the device, Enter and Space activate a focusable badge, held keys don't repeat but don't scroll",
    `${opened.join(",")} ${prevented} ${g("badge").attrs.tabindex} ${g("badge").attrs.role}`,
    "sensor.dev,sensor.dev,sensor.b,sensor.b 3 0 button",
  );
}
{
  const nc = new CardClass();
  nc.setConfig({ items: two, datalines: [L({ flow: "forward", rx: "sensor.rx", tx: "sensor.tx" })] });
  nc.hass = { states: S({ "sensor.rx": "unavailable" }) };
  const title = nc.shadowRoot.querySelectorAll("path").find((p) => /\blnk\b/.test(p.attrs.class || "")).children.find((c) => c.tag === "title").textContent;
  check("a cable without traffic data says so", title, "l · rx — (no data) · tx — (no data) · animation stopped: no traffic data");
}
{
  frames.splice(0);
  let cancelled = 0;
  const cancel = cancelAnimationFrame;
  cancelAnimationFrame = () => cancelled++;
  const ec = new CardClass();
  const cfg = { items: [{ type: "chip", id: "c", at: [0, 0], icon: "mdi:server", status_entity: "binary_sensor.up" }] };
  ec.setConfig(cfg);
  ec.connectedCallback();
  ec.hass = { states: S({ "binary_sensor.up": "off" }) };
  const getContext = Node_.prototype.getContext;
  Node_.prototype.getContext = () => {
    throw new Error("no canvas");
  };
  const error = console.error;
  console.error = () => {};
  ec.setConfig(cfg);
  console.error = error;
  Node_.prototype.getContext = getContext;
  const box = ec.shadowRoot.querySelectorAll("div").find((d) => d.attrs.class === "error");
  const timer = setTimeout;
  let rearmed = 0;
  setTimeout = () => ++rearmed;
  for (const f of frames.splice(0)) f(1000);
  setTimeout = timer;
  ec.disconnectedCallback();
  cancelAnimationFrame = cancel;
  frames.splice(0);
  check("a failed rebuild shows the error and stops the animation loop", `${Boolean(box)} ${cancelled > 0} ${rearmed}`, "true true 0");
}
{
  const uc = new CardClass();
  const error = console.error;
  const logged = [];
  console.error = (...a) => logged.push(a.join(" "));
  uc.setConfig({ items: [B({ id: "flaky", entity: "sensor.bad" })] });
  const states = {};
  Object.defineProperty(states, "sensor.bad", {
    enumerable: true,
    get: () => {
      throw new Error("broken");
    },
  });
  uc.hass = { locale: { language: "en" }, states };
  uc.hass = { locale: { language: "de" }, states };
  console.error = error;
  check("a failing item is named and logged once", `${logged.length} ${logged[0]?.includes("'flaky'")}`, "1 true");
}
{
  const rc = new CardClass();
  rc.setConfig({ items: two, datalines: [L({ flow: "forward", rx: "sensor.rx", tx: "sensor.tx" })] });
  const warned = captureWarnings(() => {
    rc.hass = {
      states: S({
        "sensor.rx": { state: "8", attributes: { unit_of_measurement: "MBps" } },
        "sensor.tx": { state: "8", attributes: { unit_of_measurement: "Mbit/s" } },
      }),
    };
  });
  const title = rc.shadowRoot.querySelectorAll("path").find((p) => /\blnk\b/.test(p.attrs.class || "")).children.find((c) => c.tag === "title").textContent;
  check(
    "an unknown rate unit is named, not shown as no data",
    `${title} / ${warned.some((m) => m.includes("'MBps'"))}`,
    "l · rx — (unknown unit 'MBps') · tx 8.0M / true",
  );
}
{
  WARNED.clear();
  const ac = new CardClass();
  const opened = [];
  ac.dispatchEvent = (ev) => opened.push(ev.detail.entityId);
  const A = (attribute, extra = {}) => ({ entity: "sensor.port1", attribute, ...extra });
  ac.setConfig({
    items: [...two, B({ entity: A("temp", { unit: "°C" }), icon: "none" }), B({ id: "b2", at: [0, 20], entity: A("missing"), icon: "none" })],
    datalines: [L({ flow: "forward", status: A("link"), rx: A("rx_rate", { unit: "Mbit/s" }), tx: A("tx_rate") })],
  });
  const port = (attributes, state = "on") => ({ states: S({ "sensor.port1": { state, attributes: { friendly_name: "Port 1", ...attributes } } }) });
  const title = () =>
    ac.shadowRoot.querySelectorAll("path").find((p) => /\blnk\b/.test(p.attrs.class || "")).children.find((c) => c.tag === "title").textContent;
  const texts = () =>
    ac.shadowRoot.querySelectorAll("text").filter((t) => t.attrs.visibility !== "hidden" && !/rates/.test(t.attrs.class || "")).map((t) => t.textContent).join(
      " | ",
    );
  const warned = captureWarnings(() => {
    ac.hass = { locale: { language: "en" }, ...port({ link: "up", rx_rate: 8, tx_rate: "125", temp: 41.25 }) };
  });
  const first = `${title()} / ${texts()}`;
  ac.hass = { locale: { language: "en" }, ...port({ link: "down", rx_rate: 16, tx_rate: "125", temp: 40 }) };
  const second = `${title()} / ${texts()}`;
  ac.hass = { locale: { language: "en" }, ...port({}, "unavailable") };
  const third = `${title()} / ${texts()}`;
  const badge = ac.shadowRoot.querySelectorAll("g").find((n) => /\bbadge\b/.test(n.attrs.class || ""));
  const pc = new CardClass();
  pc.setConfig({
    items: [{
      type: "pool",
      id: "p",
      at: [0, 0],
      size: [20, 20],
      usage_entity: A("used", { unit: "%" }),
      items: [{ type: "hdd", id: "h", at: [2, 2], temperature: A("temp") }],
    }],
  });
  pc.hass = port({ used: 50, temp: 40 });
  const owned = pc.shadowRoot.querySelectorAll("g").filter((n) => n.dataset?.entity).map((n) => n.dataset.entity);
  opened.push(...owned);
  ac.shadowRoot.querySelectorAll("ha-card")[0].dispatch("click", { target: { closest: () => badge }, stopPropagation() {} });
  check(
    "attributes feed lines and badges, update on change, go blank when the entity is unavailable, and click opens the entity",
    [first, second, third, opened.join(","), warned.filter((m) => m.includes("no attribute 'missing'")).length].join("\n"),
    [
      "l · up · rx 8.0M · tx 1.0M / 41.25 °C | —",
      "l · down (down) · rx 16.0M · tx 1.0M / 40 °C | —",
      "l · down (unavailable) · rx — (no data) · tx — (no data) · animation stopped: no traffic data / — | —",
      "sensor.port1,sensor.port1,sensor.port1",
      "1",
    ].join("\n"),
  );
}
{
  WARNED.clear();
  const A = (attribute, extra = {}) => ({ entity: "sensor.sw", attribute, ...extra });
  const ac = new CardClass();
  ac.setConfig({
    items: [
      D({ size: [80, 40], status_entity: A("health"), status_map: { ok: "ok", degraded: "warn" } }),
      { type: "chip", id: "c", at: [0, 0], icon: "mdi:docker", status_entity: A("link"), update_entity: A("updates") },
      PS([P({ entity: A("speed", { unit: "Mbit/s" }) })], { at: [20, 0], speed: "1Gbps" }),
      B({ id: "b9", at: [0, 30], entity: A("mode"), icon: "none" }),
    ],
  });
  const sw = (attributes) => ({ locale: { language: "en" }, states: S({ "sensor.sw": { state: "on", attributes } }) });
  const byId = (id) => ac.shadowRoot.querySelectorAll("g").find((g) => g.attrs["data-id"] === id);
  const titleOf = (id) => byId(id)?.children.find((n) => n.tag === "title")?.textContent ?? "";
  const badgeText = () => ac.shadowRoot.querySelectorAll("text").filter((t) => t.attrs.visibility !== "hidden").map((t) => t.textContent).join(" | ");
  const read = () => [titleOf("a"), byId("p1")?.attrs.class, titleOf("c"), badgeText()].join("\n");
  ac.hass = sw({ health: "ok", link: "on", updates: 0, speed: 1000, mode: "auto" });
  const good = read();
  ac.hass = sw({ health: "degraded", link: "off", updates: 3, speed: 100, mode: "eco" });
  const bad = read();
  check(
    "attributes drive device frames, chips, ports and text badges",
    `${good}\n${bad}`,
    ["a · ok", "port clickable up", "c · up", "auto", "a · degraded", "port clickable slow", "c · down (off) · update available", "eco"].join("\n"),
  );
}
{
  WARNED.clear();
  const sm = new CardClass();
  sm.setConfig({ items: [D({ status_entity: "sensor.ups", status_map: { OL: "ok" } })] });
  const warned = captureWarnings(() => {
    sm.hass = { states: S({ "sensor.ups": "BYPASS" }) };
    sm.hass = { states: S({ "sensor.ups": "BYPASS" }) };
  });
  check("a state missing from status_map is reported once", warned.filter((m) => m.includes("'BYPASS'")).length, 1);
}
{
  const dc = new CardClass();
  dc.setConfig({ items: [B({ entity: "sensor.v", icon: "none" })] });
  dc.hass = {
    locale: { language: "en", number_format: "decimal_comma" },
    formatEntityState: (st) => `${st.state.replace(".", ",")} ${st.attributes.unit_of_measurement}`,
    states: S({ "sensor.v": { state: "12.5", attributes: { unit_of_measurement: "V" } } }),
  };
  const probe = dc.shadowRoot.querySelectorAll("text").find((t) => t.attrs.visibility === "hidden").textContent;
  check("badge reserve follows the number format, not only the language", probe, "999,9 V");
}
{
  const yc = new CardClass();
  yc.setConfig({
    items: [
      D({
        size: [100, 40],
        status_entity: "binary_sensor.ups",
        status_map: { true: "ok", false: "down" },
        items: [PS([P({ entity: "sensor.cam" })], { states: { true: "active", false: "fault" } })],
      }),
    ],
  });
  const look = (ups, cam) => {
    yc.hass = { states: S({ "binary_sensor.ups": ups, "sensor.cam": cam }) };
    const gs = yc.shadowRoot.querySelectorAll("g");
    const dev = (gs.find((g) => /\bdev\b/.test(g.attrs.class || "")).attrs.class.match(/\b(warn|down)\b/) || ["ok"])[0];
    const port = (gs.find((g) => /\bport\b/.test(g.attrs.class || "")).attrs.class.match(/\b(up|slow|fault|disabled)\b/) || ["dim"])[0];
    return `${dev}/${port}`;
  };
  check(
    "unquoted YAML on/off keys (true/false) match on and off states",
    `${look("on", "on")} ${look("off", "off")} ${look("true", "false")}`,
    "ok/up down/fault ok/fault",
  );
}
expect("chip url single-label host and port", chipUrl("nas:8080/admin"), "items[0].url: expected a link");
check("phone links with short numbers", [isLink("tel:12345"), isLink("sms:112")].join(" "), "true true");
{
  WARNED.clear();
  const mc = new CardClass();
  mc.setConfig({ items: [B({ entity: "sensor.later" })] });
  mc.hass = { states: S({ "sensor.later": "1" }) };
  const warned = captureWarnings(() => {
    mc.hass = { states: S({ "sensor.other": "1" }) };
  });
  check("an entity removed after the first render is reported", warned.filter((m) => m.includes("'sensor.later' does not exist")).length, 1);
}
{
  const ec = new CardClass();
  const logged = [];
  const error = console.error;
  console.error = (...a) => logged.push(a.join(" "));
  ec.setConfig({ items: [B({ id: "flaky", entity: "sensor.bad" })] });
  let message = "first";
  const states = {};
  Object.defineProperty(states, "sensor.bad", {
    enumerable: true,
    get: () => {
      throw new Error(message);
    },
  });
  for (const [language, next] of [["en", "first"], ["de", "first"], ["fr", "second"], ["pl", "second"]]) {
    message = next;
    ec.hass = { locale: { language }, states };
  }
  console.error = error;
  check("each distinct failure of an item is logged once", logged.filter((m) => m.includes("'flaky'")).length, 2);
}
{
  WARNED.clear();
  const pc = new CardClass();
  pc.setConfig({ items: [D({ size: [100, 20], items: [PS([P({ entity: "sensor.cam" })], { states: { online: "active" } })] })] });
  const warned = captureWarnings(() => {
    pc.hass = { states: S({ "sensor.cam": "maintenance" }) };
  });
  check("a port state missing from the states map is reported", warned.filter((m) => m.includes("'maintenance'")).length, 1);
}
{
  const wc = new CardClass();
  wc.setConfig({ items: [D({ status_entity: "sensor.p", status_map: { "not home": "down", home: "ok" } })] });
  wc.hass = { states: S({ "sensor.p": "not home" }) };
  const cls = wc.shadowRoot.querySelectorAll("g").find((g) => /\bdev\b/.test(g.attrs.class || "")).attrs.class;
  check("a status_map key with a space matches the whole state", /\bdown\b/.test(cls), true);
}
{
  const nc = new CardClass();
  nc.setConfig({ items: [B({ entity: "sensor.w", icon: "none", decimals: 1 })] });
  nc.hass = { locale: { language: "en", number_format: "none" }, states: S({ "sensor.w": "1234.5" }) };
  const text = nc.shadowRoot.querySelectorAll("text").find((t) => t.attrs.visibility !== "hidden").textContent;
  check("number format none shows no grouping", text, "1234.5");
}
check("the demo map draws canvas animation", calls > 0, true);
{
  const life = new CardClass();
  life.setConfig(good);
  life.connectedCallback();
  life.hass = { states };
  const svg = life.shadowRoot.querySelectorAll("svg").length;
  const box = life.shadowRoot.querySelectorAll("div").some((d) => d.attrs.class === "error");
  life.setConfig(good);
  const rebuilt = life.shadowRoot.querySelectorAll("svg").length;
  life.disconnectedCallback();
  frames.splice(0);
  check("lifecycle (setConfig, hass, rebuild after hass, disconnect)", `${svg} ${box} ${rebuilt}`, "1 false 1");
}
{
  const unmanaged = new CardClass();
  unmanaged.setConfig({
    items: [
      D({
        id: "sw",
        items: [
          PS([P({ id: "u1", entity: undefined }), P({ id: "u2", entity: undefined, state: "active" }), P({ id: "u3", entity: undefined, state: "disabled" })]),
        ],
      }),
      D({ id: "pc", at: [40, 0] }),
    ],
    datalines: [L({ start_device: undefined, start_port: "u1", end_device: "pc" })],
  });
  unmanaged.hass = { states: {} };
  const port = (id) => unmanaged.shadowRoot.querySelectorAll("g").find((g) => g.attrs["data-id"] === id);
  const cls = ["u1", "u2", "u3"].map((id) => (port(id).attrs.class.match(/\b(up|slow|fault|disabled)\b/) || ["-"])[0]).join(" ");
  check("ports without entity: cabled fault, fixed active, fixed disabled", cls, "fault up disabled");
  check("a port without entity is not clickable", /\bclickable\b/.test(port("u2").attrs.class), false);
  const tip = (id) => port(id).children.find((c) => c.tag === "title").textContent;
  check("tooltips of ports without entity", `${tip("u1")} | ${tip("u2")}`, "u1 · no entity · cable expected | u2 · active");
}
{
  const tinted = new CardClass();
  tinted.setConfig({
    icon_color: "#1e293b",
    items: [
      { type: "endpoint", id: "e", at: [0, 0], icon: "mdi:tv", icon_color: "tomato" },
      B({ at: [40, 0] }),
      { type: "chip", id: "c", at: [80, 0], icon: "mdi:docker", icon_color: "#ff0000" },
      D({ id: "sw", at: [120, 0], items: [PS([P({ id: "q1" }), P({ id: "q2", entity: "sensor.q2", icon_color: "#00ff00" })], { icon_color: "#0000ff" })] }),
    ],
  });
  tinted.hass = { states: {} };
  const root = tinted.shadowRoot;
  const varOf = (el) => (el ? el.style._p["--hhm-icon"] ?? "-" : "none");
  const g = (id) => root.querySelectorAll("g").find((x) => x.attrs["data-id"] === id);
  const card = root.querySelectorAll("ha-card")[0];
  check("icon_color global and per item", [card, g("e"), g("b1"), g("c"), g("q1"), g("q2")].map(varOf).join(" "), "#1e293b tomato - #ff0000 #0000ff #00ff00");
  tinted.setConfig({ items: [B()] });
  check("icon_color removed when unset", varOf(tinted.shadowRoot.querySelectorAll("ha-card")[0]), "-");
}
asyncChecks.push(async () => {
  const timer = setTimeout;
  setTimeout = (fn, ms) => {
    if (ms < 1000) fn();
    return 1;
  };
  const create = document.createElement;
  let icons = 0;
  document.createElement = function (tag) {
    if (tag === "ha-icon") icons++;
    return create.call(this, tag);
  };
  const warn = console.warn;
  const warned = [];
  console.warn = (m) => warned.push(m);
  for (let i = 0; i < 2; i++) {
    const ic = new CardClass();
    ic.setConfig({ items: [B({ icon: "mdi:no-such-icon" })] });
    ic.hass = { states: {} };
    await drainMicrotasks();
  }
  setTimeout = timer;
  document.createElement = create;
  console.warn = warn;
  if (icons === 1 && warned.filter((m) => String(m).includes("no-such-icon")).length === 1) {
    print("ok   a missing icon is looked up once, then skipped for a while");
  } else {
    print(`FAIL missing icon: ${icons} lookups, ${warned.length} warnings`);
    failed++;
  }
});
asyncChecks.push(async () => {
  const timer = setTimeout;
  const pending = [];
  setTimeout = (fn) => {
    pending.push(fn);
    return pending.length;
  };
  const now = Date.now;
  let clock = 1e12;
  Date.now = () => clock;
  ICON_MISSES.clear();
  ICON_PATHS.clear();
  const create = document.createElement;
  let icons = 0;
  document.createElement = function (tag) {
    const el = create.call(this, tag);
    if (tag === "ha-icon") {
      el.setAttribute = function (k, v) {
        Node_.prototype.setAttribute.call(this, k, v);
        if (k !== "icon" || v !== "mdi:late-icon") return;
        icons++;
        if (icons === 3) this.shadowRoot = { querySelector: () => ({ path: "M0 0" }) };
      };
    }
    return el;
  };
  const warn = console.warn;
  console.warn = () => {};
  const ic = new CardClass();
  ic.setConfig({ items: [B({ icon: "mdi:late-icon" })] });
  ic.hass = { states: {} };
  for (let round = 0; round < 5000; round++) {
    await drainMicrotasks();
    if (!pending.length) break;
    clock += 61000;
    for (const fn of pending.splice(0)) fn();
  }
  await drainMicrotasks();
  console.warn = warn;
  document.createElement = create;
  setTimeout = timer;
  Date.now = now;
  const path = ic.shadowRoot.querySelectorAll("path").find((p) => p.attrs["data-icon"] === "mdi:late-icon");
  check("a missing icon is retried until it loads", `${icons} ${path && path.attrs.d}`, "3 M0 0");
});
asyncChecks.push(async () => {
  WARNED.clear();
  const getContext = Node_.prototype.getContext;
  let installed = false;
  Node_.prototype.getContext = () => {
    let font = "";
    return {
      set font(v) {
        font = v;
      },
      get font() {
        return font;
      },
      measureText: () => ({ width: installed && font.includes('"Foo Sans"') ? 99 : 50 }),
    };
  };
  document.fonts = { load: () => Promise.resolve([]) };
  const fc = new CardClass();
  const missing = await captureWarningsAsync(async () => {
    fc.setConfig({ items: [], font: "Foo Sans" });
    await drainMicrotasks();
  });
  WARNED.clear();
  installed = true;
  const present = await captureWarningsAsync(async () => {
    fc.setConfig({ items: [], font: "Foo Sans" });
    await drainMicrotasks();
  });
  delete document.fonts;
  Node_.prototype.getContext = getContext;
  check(
    "a font that is neither bundled nor installed is reported",
    `${missing.filter((m) => m.includes("'Foo Sans' is not installed")).length} ${present.filter((m) => m.includes("Foo Sans")).length}`,
    "1 0",
  );
});
asyncChecks.push(async () => {
  const timer = setTimeout;
  const clear = clearTimeout;
  const pending = new Map();
  let id = 0;
  setTimeout = (fn, ms) => {
    pending.set(++id, [fn, ms]);
    return id;
  };
  clearTimeout = (t) => pending.delete(t);
  const now = Date.now;
  let clock = 2e12;
  Date.now = () => clock;
  ICON_MISSES.clear();
  ICON_PATHS.clear();
  const create = document.createElement;
  let lookups = 0;
  document.createElement = function (tag) {
    const el = create.call(this, tag);
    if (tag === "ha-icon") {
      el.setAttribute = function (k, v) {
        Node_.prototype.setAttribute.call(this, k, v);
        if (k === "icon" && v === "mdi:never-icon") lookups++;
      };
    }
    return el;
  };
  const run = async (onlyPolls) => {
    for (let round = 0; round < 5000; round++) {
      await drainMicrotasks();
      const due = [...pending.entries()].filter(([, [, ms]]) => !onlyPolls || ms < 1000);
      if (!due.length) return;
      if (!onlyPolls) clock += 61000;
      for (const [t, [fn]] of due) {
        pending.delete(t);
        fn();
      }
    }
  };
  const warned = await captureWarningsAsync(async () => {
    const ic = new CardClass();
    ic.setConfig({ items: [B({ icon: "mdi:never-icon" })] });
    ic.hass = { states: {} };
    await run(false);
  });
  const capped = lookups;
  lookups = 0;
  ICON_MISSES.clear();
  ICON_PATHS.clear();
  pending.clear();
  await captureWarningsAsync(async () => {
    const rc = new CardClass();
    rc.setConfig({ items: [B({ icon: "mdi:never-icon" })] });
    rc.hass = { states: {} };
    await run(true);
    rc.setConfig({ items: [B({ icon: "mdi:other-icon" })] });
    await run(false);
  });
  const afterRebuild = lookups;
  setTimeout = timer;
  clearTimeout = clear;
  Date.now = now;
  document.createElement = create;
  check(
    "a missing icon is retried five times, then given up; a rebuild cancels the retries",
    `${capped} ${warned.filter((m) => m.includes("giving up")).length} ${afterRebuild}`,
    "6 1 1",
  );
});
var finished = (async () => {
  for (const run of asyncChecks) await run();
  print(failed ? `${failed} FAILED` : "ALL PASSED");
})();
