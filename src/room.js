import * as THREE from 'three';
import { mesh, box, group, cushion, rod, turned, panel, leafGeometry, batchParts } from './model-parts.js';
import { linenTexture, oakGrain, parquetTexture, printTexture, rugTexture, seededRandom, shadowTexture } from './surfaces.js';

const standard = (color, options = {}) => new THREE.MeshStandardMaterial({ color, roughness: .84, ...options });

function materials() {
  const grain = oakGrain();
  const weave = linenTexture();
  return {
    oak: standard('#c4a17a', { map: grain }), walnut: standard('#976a4a', { map: grain }),
    darkWood: standard('#755438', { map: grain }), trim: standard('#e1d6bd'),
    rear: standard('#e2d9c6'), side: standard('#acb8a9'), sill: standard('#ccb391', { map: grain }),
    seat: standard('#c37d60', { map: weave }), sofa: standard('#ba7054', { map: weave }),
    stripe: standard('#f2ebd9', { map: linenTexture(true) }), olive: standard('#798268', { map: weave }),
    ivory: standard('#e3dbc7', { map: weave }), clay: standard('#b97957'), ceramic: standard('#e6ddc9', { roughness: .43 }),
    brass: standard('#a98b57', { metalness: .32, roughness: .45 }), metal: standard('#47483f'),
    soil: standard('#514437'), paper: standard('#e6dcc6'),
    covers: ['#687865', '#a45e45', '#c9b286', '#66777a'].map(c => standard(c)),
    planter: standard('#d4c6a7'), leaves: ['#556b4d', '#6c8057', '#829064', '#50694f'].map(c => standard(c, { side: THREE.DoubleSide })),
    stem: standard('#77835a'), vein: standard('#9aa179'),
    contact: new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, opacity: .40, toneMapped: false }),
  };
}

function contact(parent, m, x, z, w, d, y = .005) {
  const shadow = panel(parent, m.contact, w, d, x, y, z);
  shadow.rotation.x = -Math.PI / 2;
  shadow.receiveShadow = false;
  return shadow;
}

function book(parent, m, x, y, z, w, h, d, cover, angle = 0) {
  const volume = group(parent, '书', x, y, z);
  volume.rotation.y = angle;
  box(volume, m.paper, w - .012, h * .77, d - .012, 0, h / 2, 0);
  for (const level of [h * .06, h * .94]) box(volume, cover, w, h * .12, d, 0, level, 0);
  box(volume, cover, .009, h, d, -w / 2 + .0045, h / 2, 0);
}

function framedPrint(parent, m, x, y, w, h, botanical) {
  const frame = group(parent, '装饰画', x, y, .073);
  box(frame, m.walnut, w, h, .035, 0, 0, 0, .008);
  box(frame, m.paper, w - .038, h - .038, .009, 0, 0, .018);
  panel(frame, standard('#ffffff', { map: printTexture(botanical) }), w - .135, h - .15, 0, 0, .024);
}

function architecture(root, m) {
  const floor = group(root, '拼花橡木地板');
  box(floor, m.darkWood, 4.80, .055, 4.00, 0, -.162, 0, .017);
  box(floor, m.oak, 4.89, .16, 4.09, 0, -.08, 0, .014);
  panel(floor, standard('#fffaf4', { map: parquetTexture() }), 4.8, 4.0, 0, .001, 0).rotation.x = -Math.PI / 2;
  const rear = group(root, '画廊墙', 0, 0, -2);
  box(rear, m.rear, 4.89, 2.52, .10, 0, 1.26, 0);
  box(rear, m.trim, 4.89, .046, .116, 0, 2.526, 0, .008);
  box(rear, m.trim, 4.81, .105, .032, 0, .053, .063, .004);
  framedPrint(rear, m, -.44, 1.71, .76, .95, false);
  framedPrint(rear, m, .42, 1.69, .58, .76, true);

  // Construct the window wall around an actual opening so light can pass through it.
  const side = group(root, '窗墙', -2.4, 0, 0);
  side.rotation.y = Math.PI / 2;
  const left = -1.29, right = 1.12, bottom = .86, top = 2.22, center = (left + right) / 2;
  const opening = right - left;
  box(side, m.side, 4.0, bottom, .10, 0, bottom / 2, 0);
  box(side, m.side, 4.0, 2.52 - top, .10, 0, (2.52 + top) / 2, 0);
  box(side, m.side, left + 2, top - bottom, .10, (left - 2) / 2, (top + bottom) / 2, 0);
  box(side, m.side, 2 - right, top - bottom, .10, (right + 2) / 2, (top + bottom) / 2, 0);
  box(side, m.trim, 4.03, .046, .116, 0, 2.526, 0, .008);
  box(side, m.trim, 4.0, .105, .032, 0, .053, .062, .004);

  const glass = new THREE.MeshBasicMaterial({ color: '#dbe8df', transparent: true, opacity: .46, depthWrite: false });
  const pane = panel(side, glass, opening, top - bottom, center, (bottom + top) / 2, -.025);
  pane.receiveShadow = false;
  for (const x of [left, right]) box(side, m.sill, .068, top - bottom + .10, .135, x, (top + bottom) / 2, .022, .006);
  for (const y of [bottom, top]) box(side, m.sill, opening + .075, .072, .14, center, y, .025, .006);
  for (const x of [left + opening / 3, right - opening / 3]) box(side, m.trim, .034, top - bottom, .06, x, (top + bottom) / 2, .03);
  box(side, m.trim, opening, .031, .062, center, 1.55, .03);
  box(side, m.sill, opening + .21, .065, .25, center, bottom - .035, .064, .012);
  // A short, gathered blind leaves most of the window open.
  for (let i = 0; i < 5; i++) {
    const slat = box(side, m.oak, opening - .064, .012, .086, center, top - .05 - i * .049, .09);
    slat.rotation.x = .22;
  }
  for (const x of [left + .2, right - .2]) rod(side, m.trim, [x, top - .27, .09], [x, top, .09], .004);
  book(side, m, .70, bottom, .096, .30, .033, .15, m.covers[0], -.07);
  book(side, m, .70, bottom + .033, .097, .26, .029, .145, m.covers[2], .035);
  return { rear, side };
}

function sofa(root, m) {
  const s = group(root, '双人布艺沙发', -.02, 0, -1.32);
  contact(s, m, 0, 0, 2.98, 1.25);
  for (const x of [-1.11, 1.11]) for (const z of [-.31, .31]) {
    rod(s, m.darkWood, [x * 1.025, .012, z * 1.07], [x, .25, z], .037, .048);
  }
  box(s, m.walnut, 2.52, .084, .82, 0, .205, 0, .025);
  box(s, m.sofa, 2.60, .225, .92, 0, .333, .01, .082);
  box(s, m.sofa, 2.55, .62, .21, 0, .64, -.35, .09).rotation.x = -.09;
  for (const x of [-1.18, 1.18]) {
    cushion(s, m.sofa, .24, .455, .95, x, .51, 0, .35);
  }
  for (const x of [-.535, .535]) {
    cushion(s, m.seat, 1.065, .19, .73, x, .47, .105, .35);
    cushion(s, m.seat, 1.065, .48, .21, x, .749, -.226, .42).rotation.x = -.15;
  }
  const striped = cushion(s, m.stripe, .445, .435, .155, -.78, .70, .025);
  striped.rotation.set(-.19, .17, .19);
  const moss = cushion(s, m.olive, .43, .41, .17, .81, .69, .035);
  moss.rotation.set(-.24, -.17, -.23);
}

function rug(root, m) {
  const r = group(root, '平织地毯', -.02, 0, .46);
  box(r, m.paper, 3.24, .021, 2.17, 0, .015, 0, .01);
  panel(r, standard('#fffdf6', { map: rugTexture() }), 3.23, 2.16, 0, .027, 0).rotation.x = -Math.PI / 2;
  for (const side of [-1, 1]) for (let i = 0; i < 63; i++) {
    const z = -1.045 + i * .0337;
    box(r, m.ivory, .065 + Math.sin(i * 7) * .012, .006, .011, side * 1.635, .008, z);
  }
}

function coffeeTable(root, m) {
  const t = group(root, '胡桃木茶几', -.10, 0, .31);
  t.rotation.y = -.12;
  contact(t, m, 0, 0, 1.67, .96, .029);
  for (const [x, z] of [[-.47, .13], [.39, .19], [.12, -.23]]) {
    rod(t, m.walnut, [x * 1.08, .03, z * 1.16], [x, .355, z], .047, .072, 18);
  }
  const shape = new THREE.Shape();
  shape.moveTo(-.72, .02);
  shape.bezierCurveTo(-.72, .31, -.33, .405, .05, .365);
  shape.bezierCurveTo(.44, .335, .75, .20, .72, -.04);
  shape.bezierCurveTo(.70, -.30, .43, -.38, .11, -.35);
  shape.bezierCurveTo(-.24, -.32, -.71, -.27, -.72, .02);
  const top = new THREE.ExtrudeGeometry(shape, { depth: .043, bevelEnabled: true, bevelThickness: .011, bevelSize: .011, bevelSegments: 3, curveSegments: 16 });
  mesh(t, top, m.walnut, 0, .365, 0).rotation.x = -Math.PI / 2;
  book(t, m, -.27, .420, -.04, .37, .033, .25, m.covers[0], -.14);
  book(t, m, -.25, .453, -.032, .30, .021, .21, m.covers[2], -.07);
  const mug = group(t, '咖啡杯', .33, .420, .095);
  turned(mug, m.ceramic, [[0,0],[.047,0],[.059,.015],[.068,.096],[.064,.102],[.057,.098],[.052,.03],[0,.025]], 0, 0, 0, 32);
  turned(mug, m.darkWood, [[0,0],[.058,0],[.058,.002],[0,.002]], 0, .081, 0, 32);
  const handle = mesh(mug, new THREE.TorusGeometry(.032, .009, 8, 26), m.ceramic, .065, .056, 0);
  handle.scale.y = 1.16;
}

function loungeChair(root, m) {
  const c = group(root, '橡木扶手椅', 1.67, 0, .67);
  c.rotation.y = -1.20;
  contact(c, m, 0, 0, 1.12, 1.12, .03);
  for (const x of [-.39, .39]) {
    rod(c, m.walnut, [x * 1.08, .005, .39], [x, .57, .27], .026, .036);
    rod(c, m.walnut, [x * 1.07, .005, -.37], [x, .83, -.32], .027, .032);
    rod(c, m.oak, [x, .33, .34], [x, .31, -.36], .042);
    box(c, m.oak, .077, .058, .77, x, .58, -.005, .026).rotation.x = .06;
  }
  box(c, m.walnut, .77, .08, .69, 0, .33, 0, .025);
  for (const [height, depth] of [[.51, -.315], [.74, -.35]]) {
    box(c, m.oak, .79, .076, .048, 0, height, depth, .019).rotation.x = -.16;
  }
  cushion(c, m.ivory, .72, .17, .69, 0, .419, .024, .46);
  cushion(c, m.ivory, .70, .43, .15, 0, .64, -.245, .46).rotation.x = -.20;
}

function floorLamp(root, m) {
  const l = group(root, '纸灯罩落地灯', -1.77, 0, -1.36);
  contact(l, m, 0, 0, .65, .65);
  turned(l, m.walnut, [[0,0],[.21,0],[.225,.022],[.22,.046],[.15,.064],[.055,.081],[0,.081]], 0, 0, 0);
  rod(l, m.brass, [0,.064,0], [0,1.47,0], .021, .016);
  const fabric = standard('#efe1bc', { emissive: '#c79a5c', emissiveIntensity: .12, side: THREE.DoubleSide });
  const profile = [[.115, 0], [.20,.042], [.26,.12], [.288,.23], [.277,.34], [.226,.45], [.16,.515], [.10,.54]];
  turned(l, fabric, profile, 0, 1.22, 0, 56);
  const rib = standard('#c6b18c');
  for (let i = 0; i < profile.length - 1; i++) {
    const [r, h] = profile[i], [nextR, nextH] = profile[i + 1];
    for (const fraction of [0, .5]) {
      const radius = r + (nextR - r) * fraction;
      const ring = mesh(l, new THREE.TorusGeometry(radius + .001, .0026, 5, 48), rib, 0, 1.22 + h + (nextH - h) * fraction, 0);
      ring.rotation.x = Math.PI / 2;
    }
  }
  turned(l, m.brass, [[.105,0],[.108,.014],[.098,.02]], 0, 1.747, 0);
}

function cabinet(root, m) {
  const c = group(root, '边柜', 1.79, 0, -1.55);
  contact(c, m, 0, 0, .98, .73);
  for (const x of [-.30, .30]) for (const z of [-.18, .18]) rod(c, m.walnut, [x,.008,z], [x,.19,z], .025, .032);
  box(c, m.walnut, .80, .45, .49, 0, .39, 0, .019);
  box(c, m.oak, .84, .045, .52, 0, .62, 0, .014);
  for (let i = 0; i < 25; i++) box(c, m.oak, .017, .398, .017, -.356 + i * .0297, .39, .248, .006);
  book(c, m, -.15, .643, .025, .33, .038, .21, m.covers[1], -.08);
  book(c, m, -.15, .681, .025, .28, .028, .195, m.covers[2], .06);
  turned(c, m.olive, [[0,0],[.075,0],[.095,.055],[.10,.12],[.077,.18],[.047,.20],[.043,.27],[.032,.27],[.032,.205]], .20, .644, -.015);
}

function plant(root, m) {
  const p = group(root, '窗边绿植', -1.68, 0, .90);
  contact(p, m, 0, 0, .86, .82);
  turned(p, m.clay, [[0,0],[.242,0],[.255,.018],[.248,.039],[.23,.044]], 0, .006, 0);
  turned(p, m.planter, [[0,0],[.176,0],[.199,.04],[.241,.38],[.247,.414],[.243,.436],[.22,.44],[.213,.408],[.207,.35]], 0, .032, 0);
  turned(p, m.soil, [[0,0],[.214,0],[.214,.005],[0,.006]], 0, .435, 0);
  const leaf = leafGeometry();
  const random = seededRandom(118);
  for (let i = 0; i < 19; i++) {
    const angle = i * 2.399 + random() * .28;
    const height = .56 + (i % 7) * .106 + random() * .08;
    const spread = .08 + random() * .23;
    const x = Math.sin(angle) * spread, z = Math.cos(angle) * spread;
    rod(p, m.stem, [x * .18, .438, z * .18], [x, height, z], .007, .004, 7);
    const holder = group(p, '叶', x, height, z);
    holder.rotation.order = 'YXZ';
    holder.rotation.set(.55 + random() * .88, angle, (random() - .5) * .30);
    holder.scale.setScalar(.34 + random() * .25);
    mesh(holder, leaf, m.leaves[i % m.leaves.length]);
    const vein = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0,.015,.005), new THREE.Vector3(0,.47,.57), new THREE.Vector3(0,.96,-.045));
    mesh(holder, new THREE.TubeGeometry(vein, 9, .004, 4, false), m.vein);
  }
}

export function createRoom() {
  const root = new THREE.Group();
  const m = materials();
  const walls = architecture(root, m);
  rug(root, m);
  sofa(root, m);
  coffeeTable(root, m);
  loungeChair(root, m);
  floorLamp(root, m);
  cabinet(root, m);
  plant(root, m);
  root.children.forEach(batchParts);
  return { root, ...walls };
}
