// The Napkin room: diagrams float on the wall, each titled with what Napkin is used for,
// and the big screen keeps turning one text into visuals: paste, pick, edit.
// Logo: public/napkin.svg
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTexture } from './textures.js';

const { PI, sin, cos, floor } = Math;
const INK = '#484848';
const BRIGHT = ['#8a5cf0', '#ef5da8', '#f59a23', '#43b86b', '#2f9fe0'];
const OCEAN = ['#0f5e9c', '#1b87c9', '#17a3a8', '#35b58a', '#7a6be0'];

/* Diagrams, each drawn in a 600 x 330 box: (canvas, labels, colours) */
const write = (g, text, x, y, size = 34, color = '#fff', align = 'center') => {
  g.fillStyle = color;
  g.font = `600 ${size}px Outfit, sans-serif`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(text, x, y + size * 0.05);
};
const shape = (g, color, points) => {
  g.fillStyle = color;
  g.beginPath();
  points.forEach(([x, y]) => g.lineTo(x, y));
  g.closePath();
  g.fill();
};
const pill = (g, color, x, y, w, h, r = h / 2) => {
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(x - w / 2, y - h / 2, w, h, r);
  g.fill();
};
const disc = (g, color, x, y, r) => {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, 2 * PI);
  g.fill();
};
const line = (g, color, width, points) => {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  points.forEach(([x, y]) => g.lineTo(x, y));
  g.stroke();
};

const DIAGRAMS = {
  process(g, labels, colors) {
    labels.forEach((label, i) => {
      const x = 8 + i * 144;
      shape(g, colors[i], [[x, 75], [x + 122, 75], [x + 148, 165], [x + 122, 255], [x, 255], [x + 26, 165]]);
      write(g, label, x + 86, 165, labels.some((l) => l.length > 5) ? 28 : 38);
    });
  },
  cycle(g, labels, colors) {
    labels.forEach((label, i) => {
      const a = -PI / 2 + (i * 2 * PI) / labels.length;
      g.strokeStyle = colors[i];
      g.lineWidth = 34;
      g.lineCap = 'butt';
      g.beginPath();
      g.arc(300, 165, 108, a + 0.12, a + PI / 2 - 0.3);
      g.stroke();
      const b = a + PI / 2 - 0.32; // arrow head
      const at = (r, t) => [300 + r * cos(t), 165 + r * sin(t)];
      shape(g, colors[i], [at(76, b), at(140, b), at(108, b + 0.32)]);
      const right = i < 2;
      write(g, label, right ? 455 : 145, i === 0 || i === 3 ? 80 : 250, 36, colors[i], right ? 'left' : 'right');
    });
  },
  pyramid(g, labels, colors) {
    const h = 310 / labels.length;
    labels.forEach((label, i) => {
      const half = (y) => 0.62 * y;
      const y0 = i * h;
      const y1 = y0 + h - 7;
      shape(g, colors[i], [[200 - half(y0), 10 + y0], [200 + half(y0), 10 + y0], [200 + half(y1), 10 + y1], [200 - half(y1), 10 + y1]]);
      line(g, colors[i], 4, [[208 + half((y0 + y1) / 2), 10 + (y0 + y1) / 2], [420, 10 + (y0 + y1) / 2]]);
      write(g, label, 432, 10 + (y0 + y1) / 2, 36, colors[i], 'left');
    });
  },
  mindmap(g, labels, colors, middle = 'Class') {
    labels.forEach((label, i) => {
      const x = i % 2 ? 490 : 110;
      const y = i < 2 ? 65 : 265;
      g.strokeStyle = colors[i];
      g.lineWidth = 8;
      g.beginPath();
      g.moveTo(300, 165);
      g.bezierCurveTo(300, y, 300, y, x, y);
      g.stroke();
      pill(g, colors[i], x, y, 210, 78);
      write(g, label, x, y, 36);
    });
    pill(g, INK, 300, 165, 190, 88);
    write(g, middle, 300, 165, 40);
  },
  funnel(g, labels, colors) {
    const h = 310 / labels.length;
    labels.forEach((label, i) => {
      const half = (y) => 285 - 0.68 * y;
      const y0 = i * h;
      const y1 = y0 + h - 7;
      shape(g, colors[i], [[300 - half(y0), 10 + y0], [300 + half(y0), 10 + y0], [300 + half(y1), 10 + y1], [300 - half(y1), 10 + y1]]);
      write(g, label, 300, 10 + (y0 + y1) / 2, 38);
    });
  },
  timeline(g, labels, colors) {
    line(g, '#c9d3da', 10, [[20, 165], [580, 165]]);
    labels.forEach((label, i) => {
      const x = 85 + i * 143;
      const y = i % 2 ? 265 : 65;
      line(g, colors[i], 6, [[x, 165], [x, y]]);
      disc(g, colors[i], x, 165, 25);
      disc(g, '#fff', x, 165, 11);
      pill(g, colors[i], x, y, 164, 74, 18);
      write(g, label, x, y, 33);
    });
  },
  venn(g, [left, both, right], colors) {
    g.globalAlpha = 0.82;
    disc(g, colors[4], 205, 165, 155);
    disc(g, colors[1], 395, 165, 155);
    g.globalAlpha = 1;
    write(g, left, 145, 165, 38);
    write(g, both, 300, 165, 34);
    write(g, right, 455, 165, 38);
  },
  chart(g, labels, colors) {
    line(g, '#c9d3da', 6, [[45, 15], [45, 312], [575, 312]]);
    const heights = [85, 135, 175, 245];
    heights.forEach((h, i) => pill(g, colors[i], 125 + i * 125, 308 - h / 2, 78, h, 10));
    line(g, INK, 9, heights.map((h, i) => [125 + i * 125, 278 - h]));
    heights.forEach((h, i) => disc(g, INK, 125 + i * 125, 278 - h, 13));
  },
};

// what Napkin is used for: [title, diagram, labels, x, y]
const USES = [
  ['Mind maps', 'mindmap', ['Topics', 'Books', 'Labs', 'Exams'], -5.85, 5.86],
  ['Processes', 'process', ['Read', 'Plan', 'Write', 'Share'], -3.4, 5.86],
  ['Cycles', 'cycle', ['Ask', 'Test', 'Learn', 'Apply'], -5.85, 4.45],
  ['Hierarchies', 'pyramid', ['Create', 'Analyse', 'Apply', 'Recall'], -3.4, 4.45],
  ['Funnels', 'funnel', ['Ideas', 'Drafts', 'Paper'], 3.4, 5.86],
  ['Timelines', 'timeline', ['Week 1', 'Week 2', 'Week 3', 'Week 4'], 5.85, 5.86],
  ['Comparisons', 'venn', ['Theory', 'Both', 'Practice'], 3.4, 4.45],
  ['Charts', 'chart', [], 5.85, 4.45],
];
const cardTexture = ([title, kind, labels]) => canvasTexture(720, 450, (g, w, h) => {
  g.fillStyle = '#fff';
  g.strokeStyle = '#cfe3ec';
  g.lineWidth = 6;
  g.beginPath();
  g.roundRect(4, 4, w - 8, h - 8, 36);
  g.fill();
  g.stroke();
  write(g, title, w / 2, 50, 54, INK);
  g.translate(60, 95);
  DIAGRAMS[kind](g, labels, BRIGHT, 'Course');
});

/* the big screen: one text, four possible visuals, the picked one being edited */
const STEPS = ['Plan', 'Teach', 'Practise', 'Review'];
const CHOICES = ['process', 'cycle', 'pyramid', 'mindmap'];
const PX = 340; // pixels per unit
const W = 5.7;
const H = 2.5;
const PICKS = [[2.15, 0.93], [3.0, 0.93], [2.15, 1.72], [3.0, 1.72]]; // centres, from the top left corner
const PICK = [0.8, 0.68];
const EDIT = { x: 4.6, y: 1.31, w: 1.96, h: 1.08 };

const screenTexture = () => canvasTexture(W * PX, H * PX, (g, w, h) => {
  const u = (n) => n * PX;
  g.fillStyle = '#f3fafd';
  g.fillRect(0, 0, w, h);
  [['Paste', 0.85, 1.5], ['Pick', 2.575, 1.75], ['Edit', EDIT.x, 2.1]].forEach(([title, x, width], i) => {
    pill(g, '#fff', u(x), u(1.42), u(width), u(1.86), 26);
    disc(g, BRIGHT[[0, 2, 3][i]], u(x) - 78, u(0.26), 34);
    write(g, i + 1, u(x) - 78, u(0.26), 42);
    write(g, title, u(x) - 30, u(0.26), 60, INK, 'left');
  });
  ['A good class', 'has four steps.', 'Plan the lesson,', 'teach the idea,', 'practise together,', 'then review it.'].forEach((text, i) => {
    write(g, text, u(0.2), u(0.75 + i * 0.26), 50, INK, 'left');
  });
  PICKS.forEach(([x, y], i) => {
    g.save();
    g.translate(u(x - 0.35), u(y - 0.19));
    g.scale(u(0.7) / 600, u(0.7) / 600);
    DIAGRAMS[CHOICES[i]](g, STEPS, BRIGHT);
    g.restore();
  });
  // colour swatches under the visual being edited
  BRIGHT.forEach((_, i) => disc(g, (i < 2 ? OCEAN : BRIGHT)[i], u(EDIT.x - 0.5 + i * 0.25), u(2.14), 27));
});

export function createNapkinRoom(logo) {
  const root = new THREE.Group();
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
  const flat = (o) => new THREE.MeshBasicMaterial({ toneMapped: false, ...o });
  const M = {
    side: std('#bfe6f5', { emissive: '#bfe6f5', emissiveIntensity: 0.2 }),
    floor: std('#d5eef7', { roughness: 0.3 }),
    ceiling: std('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.4 }),
    white: std('#ffffff'),
    ink: std('#484848', { roughness: 0.45 }),
    leaf: std('#5da653', { roughness: 0.9 }),
    light: flat({ color: '#ffffff' }),
  };
  const bins = new Map();
  const put = (g, m, x = 0, y = 0, z = 0) => {
    g = g.index ? g.toNonIndexed() : g;
    bins.set(m, [...(bins.get(m) ?? []), g.translate(x, y, z)]);
  };
  const rbox = (w, h, d, r, m, x, y, z) => put(new RoundedBoxGeometry(w, h, d, 3, r), m, x, y, z);
  const add = (geo, mat, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    root.add(m);
    return m;
  };

  /* room */
  const SIDE = 7.4;
  const HEIGHT = 7.35;
  const wall = canvasTexture(1024, 512, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, w, h);
    ['#ffffff', '#e3f5fc', '#c3e8f7'].forEach((color, i) => sky.addColorStop(i / 2, color));
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
  });
  put(new THREE.PlaneGeometry(SIDE * 2, 16).rotateX(-PI / 2), M.floor, 0, 0, 3);
  put(new THREE.PlaneGeometry(SIDE * 2, 16).rotateX(PI / 2), M.ceiling, 0, HEIGHT, 3);
  add(new THREE.PlaneGeometry(SIDE * 2, HEIGHT), std('#ffffff', { map: wall, emissive: '#ffffff', emissiveMap: wall, emissiveIntensity: 0.2 }), 0, HEIGHT / 2, -5).receiveShadow = true;
  for (const s of [-1, 1]) put(new THREE.PlaneGeometry(16, HEIGHT).rotateY(-s * PI / 2), M.side, s * SIDE, HEIGHT / 2, 3);
  for (const x of [-4.5, -1.5, 1.5, 4.5]) rbox(0.2, 0.05, 9, 0.02, M.light, x, HEIGHT - 0.03, 0.5);

  /* screen on its stand */
  const SX = -0.1;
  const SY = 2.22;
  const Z = -3;
  rbox(W + 0.16, H + 0.16, 0.12, 0.05, M.ink, SX, SY, Z - 0.07);
  for (const s of [-1, 1]) {
    rbox(0.14, SY, 0.14, 0.04, M.ink, SX + s * 2, SY / 2, Z - 0.2);
    rbox(0.2, 0.1, 1.2, 0.04, M.ink, SX + s * 2, 0.05, Z - 0.1);
  }

  /* plants */
  for (const x of [-6.2, 6.2]) {
    put(new THREE.CylinderGeometry(0.36, 0.27, 0.65, 24), M.white, x, 0.33, -3.9);
    for (let i = 0; i < 11; i++) {
      const leaf = new THREE.SphereGeometry(1, 10, 8).scale(0.16, 1, 0.03).translate(0, 1, 0);
      put(leaf.rotateX(0.12 + (i % 4) * 0.16).rotateY(i * 2.4), M.leaf, x, 0.6, -3.9);
    }
  }

  for (const [mat, geos] of bins) {
    const mesh = add(mergeGeometries(geos), mat);
    mesh.receiveShadow = true;
    mesh.castShadow = [M.ink, M.white, M.leaf].includes(mat);
  }

  /* what the screen shows */
  const on = (x, y) => [SX - W / 2 + x, SY + H / 2 - y];
  add(new THREE.PlaneGeometry(W, H), flat({ map: screenTexture() }), SX, SY, Z);
  const edits = CHOICES.flatMap((kind) => [BRIGHT, OCEAN].map((colors) => canvasTexture(784, 432, (g, w, h) => {
    g.fillStyle = '#fff';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#2f9fe0'; // selected
    g.lineWidth = 5;
    g.strokeRect(14, 14, w - 28, h - 28);
    for (const x of [14, w - 14]) for (const y of [14, h - 14]) pill(g, '#2f9fe0', x, y, 24, 24, 5);
    g.translate(62, 34);
    g.scale(1.1, 1.1);
    DIAGRAMS[kind](g, STEPS, colors);
  })));
  const edited = add(new THREE.PlaneGeometry(EDIT.w, EDIT.h), flat({ map: edits[0] }), ...on(EDIT.x, EDIT.y), Z + 0.01);
  const frame = add(new THREE.PlaneGeometry(...PICK), flat({ transparent: true, map: canvasTexture(400, 340, (g) => {
    g.strokeStyle = '#f59a23';
    g.lineWidth = 14;
    g.beginPath();
    g.roundRect(10, 10, 380, 320, 34);
    g.stroke();
  }) }), 0, 0, Z + 0.02);
  const cursor = add(new THREE.PlaneGeometry(0.26, 0.26), flat({ transparent: true, map: canvasTexture(128, 128, (g) => {
    g.fillStyle = '#1f1f1f';
    g.strokeStyle = '#fff';
    g.lineWidth = 8;
    g.lineJoin = 'round';
    const arrow = new Path2D('M64 64V116L77 104L86 124L98 119L89 99H107Z'); // its tip is the centre
    g.stroke(arrow);
    g.fill(arrow);
  }) }), 0, 0, Z + 0.03);

  /* logo and floating diagrams */
  const sign = add(new THREE.PlaneGeometry(3.6, (3.6 * 370) / 1260), flat({ transparent: true, map: canvasTexture(1890, 555, (g, w, h) => g.drawImage(logo, 0, 0, w, h)) }), 0, 5.4, -2);
  const cards = USES.map((use) => add(new THREE.PlaneGeometry(2.2, 1.375), flat({ transparent: true, map: cardTexture(use) })));

  const SECONDS = 4; // on each visual
  function update(time) {
    sign.position.y = 5.4 + 0.06 * sin(time * 1.1);
    sign.rotation.y = 0.05 * sin(time * 0.6);
    cards.forEach((c, i) => {
      const [, , , x, y] = USES[i];
      const a = time + i * 1.7;
      c.position.set(x, y + 0.035 * sin(a * 1.1), -3.2);
      c.rotation.set(0, 0.08 * sin(a * 0.7), 0.012 * sin(a * 0.9));
    });
    // pick a visual, then click a colour, which recolours it
    const t = (Math.max(0, time) / SECONDS) % CHOICES.length; // the clock can start just below 0
    const pick = floor(t);
    const part = t - pick;
    const [px, py] = PICKS[pick];
    frame.position.set(...on(px, py), Z + 0.02);
    edited.material.map = edits[pick * 2 + (part > 0.5 ? 1 : 0)];
    const next = PICKS[(pick + 1) % CHOICES.length];
    const swatch = [EDIT.x - 0.5, 2.14];
    const glide = THREE.MathUtils.smoothstep;
    const go = glide(part, 0.2, 0.48);
    const back = glide(part, 0.7, 0.98);
    const mix = (i) => THREE.MathUtils.lerp(THREE.MathUtils.lerp(PICKS[pick][i], swatch[i], go), next[i], back);
    cursor.position.set(...on(mix(0), mix(1)), Z + 0.03);
  }
  update(0);
  return { root, update };
}
