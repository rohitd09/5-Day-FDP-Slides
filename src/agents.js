// Ten little agents at their computers, one for each Gemini Notebook tool, with
// the tool's logo on the monitor and floating above. Icons redrawn from
// reference/gemini-notebook-tools.png on a 32 x 32 grid.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTexture } from './textures.js';

const BLUE = '#7aa7ff';
const PINK = '#ff6fb5';
const YELLOW = '#f2dc6a';
const box = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;
const bar = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;
const star = (x, y, r = 4.6) => `M${x} ${y - r}Q${x + r * 0.2} ${y - r * 0.2} ${x + r} ${y}Q${x + r * 0.2} ${y + r * 0.2} ${x} ${y + r}Q${x - r * 0.2} ${y + r * 0.2} ${x - r} ${y}Q${x - r * 0.2} ${y - r * 0.2} ${x} ${y - r}z`;

// `at` is where the logo floats: [x, y]
const TOOLS = [
  { name: 'Audio Overview', color: BLUE, at: [-5.2, 5.6], line: 'M9 13v9M13.8 10.5v14.5M18.5 15.5v4.5', fill: star(22, 9.5) },
  { name: 'Slide Deck', color: PINK, at: [5.2, 5.6], line: box(7, 9, 17.6, 14, 1.5) + box(11, 13, 9.6, 6, 0.6) },
  { name: 'Video Overview', color: '#3ddc97', at: [-5.2, 4.5], line: `${box(8, 9, 13, 13.6, 4)}M23.8 12.8v6` },
  { name: 'Mind Map', color: '#a98bff', at: [-3.05, 4.55], line: `${box(7, 13, 5, 6, 2.2)}${box(19.5, 8, 5, 5.6, 2.2)}${box(19.5, 18.2, 5, 5.6, 2.2)}M12 16h3.5M19.5 10.8h-1a3 3 0 0 0-3 3v4.2a3 3 0 0 0 3 3h1` },
  { name: 'Reports', color: PINK, at: [3.05, 4.55], line: 'M16 8h-3a5 5 0 0 0-5 5v6a5 5 0 0 0 5 5h6a5 5 0 0 0 5-5v-3M11.2 12h.6M11.2 15.8h.6M11.2 19.6h.6M15 12h2M15 15.8h4.6M15 19.6h4.6', fill: star(22.5, 9.5) },
  { name: 'Flashcards', color: YELLOW, at: [5.2, 4.5], line: `${box(11, 8, 13.6, 11, 3.5)}M14.8 11.9h6M14.8 15h3.4M7.6 14.6l1.8 7.1a2.6 2.6 0 0 0 3.2 1.9l6.2-1.7` },
  { name: 'Quiz', color: '#45d6ea', at: [-5, 3.46], line: `${box(11.3, 7, 13.2, 13.8, 3.5)}M7 11.2v9a4.5 4.5 0 0 0 4.5 4.5h9M15.4 11.8a2.6 2.6 0 1 1 3.9 2.2c-1 .6-1.5 1-1.5 1.9M17.8 18v.1` },
  { name: 'Infographic', color: YELLOW, at: [-2.85, 3.5], fill: [[8.8, 8.8, 3.2], [8.8, 12.8, 10], [13.9, 11.5, 3.4], [13.9, 15.7, 7.1], [19, 14, 3.6], [19, 18.4, 4.4]].map(([x, y, h]) => bar(x, y, 4, h)).join('') },
  { name: 'Sites', color: BLUE, at: [-0.43, 3.46], line: `${box(8, 8, 15.6, 15.6, 4.5)}M11.4 15.8h8.8M14.2 15.8v4.6` },
  { name: 'Comics', color: PINK, at: [2, 3.5], line: 'M15.8 11.4C13.6 9.5 11.4 8.7 9.6 8.8a1.8 1.8 0 0 0-1.8 1.8v9.4a1.8 1.8 0 0 0 2 1.8c2.2-.2 4 .3 6 2zl3.6-3.4a.9.9 0 0 1 1.5.7v9.7l-5.1 5.4M23.3 9.2c1 .2 1.5.8 1.5 1.6v9a1.8 1.8 0 0 1-2 1.8c-1.4 0-2.6.2-3.8.8' },
];

function drawIcon(g, { color, line, fill }, x, y, size) {
  g.save();
  g.translate(x, y);
  g.scale(size / 32, size / 32);
  g.strokeStyle = g.fillStyle = color;
  g.lineWidth = 2;
  g.lineCap = g.lineJoin = 'round';
  if (line) g.stroke(new Path2D(line));
  if (fill) g.fill(new Path2D(fill));
  g.restore();
}

const labelTexture = (tool) => canvasTexture(860, 200, (g, w, h) => {
  g.fillStyle = '#1b1b1d';
  g.beginPath();
  g.roundRect(2, 2, w - 4, h - 4, 70);
  g.fill();
  drawIcon(g, tool, 18, 10, 180);
  g.fillStyle = '#fff';
  g.font = '500 80px "Google Sans", sans-serif';
  g.textBaseline = 'middle';
  g.fillText(tool.name, 206, h / 2 + 6);
});

const monitorTexture = (tool) => canvasTexture(320, 208, (g, w, h) => {
  g.fillStyle = '#1b1b1d';
  g.fillRect(0, 0, w, h);
  drawIcon(g, tool, 60, 4, 200);
});

const DECK = 1.15; // height of the platform the back row sits on

export function createAgents() {
  const root = new THREE.Group();
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.45, ...o });
  const white = std('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.08 });
  const dark = std('#26272b');
  const rbox = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 3, r);
  const mesh = (parent, geo, mat, x = 0, y = 0, z = 0, cast = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const flat = (texture, transparent = false) => new THREE.MeshBasicMaterial({ map: texture, transparent, toneMapped: false });

  // everything that never moves is merged into one mesh per material
  const still = new Map([[white, []], [dark, []]]);
  const put = (mat, geo, x, y, z) => still.get(mat).push((geo.index ? geo.toNonIndexed() : geo).translate(x, y, z));
  put(white, new THREE.BoxGeometry(14.8, DECK, 1.95), 0, DECK / 2, -4.02);
  put(dark, new THREE.BoxGeometry(14.8, 0.07, 2), 0, DECK - 0.02, -4.02);

  const shell = mergeGeometries([rbox(0.5, 0.42, 0.42, 0.17), new THREE.CylinderGeometry(0.016, 0.016, 0.14, 8).toNonIndexed().translate(0, 0.27, 0)]);
  const visor = rbox(0.4, 0.26, 0.1, 0.05);
  const eyes = mergeGeometries([-1, 1].map((s) => new THREE.CapsuleGeometry(0.028, 0.035, 4, 10).translate(s * 0.085, 0, 0.225))
    .concat([-1, 1].map((s) => new THREE.CylinderGeometry(0.075, 0.075, 0.05, 20).rotateZ(Math.PI / 2).translate(s * 0.265, 0, 0)))
    .concat(new THREE.SphereGeometry(0.045, 14, 10).translate(0, 0.35, 0)));
  const arm = new THREE.CapsuleGeometry(0.06, 0.3, 4, 10).rotateX(Math.PI / 2 - 0.45).translate(0, -0.08, 0.17);
  const plate = new THREE.PlaneGeometry(1.98, 0.46);
  const screen = new THREE.PlaneGeometry(0.72, 0.468);

  const agents = TOOLS.map((tool, i) => {
    const back = i < 5;
    const seat = i % 5;
    const x = back ? (seat - 2) * 1.75 - 0.15 : (seat - 2) * 1.52; // back row clears Smark's bubble
    const y = back ? DECK : 0;
    const z = back ? -3.62 : -1.75; // desk
    const accent = std(tool.color, { emissive: tool.color, emissiveIntensity: 0.35 });

    put(white, rbox(1.36, 0.07, 0.62, 0.03), x, y + 0.75, z);
    for (const s of [-1, 1]) put(dark, new THREE.BoxGeometry(0.06, 0.74, 0.5), x + s * 0.6, y + 0.37, z);
    put(dark, rbox(0.8, 0.54, 0.05, 0.02), x, y + 1.17, z + 0.08);
    put(dark, new THREE.CylinderGeometry(0.03, 0.03, 0.16, 10), x, y + 0.86, z + 0.06);
    put(dark, new THREE.CylinderGeometry(0.14, 0.14, 0.02, 20), x, y + 0.795, z + 0.06);
    put(white, rbox(0.46, 0.62, 0.34, 0.14), x, y + 1.0, z - 0.52); // body
    mesh(root, screen, flat(monitorTexture(tool)), x, y + 1.17, z + 0.107, false);
    mesh(root, new THREE.BoxGeometry(1.3, 0.05, 0.02), accent, x, y + 0.68, z + 0.3, false);

    const head = new THREE.Group();
    head.position.set(x, y + 1.63, z - 0.5);
    root.add(head);
    mesh(head, shell, white);
    mesh(head, visor, dark, 0, 0, 0.175, false);
    mesh(head, eyes, accent, 0, 0, 0, false);
    const arms = [-1, 1].map((s) => mesh(root, arm, accent, x + s * 0.32, y + 1.12, z - 0.5));
    const logo = mesh(root, plate, flat(labelTexture(tool), true), tool.at[0], tool.at[1], -3.2, false);
    return { head, arms, logo, at: tool.at, phase: i * 1.7 };
  });
  for (const [mat, geos] of still) mesh(root, mergeGeometries(geos), mat);

  function update(time) {
    for (const { head, arms, logo, at, phase } of agents) {
      const t = time + phase;
      head.rotation.set(0.1 + 0.05 * Math.sin(t * 1.7), 0.28 * Math.sin(t * 0.5), 0.05 * Math.sin(t * 0.9));
      arms.forEach((a, k) => { a.rotation.x = 0.13 * Math.sin(t * 11 + k * 2.2) * (0.6 + 0.4 * Math.sin(t * 0.8)); }); // typing
      logo.position.y = at[1] + 0.06 * Math.sin(t * 0.9);
      logo.rotation.z = 0.02 * Math.sin(t * 0.7);
    }
  }
  return { root, update };
}
