const CARD_TYPE = "ha-homelab-map";
const EDITOR_TYPE = `${CARD_TYPE}-editor`;
const VERSION = "1.5.3";
const SVG_NS = "http://www.w3.org/2000/svg";
const HISTORY = 100;
const SNAPS = [1, 5, 10];
const ZOOMS = ["fit", 0.5, 0.75, 1, 1.5, 2];
const HANDLE = 5;
const MIN_HIT = 6;
const SIDE_PANEL_WIDTH = 440;
const LINE_LISTS = ["datalines", "powerlines"];
const LINE_END_KEYS = ["start_device", "start_port", "end_device", "end_port"];

const PAIR_SIZE = ["device", "pool", "hdd", "ssd", "bay", "led"];
const SQUARE_SIZE = ["chip", "fan"];
const UNIT_TYPES = ["rackdevice", "fanpanel"];
const RESIZABLE = [...PAIR_SIZE, ...SQUARE_SIZE, "rack", ...UNIT_TYPES];
const cardBools = () => ["fit_viewport", ...kit().TOGGLE_OPTIONS, "debug"];
const CARD_VALUES = ["line_radius", "scale", "font", "icon_color", "background", "vlans"];

export const NEW_ITEM = {
  rack: { units: 12 },
  device: { size: [200, 64] },
  rackdevice: { units: 1 },
  fanpanel: { units: 2 },
  endpoint: { icon: "mdi:server" },
  badge: { entity: "sun.sun", icon: "mdi:information-outline", size: 10 },
  chip: { icon: "mdi:docker", size: 16 },
  led: { color: "green" },
  label: { text: "Label", size: 10 },
  group: { items: [] },
  drawer: { icon: "mdi:docker", items: [] },
  ports: { size: 12, items: [] },
  pool: { size: [100, 48] },
  hdd: {},
  ssd: {},
  bay: {},
  fan: {},
  port: { state: "active" },
};

const ICONS = {
  rack: "mdi:server",
  device: "mdi:router-network",
  rackdevice: "mdi:server-network",
  fanpanel: "mdi:fan",
  endpoint: "mdi:monitor",
  badge: "mdi:numeric",
  chip: "mdi:circle-double",
  led: "mdi:led-on",
  label: "mdi:format-text",
  group: "mdi:group",
  drawer: "mdi:tray-full",
  ports: "mdi:ethernet",
  port: "mdi:ethernet-cable",
  pool: "mdi:database",
  hdd: "mdi:harddisk",
  ssd: "mdi:expansion-card",
  bay: "mdi:tray",
  fan: "mdi:fan",
};

const ENTITY_KEYS = ["entity", "status_entity", "update_entity", "small_entity", "cpu_entity", "ram_entity", "usage_entity", "temperature", "rx", "tx"];
const YAML_KEYS = ["status_map", "states", "thresholds", "range", "vlans"];
const BOOL_KEYS = ["show_border", "bold", "vertical", "can_be_off"];

export const LABELS = {
  id: "ID",
  at_x: "X",
  at_y: "Y",
  size: "Size",
  size_w: "Width",
  size_h: "Height",
  grid_rows: "Rows",
  grid_cols: "Columns",
  chip_size: "Chip size",
  units: "Units",
  u: "Top unit (U)",
  side: "Side",
  text: "Text",
  icon: "Icon (mdi:…)",
  icon_color: "Icon colour",
  image: "Image URL (/local/…)",
  small_image: "Small image URL",
  small_entity: "Small number entity",
  url: "Link URL",
  caption: "Caption",
  label: "Label",
  color: "Colour",
  vlan: "VLAN",
  effect: "Effect",
  decimals: "Decimals",
  count: "Fans",
  speed: "Expected speed (e.g. 1Gbps)",
  state: "Fixed state",
  states: "States (state: active, warn…)",
  toggle: "Toggles group",
  texture: "Texture",
  texture_opacity: "Texture opacity",
  entity: "Entity",
  status_entity: "Status entity",
  status_map: "Status map (state: ok, warn, down)",
  cpu_entity: "CPU entity",
  ram_entity: "RAM entity",
  update_entity: "Update entity",
  usage_entity: "Usage entity",
  temperature: "Temperature entity",
  thresholds: "Thresholds",
  range: "Range [slow, fast]",
  show_border: "Border",
  bold: "Bold",
  vertical: "Vertical",
  line_radius: "Line corner radius",
  font: "Font",
  background: "Background",
  scale: "Scale",
  vlans: "VLANs",
  fit_viewport: "Fit to window height",
  vlan_toggle: "VLAN switch",
  power_toggle: "Power switch",
  animation_toggle: "Animations switch",
  gauge_toggle: "Gauges switch",
  debug_toggle: "Debug switch",
  debug: "Debug overlay",
  toggles_at_x: "Switches panel X",
  toggles_at_y: "Switches panel Y",
  start_device: "Start device",
  start_port: "Start port",
  start_edge: "Start edge",
  start_point: "Start point (%)",
  end_device: "End device",
  end_port: "End port",
  end_edge: "End edge",
  end_point: "End point (%)",
  points: "Waypoints (x,y x,y …)",
  flow: "Flow",
  status: "Status (active, inactive or an entity)",
  can_be_off: "Can be off (grey instead of red without a link)",
  rx: "Received by the start device (rx)",
  tx: "Sent by the start device (tx)",
  rates_at: "Rates at (start, end or %)",
  rates_placement: "Rates placement",
  rates_size: "Rates size",
};

const clone = (value) => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));
const round = (value, step) => Math.round(value / step) * step;
const half = (value) => Math.round(value * 2) / 2;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const FORMS_MISSING = "Form controls unavailable – use Show code editor";
let formWarned = false;
const FORM_ELEMENTS = ["ha-form", "ha-entity-picker"];
const FORMS_WAIT = 3000;
const kit = () => customElements.get(CARD_TYPE)?.editorKit;
const isBlank = (value) => value === undefined || value === null || value === "";
const isRef = (value) => !!value && typeof value === "object" && !Array.isArray(value);
const num = (step, min, max) => ({ number: { mode: "box", step, ...(min !== undefined ? { min } : {}), ...(max !== undefined ? { max } : {}) } });
const select = (options) => ({ select: { mode: "dropdown", options: options.map((value) => ({ value, label: value === "" ? "—" : value })) } });
const entitySelector = (value, plain = { entity: {} }) => (isRef(value) ? { object: {} } : plain);

const svgEl = (tag, attrs = {}, parent = null) => {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) el.setAttribute(k, v);
  parent?.appendChild(el);
  return el;
};

export const setOrDelete = (obj, key, value) => {
  const empty = isBlank(value) || (Array.isArray(value) && !value.length) || (isRef(value) && !Object.keys(value).length);
  if (empty) delete obj[key];
  else obj[key] = value;
};

export const setPair = (obj, key, a, b) => {
  if (isBlank(a) !== isBlank(b)) return false;
  if (isBlank(a)) delete obj[key];
  else obj[key] = [Number(a), Number(b)];
  return true;
};

const inDrawer = (config, item) => Boolean(item?.id) && findItem(config, item.id)?.parent?.type === "drawer";

export const PLACED = "Chips in a drawer are placed by the drawer – change its grid or chip size.";

export const canResize = (config, item) => RESIZABLE.includes(item.type) && !inDrawer(config, item);

export const dragMode = (config, item) => (inDrawer(config, item) ? "placed" : "move");

const ROLLED_IN = "Hidden in a closed drawer: ";

export const rolledInNote = (id, drawer) => `${ROLLED_IN}'${id}' is in '${drawer}', framed on the map – edit it in the form.`;

export const placedMove = (drag) => {
  if (drag.moved) return null;
  drag.moved = true;
  return PLACED;
};

export const nudgeItem = (config, id, x, y) => {
  const item = findItem(config, id)?.item;
  if (!item) return false;
  if (inDrawer(config, item)) return { error: PLACED };
  if (UNIT_TYPES.includes(item.type)) item.u = Math.max(1, item.u + Math.sign(y) * 0.5);
  else item.at = [item.at[0] + x, item.at[1] + y];
  return true;
};

const drawerFull = (drawer, extra = 1) => {
  if (drawer?.type !== "drawer" || !Array.isArray(drawer.grid)) return null;
  const [rows, cols] = drawer.grid;
  return (drawer.items || []).length + extra > rows * cols
    ? { error: `Drawer '${drawer.id}' is full (${rows} × ${cols}) – raise its rows or columns first.` }
    : null;
};

const halfPair = (names) => ({ error: `Fill in both ${names} fields, or clear both to remove the value.` });

export const walkItems = (items, fn, path = [], parent = null) => {
  (items || []).forEach((item, i) => {
    fn(item, [...path, i], parent);
    walkItems(item.items, fn, [...path, i], item);
  });
};

export const findItem = (config, id) => {
  let found = null;
  walkItems(config.items, (item, path, parent) => {
    if (!found && item.id === id) found = { item, path, parent, list: parent ? parent.items : config.items, index: path[path.length - 1] };
  });
  return found;
};

export const findLine = (config, id) => {
  for (const list of LINE_LISTS) {
    const index = (config[list] || []).findIndex((line) => line.id === id);
    if (index >= 0) return { line: config[list][index], list, index };
  }
  return null;
};

export const allIds = (config) => {
  const ids = new Set();
  walkItems(config.items, (item) => ids.add(item.id));
  for (const list of LINE_LISTS) for (const line of config[list] || []) ids.add(line.id);
  return ids;
};

export const uniqueId = (config, base, taken = allIds(config)) => {
  const stem = String(base).replace(/[^\w-]+/g, "_") || "item";
  if (!taken.has(stem)) return stem;
  let n = 2;
  while (taken.has(`${stem}_${n}`)) n++;
  return `${stem}_${n}`;
};

export const renameId = (config, from, to) => {
  walkItems(config.items, (item) => {
    if (item.toggle === from) item.toggle = to;
  });
  for (const list of LINE_LISTS) {
    for (const line of config[list] || []) for (const key of LINE_END_KEYS) if (line[key] === from) line[key] = to;
  }
};

export const dropReferences = (config, ids) => {
  for (const list of LINE_LISTS) {
    if (!config[list]) continue;
    config[list] = config[list].filter((line) => !LINE_END_KEYS.some((k) => ids.has(line[k])));
    if (!config[list].length) delete config[list];
  }
  walkItems(config.items, (item) => {
    if (ids.has(item.toggle)) delete item.toggle;
  });
};

export const renameVlans = (config, before = {}, after = {}) => {
  const removed = Object.keys(before).filter((name) => !Object.hasOwn(after, name));
  const added = Object.keys(after).filter((name) => !Object.hasOwn(before, name));
  if (removed.length !== 1 || added.length !== 1) return;
  const [from, to] = [removed[0], added[0]];
  walkItems(config.items, (item) => {
    if (item.vlan === from) item.vlan = to;
  });
  for (const line of config.datalines || []) if (line.vlans) line.vlans = line.vlans.map((name) => (name === from ? to : name));
};

export const freeUnit = (rack, units = 1, skip = null) => {
  const used = [];
  for (const item of rack.items || []) {
    if (item === skip || !UNIT_TYPES.includes(item.type)) continue;
    used.push([item.u, item.u + (item.units ?? (item.type === "fanpanel" ? 2 : 1)), item.side]);
  }
  for (let u = 1; u + units - 1 <= rack.units; u += 0.5) {
    if (used.every(([a, b]) => u + units <= a || u >= b)) return u;
  }
  return null;
};

export const anchorFor = (box, [px, py], step = 5) => {
  const d = { left: Math.abs(px - box.x), right: Math.abs(box.x + box.w - px), top: Math.abs(py - box.y), bottom: Math.abs(box.y + box.h - py) };
  const edge = Object.keys(d).reduce((a, b) => (d[b] < d[a] ? b : a));
  const along = edge === "left" || edge === "right" ? (py - box.y) / (box.h || 1) : (px - box.x) / (box.w || 1);
  return { edge, point: clamp(round(along * 100, step), 0, 100) };
};

export const addItem = (config, type, parentId = null, at = [20, 20]) => {
  const parent = parentId === null ? null : findItem(config, parentId)?.item;
  if (parentId !== null && !parent) return { error: `No item '${parentId}'.` };
  const full = drawerFull(parent);
  if (full) return full;
  const item = { type, id: uniqueId(config, type), ...clone(NEW_ITEM[type]) };
  if (UNIT_TYPES.includes(type)) {
    const u = freeUnit(parent, item.units);
    if (u === null) return { error: `No free unit left in rack '${parent.id}'.` };
    item.u = u;
  } else if (type === "port") item.at = [(parent.items || []).length * ((parent.size ?? 12) + 2), 0];
  else if (parent?.type === "drawer") delete item.size;
  else item.at = parent ? [10, 10] : at;
  if (type === "ports") {
    item.items.push({ type: "port", id: uniqueId(config, `${item.id}_1`, new Set([...allIds(config), item.id])), at: [0, 0], state: "active" });
  }
  if (type === "drawer") {
    const { size: _size, ...chip } = clone(NEW_ITEM.chip);
    item.items.push({ type: "chip", id: uniqueId(config, `${item.id}_1`, new Set([...allIds(config), item.id])), ...chip });
  }
  if (parent) (parent.items = parent.items || []).push(item);
  else config.items.push(item);
  return { id: item.id };
};

export const removeItem = (config, id) => {
  const found = findItem(config, id);
  if (!found) return false;
  if (found.parent?.type === "drawer" && found.list.length === 1) {
    return { error: `Drawer '${found.parent.id}' needs at least one chip – remove the drawer instead.` };
  }
  const gone = new Set();
  walkItems([found.item], (it) => gone.add(it.id));
  found.list.splice(found.index, 1);
  dropReferences(config, gone);
  return true;
};

export const removeLine = (config, id) => {
  const found = findLine(config, id);
  if (!found) return false;
  config[found.list].splice(found.index, 1);
  if (!config[found.list].length) delete config[found.list];
  return true;
};

export const duplicateItem = (config, id) => {
  const found = findItem(config, id);
  if (!found) return { error: `No item '${id}'.` };
  const full = drawerFull(found.parent);
  if (full) return full;
  const copy = clone(found.item);
  const taken = allIds(config);
  walkItems([copy], (it) => {
    it.id = uniqueId(config, it.id, taken);
    taken.add(it.id);
  });
  if (UNIT_TYPES.includes(copy.type)) {
    const u = freeUnit(found.parent, copy.units ?? (copy.type === "fanpanel" ? 2 : 1));
    if (u === null) return { error: `No free unit left in rack '${found.parent.id}'.` };
    copy.u = u;
  } else if (copy.at) copy.at = [copy.at[0] + 10, copy.at[1] + 10];
  found.list.splice(found.index + 1, 0, copy);
  return { id: copy.id };
};

export const duplicateLine = (config, id) => {
  const found = findLine(config, id);
  if (!found) return { error: `No cable '${id}'.` };
  const copy = clone(found.line);
  copy.id = uniqueId(config, copy.id);
  config[found.list].splice(found.index + 1, 0, copy);
  return { id: copy.id };
};

export const reorderItem = (config, id, delta) => {
  const found = findItem(config, id);
  const j = found ? found.index + delta : -1;
  if (j < 0 || j >= found.list.length) return false;
  [found.list[found.index], found.list[j]] = [found.list[j], found.list[found.index]];
  return true;
};

export const reverseLine = (line) => {
  const swap = (a, b) => {
    const t = line[a];
    setOrDelete(line, a, line[b]);
    setOrDelete(line, b, t);
  };
  for (const k of ["device", "port", "edge", "point"]) swap(`start_${k}`, `end_${k}`);
  if (line.points) line.points.reverse();
  swap("rx", "tx");
  if (line.flow === "forward" || line.flow === "reverse") line.flow = line.flow === "forward" ? "reverse" : "forward";
  if (line.rates_at === "start" || line.rates_at === "end") line.rates_at = line.rates_at === "start" ? "end" : "start";
  else if (typeof line.rates_at === "number") line.rates_at = 100 - line.rates_at;
  return line;
};

export const switchLineKind = (config, id) => {
  const found = findLine(config, id);
  if (!found) return { error: `No cable '${id}'.` };
  const to = found.list === "datalines" ? "powerlines" : "datalines";
  const keys = to === "powerlines" ? kit().LINE_KEYS : kit().DATALINE_KEYS;
  const moved = Object.fromEntries(Object.entries(found.line).filter(([k]) => keys.includes(k)));
  if (to === "powerlines" && moved.flow === "dominant") delete moved.flow;
  const open = (end) => moved[`${end}_device`] === undefined && moved[`${end}_port`] === undefined;
  if (to === "powerlines" && (open("start") || open("end"))) return { error: "A power cable needs both ends connected." };
  removeLine(config, id);
  config[to] = [...(config[to] || []), moved];
  return { id };
};

export const itemSchema = (type, config, item = {}) => {
  const { ITEM_KEYS, TEXTURES } = kit();
  const placed = type === "chip" && inDrawer(config, item);
  const keys = ITEM_KEYS[type].filter((k) => k !== "type" && k !== "items" && !(placed && (k === "at" || k === "size")));
  const vlans = Object.keys(config.vlans || {});
  const groups = [];
  walkItems(config.items, (it) => {
    if (it.type === "group") groups.push(it.id);
  });
  const fields = [];
  for (const key of keys) {
    if (key === "id") fields.push({ name: "id", required: true, selector: { text: {} } });
    else if (key === "at") fields.push({ type: "grid", name: "", schema: [{ name: "at_x", selector: num(1) }, { name: "at_y", selector: num(1) }] });
    else if (key === "grid") {
      fields.push({ type: "grid", name: "", schema: [{ name: "grid_rows", selector: num(1, 1) }, { name: "grid_cols", selector: num(1, 1) }] });
    } else if (key === "chip_size") fields.push({ name: "chip_size", selector: num(1, 1) });
    else if (key === "size" && PAIR_SIZE.includes(type)) {
      fields.push({ type: "grid", name: "", schema: [{ name: "size_w", selector: num(1, 1) }, { name: "size_h", selector: num(1, 1) }] });
    } else if (key === "size") fields.push({ name: "size", selector: num(1, 1) });
    else if (key === "units" && type === "badge") fields.push({ name: "units", selector: { text: {} } });
    else if (key === "units") fields.push({ name: "units", selector: num(type === "rack" ? 1 : 0.5, type === "rack" ? 1 : 0.5) });
    else if (key === "u") fields.push({ name: "u", selector: num(0.5, 1) });
    else if (key === "side") fields.push({ name: "side", selector: select(["", "left", "right"]) });
    else if (key === "effect") fields.push({ name: "effect", selector: select(["", "flicker", "blink", "none"]) });
    else if (key === "state") fields.push({ name: "state", selector: select(["", "active", "warn", "inactive", "fault", "disabled"]) });
    else if (key === "texture") fields.push({ name: "texture", selector: select(["", ...TEXTURES]) });
    else if (key === "texture_opacity") fields.push({ name: "texture_opacity", selector: num(0.05, 0, 1) });
    else if (key === "vlan") fields.push({ name: "vlan", selector: select(["", ...vlans]) });
    else if (key === "toggle") fields.push({ name: "toggle", selector: select(["", ...groups]) });
    else if (key === "decimals" || key === "count") fields.push({ name: key, selector: num(1, 0) });
    else if (key === "icon" && type === "badge") fields.push({ name: "icon", label: "Icon (mdi:… or none)", selector: { text: {} } });
    else if (BOOL_KEYS.includes(key)) fields.push({ name: key, selector: { boolean: {} } });
    else if (YAML_KEYS.includes(key)) fields.push({ name: key, selector: { object: {} } });
    else if (ENTITY_KEYS.includes(key)) fields.push({ name: key, selector: entitySelector(item[key]) });
    else fields.push({ name: key, selector: { text: {} } });
  }
  return fields;
};

export const lineSchema = (kind, config, line = {}) => {
  const { DATALINE_KEYS, LINE_KEYS, EDGES, DEVICE_TYPES } = kit();
  const devices = [];
  const ports = [];
  walkItems(config.items, (item) => {
    if (DEVICE_TYPES.includes(item.type)) devices.push(item.id);
    if (item.type === "port") ports.push(item.id);
  });
  const keys = kind === "data" ? DATALINE_KEYS : LINE_KEYS;
  const vlans = Object.keys(config.vlans || {});
  const fields = [];
  for (const key of keys) {
    if (/_device$/.test(key)) fields.push({ name: key, selector: select(["", ...devices]) });
    else if (/_port$/.test(key)) fields.push({ name: key, selector: select(["", ...ports]) });
    else if (/_edge$/.test(key)) fields.push({ name: key, selector: select(["", ...EDGES]) });
    else if (/_point$/.test(key)) fields.push({ name: key, selector: num(5, 0, 100) });
    else if (key === "flow") {
      fields.push({ name: key, selector: select(kind === "data" ? ["", "forward", "reverse", "dominant"] : ["", "forward", "reverse"]) });
    } else if (key === "vlans") fields.push({ name: key, selector: { select: { multiple: true, mode: "list", options: vlans } } });
    else if (key === "rates_placement") fields.push({ name: key, selector: select(["", "middle", "above", "below"]) });
    else if (key === "rates_size") fields.push({ name: key, selector: num(1, 1) });
    else if (BOOL_KEYS.includes(key)) fields.push({ name: key, selector: { boolean: {} } });
    else if (key === "rx" || key === "tx") fields.push({ name: key, selector: entitySelector(line[key]) });
    else if (key === "status") fields.push({ name: key, selector: entitySelector(line[key], { text: {} }) });
    else fields.push({ name: key, selector: { text: {} } });
  }
  return fields;
};

export const cardSchema = () => [
  { type: "grid", name: "", schema: [{ name: "line_radius", selector: num(1, 0) }, { name: "scale", selector: num(0.05, 0.1) }] },
  { name: "font", selector: { text: {} } },
  { name: "icon_color", selector: { text: {} } },
  { name: "background", selector: { text: {} } },
  { name: "vlans", selector: { object: {} } },
  { type: "grid", name: "", schema: cardBools().map((name) => ({ name, selector: { boolean: {} } })) },
  { type: "grid", name: "", schema: [{ name: "toggles_at_x", selector: num(1) }, { name: "toggles_at_y", selector: num(1) }] },
];

export const itemToForm = (item) => {
  const data = {};
  for (const [k, v] of Object.entries(item)) {
    if (k !== "items" && k !== "type" && k !== "at" && k !== "grid" && !(k === "size" && Array.isArray(v))) data[k] = v;
  }
  if (Array.isArray(item.at)) [data.at_x, data.at_y] = item.at;
  if (Array.isArray(item.grid)) [data.grid_rows, data.grid_cols] = item.grid;
  if (Array.isArray(item.size)) [data.size_w, data.size_h] = item.size;
  if (item.units === true) data.units = "true";
  return data;
};

export const formToItem = (config, id, data) => {
  const item = findItem(config, id)?.item;
  if (!item) return false;
  const placed = item.type === "chip" && inDrawer(config, item);
  for (const key of kit().ITEM_KEYS[item.type]) {
    if (key === "type" || key === "items") continue;
    if (placed && (key === "at" || key === "size")) continue;
    if (key === "grid") {
      if (!setPair(item, "grid", data.grid_rows, data.grid_cols)) return halfPair("rows and columns");
      if (item.grid && (item.items || []).length > item.grid[0] * item.grid[1]) {
        return { error: `${item.items.length} chips do not fit in ${item.grid[0]} × ${item.grid[1]} – raise the rows or columns.` };
      }
    } else if (key === "at") {
      if (!setPair(item, "at", data.at_x, data.at_y)) return halfPair("X and Y");
    } else if (key === "size" && PAIR_SIZE.includes(item.type)) {
      if (!setPair(item, "size", data.size_w, data.size_h)) return halfPair("width and height");
    } else if (key === "id") item.id = String(data.id ?? "").trim();
    else if (key === "units" && item.type === "badge") setOrDelete(item, key, data.units === "true" ? true : data.units);
    else setOrDelete(item, key, data[key] === false && BOOL_KEYS.includes(key) ? undefined : data[key]);
  }
  if (item.id !== id) renameId(config, id, item.id);
  return true;
};

export const lineToForm = (line) => {
  const data = { ...line };
  if (Array.isArray(line.points)) data.points = line.points.map((p) => p.join(",")).join(" ");
  return data;
};

export const formToLine = (config, id, data) => {
  const found = findLine(config, id);
  if (!found) return false;
  const { line } = found;
  for (const key of found.list === "datalines" ? kit().DATALINE_KEYS : kit().LINE_KEYS) {
    let value = data[key];
    if (key === "points") {
      const pts = String(value ?? "").split(/[\s;]+/).filter(Boolean).map((s) => s.split(",").map((v) => (v.trim() === "" ? NaN : Number(v))));
      if (!pts.every((p) => p.length === 2 && p.every(Number.isFinite))) {
        return { error: "Waypoints: expected x,y pairs separated by spaces, such as 120,40 120,80." };
      }
      value = pts.length ? pts : undefined;
    }
    if ((key === "start_point" || key === "end_point" || key === "rates_size") && !isBlank(value)) value = Number(value);
    if (key === "rates_at" && /^\d+(\.\d+)?$/.test(String(value ?? ""))) value = Number(value);
    if (key === "id") value = String(value ?? "").trim();
    if (key === "id") line.id = value;
    else setOrDelete(line, key, value === false && BOOL_KEYS.includes(key) ? undefined : value);
  }
  return true;
};

export const cardToForm = (config) => {
  const data = {};
  for (const key of [...CARD_VALUES, ...cardBools()]) if (config[key] !== undefined) data[key] = config[key];
  if (Array.isArray(config.toggles_at)) [data.toggles_at_x, data.toggles_at_y] = config.toggles_at;
  return data;
};

export const formToCard = (config, data) => {
  const before = config.vlans;
  for (const key of CARD_VALUES) setOrDelete(config, key, data[key]);
  for (const key of cardBools()) setOrDelete(config, key, data[key] || undefined);
  if (!setPair(config, "toggles_at", data.toggles_at_x, data.toggles_at_y)) return halfPair("switches panel X and Y");
  if (config.toggles_at && !kit().TOGGLE_OPTIONS.some((key) => config[key])) {
    return { error: "The switches panel position needs at least one switch – turn one on or clear X and Y." };
  }
  renameVlans(config, before, config.vlans);
  return true;
};

export const changedField = (before = {}, after = {}) => {
  const keys = [...new Set([...Object.keys(before), ...Object.keys(after)])].filter((k) => JSON.stringify(before[k]) !== JSON.stringify(after[k]));
  return keys.length === 1 ? keys[0] : null;
};

const STYLES = `
:host { display: block; }
.bar { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-bottom: 8px; }
.bar .grow { flex: 1; }
.bar .ver { font-size: 11px; color: var(--secondary-text-color); }
button.b { display: inline-flex; align-items: center; gap: 4px; border: 1px solid var(--divider-color); border-radius: 16px; background: none;
  color: var(--primary-text-color); padding: 4px 10px; font: inherit; font-size: 12px; cursor: pointer; }
button.b:hover { border-color: var(--primary-color); color: var(--primary-color); }
button.b:disabled { opacity: .4; cursor: default; }
button.b ha-icon { --mdc-icon-size: 16px; }
select.s { border: 1px solid var(--divider-color); border-radius: 6px; background: var(--card-background-color); color: var(--primary-text-color);
  padding: 4px 6px; font: inherit; font-size: 12px; }
.stage { position: relative; border: 1px solid var(--divider-color); border-radius: var(--ha-card-border-radius, 12px); overflow: auto; }
.stage > svg.ovl { position: absolute; left: 0; top: 0; touch-action: none; user-select: none; -webkit-user-select: none; outline: none; }
.ovl .hit { fill: transparent; stroke: none; cursor: move; }
.ovl .hit:hover { fill: var(--primary-color); fill-opacity: .08; stroke: var(--primary-color); stroke-opacity: .5; stroke-width: 1; vector-effect: non-scaling-stroke; }
.ovl .lhit { fill: none; stroke: transparent; stroke-width: 10; cursor: pointer; pointer-events: stroke; vector-effect: non-scaling-stroke; }
.ovl .lhit:hover { stroke: var(--primary-color); stroke-opacity: .25; }
.ovl .sel { fill: none; stroke: var(--primary-color); stroke-width: 1.5; stroke-dasharray: 4 3; vector-effect: non-scaling-stroke; pointer-events: none; }
.ovl .lsel { fill: none; stroke: var(--primary-color); stroke-width: 3; stroke-opacity: .55; vector-effect: non-scaling-stroke; pointer-events: none; }
.ovl .bad { stroke: var(--error-color, #db4437); }
.ovl .hdl { fill: var(--primary-color); stroke: #fff; stroke-width: 1; vector-effect: non-scaling-stroke; cursor: pointer; }
.ovl .hdl.rz { cursor: nwse-resize; }
.ovl .hdl.end { fill: var(--warning-color, #ffa600); }
.coords { position: absolute; right: 6px; bottom: 4px; font-size: 11px; color: var(--secondary-text-color); background: var(--card-background-color);
  padding: 0 4px; border-radius: 4px; pointer-events: none; }
.hint { font-size: 12px; color: var(--secondary-text-color); margin: 6px 2px 10px; line-height: 1.5; }
.error { color: var(--error-color, #db4437); font-size: 12px; margin: 6px 2px; white-space: pre-wrap; }
.tabs { display: flex; gap: 4px; border-bottom: 1px solid var(--divider-color); margin: 8px 0 12px; }
.tabs button { background: none; border: none; border-bottom: 2px solid transparent; padding: 8px 12px; color: var(--secondary-text-color); cursor: pointer;
  font: inherit; font-weight: 500; }
.tabs button.on { color: var(--primary-color); border-bottom-color: var(--primary-color); }
.tree { border: 1px solid var(--divider-color); border-radius: 8px; padding: 4px; max-height: 280px; overflow: auto; margin-bottom: 8px; }
.row { display: flex; align-items: center; gap: 6px; padding: 3px 6px; border-radius: 6px; cursor: pointer; font-size: 13px; }
.row:hover { background: var(--secondary-background-color); }
.row.on { background: rgba(var(--rgb-primary-color, 3, 169, 244), .15); }
.row ha-icon { --mdc-icon-size: 16px; color: var(--secondary-text-color); }
.row .muted { color: var(--secondary-text-color); font-size: 11px; }
.row .grow { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.actions { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin: 6px 0 12px; }
h4 { margin: 14px 0 8px; font-size: 14px; font-weight: 500; }
.empty { color: var(--secondary-text-color); font-size: 13px; padding: 6px; }
.root.fs { position: fixed; inset: 0; z-index: 9999; display: flex; gap: 0; background: var(--primary-background-color, #fafafa); }
.root.fs .left { flex: 1; min-width: 0; padding: 12px 16px; overflow: auto; box-sizing: border-box; display: flex; flex-direction: column; }
.root.fs .stage { flex: 1; }
.root.fs .right { width: ${SIDE_PANEL_WIDTH}px; flex: none; overflow: auto; padding: 12px 16px; box-sizing: border-box;
  border-left: 1px solid var(--divider-color); background: var(--card-background-color, #fff); }
@media (max-width: ${2 * SIDE_PANEL_WIDTH}px) {
  .root.fs { flex-direction: column; }
  .root.fs .right { width: auto; max-height: 45%; border-left: none; border-top: 1px solid var(--divider-color); }
}
`;

const HINT = `Drag an item to move it, drag the handle at its bottom-right corner to resize it. Rack devices and fan panels move and resize
  in half units: only the Up and Down keys move them, and <b>Alt</b> and <b>Shift</b> have no effect on them. Select a device and
  <b>Shift</b>+click another device or port to draw a data cable (turn it into a power cable with <b>Make power cable</b>). On a selected
  cable, drag the dots, drop an orange end on another device or port to reconnect it, double-click the cable to add a point and a point to
  remove it. <b>Alt</b> moves freely, the arrow keys nudge by 1 px (<b>Shift</b>: 10 px), <b>Delete</b> removes the selection.`;

export class HaHomelabMapEditor extends HTMLElement {
  static version = VERSION;
  #hass = null;
  #config = null;
  #last = "";
  #sel = null;
  #tab = "items";
  #snap = 5;
  #zoom = 1;
  #past = [];
  #future = [];
  #mergeKey = null;
  #built = false;
  #preview = null;
  #stage = null;
  #overlay = null;
  #coords = null;
  #list = null;
  #formBox = null;
  #error = null;
  #root = null;
  #placed = [];
  #boxes = new Map();
  #lines = [];
  #drag = null;
  #fs = false;
  #fsApi = false;
  #form = null;
  #formStale = true;
  #formEditing = false;
  #frame = 0;
  #resizer = null;
  #formsMissing = false;
  #onKey = (ev) => this.#key(ev);
  #onFsChange = () => {
    if (this.#fsApi && !document.fullscreenElement && this.#fs) this.#fullscreen(false);
  };

  set hass(hass) {
    this.#hass = hass;
    if (this.#preview) this.#preview.hass = hass;
    if (this.#form) this.#form.hass = hass;
  }

  setConfig(config) {
    const text = JSON.stringify(config);
    if (text === this.#last) return;
    const next = clone(config);
    if (!Array.isArray(next.items)) next.items = [];
    const error = this.#validate(next);
    if (error) throw new Error(error);
    this.#last = text;
    this.#config = next;
    this.#mergeKey = null;
    this.#formStale = true;
    if (this.#sel && !this.#selected()) this.#sel = null;
    this.#build();
    this.#refresh();
  }

  connectedCallback() {
    window.addEventListener("keydown", this.#onKey);
    document.addEventListener("fullscreenchange", this.#onFsChange);
    if (this.#built) {
      this.#resizer?.observe(this.#stage);
      this.#schedule();
    }
    this.#ensureHaFormLoaded();
  }

  disconnectedCallback() {
    if (this.#fs) this.#fullscreen(false);
    window.removeEventListener("keydown", this.#onKey);
    document.removeEventListener("fullscreenchange", this.#onFsChange);
    cancelAnimationFrame(this.#frame);
    this.#frame = 0;
    if (this.#drag?.raf) cancelAnimationFrame(this.#drag.raf);
    this.#drag = null;
    this.#resizer?.disconnect();
  }

  async #ensureHaFormLoaded() {
    if (FORM_ELEMENTS.every((name) => customElements.get(name))) return;
    let error = null;
    try {
      const helpers = await window.loadCardHelpers?.();
      const entitiesCard = await helpers?.createCardElement({ type: "entities", entities: [] });
      await entitiesCard?.constructor?.getConfigElement?.();
    } catch (caught) {
      error = caught;
    }
    if (!error) {
      let timer = 0;
      const ready = Promise.all(FORM_ELEMENTS.map((name) => customElements.whenDefined(name)));
      await Promise.race([ready, new Promise((resolve) => (timer = setTimeout(resolve, FORMS_WAIT)))]);
      clearTimeout(timer);
      const missing = FORM_ELEMENTS.filter((name) => !customElements.get(name));
      if (missing.length) error = new Error(`${missing.join(", ")} not defined`);
    }
    if (error) {
      if (!formWarned) console.warn(`ha-homelab-map: form controls could not be loaded (${error?.message ?? error}) – use Show code editor`);
      formWarned = true;
      this.#formsMissing = true;
    }
    this.#formStale = true;
    if (this.#config) this.#renderPanel();
  }

  #build() {
    if (this.#built || !kit()) return;
    const root = this.shadowRoot ?? this.attachShadow({ mode: "open" });
    root.innerHTML = `<style>${STYLES}</style>
      <div class="root"><div class="left">
        <div class="bar">
          <button class="b" data-a="undo" title="Undo (Ctrl+Z)"><ha-icon icon="mdi:undo"></ha-icon></button>
          <button class="b" data-a="redo" title="Redo (Ctrl+Y)"><ha-icon icon="mdi:redo"></ha-icon></button>
          <label class="ver">Grid <select class="s" data-a="snap">${SNAPS.map((s) => `<option value="${s}">${s} px</option>`).join("")}</select></label>
          <label class="ver">Zoom <select class="s" data-a="zoom">${
      ZOOMS.map((z) => `<option value="${z}">${z === "fit" ? "Fit" : `${z * 100} %`}</option>`).join("")
    }</select></label>
          <span class="grow"></span>
          <button class="b" data-a="fs"><ha-icon icon="mdi:fullscreen"></ha-icon><span>Full screen</span></button>
          <span class="ver">v${esc(VERSION)}</span>
        </div>
        <div class="stage"><div class="coords"></div></div>
        <div class="error" hidden></div>
        <div class="hint">${HINT}</div>
      </div><div class="right">
        <div class="tabs"><button data-tab="items">Items</button><button data-tab="lines">Cables</button><button data-tab="card">Card</button></div>
        <div class="list"></div>
        <div class="form"></div>
      </div></div>`;
    this.#root = root.querySelector(".root");
    this.#stage = root.querySelector(".stage");
    this.#coords = root.querySelector(".coords");
    this.#list = root.querySelector(".list");
    this.#formBox = root.querySelector(".form");
    this.#error = root.querySelector(".error");
    root.querySelector('[data-a="snap"]').value = String(this.#snap);
    root.addEventListener("click", (ev) => {
      const a = ev.target.closest("[data-a]")?.dataset.a;
      if (a === "undo") this.#undo();
      else if (a === "redo") this.#redo();
      else if (a === "fs") this.#fullscreen(!this.#fs);
      const tab = ev.target.closest("[data-tab]")?.dataset.tab;
      if (tab && tab !== this.#tab) {
        this.#tab = tab;
        this.#formStale = true;
        this.#renderPanel();
      }
    });
    root.querySelector('[data-a="snap"]').addEventListener("change", (ev) => {
      this.#snap = Number(ev.target.value) || 1;
    });
    root.querySelector('[data-a="zoom"]').value = String(this.#zoom);
    root.querySelector('[data-a="zoom"]').addEventListener("change", (ev) => {
      this.#zoom = ev.target.value === "fit" ? "fit" : Number(ev.target.value) || 1;
      this.#applyZoom();
    });
    this.#preview = document.createElement(CARD_TYPE);
    this.#preview.addEventListener("hass-more-info", (ev) => ev.stopPropagation());
    this.#stage.prepend(this.#preview);
    this.#overlay = svgEl("svg", { class: "ovl", tabindex: 0, "aria-label": "Map editor" }, this.#stage);
    this.#overlay.addEventListener("pointerdown", (ev) => this.#down(ev));
    this.#overlay.addEventListener("pointermove", (ev) => this.#move(ev));
    this.#overlay.addEventListener("pointerup", (ev) => this.#up(ev));
    this.#overlay.addEventListener("pointercancel", (ev) => this.#up(ev));
    this.#overlay.addEventListener("dblclick", (ev) => this.#dbl(ev));
    this.#overlay.addEventListener("wheel", (ev) => ev.stopPropagation(), { passive: true });
    if (typeof ResizeObserver !== "undefined") {
      this.#resizer = new ResizeObserver(() => this.#schedule());
      this.#resizer.observe(this.#stage);
    }
    if (this.#hass) this.#preview.hass = this.#hass;
    this.#built = true;
  }

  #apply(mutate, { merge = null, select, rename } = {}) {
    const draft = clone(this.#config);
    const result = mutate(draft);
    if (result === false) return false;
    if (result?.error) {
      this.#flash(result.error);
      return false;
    }
    const text = JSON.stringify(draft);
    if (text === this.#last) return false;
    const error = this.#validate(draft);
    if (error) {
      this.#flash(`Not applied – ${error}`);
      return false;
    }
    this.#config = draft;
    if (select !== undefined) this.#setSelection(typeof select === "function" ? select(result) : select);
    if (rename && this.#sel) this.#sel = { ...this.#sel, id: rename };
    this.#commit(text, merge);
    return true;
  }

  #commit(text, merge = null) {
    if (!merge || merge !== this.#mergeKey) {
      this.#past.push(this.#last);
      if (this.#past.length > HISTORY) this.#past.shift();
    }
    this.#future = [];
    this.#mergeKey = merge;
    this.#last = text;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: clone(this.#config) }, bubbles: true, composed: true }));
    this.#refresh();
  }

  #undo() {
    if (!this.#past.length) return;
    this.#future.push(this.#last);
    this.#restore(this.#past.pop());
  }

  #redo() {
    if (!this.#future.length) return;
    this.#past.push(this.#last);
    this.#restore(this.#future.pop());
  }

  #restore(text) {
    this.#config = JSON.parse(text);
    this.#last = text;
    this.#mergeKey = null;
    if (this.#sel && !this.#selected()) this.#sel = null;
    this.#formStale = true;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: clone(this.#config) }, bubbles: true, composed: true }));
    this.#refresh();
  }

  #validate(config) {
    try {
      kit().validateConfig(config);
      return null;
    } catch (error) {
      return String(error?.message ?? error);
    }
  }

  #refresh() {
    if (!this.#built) return;
    this.#error.hidden = true;
    this.#preview.setConfig(clone(this.#config));
    this.#schedule();
    this.#renderPanel();
    this.shadowRoot.querySelector('[data-a="undo"]').disabled = !this.#past.length;
    this.shadowRoot.querySelector('[data-a="redo"]').disabled = !this.#future.length;
  }

  #schedule() {
    cancelAnimationFrame(this.#frame);
    this.#frame = requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        this.#applyZoom(false);
        this.#drawOverlay();
      })
    );
  }

  #applyZoom(redraw = true) {
    if (!this.#preview) return;
    let zoom = this.#zoom;
    if (zoom === "fit") {
      const svg = this.#mapSvg();
      const current = Number(this.#preview.style.zoom) || 1;
      const natural = svg ? svg.getBoundingClientRect().width / current : 0;
      const room = this.#stage.clientWidth - 24;
      const tall = svg ? svg.getBoundingClientRect().height / current : 0;
      const roomH = this.#fs ? this.#stage.clientHeight - 24 : Infinity;
      zoom = natural ? Math.min(room / natural, tall ? roomH / tall : Infinity) : 1;
    }
    this.#preview.style.zoom = String(Math.max(0.1, zoom));
    if (redraw) this.#drawOverlay();
  }

  #mapSvg() {
    return this.#preview?.shadowRoot?.querySelector(".stage svg") ?? null;
  }

  #drawnBox(svg, inverse, id) {
    const el = svg?.querySelector(`[data-id="${CSS.escape(id)}"]`);
    if (!inverse || !el) return null;
    let box = null;
    for (const shape of el.querySelectorAll("path, rect, circle, ellipse, line, polyline, polygon, text, image, use")) {
      if (shape.closest('[visibility="hidden"], title')) continue;
      const r = shape.getBoundingClientRect();
      if (!r.width && !r.height) continue;
      box = box
        ? { l: Math.min(box.l, r.left), t: Math.min(box.t, r.top), r: Math.max(box.r, r.right), b: Math.max(box.b, r.bottom) }
        : { l: r.left, t: r.top, r: r.right, b: r.bottom };
    }
    if (!box) return null;
    const a = new DOMPoint(box.l, box.t).matrixTransform(inverse);
    const b = new DOMPoint(box.r, box.b).matrixTransform(inverse);
    return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y };
  }

  #measure() {
    const { placeItems, edgeAnchor } = kit();
    const placed = placeItems(this.#config.items, [0, 0], []);
    const paths = new Map();
    const drawers = new Set();
    walkItems(this.#config.items, (item, path) => {
      paths.set(item, path);
      if (item.type === "drawer") drawers.add(item.id);
    });
    const svg = this.#mapSvg();
    const inverse = svg?.getScreenCTM?.()?.inverse();
    for (const p of placed) {
      p.path = paths.get(p.dev);
      if (["badge", "chip", "label", "led"].includes(p.dev.type)) {
        const b = this.#drawnBox(svg, inverse, p.dev.id);
        if (b) Object.assign(p, { x: b.x, y: b.y, w: b.w, h: b.h });
        else if (svg && drawers.has(p.group)) p.rolledIn = true;
      }
    }
    for (const p of [...placed].reverse()) {
      if (p.w || p.h || !p.dev.items?.length) continue;
      const kids = placed.filter((c) => c.path.length === p.path.length + 1 && c.path.slice(0, -1).join() === p.path.join() && (c.w || c.h));
      if (!kids.length) continue;
      const x1 = Math.min(...kids.map((c) => c.x));
      const y1 = Math.min(...kids.map((c) => c.y));
      p.w = Math.max(...kids.map((c) => c.x + c.w)) - x1;
      p.h = Math.max(...kids.map((c) => c.y + c.h)) - y1;
      p.x = x1;
      p.y = y1;
    }
    this.#placed = placed;
    this.#boxes = new Map(placed.map((p) => [p.dev.id, p]));
    const anchorOf = (cfg, end) => {
      const id = cfg[`${end}_device`] ?? cfg[`${end}_port`];
      const box = id !== undefined ? this.#boxes.get(id) : null;
      return box ? [edgeAnchor(box, cfg[`${end}_edge`], cfg[`${end}_point`])] : [];
    };
    this.#lines = [];
    for (const list of LINE_LISTS) {
      for (const cfg of this.#config[list] || []) {
        const pts = [...anchorOf(cfg, "start"), ...(cfg.points || []), ...anchorOf(cfg, "end")];
        if (pts.length >= 2) this.#lines.push({ cfg, pts });
      }
    }
  }

  #drawOverlay() {
    if (!this.#built || !this.#overlay) return;
    const svg = this.#mapSvg();
    const ovl = this.#overlay;
    ovl.replaceChildren();
    if (!svg) return;
    const stage = this.#stage.getBoundingClientRect();
    const r = svg.getBoundingClientRect();
    ovl.setAttribute("viewBox", svg.getAttribute("viewBox"));
    ovl.setAttribute("preserveAspectRatio", svg.getAttribute("preserveAspectRatio") ?? "xMidYMid meet");
    Object.assign(ovl.style, {
      left: `${r.left - stage.left + this.#stage.scrollLeft}px`,
      top: `${r.top - stage.top + this.#stage.scrollTop}px`,
      width: `${r.width}px`,
      height: `${r.height}px`,
    });
    ovl.setAttribute("width", r.width);
    ovl.setAttribute("height", r.height);
    this.#measure();
    const { DEVICE_TYPES, roundedPath } = kit();
    const radius = this.#config.line_radius ?? 6;
    const largestFirstSoNestedItemsWinTheClick = [...this.#placed].sort((a, b) => b.w * b.h - a.w * a.h);
    for (const p of largestFirstSoNestedItemsWinTheClick) {
      if (!p.path || p.rolledIn) continue;
      const w = Math.max(p.w, MIN_HIT);
      const h = Math.max(p.h, MIN_HIT);
      svgEl("rect", {
        class: "hit",
        x: p.x - (w - p.w) / 2,
        y: p.y - (h - p.h) / 2,
        width: w,
        height: h,
        "data-id": p.dev.id,
        "data-device": DEVICE_TYPES.includes(p.dev.type) || p.dev.type === "port" ? "1" : null,
      }, ovl);
    }
    for (const line of this.#lines) svgEl("path", { class: "lhit", d: roundedPath(line.pts, radius), "data-line": line.cfg.id }, ovl);
    this.#drawSelection();
  }

  #selected() {
    const s = this.#sel;
    if (!s) return null;
    return s.kind === "item" ? findItem(this.#config, s.id)?.item ?? null : findLine(this.#config, s.id)?.line ?? null;
  }

  #drawSelection() {
    const ovl = this.#overlay;
    const s = this.#sel;
    const target = this.#selected();
    if (!target) return;
    if (s.kind === "item") {
      const own = this.#boxes.get(target.id);
      const box = own?.rolledIn ? this.#boxes.get(own.group) : own;
      if (!box) return;
      svgEl("rect", { class: `sel${this.#drag?.bad ? " bad" : ""}`, x: box.x - 2, y: box.y - 2, width: box.w + 4, height: box.h + 4, rx: 3 }, ovl);
      if (box === own && canResize(this.#config, target)) {
        svgEl(
          "rect",
          { class: "hdl rz", "data-h": "resize", x: box.x + box.w - HANDLE / 2, y: box.y + box.h - HANDLE / 2, width: HANDLE, height: HANDLE },
          ovl,
        );
      }
      return;
    }
    const line = this.#lines.find((l) => l.cfg.id === target.id);
    if (!line) return;
    svgEl("path", { class: `lsel${this.#drag?.bad ? " bad" : ""}`, d: kit().roundedPath(line.pts, this.#config.line_radius ?? 6) }, ovl);
    (target.points || []).forEach(([x, y], k) => svgEl("circle", { class: "hdl", "data-h": "pt", "data-k": k, cx: x, cy: y, r: HANDLE / 1.4 }, ovl));
    for (const end of ["start", "end"]) {
      if (target[`${end}_device`] === undefined && target[`${end}_port`] === undefined) continue;
      const [x, y] = end === "start" ? line.pts[0] : line.pts[line.pts.length - 1];
      svgEl("circle", { class: "hdl end", "data-h": "end", "data-end": end, cx: x, cy: y, r: HANDLE / 1.2 }, ovl);
    }
  }

  #point(ev) {
    const ctm = this.#overlay.getScreenCTM();
    if (!ctm) return [0, 0];
    const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(ctm.inverse());
    return [p.x, p.y];
  }

  #snapTo(value, free) {
    return free ? Math.round(value) : round(value, this.#snap);
  }

  #down(ev) {
    if (ev.button !== 0) return;
    this.#overlay.focus({ preventScroll: true });
    const p = this.#point(ev);
    const handle = ev.target.closest("[data-h]");
    const hit = ev.target.closest("[data-id]");
    const lhit = ev.target.closest("[data-line]");
    if (handle) this.#grabHandle(handle, p);
    else if (hit) {
      const item = findItem(this.#config, hit.dataset.id)?.item;
      if (!item) return;
      if (ev.shiftKey && hit.dataset.device && this.#sel?.kind === "item") {
        this.#connect(this.#selected(), item);
        return;
      }
      this.#select({ kind: "item", id: item.id });
      this.#drag = dragMode(this.#config, item) === "placed"
        ? { mode: "placed", id: item.id, start: p }
        : { mode: "move", id: item.id, start: p, at: clone(item.at), u: item.u };
    } else if (lhit) this.#select({ kind: "line", id: lhit.dataset.line });
    else this.#select(null);
    if (this.#drag) {
      this.#drag.before = this.#last;
      this.#overlay.setPointerCapture(ev.pointerId);
      ev.preventDefault();
    }
  }

  #grabHandle(handle, p) {
    const target = this.#selected();
    if (!target) return;
    const kind = handle.dataset.h;
    if (kind === "resize" && !canResize(this.#config, target)) return;
    if (kind === "resize") this.#drag = { mode: "resize", id: target.id, start: p, box: { ...this.#boxes.get(target.id) } };
    else if (kind === "pt") {
      const k = Number(handle.dataset.k);
      this.#drag = { mode: "point", lineId: target.id, k, start: p, orig: [...target.points[k]] };
    } else if (kind === "end") this.#drag = { mode: "end", lineId: target.id, end: handle.dataset.end, start: p };
  }

  #move(ev) {
    const p = this.#point(ev);
    this.#coords.textContent = `${Math.round(p[0])}, ${Math.round(p[1])}`;
    const d = this.#drag;
    if (!d) return;
    d.next = { p, free: ev.altKey };
    if (!d.raf) d.raf = requestAnimationFrame(() => this.#dragStep());
  }

  #dragStep() {
    const d = this.#drag;
    if (!d) return;
    d.raf = 0;
    const step = d.next;
    d.next = null;
    if (!step) return;
    const { p, free } = step;
    const dx = p[0] - d.start[0];
    const dy = p[1] - d.start[1];
    if (!d.moved && Math.hypot(dx, dy) < 2) return;
    if (d.mode === "placed") {
      const message = placedMove(d);
      if (message) this.#flash(message);
      return;
    }
    d.moved = true;
    if (d.mode === "end") {
      d.at = p;
      this.#drawOverlay();
      svgEl("circle", { class: "hdl end", cx: p[0], cy: p[1], r: HANDLE }, this.#overlay);
      return;
    }
    const next = clone(this.#config);
    const target = d.id ? findItem(next, d.id)?.item : findLine(next, d.lineId)?.line;
    if (!target) return;
    if (d.mode === "move") {
      if (UNIT_TYPES.includes(target.type)) target.u = Math.max(1, half(d.u + dy / kit().RACK.unit));
      else target.at = [this.#snapTo(d.at[0] + dx, free), this.#snapTo(d.at[1] + dy, free)];
    } else if (d.mode === "resize") this.#resize(target, d, dx, dy, free);
    else if (d.mode === "point") target.points[d.k] = [this.#snapTo(d.orig[0] + dx, free), this.#snapTo(d.orig[1] + dy, free)];
    const error = this.#validate(next);
    d.bad = !!error;
    d.error = error;
    if (error) {
      this.#flash(`Not applied – ${error}`);
      this.#drawOverlay();
      return;
    }
    this.#error.hidden = true;
    this.#config = next;
    this.#preview.setConfig(clone(next));
    this.#schedule();
  }

  #resize(item, d, dx, dy, free) {
    const { RACK } = kit();
    if (PAIR_SIZE.includes(item.type)) {
      item.size = [Math.max(1, this.#snapTo(d.box.w + dx, free)), Math.max(1, this.#snapTo(d.box.h + dy, free))];
    } else if (SQUARE_SIZE.includes(item.type)) item.size = Math.max(4, this.#snapTo(Math.max(d.box.w + dx, d.box.h + dy), free));
    else if (item.type === "rack") item.units = Math.max(1, Math.round((d.box.h + dy - 2 * RACK.cap) / RACK.unit));
    else if (UNIT_TYPES.includes(item.type)) item.units = Math.max(0.5, half((d.box.h + dy + 2) / RACK.unit));
  }

  #up(ev) {
    const d = this.#drag;
    if (!d) return;
    if (d.raf) cancelAnimationFrame(d.raf);
    this.#dragStep();
    this.#drag = null;
    if (this.#overlay.hasPointerCapture?.(ev.pointerId)) this.#overlay.releasePointerCapture(ev.pointerId);
    if (d.mode === "end") {
      if (d.at) this.#reconnect(d.lineId, d.end, d.at);
      else this.#drawOverlay();
      return;
    }
    const text = JSON.stringify(this.#config);
    if (text !== d.before) this.#commit(text);
    else this.#drawOverlay();
    if (d.bad) this.#flash(`Not applied – ${d.error}`);
  }

  #dbl(ev) {
    if (this.#sel?.kind !== "line") return;
    const drawn = this.#lines.find((l) => l.cfg.id === this.#sel.id);
    if (!drawn) return;
    const p = this.#point(ev);
    const tolerance = 8 / (this.#overlay.getScreenCTM()?.a || 1);
    this.#apply((draft) => {
      const line = findLine(draft, this.#sel.id)?.line;
      if (!line) return false;
      const k = (line.points || []).findIndex(([x, y]) => Math.hypot(x - p[0], y - p[1]) <= tolerance);
      if (k >= 0) {
        line.points.splice(k, 1);
        if (!line.points.length) delete line.points;
        return true;
      }
      const pts = drawn.pts;
      let best = -1;
      let dist = Infinity;
      for (let i = 0; i < pts.length - 1; i++) {
        const [a, b] = [pts[i], pts[i + 1]];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const t = clamp(((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (len * len), 0, 1);
        const d = Math.hypot(p[0] - (a[0] + t * (b[0] - a[0])), p[1] - (a[1] + t * (b[1] - a[1])));
        if (d < dist) [dist, best] = [d, i];
      }
      if (best < 0 || dist > tolerance) return false;
      const hasStart = line.start_device !== undefined || line.start_port !== undefined;
      line.points = line.points || [];
      line.points.splice(hasStart ? best : best + 1, 0, p.map((v) => this.#snapTo(v, ev.altKey)));
      return true;
    });
  }

  #reconnect(lineId, end, at) {
    const { DEVICE_TYPES } = kit();
    const hit = [...this.#placed].filter((p) =>
      (DEVICE_TYPES.includes(p.dev.type) || p.dev.type === "port") &&
      at[0] >= p.x - 3 && at[0] <= p.x + p.w + 3 && at[1] >= p.y - 3 && at[1] <= p.y + p.h + 3
    ).sort((a, b) => a.w * a.h - b.w * b.h)[0];
    if (!hit || !this.#apply((draft) => this.#attachEnd(draft, lineId, end, hit, at))) this.#drawOverlay();
  }

  #attachEnd(draft, lineId, end, hit, at) {
    const line = findLine(draft, lineId)?.line;
    if (!line) return false;
    delete line[`${end}_device`];
    delete line[`${end}_port`];
    line[`${end}_${hit.dev.type === "port" ? "port" : "device"}`] = hit.dev.id;
    const { edge, point } = anchorFor(hit, at);
    line[`${end}_edge`] = edge;
    setOrDelete(line, `${end}_point`, point === 50 ? undefined : point);
    return true;
  }

  #connect(from, to) {
    if (!from || !to || from === to) return;
    const { DEVICE_TYPES, edgeAnchor } = kit();
    const ok = (item) => DEVICE_TYPES.includes(item.type) || item.type === "port";
    if (!ok(from) || !ok(to)) return;
    const a = this.#boxes.get(from.id);
    const b = this.#boxes.get(to.id);
    if (!a || !b) return;
    const dx = b.x + b.w / 2 - (a.x + a.w / 2);
    const dy = b.y + b.h / 2 - (a.y + a.h / 2);
    const horizontal = Math.abs(dx) >= Math.abs(dy);
    this.#apply((draft) => {
      const line = { id: uniqueId(draft, `${from.id}-${to.id}`) };
      line[from.type === "port" ? "start_port" : "start_device"] = from.id;
      line.start_edge = horizontal ? (dx > 0 ? "right" : "left") : dy > 0 ? "bottom" : "top";
      line[to.type === "port" ? "end_port" : "end_device"] = to.id;
      line.end_edge = horizontal ? (dx > 0 ? "left" : "right") : dy > 0 ? "top" : "bottom";
      const s = edgeAnchor(a, line.start_edge);
      const e = edgeAnchor(b, line.end_edge);
      if (Math.abs(s[0] - e[0]) > 0.5 && Math.abs(s[1] - e[1]) > 0.5) {
        const mid = horizontal ? round((s[0] + e[0]) / 2, this.#snap) : round((s[1] + e[1]) / 2, this.#snap);
        line.points = horizontal ? [[mid, s[1]], [mid, e[1]]] : [[s[0], mid], [e[0], mid]];
      }
      draft.datalines = [...(draft.datalines || []), line];
      return { id: line.id };
    }, { select: (r) => ({ kind: "line", id: r.id }) });
  }

  #setSelection(sel) {
    this.#sel = sel;
    if (sel?.kind === "item") this.#tab = "items";
    if (sel?.kind === "line") this.#tab = "lines";
    this.#formStale = true;
    this.#mergeKey = null;
  }

  #select(sel) {
    if (sel?.kind === this.#sel?.kind && sel?.id === this.#sel?.id) return;
    this.#setSelection(sel);
    this.#drawOverlay();
    this.#renderPanel();
    const box = sel?.kind === "item" ? this.#boxes.get(sel.id) : null;
    if (box?.rolledIn) this.#flash(rolledInNote(sel.id, box.group));
    else if (this.#error.textContent.startsWith(ROLLED_IN)) this.#error.hidden = true;
  }

  #key(ev) {
    if (!this.isConnected || !this.#built) return;
    const path = ev.composedPath?.() ?? [];
    if (!path.includes(this) && !this.#fs) return;
    const typing = path.some((el) => el?.tagName && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) ||
      path.some((el) => el?.isContentEditable || el?.tagName === "HA-CODE-EDITOR");
    if (typing) return;
    const mod = ev.ctrlKey || ev.metaKey;
    if (mod && ev.key.toLowerCase() === "z") {
      ev.preventDefault();
      if (ev.shiftKey) this.#redo();
      else this.#undo();
      return;
    }
    if (mod && ev.key.toLowerCase() === "y") {
      ev.preventDefault();
      this.#redo();
      return;
    }
    if (ev.key === "Escape" && this.#fs) {
      this.#fullscreen(false);
      return;
    }
    if (!this.#selected()) return;
    if (ev.key === "Delete" || ev.key === "Backspace") {
      ev.preventDefault();
      this.#remove();
      return;
    }
    const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (!arrows[ev.key] || this.#sel.kind !== "item") return;
    ev.preventDefault();
    const [x, y] = arrows[ev.key].map((v) => v * (ev.shiftKey ? 10 : 1));
    const id = this.#sel.id;
    this.#apply((draft) => nudgeItem(draft, id, x, y));
  }

  #add(type, parentId) {
    let at = [20, 20];
    const vb = this.#mapSvg()?.viewBox?.baseVal;
    if (vb) at = [round(vb.x + vb.width / 2 - 40, 10), round(vb.y + vb.height / 2 - 20, 10)];
    this.#apply((draft) => addItem(draft, type, parentId, at), { select: (r) => ({ kind: "item", id: r.id }) });
  }

  #duplicate() {
    const s = this.#sel;
    if (!s) return;
    this.#apply((draft) => (s.kind === "line" ? duplicateLine(draft, s.id) : duplicateItem(draft, s.id)), {
      select: (r) => ({ kind: s.kind, id: r.id }),
    });
  }

  #remove() {
    const s = this.#sel;
    if (!s) return;
    this.#apply((draft) => (s.kind === "line" ? removeLine(draft, s.id) : removeItem(draft, s.id)), { select: null });
  }

  #reorder(delta) {
    const s = this.#sel;
    if (s?.kind === "item") this.#apply((draft) => reorderItem(draft, s.id, delta));
  }

  #reverse() {
    const s = this.#sel;
    if (s?.kind === "line") this.#apply((draft) => !!reverseLine(findLine(draft, s.id).line), { select: s });
  }

  #switchKind() {
    const s = this.#sel;
    if (s?.kind === "line") this.#apply((draft) => switchLineKind(draft, s.id), { select: s });
  }

  #flash(message) {
    this.#error.hidden = false;
    this.#error.textContent = message;
  }

  async #fullscreen(on) {
    if (on === this.#fs) return;
    this.#fs = on;
    this.#root.classList.toggle("fs", on);
    const button = this.shadowRoot.querySelector('[data-a="fs"]');
    button.innerHTML = `<ha-icon icon="${on ? "mdi:fullscreen-exit" : "mdi:fullscreen"}"></ha-icon><span>${on ? "Exit full screen" : "Full screen"}</span>`;
    if (on) await this.#enterBrowserFullscreen();
    else if (this.#fsApi) await this.#exitBrowserFullscreen();
    this.#schedule();
  }

  async #enterBrowserFullscreen() {
    this.#fsApi = false;
    if (!this.#root.requestFullscreen) return;
    try {
      await this.#root.requestFullscreen({ navigationUI: "hide" });
      this.#fsApi = true;
    } catch {
      return;
    }
  }

  async #exitBrowserFullscreen() {
    this.#fsApi = false;
    if (!document.fullscreenElement) return;
    try {
      await document.exitFullscreen();
    } catch {
      return;
    }
  }

  #renderPanel() {
    if (!this.#built) return;
    for (const b of this.shadowRoot.querySelectorAll(".tabs button")) b.classList.toggle("on", b.dataset.tab === this.#tab);
    this.#list.replaceChildren();
    if (this.#tab === "items") this.#itemsList();
    else if (this.#tab === "lines") this.#linesList();
    const spec = this.#formSpec();
    if (this.#formStale || !this.#form) {
      this.#formStale = false;
      this.#formBox.replaceChildren();
      this.#form = null;
      if (!spec) return;
      const h = document.createElement("h4");
      h.textContent = spec.title;
      this.#formBox.append(h);
      if (this.#formsMissing) {
        const note = document.createElement("div");
        note.className = "error";
        note.textContent = FORMS_MISSING;
        this.#formBox.append(note);
      }
      this.#formBox.append(this.#makeForm(spec));
      if (spec.hint) this.#formBox.append(spec.hint);
      return;
    }
    if (!spec) return;
    this.#formBox.querySelector("h4").textContent = spec.title;
    if (JSON.stringify(this.#form.schema) !== JSON.stringify(spec.schema)) this.#form.schema = spec.schema;
    if (!this.#formEditing) this.#form.data = spec.read();
  }

  #formSpec() {
    const target = this.#selected();
    if (this.#tab === "items" && this.#sel?.kind === "item" && target) {
      const id = target.id;
      return {
        title: `${target.type} · ${id}`,
        schema: itemSchema(target.type, this.#config, target),
        read: () => itemToForm(findItem(this.#config, this.#sel.id).item),
        write: (draft, data) => formToItem(draft, this.#sel.id, data),
        rename: (data) => String(data.id ?? "").trim(),
      };
    }
    if (this.#tab === "lines" && this.#sel?.kind === "line" && target) {
      const { list } = findLine(this.#config, target.id);
      return {
        title: `${list === "datalines" ? "Data" : "Power"} cable · ${target.id}`,
        schema: lineSchema(list === "datalines" ? "data" : "power", this.#config, target),
        read: () => lineToForm(findLine(this.#config, this.#sel.id).line),
        write: (draft, data) => formToLine(draft, this.#sel.id, data),
        rename: (data) => String(data.id ?? "").trim(),
      };
    }
    if (this.#tab === "card") {
      const hint = document.createElement("div");
      hint.className = "hint";
      hint.textContent = `Background: ${
        kit().BACKGROUNDS.join(", ")
      }, a colour such as "#1a2230" or an image URL such as /local/background.jpg. Renaming a VLAN also renames it on LEDs and cables.`;
      return { title: "Card", schema: cardSchema(), read: () => cardToForm(this.#config), write: (draft, data) => formToCard(draft, data), hint };
    }
    return null;
  }

  #makeForm(spec) {
    const form = document.createElement("ha-form");
    const token = `form${Date.now()}${Math.random()}`;
    form.hass = this.#hass;
    form.schema = spec.schema;
    form.data = spec.read();
    form.computeLabel = (field) => field.label ?? LABELS[field.name] ?? field.name.replace(/_/g, " ");
    form.addEventListener("value-changed", (ev) => {
      ev.stopPropagation();
      const data = ev.detail.value || {};
      const field = changedField(form.data, data);
      form.data = data;
      const current = this.#formSpec();
      if (!current) return;
      this.#formEditing = true;
      try {
        this.#apply((draft) => current.write(draft, data), { merge: field ? `${token}:${field}` : null, rename: current.rename?.(data) });
      } finally {
        this.#formEditing = false;
      }
    });
    this.#form = form;
    return form;
  }

  #button(icon, text, action, title = text) {
    const b = document.createElement("button");
    b.className = "b";
    b.title = title;
    b.innerHTML = `<ha-icon icon="${icon}"></ha-icon>${text ? `<span>${esc(text)}</span>` : ""}`;
    b.addEventListener("click", (ev) => {
      ev.stopPropagation();
      action();
    });
    return b;
  }

  #typeSelect(types, onPick, label) {
    const s = document.createElement("select");
    s.className = "s";
    s.innerHTML = `<option value="">${esc(label)}</option>${types.map((t) => `<option value="${t}">${t}</option>`).join("")}`;
    s.addEventListener("change", () => {
      if (s.value) onPick(s.value);
      s.value = "";
    });
    return s;
  }

  #row(icon, id, muted, on, onClick, indent = 0) {
    const row = document.createElement("div");
    row.className = `row${on ? " on" : ""}`;
    row.style.paddingLeft = `${6 + indent * 16}px`;
    row.innerHTML = `<ha-icon icon="${icon}"></ha-icon><span class="grow">${esc(id)} <span class="muted">${esc(muted)}</span></span>`;
    row.addEventListener("click", onClick);
    return row;
  }

  #itemsList() {
    const { CHILD_TYPES } = kit();
    const tree = document.createElement("div");
    tree.className = "tree";
    if (!this.#config.items.length) tree.innerHTML = `<div class="empty">No items yet.</div>`;
    walkItems(this.#config.items, (item, path) => {
      const on = this.#sel?.kind === "item" && this.#sel.id === item.id;
      tree.appendChild(this.#row(ICONS[item.type] ?? "mdi:shape", item.id, item.type, on, () => this.#select({ kind: "item", id: item.id }), path.length - 1));
    });
    const actions = document.createElement("div");
    actions.className = "actions";
    actions.appendChild(this.#typeSelect(CHILD_TYPES.top, (t) => this.#add(t, null), "Add item…"));
    const item = this.#sel?.kind === "item" ? this.#selected() : null;
    if (item) {
      const children = CHILD_TYPES[item.type] ?? [];
      if (children.length) actions.appendChild(this.#typeSelect(children, (t) => this.#add(t, item.id), `Add inside ${item.id}…`));
      actions.append(
        this.#button("mdi:arrow-up", "", () => this.#reorder(-1), "Draw earlier (below)"),
        this.#button("mdi:arrow-down", "", () => this.#reorder(1), "Draw later (on top)"),
        this.#button("mdi:content-copy", "Duplicate", () => this.#duplicate()),
        this.#button("mdi:delete-outline", "Delete", () => this.#remove()),
      );
    }
    this.#list.append(tree, actions);
  }

  #linesList() {
    const tree = document.createElement("div");
    tree.className = "tree";
    let count = 0;
    for (const list of LINE_LISTS) {
      for (const line of this.#config[list] || []) {
        count++;
        const on = this.#sel?.kind === "line" && this.#sel.id === line.id;
        const from = line.start_device ?? line.start_port ?? "open";
        const to = line.end_device ?? line.end_port ?? "open";
        const icon = list === "powerlines" ? "mdi:power-plug" : "mdi:ethernet-cable";
        tree.appendChild(this.#row(icon, line.id, `${from} → ${to}`, on, () => this.#select({ kind: "line", id: line.id })));
      }
    }
    if (!count) {
      tree.innerHTML = `<div class="empty">No cables yet. Select a device, then Shift+click another device or port on the map to draw a data cable.</div>`;
    }
    const actions = document.createElement("div");
    actions.className = "actions";
    const found = this.#sel?.kind === "line" ? findLine(this.#config, this.#sel.id) : null;
    if (found) {
      const toPower = found.list === "datalines";
      actions.append(
        this.#button("mdi:swap-horizontal", "Reverse", () => this.#reverse()),
        this.#button(toPower ? "mdi:power-plug" : "mdi:ethernet-cable", toPower ? "Make power cable" : "Make data cable", () => this.#switchKind()),
        this.#button("mdi:content-copy", "Duplicate", () => this.#duplicate()),
        this.#button("mdi:delete-outline", "Delete", () => this.#remove()),
      );
    }
    this.#list.append(tree, actions);
  }
}

if (!customElements.get(EDITOR_TYPE)) customElements.define(EDITOR_TYPE, HaHomelabMapEditor);
