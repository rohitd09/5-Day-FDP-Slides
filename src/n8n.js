// The n8n room: the walls are n8n's dotted canvas, a workflow floats over it and
// runs all the time, and a conveyor belt below turns plain parcels into finished ones.
// Node looks follow reference/n8n-workflow-1.png and n8n-workflow-2.png.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTexture } from './textures.js';

const { PI, sin, abs, max } = Math;
const PINK = '#ffb9ca';
const INK = '#141414';
const GREEN = '#1f9d68';

// logo of n8n.io, drawn in a 240 x 48 box
const SYMBOL = 'M24 48C26.25 48 27 47.25 27 45V39C27 30 30 27 39 27H45C54 27 57 30 57 39V45C57 47.25 57.75 48 60 48C62.25 48 63 47.25 63 45V39C63 30 66 27 75 27H81C90 27 93 30 93 39V45C93 47.25 93.75 48 96 48C98.25 48 99 47.25 99 45V39C99 30 102 27 111 27H117C119.25 27 120 26.25 120 24C120 21.75 119.25 21 117 21H111C102 21 99 18 99 9V3C99 0.75 98.25 0 96 0C93.75 0 93 0.75 93 3V9C93 18 90 21 81 21H75C66 21 63 18 63 9V3C63 0.75 62.25 0 60 0C57.75 0 57 0.75 57 3V9C57 18 54 21 45 21H39C30 21 27 18 27 9V3C27 0.75 26.25 0 24 0C21.75 0 21 0.75 21 3V9C21 18 18 21 9 21H3C0.75 21 0 21.75 0 24C0 26.25 0.75 27 3 27H9C18 27 21 30 21 39V45C21 47.25 21.75 48 24 48Z';
const WORDMARK = 'M42 42.75C49.875 42.75 55.125 38.5781 55.125 32.2969C55.125 27.8906 52.7812 24.6562 48.6562 23.0625C52.0781 21.5625 54 18.75 54 15.0469C54 9.1875 49.2188 5.25 42 5.25C34.7812 5.25 30 9.1875 30 15.0469C30 18.75 31.9219 21.5625 35.3438 23.0625C31.2188 24.6562 28.875 27.8906 28.875 32.2969C28.875 38.5781 34.125 42.75 42 42.75ZM0 42H6V30.1406C6 23.3438 8.76562 21.0938 12.8438 21.0938C16.3594 21.0938 18 22.7344 18 27.6094V42H24V25.5C24 19.5 20.8125 15.75 14.4844 15.75C10.3125 15.75 7.5 17.4844 5.8125 20.4375V16.5H0V42ZM42 37.5C37.8281 37.5 35.25 35.2969 35.25 31.6406C35.25 27.9844 37.8281 25.7812 42 25.7812C46.1719 25.7812 48.75 27.9844 48.75 31.6406C48.75 35.2969 46.1719 37.5 42 37.5ZM42 20.8125C38.3906 20.8125 36 18.75 36 15.6562C36 12.5625 38.3906 10.5 42 10.5C45.6094 10.5 48 12.5625 48 15.6562C48 18.75 45.6094 20.8125 42 20.8125ZM60 42H66V30.1406C66 23.3438 68.7656 21.0938 72.8438 21.0938C76.3594 21.0938 78 22.7344 78 27.6094V42H84V25.5C84 19.5 80.8125 15.75 74.4844 15.75C70.3125 15.75 67.5 17.4844 65.8125 20.4375V16.5H60V42Z';

// icons in a 32 x 32 box: [colour, filled path, stroked path, letter]
const ICONS = {
  at: ['#2b12d6', , , '@'],
  list: ['#ff6d5a', 'M3 5h5v5H3zM3 13.500h5v5H3zM3 22h5v5H3zM12 6h17v3H12zM12 14.500h17v3H12zM12 23h17v3H12z'],
  pencil: ['#1a12f5', 'M4 28l1.600-7.400L19.400 6.800l5.800 5.800L11.400 26.400zM20.900 5.300l1.700-1.700a2 2 0 0 1 2.800 0l3 3a2 2 0 0 1 0 2.800l-1.700 1.700z'],
  pause: ['#7b3040', 'M16 2a14 14 0 1 0 0 28a14 14 0 1 0 0-28zM11 10h3.600v12H11zM17.400 10H21v12h-3.600z'],
  signpost: ['#2f7a12', 'M14.600 2h2.800v28h-2.800zM6 5h17l4 3.300-4 3.300H6zM26 14.500H9l-4 3.300 4 3.300h17z'],
  scissors: ['#2b2f77', , 'M11.500 11.500 27 25M11.500 20.500 27 7M8 5a4 4 0 1 0 0 8a4 4 0 1 0 0-8zM8 19a4 4 0 1 0 0 8a4 4 0 1 0 0-8z'],
  code: ['#ff9a1f', , 'M9.500 9l-7 7 7 7M22.500 9l7 7-7 7M18.500 6l-5 20'],
  grid: ['#0f7a53', 'M3 4h12v11H3zM17 4h12v11H17zM3 17h12v11H3zM17 17h12v11H17z'],
  inbox: ['#45a81c', 'M8 6h16l5 11v7a2.500 2.500 0 0 1-2.500 2.500h-21A2.500 2.500 0 0 1 3 24v-7zM10 9.500 6.700 17H11l2 3.500h6l2-3.500h4.300L22 9.500z'],
  play: ['#12d60c', 'M7 3l21 13L7 29z'],
  arrow: ['#9a9a9a', 'M4 13.800h15l-6-6 3.200-3.200L27.500 16 16.200 27.400 13 24.200l6-6H4z'],
};

// [name, icon, x, y]
const NODES = [
  ['Start', 'play', -5.88, 5.7], ['IMAP Email', 'inbox', -4.65, 5.7], ['Set', 'pencil', -3.3, 5.7],
  ['HTTP Request', 'at', -5.88, 4.42], ['Item Lists', 'list', -4.65, 4.42], ['HTML Extract', 'scissors', -3.3, 4.42],
  ['Split In Batches', 'grid', -1.6, 3.35], ['Code', 'code', 0, 3.35], ['Wait', 'pause', 1.6, 3.35],
  ['IF', 'signpost', 3.2, 5.05],
  ['Update request', 'at', 4.65, 5.7], ['Increment', 'pencil', 5.88, 5.7],
  ['Create request', 'at', 4.65, 4.42], ['NoOp', 'arrow', 5.88, 4.42],
];
// [from, to, height of the output on the node]
const WIRES = [[0, 1], [1, 2], [2, 6], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10, 0.13], [9, 12, -0.13], [10, 11], [12, 13]];
const SIZE = 0.86;
const DEPTH = -3.2;

const PX = 320; // pixels per unit on a node
const nodeTexture = ([name, icon]) => canvasTexture(480, 400, (g) => {
  const box = SIZE * PX;
  const x = 240 - box / 2;
  const y = 10;
  g.fillStyle = '#6f7480'; // input and output
  if (icon !== 'play') g.fillRect(x - 14, y + box / 2 - 26, 22, 52);
  for (const dy of icon === 'signpost' ? [-42, 42] : [0]) {
    g.beginPath();
    g.arc(x + box, y + box / 2 + dy, 23, 0, 2 * PI);
    g.fill();
  }
  g.fillStyle = '#fff';
  g.strokeStyle = GREEN;
  g.lineWidth = 7;
  g.beginPath();
  g.roundRect(x, y, box, box, 26);
  g.fill();
  g.stroke();
  const [color, fill, line, letter] = ICONS[icon];
  g.save();
  g.translate(240 - 68, y + box / 2 - 72);
  g.scale(4.25, 4.25);
  g.fillStyle = g.strokeStyle = color;
  g.lineWidth = 3;
  if (fill) g.fill(new Path2D(fill), 'evenodd');
  if (line) g.stroke(new Path2D(line));
  if (letter) {
    g.font = '700 33px Outfit, sans-serif';
    g.textAlign = 'center';
    g.fillText(letter, 16, 25);
  }
  g.restore();
  g.lineWidth = 10; // done
  g.stroke(new Path2D(`M${x + box - 62} ${y + box - 36}l13 13 25-28`));
  g.fillStyle = '#2b2b2b';
  g.font = '600 50px Outfit, sans-serif';
  g.textAlign = 'center';
  g.fillText(name, 240, y + box + 62);
});

export function createN8nRoom() {
  const root = new THREE.Group();
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
  const flat = (o) => new THREE.MeshBasicMaterial({ toneMapped: false, ...o });
  const dots = (rx, ry) => { // the dotted canvas of the n8n editor
    const map = canvasTexture(128, 128, (g) => {
      g.fillStyle = '#fafafa';
      g.fillRect(0, 0, 128, 128);
      g.fillStyle = '#c3c3ca';
      g.beginPath();
      g.arc(64, 64, 9, 0, 2 * PI);
      g.fill();
    }, { repeat: [rx, ry] });
    return std('#ffffff', { map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.22 });
  };
  const M = {
    pink: std(PINK, { emissive: PINK, emissiveIntensity: 0.15 }),
    floor: std('#ffc9d6', { roughness: 0.3, emissive: PINK, emissiveIntensity: 0.12 }),
    white: std('#ffffff'),
    grey: std('#d9d9dc'),
    ink: std('#26262a', { roughness: 0.45 }),
    leaf: std('#5da653', { roughness: 0.9 }),
    light: flat({ color: '#ffffff' }),
  };
  const bins = new Map();
  const put = (g, m, x = 0, y = 0, z = 0) => {
    g = g.index ? g.toNonIndexed() : g;
    bins.set(m, [...(bins.get(m) ?? []), g.translate(x, y, z)]);
  };
  const rbox = (w, h, d, r, m, x, y, z) => put(new RoundedBoxGeometry(w, h, d, 3, r), m, x, y, z);
  const rod = (r0, r1, h, m, x, y, z) => put(new THREE.CylinderGeometry(r0, r1, h, 24), m, x, y, z);
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = root) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };

  /* room */
  const SIDE = 7.4;
  const HEIGHT = 7.35;
  put(new THREE.PlaneGeometry(SIDE * 2, 16).rotateX(-PI / 2), M.floor, 0, 0, 3);
  put(new THREE.PlaneGeometry(SIDE * 2, 16).rotateX(PI / 2), std('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.4 }), 0, HEIGHT, 3);
  add(new THREE.PlaneGeometry(SIDE * 2, HEIGHT), dots(37, 18.4), 0, HEIGHT / 2, -5).receiveShadow = true;
  for (const s of [-1, 1]) put(new THREE.PlaneGeometry(16, HEIGHT).rotateY(-s * PI / 2), M.pink, s * SIDE, HEIGHT / 2, 3);
  for (const x of [-4.5, -1.5, 1.5, 4.5]) rbox(0.2, 0.05, 9, 0.02, M.light, x, HEIGHT - 0.03, 0.5);

  /* conveyor belt with the machine in the middle */
  const BELT = 0.95;
  const Z = -2.5;
  rbox(SIDE * 2, 0.16, 0.95, 0.05, M.ink, 0, BELT - 0.08, Z);
  for (const z of [-0.5, 0.5]) rbox(SIDE * 2, 0.2, 0.08, 0.03, M.white, 0, BELT - 0.06, Z + z);
  for (const x of [-6, -3.9, 3.9, 6]) for (const z of [-0.35, 0.35]) rbox(0.13, BELT - 0.1, 0.13, 0.03, M.grey, x, (BELT - 0.1) / 2, Z + z);
  for (const s of [-1, 1]) { // hatches the parcels come and go through
    rbox(0.24, 1.2, 1.5, 0.05, M.white, s * (SIDE - 0.1), BELT + 0.45, Z);
  }
  rbox(2.6, 2.1, 1.7, 0.16, M.pink, 0, 1.05, Z);
  rbox(2.75, 0.12, 1.85, 0.05, M.white, 0, 2.1, Z);
  rbox(2.75, 0.14, 1.85, 0.05, M.ink, 0, 0.07, Z);
  for (const s of [-1, 1]) rbox(0.14, 0.95, 1.2, 0.05, M.ink, s * 1.3, BELT + 0.36, Z);
  add(new THREE.PlaneGeometry(2, 1.0), flat({ transparent: true, map: canvasTexture(800, 400, (g, w, h) => {
    g.fillStyle = INK;
    g.beginPath();
    g.roundRect(0, 0, w, h, 60);
    g.fill();
    g.translate(100, 80);
    g.scale(5, 5);
    g.fillStyle = PINK;
    g.fill(new Path2D(SYMBOL));
  }) }), 0, 1.25, Z + 0.87);
  const lamps = [0, 1, 2].map((i) => add(new THREE.SphereGeometry(0.065, 16, 12), flat({ color: GREEN }), -0.3 + i * 0.3, 0.5, Z + 0.85));

  /* parcels waiting at the sides, plants */
  const card = std('#d9b48a');
  for (const [x, y, s] of [[-6.5, 0, 0.62], [-5.75, 0, 0.5], [-6.45, 0.62, 0.45]]) rbox(s, s, s, 0.03, card, x, y + s / 2, -1.2);
  for (const [x, y, s] of [[6.5, 0, 0.62], [5.75, 0, 0.5], [6.45, 0.62, 0.45]]) rbox(s, s, s, 0.03, M.white, x, y + s / 2, -1.2);
  for (const x of [-2.4, 2.4]) {
    rod(0.27, 0.2, 0.5, M.white, x, 0.25, -4.2);
    for (let i = 0; i < 11; i++) {
      const leaf = new THREE.SphereGeometry(1, 10, 8).scale(0.13, 0.85, 0.03).translate(0, 0.85, 0);
      put(leaf.rotateX(0.12 + (i % 4) * 0.16).rotateY(i * 2.4), M.leaf, x, 0.45, -4.2);
    }
  }

  for (const [mat, geos] of bins) {
    const mesh = add(mergeGeometries(geos), mat);
    mesh.receiveShadow = true;
    mesh.castShadow = [M.ink, M.white, M.grey, M.leaf, card].includes(mat);
  }

  /* parcels on the belt: cardboard goes in, pink with a tick comes out */
  const tick = flat({ transparent: true, map: canvasTexture(128, 128, (g) => {
    g.fillStyle = GREEN;
    g.beginPath();
    g.arc(64, 64, 60, 0, 2 * PI);
    g.fill();
    g.strokeStyle = '#fff';
    g.lineWidth = 15;
    g.lineCap = g.lineJoin = 'round';
    g.stroke(new Path2D('M36 66l20 20 38-42'));
  }) });
  const cube = new RoundedBoxGeometry(0.52, 0.52, 0.52, 3, 0.04);
  const COUNT = 10;
  const parcels = Array.from({ length: COUNT }, () => {
    const raw = add(cube, card, 0, BELT + 0.26, Z);
    const done = add(cube, M.pink, 0, BELT + 0.26, Z);
    raw.castShadow = done.castShadow = true;
    add(new THREE.PlaneGeometry(0.32, 0.32), tick, 0, 0, 0.265, done);
    return { raw, done };
  });

  /* logo */
  const title = add(new THREE.PlaneGeometry(4.3, 0.86), flat({ transparent: true, map: canvasTexture(1920, 384, (g) => {
    g.scale(8, 8);
    g.fillStyle = INK;
    g.fill(new Path2D(SYMBOL));
    g.translate(156, 0);
    g.fill(new Path2D(WORDMARK));
  }) }));

  /* floating workflow */
  const slab = new RoundedBoxGeometry(SIZE, SIZE, 0.12, 3, 0.05);
  const card3 = new THREE.PlaneGeometry(480 / PX, 400 / PX).translate(0, (10 + (SIZE * PX) / 2 - 200) / PX, 0.065);
  const nodes = NODES.map((node) => {
    const group = new THREE.Group();
    add(slab, M.white, 0, 0, 0, group);
    add(card3, flat({ map: nodeTexture(node), transparent: true }), 0, 0, 0, group);
    root.add(group);
    return group;
  });
  const STEPS = 28;
  const index = [];
  for (let i = 0; i < STEPS; i++) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
  const line = flat({ color: '#6fd1a7', side: THREE.DoubleSide });
  const wires = WIRES.map(([from, to, out = 0]) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((STEPS + 1) * 6), 3));
    geo.setIndex(index);
    add(geo, line).frustumCulled = false;
    const curve = new THREE.CubicBezierCurve3(...Array.from({ length: 4 }, () => new THREE.Vector3()));
    const pulse = add(new THREE.CircleGeometry(0.075, 20), flat({ color: GREEN }));
    return { from, to, out, geo, curve, pulse };
  });
  const p = new THREE.Vector3();
  const t = new THREE.Vector3();

  function update(time) {
    title.position.set(0, 5.55 + 0.06 * sin(time * 1.1), -2);
    title.rotation.y = 0.05 * sin(time * 0.6);
    nodes.forEach((n, i) => {
      const [, , x, y] = NODES[i];
      const a = time + i * 1.7;
      n.position.set(x, y + 0.06 * sin(a * 1.1), DEPTH);
      n.rotation.set(0, 0.1 * sin(a * 0.7), 0.02 * sin(a * 0.9));
    });
    wires.forEach(({ from, to, out, geo, curve, pulse }, k) => {
      const a = nodes[from].position;
      const b = nodes[to].position;
      const x0 = a.x + SIZE / 2 + 0.05;
      const x1 = b.x - SIZE / 2;
      const bend = abs(a.y + out - b.y) < 0.3 ? (x1 - x0) / 3 : max(0.45, (x1 - x0) / 2);
      curve.v0.set(x0, a.y + out, DEPTH - 0.02);
      curve.v1.set(x0 + bend, a.y + out, DEPTH - 0.02);
      curve.v2.set(x1 - bend, b.y, DEPTH - 0.02);
      curve.v3.set(x1, b.y, DEPTH - 0.02);
      const pos = geo.attributes.position;
      for (let i = 0; i <= STEPS; i++) {
        curve.getPoint(i / STEPS, p);
        curve.getTangent(i / STEPS, t).multiplyScalar(0.02);
        pos.setXYZ(i * 2, p.x - t.y, p.y + t.x, p.z);
        pos.setXYZ(i * 2 + 1, p.x + t.y, p.y - t.x, p.z);
      }
      pos.needsUpdate = true;
      curve.getPoint((time * 0.55 + k * 0.37) % 1, pulse.position);
      pulse.position.z += 0.03;
    });
    const gap = (2 * SIDE) / COUNT;
    parcels.forEach(({ raw, done }, i) => {
      const x = ((time * 0.7 + i * gap) % (2 * SIDE)) - SIDE;
      raw.position.x = done.position.x = x;
      raw.visible = x < 0;
      done.visible = x >= 0;
    });
    lamps.forEach((l, i) => l.scale.setScalar(0.75 + 0.35 * max(0, sin(time * 3 - i * 1.1))));
  }
  update(0);
  return { root, update };
}
