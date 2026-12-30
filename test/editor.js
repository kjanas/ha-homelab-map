load(H + "/harness.js");
loadString(readFile(CARD).replace(/import\.meta\.url/g, '"file:///x.js"'));
customElements.get = (name) => Cards[name];
const source = readFile(CARD.replace(/ha-homelab-map\.js$/, "ha-homelab-map-editor.js"));
const exported = [...source.matchAll(/^export (?:const|class|function\*?) (\w+)/gm)].map((m) => m[1]);
loadString(`globalThis.ED = (() => {\n${source.replace(/^export /gm, "")}\nreturn { ${exported.join(", ")} };\n})();`);

const kit = Cards["ha-homelab-map"].editorKit;
let failed = 0;
const check = (ok, name, detail = "") => {
  if (!ok) failed++;
  print(ok ? `ok   ${name}` : `FAIL ${name}${detail ? `: ${detail}` : ""}`);
};
const valid = (config) => {
  try {
    kit.validateConfig(config);
    return "";
  } catch (error) {
    return String(error.message);
  }
};

check(kit.version === Cards["ha-homelab-map"].version, "editorKit carries the card version");
check(ED.HaHomelabMapEditor.version === kit.version, "the editor has the card's version", ED.HaHomelabMapEditor.version);
check(
  ["placeItems", "edgeAnchor", "roundedPath", "validateConfig"].every((f) => typeof kit[f] === "function"),
  "editorKit exposes the card's geometry and validation",
);
check(Object.isFrozen(kit), "editorKit is frozen");

// every default the editor uses for a new item is accepted by the card, in a parent that allows it
for (const type of Object.keys(kit.ITEM_KEYS)) {
  const item = { type, id: `new_${type}`, ...JSON.parse(JSON.stringify(ED.NEW_ITEM[type])) };
  const parentType = Object.keys(kit.CHILD_TYPES).find((p) => kit.CHILD_TYPES[p].includes(type));
  let config;
  if (type === "port") config = { items: [{ type: "ports", id: "p", at: [0, 0], items: [{ ...item, at: [0, 0] }] }] };
  else if (type === "rackdevice" || type === "fanpanel") {
    const rack = { type: "rack", id: "r", at: [0, 0], units: 6, items: [] };
    item.u = ED.freeUnit(rack, item.units);
    rack.items.push(item);
    config = { items: [rack] };
  } else if (type === "ports") config = { items: [{ ...item, at: [0, 0], items: [{ type: "port", id: "p1", at: [0, 0], state: "active" }] }] };
  else if (type === "drawer") config = { items: [{ ...item, at: [0, 0], items: [{ type: "chip", id: "c1", icon: "mdi:docker" }] }] };
  else config = { items: [{ ...item, at: [0, 0] }] };
  const error = valid(config);
  check(!error, `a new ${type} (allowed in ${parentType}) is valid`, error);
}

// the forms only offer keys the card accepts, and every accepted key is editable
const config = { vlans: { LAN: "#6c9cda" }, items: [{ type: "group", id: "g", at: [0, 0], items: [] }] };
const fieldKeys = (schema) => schema.flatMap((f) => (f.schema ? fieldKeys(f.schema) : [f.name]));
const PAIRS = { at_x: "at", at_y: "at", size_w: "size", size_h: "size", grid_rows: "grid", grid_cols: "grid" };
for (const type of Object.keys(kit.ITEM_KEYS)) {
  const names = [...new Set(fieldKeys(ED.itemSchema(type, config)).map((k) => PAIRS[k] ?? k))];
  const allowed = kit.ITEM_KEYS[type].filter((k) => k !== "type" && k !== "items");
  const extra = names.filter((k) => !allowed.includes(k));
  const missing = allowed.filter((k) => !names.includes(k));
  check(!extra.length && !missing.length, `the ${type} form covers exactly its keys`, `extra ${extra} missing ${missing}`);
}
for (const [kind, keys] of [["data", kit.DATALINE_KEYS], ["power", kit.LINE_KEYS]]) {
  const names = ED.lineSchema(kind, config).map((f) => f.name);
  check(names.length === keys.length && names.every((k) => keys.includes(k)), `the ${kind} cable form covers exactly its keys`);
}

// rack units
const rack = { type: "rack", id: "r", units: 6, items: [{ type: "rackdevice", id: "a", u: 1 }, { type: "rackdevice", id: "b", u: 2, units: 2 }] };
check(ED.freeUnit(rack, 1) === 4, "freeUnit finds the first free unit", ED.freeUnit(rack, 1));
check(ED.freeUnit(rack, 3) === 4, "freeUnit fits a 3U device", ED.freeUnit(rack, 3));
check(ED.freeUnit(rack, 4) === null, "freeUnit reports a full rack");
check(ED.freeUnit(rack, 0.5, rack.items[0]) === 1, "freeUnit ignores the device being moved");

// anchors
const box = { x: 100, y: 100, w: 200, h: 50 };
check(JSON.stringify(ED.anchorFor(box, [299, 112])) === '{"edge":"right","point":25}', "anchorFor picks the nearest edge and rounds the position");
check(JSON.stringify(ED.anchorFor(box, [150, 98])) === '{"edge":"top","point":25}', "anchorFor works on horizontal edges");

// ids
const map = {
  items: [{ type: "device", id: "nas", at: [0, 0], size: [10, 10] }, { type: "badge", id: "b", at: [0, 0], entity: "sun.sun", icon: "none", toggle: "g" }, {
    type: "group",
    id: "g",
    at: [0, 0],
    items: [],
  }],
  datalines: [{ id: "l", start_device: "nas", start_edge: "left", end_device: "nas", end_edge: "right" }],
};
check(ED.uniqueId(map, "nas") === "nas_2" && ED.uniqueId(map, "router") === "router", "uniqueId keeps ids unique across items and lines");
ED.renameId(map, "nas", "storage");
ED.renameId(map, "g", "group1");
check(
  map.datalines[0].start_device === "storage" && map.datalines[0].end_device === "storage" && map.items[1].toggle === "group1",
  "renameId follows lines and toggles",
);
ED.dropReferences(map, new Set(["storage", "group1"]));
check(map.datalines === undefined && map.items[1].toggle === undefined, "dropReferences removes the lines and toggles of deleted items");

const clone = (value) => JSON.parse(JSON.stringify(value));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

for (
  const [kind, schema] of [
    ...Object.keys(kit.ITEM_KEYS).map((type) => [type, ED.itemSchema(type, config)]),
    ["dataline", ED.lineSchema("data", config)],
    ["powerline", ED.lineSchema("power", config)],
    ["card", ED.cardSchema()],
  ]
) {
  const unlabelled = fieldKeys(schema).filter((name) => !ED.LABELS[name]);
  check(!unlabelled.length, `every ${kind} field has a label`, unlabelled.join(", "));
}
const cardNames = fieldKeys(ED.cardSchema()).map((k) => k.replace(/^toggles_at_[xy]$/, "toggles_at"));
const cardEditable = kit.CARD_KEYS.filter((k) =>
  !["type", "items", "datalines", "powerlines", "view_layout", "grid_options", "layout_options", "visibility", "card_mod"].includes(k)
);
check(cardEditable.every((k) => cardNames.includes(k)), "the card form covers every card option");

const attr = { entity: "sensor.sw", attribute: "rx_rate", unit: "Mbit/s" };
const selectorOf = (schema, name) => schema.find((f) => f.name === name)?.selector;
check(!!selectorOf(ED.itemSchema("badge", config, { entity: attr }), "entity").object, "an item entity read from an attribute is edited as an object");
check(!!selectorOf(ED.itemSchema("badge", config, { entity: "sun.sun" }), "entity").entity, "an item entity id uses the entity picker");
const lineWithAttrs = { rx: attr, tx: "sensor.tx", status: { entity: "sensor.sw", attribute: "link" } };
check(!!selectorOf(ED.lineSchema("data", config, lineWithAttrs), "rx").object, "a cable rx read from an attribute is edited as an object");
check(!!selectorOf(ED.lineSchema("data", config, lineWithAttrs), "tx").entity, "a cable tx entity id uses the entity picker");
check(!!selectorOf(ED.lineSchema("data", config, lineWithAttrs), "status").object, "a cable status read from an attribute is edited as an object");
check(!!selectorOf(ED.lineSchema("data", config, {}), "status").text, "a plain cable status is a text field");
const deviceTypes = ED.lineSchema("data", { items: [{ type: "endpoint", id: "e" }, { type: "chip", id: "c" }] })
  .find((f) => f.name === "start_device").selector.select.options.map((o) => o.value);
check(same(deviceTypes, ["", "e"]), "cable ends offer the card's device types only", deviceTypes);

// every item, cable and card form of every scene reads back without a change
let roundTrips = 0;
const scenes = JSON.parse(readFile(SCENES));
for (const [name, scene] of Object.entries(scenes)) {
  if (valid(scene)) continue;
  const draft = clone(scene);
  ED.walkItems(scene.items, (item) => {
    ED.formToItem(draft, item.id, clone(ED.itemToForm(ED.findItem(draft, item.id).item)));
    roundTrips++;
  });
  for (const list of ["datalines", "powerlines"]) {
    for (const line of scene[list] || []) {
      ED.formToLine(draft, line.id, clone(ED.lineToForm(ED.findLine(draft, line.id).line)));
      roundTrips++;
    }
  }
  ED.formToCard(draft, clone(ED.cardToForm(draft)));
  check(same(draft, scene), `the forms read back ${name} unchanged`);
}
check(roundTrips > 100, `form round trips cover the scenes (${roundTrips})`);

// a small map for the stateful operations
const base = () => ({
  vlans: { LAN: "#6c9cda", IoT: "#66b771" },
  items: [
    {
      type: "rack",
      id: "rack",
      at: [20, 20],
      units: 4,
      items: [
        {
          type: "rackdevice",
          id: "sw",
          u: 1,
          items: [{ type: "ports", id: "sw_ports", at: [100, 4], items: [{ type: "port", id: "p1", at: [0, 0], state: "active" }] }],
        },
        { type: "rackdevice", id: "srv", u: 2, units: 2 },
      ],
    },
    { type: "device", id: "nas", at: [420, 40], size: [120, 60], items: [{ type: "led", id: "led", at: [4, 4], vlan: "IoT" }] },
    { type: "group", id: "g", at: [420, 120], items: [] },
    { type: "badge", id: "b", at: [420, 160], entity: "sun.sun", icon: "none", toggle: "g" },
  ],
  datalines: [
    { id: "a", start_port: "p1", start_edge: "top", end_device: "nas", end_edge: "left", points: [[150, 10], [400, 10]], vlans: ["LAN", "IoT"] },
    { id: "b2", start_device: "srv", start_edge: "right", end_device: "nas", end_edge: "bottom", flow: "forward", rx: "sensor.rx", tx: attr, rates_at: 30 },
  ],
  powerlines: [{ id: "pw", start_device: "srv", start_edge: "left", end_device: "nas", end_edge: "top", points: [[10, 80], [10, 5]] }],
});
check(!valid(base()), "the test map is valid", valid(base()));

let m = base();
const nasForm = ED.itemToForm(ED.findItem(m, "nas").item);
ED.formToItem(m, "nas", { ...nasForm, id: "storage" });
check(
  ED.findItem(m, "storage") && m.datalines.every((l) => l.end_device === "storage") && m.powerlines[0].end_device === "storage" && !valid(m),
  "renaming an item in its form follows the cables",
);
ED.formToItem(m, "g", { ...ED.itemToForm(ED.findItem(m, "g").item), id: "containers" });
check(m.items[3].toggle === "containers", "renaming a group follows the badge toggle");
m = base();
ED.formToItem(m, "nas", { ...nasForm, id: "srv" });
check(/duplicate id/.test(valid(m)), "renaming to an id in use is rejected by validation", valid(m));
m = base();
ED.formToItem(m, "nas", { ...nasForm, id: "  " });
check(!!valid(m), "an empty id is rejected by validation");

m = base();
check(!!ED.formToItem(m, "nas", { ...nasForm, size_w: undefined }).error, "a half-filled size is refused");
check(same(m, base()), "a refused half pair leaves the item unchanged");
check(!!ED.formToItem(m, "nas", { ...nasForm, at_y: "" }).error, "a half-filled position is refused");
ED.formToItem(m, "nas", { ...nasForm, size_w: undefined, size_h: undefined });
check(ED.findItem(m, "nas").item.size === undefined && !!valid(m), "clearing both size fields removes the size, and validation catches the missing size");
m = base();
ED.formToItem(m, "nas", { ...nasForm, size_w: 150, size_h: "80" });
check(same(ED.findItem(m, "nas").item.size, [150, 80]), "a filled pair is written as numbers");
m = { ...base(), vlan_toggle: true, toggles_at: [10, 10] };
ED.formToCard(m, { ...ED.cardToForm(m), toggles_at_x: undefined, toggles_at_y: "" });
check(m.toggles_at === undefined, "emptying both switches panel fields removes toggles_at");
m = { ...base(), vlan_toggle: true, toggles_at: [10, 10] };
check(!!ED.formToCard(m, { ...ED.cardToForm(m), toggles_at_x: undefined }).error, "a half-filled switches panel position is refused");
m = { ...base(), vlan_toggle: true, toggles_at: [10, 10] };
ED.formToCard(m, { ...ED.cardToForm(m), vlan_toggle: false });
check(/toggles_at/.test(valid(m)), "switching off every switch while toggles_at is set is caught by validation");

m = base();
ED.formToCard(m, { ...ED.cardToForm(m), vlans: { LAN: "#6c9cda", Things: "#66b771" } });
check(ED.findItem(m, "led").item.vlan === "Things" && same(m.datalines[0].vlans, ["LAN", "Things"]) && !valid(m), "renaming a VLAN follows LEDs and cables");
m = base();
ED.formToCard(m, { ...ED.cardToForm(m), vlans: { LAN: "#6c9cda" } });
check(/unknown VLAN/.test(valid(m)), "deleting a VLAN in use is caught by validation", valid(m));

m = base();
ED.formToLine(m, "a", { ...ED.lineToForm(m.datalines[0]), can_be_off: true });
check(m.datalines[0].can_be_off === true && !valid(m), "a cable can be marked as can be off", valid(m));
ED.formToLine(m, "a", { ...ED.lineToForm(m.datalines[0]), can_be_off: false });
check(!("can_be_off" in m.datalines[0]), "switching can be off back off removes the key");
check(!!ED.formToLine(m, "a", { ...ED.lineToForm(m.datalines[0]), points: "150,10 400" }).error, "malformed waypoints are refused");
ED.formToLine(m, "a", { ...ED.lineToForm(m.datalines[0]), points: "150,10; 400,20", id: "uplink" });
check(same(m.datalines[0].points, [[150, 10], [400, 20]]) && m.datalines[0].id === "uplink", "waypoints and the id are written from the cable form");
m = base();
ED.formToLine(m, "a", { ...ED.lineToForm(m.datalines[0]), end_device: undefined, end_edge: undefined, points: "150,10" });
check(!valid(m), "an open end with one point stays valid", valid(m));
ED.formToLine(m, "a", { ...ED.lineToForm(m.datalines[0]), points: "" });
check(/at least one point/.test(valid(m)), "removing the last point of an open end is caught by validation", valid(m));

m = base();
ED.removeItem(m, "sw");
check(
  !ED.findItem(m, "sw") && !ED.findItem(m, "p1") && m.datalines.length === 1 && m.datalines[0].id === "b2" && !valid(m),
  "deleting an item removes its children and their cables",
);
m = base();
ED.removeItem(m, "g");
check(m.items[2].toggle === undefined && !valid(m), "deleting a group removes the badge toggle");
m = base();
ED.removeLine(m, "pw");
check(m.powerlines === undefined && !valid(m), "deleting the last power cable removes the list");

m = base();
const dup = ED.duplicateItem(m, "sw");
const copy = ED.findItem(m, dup.id);
check(
  dup.id === "sw_2" && copy.item.u === 4 && copy.item.items[0].id === "sw_ports_2" && copy.item.items[0].items[0].id === "p1_2" && !valid(m),
  "duplicating gives new ids to the copy and its children and a free unit",
  JSON.stringify(copy?.item),
);
check(!!ED.duplicateItem(m, "srv").error, "duplicating into a full rack is refused");
m = base();
const dupLine = ED.duplicateLine(m, "a");
check(dupLine.id === "a_2" && m.datalines[1].id === "a_2" && !valid(m), "duplicating a cable inserts it after the original");
m = base();
check(ED.reorderItem(m, "g", -1) && m.items[1].id === "g" && !ED.reorderItem(m, "rack", -1), "reordering moves within the list and stops at the ends");

m = base();
const added = ED.addItem(m, "rackdevice", "rack");
check(ED.findItem(m, added.id)?.item.u === 4 && !valid(m), "a new rack device goes to the first free unit");
check(!!ED.addItem(m, "rackdevice", "rack").error, "adding a rack device to a full rack is refused");
m = base();
const port = ED.addItem(m, "port", "sw_ports");
check(port.id === "port" && same(ED.findItem(m, "port").item.at, [14, 0]) && !valid(m), "a new port is placed after the last one");
m = base();
const ports = ED.addItem(m, "ports", "nas");
check(ED.findItem(m, ports.id).item.items[0].id === "ports_1" && !valid(m), "a new ports container comes with a valid port");

m = base();
ED.reverseLine(m.datalines[1]);
const rev = m.datalines[1];
check(
  rev.start_device === "nas" && rev.end_device === "srv" && rev.start_edge === "bottom" && rev.flow === "reverse" && rev.rx === attr &&
    rev.tx === "sensor.rx" &&
    rev.rates_at === 70,
  "reversing a cable keeps its flow direction, rates position and rx/tx",
  JSON.stringify(rev),
);
ED.reverseLine(rev);
check(same(rev, base().datalines[1]), "reversing twice restores the cable");
const ends = { id: "x", start_device: "nas", end_device: "srv", start_edge: "left", end_edge: "left", rates_at: "start", rx: "sensor.a" };
ED.reverseLine(ends);
check(ends.rates_at === "end" && ends.tx === "sensor.a" && ends.rx === undefined, "reversing moves start/end rates and a single rx");

m = base();
const toPower = ED.switchLineKind(m, "b2");
check(!toPower.error && m.powerlines.length === 2 && !m.powerlines[1].rx && !valid(m), "making a power cable keeps only the power keys");
m = base();
ED.formToLine(m, "a", { ...ED.lineToForm(m.datalines[0]), end_device: undefined, end_edge: undefined, points: "150,10" });
check(!!ED.switchLineKind(m, "a").error, "an open cable cannot become a power cable");

check(ED.changedField({ a: 1, b: "x" }, { a: 1, b: "xy" }) === "b", "changedField names the one field that changed");
check(ED.changedField({ a: 1, b: "x" }, { a: 2, b: "xy" }) === null, "changedField gives nothing when several fields change");
check(ED.changedField({ a: [1, 2] }, { a: [1, 2] }) === null, "changedField compares values");

// drawers
{
  const fields = (config, id) => fieldKeys(ED.itemSchema("chip", config, ED.findItem(config, id).item));
  const dc = (id) => ({ type: "chip", id, icon: "mdi:docker" });
  const cfg = () => ({
    items: [
      { type: "drawer", id: "dr", at: [0, 0], icon: "mdi:docker", grid: [1, 3], items: [dc("c1"), dc("c2")] },
      { type: "group", id: "g", at: [0, 0], items: [{ ...dc("gc"), at: [0, 0] }] },
    ],
  });
  const a = cfg();
  const added = ED.addItem(a, "chip", "dr", [0, 0]);
  const chip = ED.findItem(a, added.id).item;
  check(!added.error && chip.at === undefined && chip.size === undefined && !valid(a), "a chip added to a drawer has no at or size", JSON.stringify(chip));
  check(/is full \(1 × 3\)/.test(ED.addItem(a, "chip", "dr", [0, 0]).error || ""), "adding to a full drawer grid says the grid is full");
  check(/is full/.test(ED.duplicateItem(a, "c1").error || ""), "duplicating in a full drawer grid says the grid is full");
  const b = cfg();
  const fresh = ED.addItem(b, "drawer", null, [5, 5]);
  const seeded = ED.findItem(b, fresh.id).item.items;
  check(seeded.length === 1 && seeded[0].at === undefined && seeded[0].size === undefined && !valid(b), "a new drawer gets one chip without at or size");
  const one = { items: [{ type: "drawer", id: "dr", at: [0, 0], icon: "mdi:docker", items: [dc("c1")] }] };
  check(/needs at least one chip/.test(ED.removeItem(one, "c1").error || "") && one.items[0].items.length === 1, "removing a drawer's last chip is refused");
  const c = cfg();
  const f = fields(c, "c1");
  check(
    !f.includes("at_x") && !f.includes("size") && fields(c, "gc").includes("at_x") && fields(c, "gc").includes("size"),
    "drawer chips have no at or size fields",
  );
  const form = ED.itemToForm(ED.findItem(c, "dr").item);
  check(form.grid_rows === 1 && form.grid_cols === 3 && form.grid === undefined, "itemToForm splits grid into rows and columns", JSON.stringify(form));
  ED.formToItem(c, "dr", { ...form, grid_rows: 2, grid_cols: 2 });
  check(JSON.stringify(ED.findItem(c, "dr").item.grid) === "[2,2]", "formToItem writes grid from rows and columns");
  check(/rows and columns/.test(ED.formToItem(c, "dr", { ...form, grid_rows: 2, grid_cols: "" }).error || ""), "a half-filled grid is refused");
  ED.formToItem(c, "dr", { ...form, grid_rows: "", grid_cols: "" });
  check(ED.findItem(c, "dr").item.grid === undefined, "clearing rows and columns removes grid");
  check(
    ED.formToItem(c, "c1", ED.itemToForm(ED.findItem(c, "c1").item)) === true && ED.findItem(c, "c1").item.at === undefined,
    "saving a drawer chip's form adds no at",
  );
}

// drawer chips in the editor: resize, drag and nudge
{
  const cfg = {
    items: [
      { type: "drawer", id: "dr", at: [0, 0], icon: "mdi:docker", items: [{ type: "chip", id: "c1", icon: "mdi:docker" }] },
      { type: "group", id: "g", at: [0, 0], items: [{ type: "chip", id: "gc", at: [0, 0], icon: "mdi:docker" }] },
    ],
  };
  const item = (id) => ED.findItem(cfg, id).item;
  check(!ED.canResize(cfg, item("c1")) && ED.canResize(cfg, item("gc")), "drawer chips get no resize handle, other chips do");
  check(ED.dragMode(cfg, item("c1")) === "placed" && ED.dragMode(cfg, item("gc")) === "move", "dragging a drawer chip only explains, other chips move");
  const nudged = ED.nudgeItem(cfg, "c1", 1, 0);
  check(nudged.error === ED.PLACED && item("c1").at === undefined, "arrow keys on a drawer chip explain why it does not move");
  check(ED.nudgeItem(cfg, "gc", 1, 0) === true && JSON.stringify(item("gc").at) === "[1,0]", "arrow keys still move other chips");
}
{
  const attr = { entity: "sensor.c", attribute: "memory_percentage" };
  const cfg = { items: [{ type: "chip", id: "c", at: [0, 0], icon: "mdi:docker", ram_entity: attr }] };
  ED.formToItem(cfg, "c", clone(ED.itemToForm(cfg.items[0])));
  check(same(cfg.items[0].ram_entity, attr), "ram_entity from an attribute survives the form");
  check(!!selectorOf(ED.itemSchema("chip", cfg, cfg.items[0]), "ram_entity").object, "ram_entity from an attribute is edited as an object");
}
{
  const labelOf = (type) => ED.itemSchema(type, { items: [] }).find((f) => f.name === "icon")?.label ?? ED.LABELS.icon;
  check(/or none/.test(labelOf("badge")) && !/none/.test(labelOf("chip")) && !/none/.test(labelOf("drawer")), "only the badge icon field offers none");
}

{
  const drag = { mode: "placed" };
  check(
    ED.placedMove(drag) === ED.PLACED && ED.placedMove(drag) === null && ED.placedMove(drag) === null,
    "dragging a drawer chip explains once, not on every move",
  );
}
{
  const cfg = {
    items: [{
      type: "drawer",
      id: "dr",
      at: [0, 0],
      icon: "mdi:docker",
      grid: [1, 3],
      items: [{ type: "chip", id: "a", icon: "mdi:a" }, { type: "chip", id: "b", icon: "mdi:b" }, { type: "chip", id: "c", icon: "mdi:c" }],
    }],
  };
  const form = ED.itemToForm(cfg.items[0]);
  const result = ED.formToItem(cfg, "dr", { ...form, grid_rows: 1, grid_cols: 2 });
  check(/3 chips do not fit in 1 × 2/.test(result?.error ?? ""), "shrinking a drawer grid below its chips is refused with a clear message");
  check(
    ED.formToItem(cfg, "dr", { ...form, grid_rows: 1, grid_cols: 3 }) === true && same(cfg.items[0].grid, [1, 3]),
    "a drawer grid exactly as big as its chips is accepted",
  );
  check(ED.rolledInNote("c1", "dr").includes("'c1' is in 'dr'"), "a chip picked inside a closed drawer names its drawer");
}
{
  const cfg = { items: [] };
  const form = ED.cardToForm(cfg);
  const result = ED.formToCard(cfg, { ...form, toggles_at_x: 10, toggles_at_y: 10 });
  check(/needs at least one switch/.test(result?.error ?? ""), "a switches panel position without any switch is refused with a clear message");
  const ok = ED.formToCard({ items: [] }, { ...form, gauge_toggle: true, toggles_at_x: 10, toggles_at_y: 10 });
  check(ok === true, "a switches panel position with the gauges switch is accepted");
}

// lifecycle of the editor element, on stubbed DOM nodes
{
  const stub = () => {
    const props = {};
    const proxy = new Proxy(function () {}, {
      get(_, key) {
        if (key === Symbol.iterator) return function* () {};
        if (key === Symbol.toPrimitive) return () => "";
        if (key === "then") return undefined;
        if (!(key in props)) props[key] = stub();
        return props[key];
      },
      set(_, key, value) {
        props[key] = value;
        return true;
      },
      apply: () => stub(),
    });
    return proxy;
  };
  const saved = { raf: globalThis.requestAnimationFrame, caf: globalThis.cancelAnimationFrame, RO: globalThis.ResizeObserver, doc: document.createElement };
  const frames = new Map();
  let next = 0;
  const log = [];
  globalThis.requestAnimationFrame = (f) => (frames.set(++next, f), next);
  globalThis.cancelAnimationFrame = (id) => frames.delete(id);
  globalThis.ResizeObserver = class {
    observe() {
      log.push("observe");
    }
    disconnect() {
      log.push("disconnect");
    }
  };
  document.createElement = () => stub();
  for (const target of [window, document]) Object.assign(target, { addEventListener() {}, removeEventListener() {} });
  const ed = new ED.HaHomelabMapEditor();
  ed.attachShadow = () => (ed.shadowRoot = stub());
  ed.setConfig({ items: [{ type: "device", id: "nas", at: [0, 0], size: [40, 20] }] });
  ed.connectedCallback();
  const pending = frames.size;
  ed.disconnectedCallback();
  check(pending > 0 && frames.size === 0, "disconnecting the editor cancels its pending frames", `${pending} ${frames.size}`);
  ed.connectedCallback();
  ed.disconnectedCallback();
  check(log.join(",") === "observe,observe,disconnect,observe,disconnect", "the editor's resize observer follows connect and disconnect", log.join(","));

  globalThis.restoreDom = () => {
    Object.assign(globalThis, { requestAnimationFrame: saved.raf, cancelAnimationFrame: saved.caf, ResizeObserver: saved.RO });
    document.createElement = saved.doc;
  };
}

globalThis.finished = (async () => {
  const warnings = [];
  const warn = console.warn;
  console.warn = (message) => warnings.push(message);
  const saved = { whenDefined: customElements.whenDefined, setTimeout: globalThis.setTimeout, clearTimeout: globalThis.clearTimeout };
  Object.assign(customElements, { whenDefined: () => new Promise(() => {}) });
  Object.assign(globalThis, { setTimeout: (f) => (f(), 1), clearTimeout() {} });
  const quiet = new ED.HaHomelabMapEditor();
  quiet.connectedCallback();
  await drainMicrotasks();
  check(
    warnings.length === 1 && /ha-form, ha-entity-picker not defined/.test(warnings[0]),
    "form controls that never get defined are reported",
    warnings.join(" | "),
  );
  window.loadCardHelpers = () => Promise.reject(new Error("gone"));
  const a = new ED.HaHomelabMapEditor();
  const b = new ED.HaHomelabMapEditor();
  a.connectedCallback();
  b.connectedCallback();
  await drainMicrotasks();
  console.warn = warn;
  delete window.loadCardHelpers;
  Object.assign(customElements, { whenDefined: saved.whenDefined });
  Object.assign(globalThis, { setTimeout: saved.setTimeout, clearTimeout: saved.clearTimeout });
  for (const el of [quiet, a, b]) el.disconnectedCallback();
  restoreDom();
  check(warnings.length === 1, "a failed form load warns only once", warnings.join(" | "));
  print(failed ? `FAILED ${failed}` : "ALL PASSED");
})();
