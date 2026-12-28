// The Claude room: a warm office. Artifacts (a chart, a solar system, a 3D graph) can pop up from
// the laptops, boards can open over the table (claudeboards.js), and connector logos can fly in.
// Logo sheets: public/claude.svg and public/connectors.svg (6 x 4 tiles).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createClaudeBoards } from './claudeboards.js';
import { canvasTexture, seeded } from './textures.js';

// where the 24 connector tiles float: [x, y]
const row = (y, xs) => xs.map((x, i) => [x, y + (i % 2 ? 0.05 : -0.05)]);
const PLACES = [
  ...row(5.55, [-5.7, -4.55, -3.4, 3.4, 4.55, 5.7]),
  ...row(4.5, [-6.1, -4.95, -3.8, -2.65, -1.5, 1.5, 2.65, 3.8, 4.95, 6.1]),
  ...row(3.5, [-5.8, -4.6, -3.4, -2.2, -1, 0.2, 1.4, 2.6]),
];
const DESKS = [-2.9, -0.37, 2.16]; // clear of Smark's bubble
const TITLES = ['Live chart', 'Solar system', '3D graph'];
const { sin, cos, PI } = Math;

export function createClaudeRoom({ logo, connectors, pictures }) {
  const root = new THREE.Group();
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.65, ...o });
  const M = {
    wall: std('#f6d8cf', { emissive: '#f6d8cf', emissiveIntensity: 0.2 }),
    ceiling: std('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.45 }),
    floor: std('#e6cdb4', { roughness: 0.35 }),
    rug: std('#f7efe6', { roughness: 0.95 }),
    wood: std('#c98f62', { roughness: 0.5 }),
    cream: std('#fffaf2'),
    ink: std('#3a3532', { roughness: 0.45 }),
    clay: std('#d97757'),
    leaf: std('#5da653', { roughness: 0.9, side: THREE.DoubleSide }),
    blue: std('#7fa6c9'),
    sand: std('#efc277'),
    light: new THREE.MeshBasicMaterial({ color: '#fff6e6', toneMapped: false }),
  };
  const bins = new Map();
  const put = (g, m, x = 0, y = 0, z = 0) => {
    g = g.index ? g.toNonIndexed() : g;
    bins.set(m, [...(bins.get(m) ?? []), g.translate(x, y, z)]);
  };
  const box = (w, h, d, m, x, y, z) => put(new THREE.BoxGeometry(w, h, d), m, x, y, z);
  const rbox = (w, h, d, r, m, x, y, z) => put(new RoundedBoxGeometry(w, h, d, 3, r), m, x, y, z);
  const rod = (r0, r1, h, m, x, y, z) => put(new THREE.CylinderGeometry(r0, r1, h, 24), m, x, y, z);
  const flat = (map) => new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false });

  /* room */
  const SIDE = 7.4;
  const HEIGHT = 7.35;
  put(new THREE.PlaneGeometry(SIDE * 2, 16).rotateX(-PI / 2), M.floor, 0, 0, 3);
  put(new THREE.PlaneGeometry(SIDE * 2, HEIGHT), M.wall, 0, HEIGHT / 2, -5);
  put(new THREE.PlaneGeometry(SIDE * 2, 16).rotateX(PI / 2), M.ceiling, 0, HEIGHT, 3);
  for (const s of [-1, 1]) put(new THREE.PlaneGeometry(16, HEIGHT).rotateY(-s * PI / 2), M.wall, s * SIDE, HEIGHT / 2, 3);
  for (const x of [-4.5, -1.5, 1.5, 4.5]) box(0.2, 0.05, 9, M.light, x, HEIGHT - 0.03, 0.5);
  rbox(9.4, 0.03, 3.4, 0.015, M.rug, 0, 0.015, -1.9);

  /* bookcase along the back wall */
  const r = seeded(41);
  for (const y of [0.06, 0.92, 1.78]) box(13.4, 0.08, 0.6, M.wood, 0, y, -4.68);
  for (let i = 0; i <= 8; i++) box(0.08, 1.8, 0.6, M.wood, -6.66 + i * 1.665, 0.92, -4.68);
  for (const y of [0.1, 0.96]) {
    for (let x = -6.5; x < 6.4;) {
      const w = 0.09 + r() * 0.09;
      const h = 0.45 + r() * 0.24;
      const past = (x + 6.66) % 1.665;
      if (past > 0.1 && past + w < 1.6 && r() > 0.13) box(w * 0.94, h, 0.38, [M.clay, M.cream, M.blue, M.sand, M.ink][Math.floor(r() * 5)], x + w / 2, y + h / 2, -4.62);
      x += w;
    }
  }

  /* plants */
  const plant = (x, y, z, s) => {
    rod(0.24 * s, 0.18 * s, 0.4 * s, M.clay, x, y + 0.2 * s, z);
    for (let i = 0; i < 11; i++) {
      const leaf = new THREE.SphereGeometry(1, 10, 8).scale(0.075 * s, 0.42 * s, 0.018 * s).translate(0, 0.42 * s, 0);
      put(leaf.rotateX(0.2 + (i % 4) * 0.2).rotateY(i * 2.4), M.leaf, x, y + 0.36 * s, z);
    }
  };
  plant(-6.3, 0, -3.3, 1.7);
  plant(6.3, 0, -3.3, 1.7);
  for (const x of [-4.4, -1.4, 1.4, 4.4]) plant(x, 1.82, -4.65, 0.75);

  /* work table with laptops, chairs behind it */
  const TOP = 0.86;
  const Z = -2.3;
  rbox(8, 0.1, 1.15, 0.04, M.wood, 0, TOP - 0.05, Z);
  for (const x of [-3.75, 3.75]) for (const z of [-0.42, 0.42]) box(0.1, TOP - 0.1, 0.1, M.ink, x, (TOP - 0.1) / 2, Z + z);
  const spark = flat(canvasTexture(384, 256, (g, w, h) => {
    g.fillStyle = '#fdf4ee';
    g.fillRect(0, 0, w, h);
    g.drawImage(logo, 0, 20, 344, 344, 112, 48, 160, 160);
  }));
  for (const x of DESKS) {
    rbox(0.86, 0.035, 0.56, 0.015, M.ink, x, TOP + 0.02, Z + 0.12);
    put(new RoundedBoxGeometry(0.86, 0.56, 0.03, 3, 0.012).rotateX(-0.2), M.ink, x, TOP + 0.3, Z - 0.22);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.79, 0.49), spark);
    screen.position.set(x, TOP + 0.305, Z - 0.2);
    screen.rotation.x = -0.2;
    root.add(screen);
    rbox(0.62, 0.75, 0.1, 0.05, M.clay, x, 1.0, Z - 1.05); // chair
    rbox(0.62, 0.1, 0.55, 0.04, M.clay, x, 0.5, Z - 0.8);
    rod(0.04, 0.04, 0.5, M.ink, x, 0.25, Z - 0.8);
  }
  for (const [x, m] of [[-1.75, M.cream], [1.05, M.clay], [3.6, M.blue]]) {
    rod(0.075, 0.065, 0.17, m, x, TOP + 0.085, Z + 0.2);
    put(new THREE.TorusGeometry(0.05, 0.014, 8, 18), m, x + 0.085, TOP + 0.09, Z + 0.2);
  }
  [[M.blue, 0], [M.sand, 0.07], [M.clay, 0.14]].forEach(([m, y], i) => rbox(0.5 - i * 0.05, 0.065, 0.34, 0.015, m, -1.3, TOP + 0.035 + y, Z - 0.1));
  rod(0.13, 0.15, 0.03, M.ink, 1.45, TOP + 0.015, Z - 0.2); // desk lamp
  rod(0.016, 0.016, 0.55, M.ink, 1.45, TOP + 0.28, Z - 0.2);
  rod(0.08, 0.19, 0.2, M.sand, 1.45, TOP + 0.6, Z - 0.2);

  for (const [mat, geos] of bins) {
    const mesh = new THREE.Mesh(mergeGeometries(geos), mat);
    mesh.receiveShadow = true;
    mesh.castShadow = ![M.wall, M.floor, M.ceiling, M.light, M.rug].includes(mat);
    root.add(mesh);
  }

  /* logos */
  const picture = (image) => flat(canvasTexture(image.width, image.height, (g) => g.drawImage(image, 0, 0)));
  const title = new THREE.Mesh(new THREE.PlaneGeometry(4.75, (4.75 * logo.height) / logo.width), picture(logo));
  root.add(title);
  const sheet = picture(connectors);
  const tiles = PLACES.map(([x, y], i) => {
    const geo = new THREE.PlaneGeometry(0.82, 0.82);
    const uv = geo.attributes.uv;
    for (let k = 0; k < 4; k++) uv.setXY(k, ((i % 6) + uv.getX(k)) / 6, (3 - Math.floor(i / 6) + uv.getY(k)) / 4);
    const tile = new THREE.Mesh(geo, sheet);
    tile.position.set(x, y, -3.2);
    root.add(tile);
    return tile;
  });

  /* artifacts: a window above each laptop with something live in front of it */
  const windows = DESKS.map((x, i) => {
    const group = new THREE.Group();
    group.position.x = x;
    const frame = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.68), flat(canvasTexture(920, 672, (g, w, h) => {
      g.fillStyle = '#2b2725';
      g.beginPath();
      g.roundRect(0, 0, w, h, 44);
      g.fill();
      ['#ec6a5e', '#f4bf4f', '#61c554'].forEach((c, k) => {
        g.fillStyle = c;
        g.beginPath();
        g.arc(56 + k * 46, 54, 15, 0, 2 * PI);
        g.fill();
      });
      g.fillStyle = '#fff';
      g.font = '600 50px Outfit, sans-serif';
      g.textAlign = 'center';
      g.fillText(TITLES[i], w / 2, 72);
    })));
    group.add(frame);
    root.add(group);
    return group;
  });
  const solid = (color) => std(color, { roughness: 0.4, emissive: color, emissiveIntensity: 0.25 });
  const add = (parent, geo, mat, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  // 1: chart whose bars keep changing
  const barGeo = new RoundedBoxGeometry(0.22, 1, 0.22, 3, 0.04).translate(0, 0.5, 0);
  const bars = ['#f3b49b', '#eb9676', '#d97757', '#efc277', '#7fa6c9'].map((c, i) => add(windows[0], barGeo, solid(c), -0.72 + i * 0.36, -0.66, 0.2));
  // 2: planets on their orbits
  const system = new THREE.Group();
  system.position.set(0, -0.12, 0.35);
  system.rotation.x = 0.5;
  windows[1].add(system);
  add(system, new THREE.SphereGeometry(0.17, 24, 16), new THREE.MeshBasicMaterial({ color: '#ffc04d', toneMapped: false }));
  const orbit = new THREE.MeshBasicMaterial({ color: '#8d837c' });
  const planets = [[0.34, 0.05, '#e8a07f', 1.9], [0.53, 0.075, '#7fb4e6', 1.25], [0.74, 0.065, '#e2694f', 0.85], [0.97, 0.11, '#efc277', 0.5]].map(([d, size, c, speed]) => {
    add(system, new THREE.TorusGeometry(d, 0.005, 6, 64).rotateX(PI / 2), orbit);
    return { d, speed, mesh: add(system, new THREE.SphereGeometry(size, 20, 14), solid(c)) };
  });
  // 3: a rippling surface z = sin(r)
  const N = 13;
  const graph = new THREE.InstancedMesh(new THREE.BoxGeometry(0.085, 1, 0.085), std('#ffffff', { roughness: 0.4 }), N * N);
  graph.frustumCulled = false;
  graph.position.set(0, -0.4, 0.55);
  graph.rotation.set(0.45, 0.6, 0);
  windows[2].add(graph);
  const low = new THREE.Color('#5b8fc4');
  const high = new THREE.Color('#ff9a6b');
  const tint = new THREE.Color();
  const dummy = new THREE.Object3D();

  const boards = createClaudeBoards(pictures);
  root.add(boards.root);

  // show: 0 (no artifacts) to 1 (all three windows open); tools: the same for the connector tiles;
  // up and topic: the board over the table
  function update(time, { show, tools, up, topic }) {
    boards.update(time, up, topic);
    title.position.set(0, 5.45 + 0.07 * sin(time * 1.1), -2);
    title.rotation.set(0, 0.06 * sin(time * 0.6), 0.01 * sin(time * 0.8));
    tiles.forEach((tile, i) => {
      const t = time + i * 1.9;
      const k = THREE.MathUtils.clamp(tools * 2.2 - i * 0.05, 0, 1);
      tile.visible = k > 0;
      tile.scale.setScalar(Math.max(0.001, 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2)); // overshoots a little
      tile.position.y = PLACES[i][1] + 0.05 * sin(t * 1.2);
      tile.rotation.set(0, 0.22 * sin(t * 0.7), 0.05 * sin(t * 0.9));
    });
    windows.forEach((w, i) => {
      const open = THREE.MathUtils.clamp(show * 1.8 - i * 0.4, 0, 1);
      const k = open * open * (3 - 2 * open);
      w.visible = k > 0;
      w.scale.setScalar(Math.max(k, 0.001));
      w.position.y = 1.2 + 0.98 * k + 0.03 * sin(time * 1.3 + i * 2);
      w.position.z = Z + 0.1;
    });
    if (!show) return;
    bars.forEach((b, i) => { b.scale.y = 0.3 + 0.17 * i + 0.14 * sin(time * 1.6 + i * 1.3); });
    for (const { d, speed, mesh } of planets) mesh.position.set(d * cos(time * speed + d * 9), 0, d * sin(time * speed + d * 9));
    for (let i = 0; i < N * N; i++) {
      const x = (i % N) - (N - 1) / 2;
      const z = Math.floor(i / N) - (N - 1) / 2;
      const wave = 0.5 + 0.5 * sin(Math.hypot(x, z) * 0.95 - time * 2.2);
      const h = 0.08 + 0.42 * wave;
      dummy.position.set(x * 0.095, h / 2, z * 0.095);
      dummy.scale.set(1, h, 1);
      dummy.updateMatrix();
      graph.setMatrixAt(i, dummy.matrix);
      graph.setColorAt(i, tint.lerpColors(low, high, wave));
    }
    graph.instanceMatrix.needsUpdate = true;
    graph.instanceColor.needsUpdate = true;
  }
  update(0, { show: 1, tools: 1, up: 1, topic: 0 });
  return { root, update };
}
