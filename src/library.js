// The library: people search the shelves, ask the librarian or work through papers and computers.
// `future` (0 to 1) raises a scanner from the floor to the ceiling; everything below it is already
// the research lab, where the same people experiment and AI agents search, draw and write for them.
// Logos: public/elicit.svg, consensus.svg (mark only) and paperpal.webp.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTexture, seeded } from './textures.js';

const { PI, sin, cos, max, min, floor } = Math;
const smooth = THREE.MathUtils.smoothstep;
const lerp = THREE.MathUtils.lerp;
const mod = THREE.MathUtils.euclideanModulo;
const CYAN = '#38e1ff';
const PINK = '#ff7ac6';
const LIME = '#b6f36a';
const INK = '#0b1730';

const SIDE = 7.4;
const HEIGHT = 7.35;
const TOP = 0.95; // desks
const COUNTER = 1.12;

const write = (g, text, x, y, size, color = '#fff', align = 'left', weight = 600) => {
  g.fillStyle = color;
  g.font = `${weight} ${size}px Outfit, sans-serif`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(text, x, y + size * 0.05);
};
const round = (g, color, x, y, w, h, r) => {
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};

/* pictures for the library */
const shelfTexture = (rows) => canvasTexture(2048, 660, (g, w, h) => {
  const random = seeded(7);
  const colors = ['#8c3b32', '#2f5d62', '#c08a3e', '#3f4f7a', '#6b7f4a', '#a8593a', '#5a3d5c', '#d3b98a', '#3b3a3d', '#7f2f45'];
  g.fillStyle = '#3a2417';
  g.fillRect(0, 0, w, h);
  const step = h / rows;
  for (let r = 0; r < rows; r++) {
    const base = (r + 1) * step;
    for (let x = 6; x < w - 20;) {
      const wide = 11 + random() * 15;
      const tall = step * (0.62 + 0.24 * random());
      if (random() < 0.05) { x += 18 + random() * 26; continue; } // a gap
      g.fillStyle = colors[floor(random() * colors.length)];
      g.fillRect(x, base - tall, wide - 1.5, tall);
      g.fillStyle = 'rgba(255,240,205,.55)';
      g.fillRect(x + 2, base - tall * 0.8, wide - 5.5, 4);
      g.fillRect(x + 2, base - tall * 0.3, wide - 5.5, 3);
      x += wide;
    }
  }
});
const paperTexture = () => canvasTexture(128, 170, (g, w, h) => {
  g.fillStyle = '#fffdf6';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#8a8478';
  g.fillRect(16, 16, 70, 9);
  g.fillStyle = '#c5bfb1';
  for (let y = 38; y < h - 14; y += 11) g.fillRect(16, y, 96 - (y % 3) * 14, 5);
});
const resultsTexture = () => canvasTexture(720, 460, (g, w, h) => {
  g.fillStyle = '#fff';
  g.fillRect(0, 0, w, h);
  round(g, '#eceef2', 28, 26, w - 56, 74, 37);
  write(g, 'solar cells', 64, 63, 42, '#33363d');
  write(g, '2,41,000 results', 32, 140, 38, '#b3261e', 'left', 700);
  for (let i = 0; i < 4; i++) {
    round(g, '#3d63c9', 32, 180 + i * 62, 470 - (i % 2) * 90, 17, 8);
    round(g, '#c9ccd4', 32, 206 + i * 62, 620 - (i % 3) * 70, 11, 5);
  }
  write(g, 'Page 1 of 24,100', w - 32, 432, 34, '#6b6f78', 'right');
});
const signTexture = () => canvasTexture(1024, 230, (g, w, h) => {
  round(g, '#c9a35a', 0, 0, w, h, 34);
  round(g, '#1f3d33', 12, 12, w - 24, h - 24, 26);
  g.letterSpacing = '26px';
  write(g, 'LIBRARY', w / 2 + 13, h / 2, 132, '#f3dca6', 'center', 700);
});
const smallSign = (a, b) => canvasTexture(512, 256, (g, w, h) => {
  round(g, '#f7efdc', 0, 0, w, h, 26);
  write(g, a, w / 2, b ? 92 : h / 2, 78, '#1f3d33', 'center', 700);
  if (b) write(g, b, w / 2, 178, 54, '#6d5a3a', 'center');
});
const clockTexture = () => canvasTexture(256, 256, (g, w) => {
  g.translate(w / 2, w / 2);
  g.fillStyle = '#5a3a22';
  g.beginPath(); g.arc(0, 0, 126, 0, 2 * PI); g.fill();
  g.fillStyle = '#fffaf0';
  g.beginPath(); g.arc(0, 0, 108, 0, 2 * PI); g.fill();
  g.fillStyle = '#33291f';
  for (let i = 0; i < 12; i++) { g.rotate(PI / 6); g.fillRect(-4, -100, 8, i % 3 === 2 ? 24 : 13); }
});
const askTexture = () => canvasTexture(256, 256, (g) => {
  g.fillStyle = '#fff';
  g.beginPath(); g.arc(128, 112, 100, 0, 2 * PI); g.fill();
  g.beginPath(); g.moveTo(90, 195); g.lineTo(150, 195); g.lineTo(104, 250); g.fill();
  write(g, '?', 128, 112, 160, '#c8482f', 'center', 700);
});

/* pictures for the lab */
const labWallTexture = () => canvasTexture(2048, 1016, (g, w, h) => {
  const base = g.createLinearGradient(0, 0, 0, h);
  base.addColorStop(0, '#0a1230');
  base.addColorStop(0.6, '#12295a');
  base.addColorStop(1, '#0d4663');
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  // honeycomb
  g.strokeStyle = 'rgba(90,200,255,.13)';
  g.lineWidth = 2;
  const R = 46;
  for (let row = 0; row < 16; row++) {
    for (let col = -1; col < 27; col++) {
      const x = col * R * 1.732 + (row % 2) * R * 0.866;
      const y = row * R * 1.5;
      g.beginPath();
      for (let i = 0; i < 6; i++) g.lineTo(x + R * sin(i * PI / 3), y + R * cos(i * PI / 3));
      g.closePath();
      g.stroke();
    }
  }
  // a glow and rings behind the agents
  const glow = g.createRadialGradient(w / 2, h * 0.5, 0, w / 2, h * 0.5, 620);
  glow.addColorStop(0, 'rgba(70,190,255,.42)');
  glow.addColorStop(1, 'rgba(70,190,255,0)');
  g.fillStyle = glow;
  g.fillRect(0, 0, w, h);
  [[330, 6, []], [372, 3, [30, 18]], [420, 10, [150, 60]]].forEach(([r, line, dash]) => {
    g.strokeStyle = 'rgba(120,225,255,.5)';
    g.lineWidth = line;
    g.setLineDash(dash);
    g.beginPath(); g.arc(w / 2, h * 0.5, r, 0, 2 * PI); g.stroke();
  });
  g.setLineDash([]);
  // two wall screens
  for (const s of [0, 1]) {
    const x = s ? w - 520 : 90;
    round(g, 'rgba(6,16,42,.85)', x, 330, 430, 300, 24);
    g.strokeStyle = s ? PINK : CYAN;
    g.lineWidth = 5;
    g.stroke();
    if (s) { // a curve over bars
      for (let i = 0; i < 8; i++) round(g, 'rgba(255,122,198,.4)', x + 40 + i * 45, 590 - 24 * (i + 1), 28, 24 * (i + 1), 5);
      g.strokeStyle = LIME;
      g.lineWidth = 7;
      g.stroke(new Path2D(`M${x + 45} 560C${x + 170} 550 ${x + 230} 420 ${x + 385} 372`));
    } else { // papers that cite each other
      const dots = [[70, 90], [160, 200], [215, 70], [300, 160], [370, 70], [370, 230], [80, 230]];
      g.lineWidth = 3;
      [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [1, 6], [1, 3], [0, 2]].forEach(([a, b]) => g.stroke(new Path2D(`M${x + dots[a][0]} ${330 + dots[a][1]}L${x + dots[b][0]} ${330 + dots[b][1]}`)));
      dots.forEach(([dx, dy], i) => { g.fillStyle = [CYAN, LIME, PINK][i % 3]; g.beginPath(); g.arc(x + dx, 330 + dy, 15 + (i % 3) * 6, 0, 2 * PI); g.fill(); });
    }
  }
});
const gridTexture = () => canvasTexture(128, 128, (g, w) => {
  g.fillStyle = '#0c1a3a';
  g.fillRect(0, 0, w, w);
  g.strokeStyle = '#2fb6e6';
  g.lineWidth = 3;
  g.strokeRect(0, 0, w, w);
}, { repeat: [16, 17] });
const chipTexture = (text, color) => canvasTexture(640, 128, (g, w, h) => {
  round(g, color, 0, 0, w, h, 64);
  round(g, '#fff', 7, 7, w - 14, h - 14, 57);
  write(g, text, w / 2, h / 2, 54, INK, 'center', 700);
});
const panelTexture = (title, color) => canvasTexture(560, 440, (g, w, h) => {
  round(g, color, 0, 0, w, h, 36);
  round(g, '#0a1534', 6, 6, w - 12, h - 12, 31);
  write(g, title, 34, 54, 46, color, 'left', 700);
});
// one paper found by the search agent
const foundTexture = (text) => canvasTexture(500, 84, (g, w, h) => {
  round(g, 'rgba(56,225,255,.16)', 0, 0, w, h, 18);
  g.strokeStyle = LIME;
  g.lineWidth = 9;
  g.lineCap = g.lineJoin = 'round';
  g.stroke(new Path2D('M24 44l14 14l26-30'));
  write(g, text, 88, h / 2, 42);
});
const plaqueTexture = (logo, name) => canvasTexture(1160, 380, (g, w, h) => {
  round(g, '#fff', 0, 0, w, h, 90);
  const tall = name ? 190 : min(230, (940 * logo.height) / logo.width);
  const wide = (tall * logo.width) / logo.height;
  g.font = '700 142px Outfit, sans-serif';
  const text = name ? g.measureText(name).width + 34 : 0;
  const x = (w - wide - text) / 2;
  g.drawImage(logo, x, (h - tall) / 2, wide, tall);
  if (name) write(g, name, x + wide + 34, h / 2, 142, '#15202b', 'left', 700);
});

export const PLAQUES = [-4.55, 0, 4.55]; // where the three logos hang

export function createLibrary(logos, people, volunteers) {
  const root = new THREE.Group();
  const rbox = (w, h, d, r = 0.03) => new RoundedBoxGeometry(w, h, d, 2, r);
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const tube = (r1, r2, h, n = 20) => new THREE.CylinderGeometry(r1, r2, h, n);

  // both rooms stand in the same place; a clipping plane at the scanner decides which one shows
  const world = (normal) => {
    const plane = new THREE.Plane(new THREE.Vector3(0, normal, 0), 0);
    const group = new THREE.Group();
    root.add(group);
    const clip = { clippingPlanes: [plane], clipShadows: true };
    const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...clip, ...o });
    const flat = (o) => new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, ...clip, ...o });
    const add = (geo, mat, x = 0, y = 0, z = 0, parent = group) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      parent.add(m);
      return m;
    };
    // things that never move are merged into one mesh per material
    const still = new Map();
    const put = (mat, geo, x = 0, y = 0, z = 0, turn = 0) => {
      if (!still.has(mat)) still.set(mat, []);
      still.get(mat).push((geo.index ? geo.toNonIndexed() : geo).rotateY(turn).translate(x, y, z));
    };
    const build = () => {
      for (const [mat, geos] of still) {
        const m = add(mergeGeometries(geos), mat);
        m.castShadow = m.receiveShadow = !mat.transparent;
      }
    };
    return { plane, group, std, flat, add, put, build };
  };
  const old = world(1);
  const lab = world(-1);

  // [x, width, z, top] of the furniture; the same in both rooms, so nobody has to move
  const DESKS = [[-2.02, 1.7, -2.05, COUNTER], [1.4, 2.75, -1.85, TOP], [-5.25, 2.5, -2.1, TOP], [5.3, 2.4, -2.1, TOP]];

  /* the library */
  {
    const { std, flat, add, put, group } = old;
    const wood = std('#7a4d2e', { roughness: 0.5 });
    const dark = std('#55341f', { roughness: 0.55 });
    const wall = std('#e9dcc0', { emissive: '#e9dcc0', emissiveIntensity: 0.14 });
    add(new THREE.PlaneGeometry(SIDE * 2, HEIGHT), wall, 0, HEIGHT / 2, -5).receiveShadow = true;
    add(new THREE.PlaneGeometry(SIDE * 2, 16).rotateX(-PI / 2), std('#a8744a', { roughness: 0.45 }), 0, 0, 3).receiveShadow = true;
    add(new THREE.PlaneGeometry(SIDE * 2, 16).rotateX(PI / 2), wall, 0, HEIGHT, 3);
    const rug = add(new THREE.CircleGeometry(3.6, 60).rotateX(-PI / 2).scale(1.35, 1, 0.62), std('#7d2f34', { roughness: 0.95 }), 0, 0.012, -0.6);
    rug.receiveShadow = true;

    const ROWS = 5;
    const TALL = 4.6;
    const books = shelfTexture(ROWS);
    const shelves = std('#ffffff', { map: books, emissive: '#ffffff', emissiveMap: books, emissiveIntensity: 0.12 });
    add(new THREE.PlaneGeometry(SIDE * 2, TALL), shelves, 0, TALL / 2, -4.9).receiveShadow = true;
    for (const s of [-1, 1]) add(new THREE.PlaneGeometry(16, HEIGHT).rotateY(-s * PI / 2), wall, s * SIDE, HEIGHT / 2, 3);
    for (let r = 0; r <= ROWS; r++) put(wood, box(SIDE * 2, 0.07, 0.42), 0, (r * TALL) / ROWS + 0.02, -4.7);
    for (let i = 0; i <= 8; i++) put(wood, box(0.1, TALL, 0.44), -SIDE + (i * SIDE) / 4, TALL / 2, -4.7);
    put(dark, box(SIDE * 2, 0.16, 0.52), 0, TALL + 0.08, -4.7);

    add(new THREE.PlaneGeometry(3.5, 0.79), flat({ map: signTexture() }), 0, 5.75, -4.9);
    add(new THREE.PlaneGeometry(1.5, 0.75), flat({ map: smallSign('Silence', 'please') }), -4.4, 5.7, -4.9);
    add(new THREE.CircleGeometry(0.56, 40), flat({ map: clockTexture() }), 4.4, 5.75, -4.9);
    group.hands = [0.3, 0.42].map((length, i) => add(box(i ? 0.035 : 0.055, length, 0.02).translate(0, length / 2, 0), flat({ color: '#33291f' }), 4.4, 5.75, -4.86 + i * 0.02));

    DESKS.forEach(([x, w, z, top]) => {
      put(wood, rbox(w, 0.09, 0.95), x, top - 0.045, z);
      put(dark, box(w - 0.12, top - 0.09, 0.07), x, (top - 0.09) / 2, z + 0.38);
      for (const s of [-1, 1]) put(dark, box(0.08, top - 0.09, 0.8), x + s * (w / 2 - 0.1), (top - 0.09) / 2, z);
    });
    add(new THREE.PlaneGeometry(1.0, 0.5), flat({ map: smallSign('Ask here') }), -2.02, 0.62, DESKS[0][2] + 0.42);
    // a bell
    const brass = std('#d9ab4a', { metalness: 0.6, roughness: 0.3 });
    put(brass, new THREE.SphereGeometry(0.09, 20, 10, 0, 2 * PI, 0, PI / 2), -1.45, COUNTER, -1.8);

    // piles of papers and books
    const paper = std('#f6f0e0');
    const covers = ['#8c3b32', '#2f5d62', '#c08a3e', '#3f4f7a'].map((c) => std(c));
    const random = seeded(3);
    const pile = (x, z, n, isBook) => {
      let y = x < -1 && x > -3 ? COUNTER : TOP;
      for (let i = 0; i < n; i++) {
        const thick = isBook ? 0.07 : 0.035;
        put(isBook ? covers[(i + floor(x * 3 + 30)) % 4] : paper, box(isBook ? 0.38 : 0.34, thick - 0.006, isBook ? 0.28 : 0.42), x + 0.05 * (random() - 0.5), y + thick / 2, z + 0.04 * (random() - 0.5), 0.5 * (random() - 0.5));
        y += thick;
      }
    };
    pile(-2.62, -1.85, 5, true);
    pile(1.42, -1.75, 13); pile(2.5, -1.8, 9); pile(1.42, -2.1, 6, true); pile(0.25, -1.75, 5, true);
    pile(4.6, -1.95, 17); pile(6.36, -1.95, 11); pile(5.12, -2.0, 7, true); pile(-4.78, -1.9, 7, true);
    const sheet = std('#ffffff', { map: paperTexture(), side: THREE.DoubleSide });
    [[1.92, -1.6, 0.2], [2.16, -1.66, -0.25], [5.66, -1.8, 0.25], [5.96, -1.76, -0.15]].forEach(([x, z, turn], i) => {
      put(sheet, new THREE.PlaneGeometry(0.26, 0.35).rotateX(-PI / 2 + 0.25), x, TOP + 0.06 + i * 0.002, z, turn);
    });

    // a laptop, and a computer full of search results
    const grey = std('#c9ccd3', { roughness: 0.35, metalness: 0.3 });
    put(grey, rbox(0.62, 0.03, 0.4, 0.01), 0.8, TOP + 0.02, -1.72);
    put(grey, rbox(0.62, 0.4, 0.025, 0.01).rotateX(0.2), 0.8, TOP + 0.21, -1.49);
    put(std('#26272b'), rbox(1.32, 0.88, 0.06), -5.78, TOP + 0.62, -2.0, 0.12);
    put(grey, box(0.1, 0.3, 0.06), -5.78, TOP + 0.14, -2.06);
    put(grey, rbox(0.46, 0.03, 0.28, 0.01), -5.78, TOP + 0.015, -2.04);
    const screen = add(new THREE.PlaneGeometry(1.24, 0.79), flat({ map: resultsTexture() }), -5.776, TOP + 0.62, -1.962);
    screen.rotation.y = 0.12;

    old.build();
  }

  /* the research lab */
  const flasks = [];
  let helix;
  {
    const { std, flat, add, put } = lab;
    const wall = labWallTexture();
    const floor2 = gridTexture();
    add(new THREE.PlaneGeometry(SIDE * 2, HEIGHT), std('#ffffff', { map: wall, emissive: '#ffffff', emissiveMap: wall, emissiveIntensity: 0.75 }), 0, HEIGHT / 2, -4.99);
    add(new THREE.PlaneGeometry(SIDE * 2, 16).rotateX(-PI / 2), std('#ffffff', { map: floor2, emissive: '#ffffff', emissiveMap: floor2, emissiveIntensity: 0.5, roughness: 0.25 }), 0, 0.003, 3).receiveShadow = true;
    const side = std('#101f49', { emissive: '#101f49', emissiveIntensity: 0.6 });
    add(new THREE.PlaneGeometry(SIDE * 2, 16).rotateX(PI / 2), side, 0, HEIGHT - 0.01, 3);
    const cyan = flat({ color: CYAN });
    for (const s of [-1, 1]) {
      add(new THREE.PlaneGeometry(16, HEIGHT).rotateY(-s * PI / 2), side, s * (SIDE - 0.01), HEIGHT / 2, 3);
      for (let i = 0; i < 4; i++) put(cyan, box(0.03, HEIGHT, 0.07), s * (SIDE - 0.04), HEIGHT / 2, -4.5 + i * 2);
      put(cyan, box(0.05, HEIGHT, 0.03), s * 3.72, HEIGHT / 2, -4.96);
    }
    put(cyan, box(SIDE * 2, 0.05, 0.04), 0, 0.06, -4.95);
    for (const x of [-4.5, -1.5, 1.5, 4.5]) put(cyan, box(0.12, 0.04, 9), x, HEIGHT - 0.03, 0.5);

    const white = std('#eef4ff', { roughness: 0.3 });
    const navy = std('#16264f', { roughness: 0.35, emissive: '#16264f', emissiveIntensity: 0.4 });
    const pink = flat({ color: PINK });
    DESKS.forEach(([x, w, z, top], i) => {
      put(white, rbox(w, 0.09, 0.95), x, top - 0.045, z);
      put(navy, box(w - 0.12, top - 0.09, 0.8), x, (top - 0.09) / 2, z);
      put(i % 2 ? pink : cyan, box(w - 0.14, 0.035, 0.02), x, top - 0.2, z + 0.41);
      put(i % 2 ? pink : cyan, box(w - 0.14, 0.035, 0.02), x, 0.08, z + 0.41);
    });

    // flasks with something bubbling in them: [x, z, desk height, colour, size]
    const glass = std('#dff6ff', { transparent: true, opacity: 0.32, roughness: 0.1, depthWrite: false });
    [[0.22, -1.65, TOP, LIME, 1.1], [1.36, -1.62, TOP, PINK, 1.35], [2.55, -1.7, TOP, CYAN, 1.05], [-4.8, -1.75, TOP, PINK, 1.25], [-4.16, -1.65, TOP, LIME, 0.9], [5.2, -1.7, TOP, CYAN, 1.3], [6.36, -1.65, TOP, '#ffd45e', 1], [-2.6, -1.8, COUNTER, '#ffd45e', 0.95]].forEach(([x, z, y, color, k]) => {
      const liquid = std(color, { emissive: color, emissiveIntensity: 0.7 });
      put(liquid, tube(0.085 * k, 0.15 * k, 0.15 * k), x, y + 0.085 * k, z);
      put(glass, tube(0.05 * k, 0.17 * k, 0.29 * k), x, y + 0.15 * k, z);
      put(glass, tube(0.05 * k, 0.05 * k, 0.16 * k), x, y + 0.37 * k, z);
      flasks.push({ x, z, y: y + 0.15 * k, k, dots: [0, 1, 2].map((i) => add(new THREE.SphereGeometry(0.022 * k + 0.004 * i, 10, 8), liquid)) });
    });

    // screens of light on the desks
    const holo = (w, h, draw, x, y, z, turn) => {
      const m = add(new THREE.PlaneGeometry(w, h), flat({ map: canvasTexture(w * 400, h * 400, draw), side: THREE.DoubleSide }), x, y, z);
      m.rotation.y = turn;
    };
    holo(1.32, 0.88, (g, w, h) => {
      round(g, 'rgba(8,24,60,.88)', 0, 0, w, h, 30);
      g.strokeStyle = CYAN;
      g.lineWidth = 6;
      g.stroke();
      g.lineWidth = 9;
      g.strokeStyle = '#fff';
      const at = (i, r = 88) => [w * 0.36 + r * sin(i * PI / 3), h / 2 + r * cos(i * PI / 3)];
      for (let i = 0; i < 6; i++) g.stroke(new Path2D(`M${at(i)}L${at(i + 1)}`));
      g.stroke(new Path2D(`M${at(1)}L${at(1, 170)}M${at(4)}L${at(4, 165)}`));
      for (let i = 0; i < 6; i++) { g.fillStyle = [CYAN, PINK, LIME][i % 3]; g.beginPath(); g.arc(...at(i), 23, 0, 2 * PI); g.fill(); }
      write(g, 'Trial 3', w * 0.66, h * 0.4, 48, '#fff', 'left', 700);
      write(g, 'works!', w * 0.66, h * 0.58, 48, LIME, 'left', 700);
    }, -5.78, TOP + 0.66, -2, 0.12);

    // a turning strand of DNA
    helix = new THREE.Group();
    helix.position.set(-1.42, COUNTER, -2.05);
    helix.scale.setScalar(0.85);
    lab.group.add(helix);
    const ball = new THREE.SphereGeometry(0.05, 12, 8);
    const strands = [[], []];
    const rungs = [];
    for (let i = 0; i < 13; i++) {
      const a = i * 0.55;
      const y = 0.14 + i * 0.095;
      strands.forEach((list, k) => list.push(ball.clone().translate(0.2 * cos(a + k * PI), y, 0.2 * sin(a + k * PI))));
      rungs.push(box(0.4, 0.016, 0.016).rotateY(-a).translate(0, y, 0));
    }
    strands.forEach((list, k) => add(mergeGeometries(list), std(k ? PINK : CYAN, { emissive: k ? PINK : CYAN, emissiveIntensity: 0.6 }), 0, 0, 0, helix));
    add(mergeGeometries(rungs), white, 0, 0, 0, helix);
    lab.build();
  }

  /* AI agents: each gets an instruction from a person, then fills its panel */
  const plain = (o) => new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, ...o });
  const mesh = (parent, geo, mat, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const shellMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35, emissive: '#ffffff', emissiveIntensity: 0.12 });
  const visorMat = new THREE.MeshStandardMaterial({ color: '#1b1d26', roughness: 0.3 });
  const shell = mergeGeometries([
    rbox(0.5, 0.42, 0.42, 0.17), tube(0.016, 0.016, 0.14, 8).toNonIndexed().translate(0, 0.27, 0),
    rbox(0.36, 0.38, 0.28, 0.13).translate(0, -0.44, 0),
  ]);
  const visor = rbox(0.4, 0.26, 0.1, 0.05).translate(0, 0, 0.175);
  const face = mergeGeometries([
    ...[-1, 1].map((s) => new THREE.CapsuleGeometry(0.028, 0.035, 4, 10).translate(s * 0.085, 0, 0.225)),
    ...[-1, 1].map((s) => tube(0.075, 0.075, 0.05).rotateZ(PI / 2).translate(s * 0.265, 0, 0)),
    new THREE.SphereGeometry(0.045, 14, 10).translate(0, 0.35, 0),
    new THREE.SphereGeometry(0.1, 16, 10).scale(1, 0.4, 1).translate(0, -0.68, 0), // it floats
  ]);
  const arm = new THREE.CapsuleGeometry(0.055, 0.28, 4, 10).translate(0, -0.14, 0);

  const found = ['Review, 2025', 'Field trial', 'New method', 'Open data'];
  // [title, colour, instruction, who asks: x, y, z, the parts of the result]
  const TASKS = [
    ['Searching', CYAN, 'Find papers', [-2.1, 2.86, -1.9], (panel) => found.map((text, i) => mesh(panel, new THREE.PlaneGeometry(1.18, 0.19), plain({ map: foundTexture(text) }), 0, 0.24 - i * 0.215, 0.012))],
    ['Drawing', PINK, 'Draw the results', [0.8, 2.42, -1.7], (panel) => [0.22, 0.4, 0.34, 0.6, 0.72].map((h, i) => mesh(panel, new THREE.PlaneGeometry(0.16, h).translate(0, h / 2, 0), plain({ color: [CYAN, PINK, LIME, '#ffd45e', PINK][i] }), -0.46 + i * 0.23, -0.44, 0.012))],
    ['Writing', LIME, 'Write the report', [2.1, 2.42, -1.7], (panel) => [1.16, 1.02, 1.12, 0.94, 1.1, 0.6].map((w, i) => mesh(panel, new THREE.PlaneGeometry(w, 0.06).translate(w / 2, 0, 0), plain({ color: i ? '#dfe8ff' : LIME }), -0.58, 0.27 - i * 0.135, 0.012))],
  ];
  const agents = TASKS.map(([title, color, words, from, parts], i) => {
    const group = new THREE.Group();
    group.position.set(-1.82 + i * 2.02, 3.8, -3);
    root.add(group);
    const accent = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.6, roughness: 0.4 });
    const bot = new THREE.Group();
    bot.position.set(-0.88, -0.05, 0.25);
    group.add(bot);
    mesh(bot, shell, shellMat);
    mesh(bot, visor, visorMat);
    mesh(bot, face, accent);
    const arms = [-1, 1].map((s) => mesh(bot, arm, accent, s * 0.24, -0.32, 0.02));
    const panel = mesh(group, new THREE.PlaneGeometry(1.36, 1.07), plain({ map: panelTexture(title, color) }), 0.06, 0, 0);
    const pieces = parts(panel);
    pieces.forEach((part) => { part.renderOrder = 2; }); // always over the panel
    const chip = mesh(root, new THREE.PlaneGeometry(1.4, 0.28), plain({ map: chipTexture(words, color), depthTest: false }));
    chip.renderOrder = 5;
    return { group, bot, arms, chip, from: new THREE.Vector3(...from), to: new THREE.Vector3(group.position.x - 0.8, 3.75, -2.6), parts: pieces, type: i };
  });

  /* the scanner, the logos and the question marks */
  const beam = plain({ color: '#c9f8ff' });
  const haze = plain({ map: canvasTexture(8, 128, (g, w, h) => {
    const c = g.createLinearGradient(0, 0, 0, h);
    c.addColorStop(0, 'rgba(90,225,255,0)');
    c.addColorStop(0.5, 'rgba(90,225,255,.75)');
    c.addColorStop(1, 'rgba(90,225,255,0)');
    g.fillStyle = c;
    g.fillRect(0, 0, w, h);
  }), depthWrite: false, side: THREE.DoubleSide });
  const scanner = new THREE.Group();
  root.add(scanner);
  for (const z of [-4.4, -1.2]) {
    mesh(scanner, box(SIDE * 2, 0.05, 0.05), beam, 0, 0, z);
    mesh(scanner, new THREE.PlaneGeometry(SIDE * 2, 0.9), haze, 0, 0, z + 0.03);
  }
  for (const s of [-1, 1]) {
    mesh(scanner, box(0.05, 0.05, 9), beam, s * (SIDE - 0.06), 0, -0.5);
    mesh(scanner, new THREE.PlaneGeometry(9, 0.9).rotateY(PI / 2), haze, s * (SIDE - 0.08), 0, -0.5);
  }
  const plaques = logos.map(([logo, name], i) => mesh(root, new THREE.PlaneGeometry(2.75, 0.9), plain({ map: plaqueTexture(logo, name) }), PLAQUES[i], 5.75, -2));
  const askMap = askTexture();
  const questions = [[2.32, 2.2, -1.9], [6.14, 2.2, -2.1], [0.98, 2.2, -1.9]].map(([x, y, z]) => mesh(root, new THREE.PlaneGeometry(0.44, 0.44), plain({ map: askMap }), x, y, z));
  // the book somebody carries along the shelves
  const book = mesh(root, box(0.3, 0.4, 0.07), new THREE.MeshStandardMaterial({ color: '#8c3b32', roughness: 0.6 }));

  // [person, x, z, seat, height, turn, hologram side]; the librarian stands behind the counter
  const [meera, arjun, sara, kabir, anita] = people;
  const SEATED = [[arjun, 0.8, -2.42, 0.05], [meera, 2.06, -2.42, -0.1], [sara, -4.42, -2.65, -0.3], [kabir, 5.84, -2.65, -0.25]];
  const [asker, searcher, reader] = volunteers;

  // along the shelves and back: walk, look at the books, walk back, look again
  const stroll = (time, from, to, seconds) => {
    const t = mod(time, seconds) / seconds;
    const there = smooth(t, 0.05, 0.35);
    const back = smooth(t, 0.55, 0.85);
    const going = there * (1 - there) * 4;
    const coming = back * (1 - back) * 4;
    const right = smooth(t, 0.0, 0.05) * (1 - smooth(t, 0.35, 0.4));
    const left = smooth(t, 0.5, 0.55) * (1 - smooth(t, 0.85, 0.9));
    return { x: lerp(from, to, there - back), stride: min(1, 1.6 * max(going, coming)), turn: PI + (left - right) * PI / 2, distance: (there + back) * Math.abs(to - from) };
  };
  const place = (person, x, y, z, turn, scale) => {
    const { root: r } = person;
    if (r.parent !== root) root.add(r); // these people also appear in other rooms
    r.visible = true;
    r.scale.setScalar(scale);
    r.position.set(x, y, z);
    r.rotation.set(0, turn, 0);
  };

  function update(time, future) {
    const t = max(0, time);
    const h = lerp(-0.1, HEIGHT + 0.1, future);
    old.plane.constant = -h;
    lab.plane.constant = h;
    old.group.visible = future < 1;
    lab.group.visible = future > 0;
    scanner.visible = future > 0 && future < 1;
    scanner.position.y = h;
    const met = smooth(h, 0.9, 2.2); // the scanner has passed the people
    const calm = 1 - met;

    old.group.hands.forEach((hand, i) => { hand.rotation.z = -t * (i ? 2.6 : 0.22); }); // hours fly by

    /* people */
    SEATED.forEach(([person, x, z, turn], i) => {
      place(person, x, -0.2, z, turn, 1.12);
      const own = t + i * 1.7;
      const speaks = i < 2 ? 1 - smooth(mod(t - (i + 1) * 2, 6), 1.2, 1.5) : 0;
      person.update(own, {
        seat: 1,
        confused: 0,
        bored: calm > 0.5,
        talk: met * max(speaks, 0.35 + 0.35 * sin(own * 1.3)),
        lookX: lerp(0.24 + 0.05 * sin(own * 0.9), i < 2 ? -0.16 * speaks : 0.08 * sin(own * 0.7), met),
        lookY: lerp(0.28 * sin(own * 0.6), 0.12 * sin(own * 0.5), met),
      });
    });
    place(anita, -2.2, 0, -2.75, 0.45 * calm, 1.12);
    anita.update(t + 5, { talk: calm * (0.5 + 0.5 * sin(t * 0.9)) + met * (1 - smooth(mod(t, 6), 1.2, 1.5)), present: calm * smooth(sin(t * 0.9), 0.2, 0.7), lookX: -0.1 * met });
    place(asker, -0.72, 0, -2.3, lerp(-1.05, 0.15, met), 1.16);
    asker.update(t + 2, { talk: calm * (0.5 - 0.5 * sin(t * 0.9)), confused: calm * 0.75, phone: met, lookX: 0.12 * met });
    // two people at the shelves; in the lab they stop and watch the agents
    const walks = [[searcher, stroll(t, -0.4, 2.3, 11), 1.5, 0.1], [reader, stroll(t + 4, 3.9, 6.4, 13), 4.05, -0.2]];
    walks.forEach(([person, walk, x, turn], i) => {
      const settle = smooth(met, 0, 1);
      place(person, lerp(walk.x, x, settle), 0, -3.9, lerp(walk.turn, turn, settle), 1.16);
      person.update(t + 3 + i * 2, {
        stride: walk.stride * (1 - settle),
        distance: walk.distance * (1 - settle),
        phone: i ? calm : 0,
        lookX: lerp(i ? 0.2 : -0.12 + 0.2 * sin(t * 0.7), -0.18, settle),
        lookY: (1 - settle) * 0.35 * sin(t * 1.1) * (1 - walk.stride),
        cheer: i ? 0 : settle * smooth(sin(t * 0.8), 0.85, 0.98),
      });
    });
    const { position, rotation } = reader.root;
    book.visible = met < 0.5;
    book.position.set(position.x + 0.46 * sin(rotation.y), 1.52, position.z + 0.46 * cos(rotation.y));
    book.rotation.set(-0.35, rotation.y, 0, 'YXZ');
    questions.forEach((q, i) => {
      const pop = smooth(sin(t * 1.1 + i * 2.1), -0.2, 0.3) * (1 - smooth(h, 1, 2));
      q.visible = pop > 0.01;
      q.scale.setScalar(max(0.01, pop));
      q.rotation.z = 0.12 * sin(t * 2 + i);
    });

    /* the lab at work */
    flasks.forEach(({ x, y, z, k, dots }, i) => dots.forEach((dot, j) => {
      const up = mod(t * 0.55 + j / 3 + i * 0.17, 1);
      dot.position.set(x + 0.03 * k * sin(t * 5 + j * 2 + i), y + 0.55 * k * up, z);
      dot.scale.setScalar(max(0.01, 1 - up * up));
    }));
    helix.rotation.y = t * 0.9;

    const alive = smooth(h, 2.8, 4.4);
    agents.forEach(({ group, bot, arms, chip, from, to, parts, type }, i) => {
      const p = mod(t - i * 2, 6);
      group.visible = alive > 0;
      group.scale.setScalar(max(0.01, alive * (1 + 0.15 * sin(alive * PI))));
      group.position.y = 3.8 + 0.05 * sin(t * 1.2 + i * 1.9);
      const work = smooth(p, 2.1, 2.4);
      bot.rotation.y = lerp(0.1, 0.55, work) + 0.08 * sin(t * 1.4 + i);
      bot.rotation.z = 0.05 * sin(t * 1.1 + i);
      arms.forEach((a, s) => a.rotation.set(-1.2 - 0.3 * work * sin(t * 9 + s * 2.4), 0, 0));
      // the instruction rises from the person to the agent
      const fly = smooth(p, 1.3, 2.05);
      const size = alive * smooth(p, 0, 0.3) * (1 - 0.95 * smooth(p, 1.75, 2.1));
      chip.visible = size > 0.02 && p < 2.1;
      chip.scale.setScalar(max(0.01, size));
      chip.position.copy(from).lerp(to, fly);
      // the last result stays until the next instruction arrives
      parts.forEach((part, k) => {
        const done = p < 2.1 ? 1 - smooth(p, 1.8, 2.05) : smooth(p, 2.25 + k * 0.38, 2.6 + k * 0.38);
        part.visible = done > 0;
        if (type === 1) part.scale.y = max(0.01, done);
        else if (type === 2) part.scale.x = max(0.01, done);
        else part.scale.setScalar(max(0.01, done));
      });
    });
    plaques.forEach((plaque, i) => {
      const pop = smooth(h, 5.4 + i * 0.5, 6.4 + i * 0.5);
      plaque.visible = pop > 0;
      plaque.scale.setScalar(max(0.01, pop * (1 + 0.18 * sin(pop * PI))));
      plaque.position.y = 5.75 + 0.04 * sin(t * 1.1 + i * 1.4);
      plaque.rotation.y = 0.05 * sin(t * 0.6 + i);
    });
  }
  return { root, update };
}
