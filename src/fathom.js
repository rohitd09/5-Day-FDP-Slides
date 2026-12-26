// The Fathom room: a big video call with people sitting at their desks. Whoever speaks lights up,
// Fathom sits in the last tile, and the panels fill with what was said and what it noted down.
// Logo: public/fathom.svg
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createAttendees } from './person.js';
import { canvasTexture } from './textures.js';

const { PI, sin, abs, max, floor } = Math;
const CYAN = '#00beff';
const NAVY = '#0c1c2a';

// tiles from the top left: [name, wall colour]; the last one is Fathom itself
const TILES = [['Meera', '#f3c9a5'], ['Arjun', '#a9d3c4'], ['Sara', '#c9b8ea'], ['Kabir', '#f2dc93'], ['Anita', '#a8cbee'], ['Fathom Notetaker', '#0a1620']];
// the conversation: [tile, what is said, what Fathom notes down]
const TALK = [
  [1, 'I will share the lab manual.', 'Share the lab manual'],
  [2, 'I will book the seminar hall.', 'Book the seminar hall'],
  [3, 'I will send the timetable.', 'Send the timetable'],
  [0, 'Great, see you on Monday!', null],
];
const NAME_COLORS = ['#ffb27a', '#6fdcb8', '#c3a8ff', '#ffdc6b'];
const SECONDS = 3; // for each speaker

const TILE_W = 1.82;
const TILE_H = 1.34;
const GAP = 0.09;
const W = 3 * TILE_W + 4 * GAP;
const H = 3.55;
const X = -0.08;
const Y = 2.52; // centre of the window
const Z = -3;
const tileX = (i) => X + ((i % 3) - 1) * (TILE_W + GAP);
const tileY = (i) => Y + 0.06 + (i < 3 ? 0.5 : -0.5) * (TILE_H + GAP);

const write = (g, text, x, y, size, color = '#fff', weight = 600) => {
  g.fillStyle = color;
  g.font = `${weight} ${size}px Outfit, sans-serif`;
  g.textBaseline = 'middle';
  g.fillText(text, x, y);
};
const round = (g, color, x, y, w, h, r) => {
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};

// both panels after `n` people have spoken
const panel = (title, rows) => canvasTexture(1000, 780, (g, w, h) => {
  round(g, '#12293b', 0, 0, w, h, 56);
  g.strokeStyle = CYAN;
  g.lineWidth = 6;
  g.beginPath();
  g.roundRect(5, 5, w - 10, h - 10, 52);
  g.stroke();
  write(g, title, 60, 88, 68, CYAN, 700);
  rows.forEach((draw, i) => draw(g, 60, 215 + i * 150));
});
const saidPanel = (n) => panel('What people say', TALK.slice(0, n).map(([tile, text], i) => (g, x, y) => {
  write(g, TILES[tile][0], x, y - 24, 46, NAME_COLORS[i]);
  write(g, text, x, y + 34, 56, '#ffffff', 400);
}));
const notedPanel = (n) => panel('What Fathom notes', TALK.slice(0, n).map(([tile, , note]) => (g, x, y) => {
  round(g, note ? '#1f9d68' : CYAN, x, y - 32, 64, 64, 18);
  g.strokeStyle = '#fff';
  g.lineWidth = 9;
  g.lineCap = g.lineJoin = 'round';
  g.stroke(new Path2D(`M${x + 16} ${y + 1}l12 13 21-26`));
  write(g, note ?? 'Summary is ready!', x + 92, note ? y - 24 : y, 56, '#ffffff', note ? 400 : 600);
  if (note) write(g, TILES[tile][0], x + 92, y + 34, 46, NAME_COLORS[tile - 1]);
}));

// a rounded rectangle as a path, for the window and its openings
const outline = (path, x, y, w, h, r) => {
  path.moveTo(x + r, y);
  path.absarc(x + w - r, y + r, r, -PI / 2, 0);
  path.absarc(x + w - r, y + h - r, r, 0, PI / 2);
  path.absarc(x + r, y + h - r, r, PI / 2, PI);
  path.absarc(x + r, y + r, r, PI, 1.5 * PI);
  return path;
};

export function createFathomRoom(logo) {
  const root = new THREE.Group();
  const std = (color, glow = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, emissive: color, emissiveIntensity: glow, ...o });
  const flat = (o) => new THREE.MeshBasicMaterial({ toneMapped: false, ...o });
  const M = {
    side: std('#15415c', 0.25),
    floor: std('#1d4a66', 0.1, { roughness: 0.25 }),
    ceiling: std('#12324a', 0.3),
    frame: std('#1b2c3a', 0.1, { roughness: 0.45 }),
    desk: std('#b9825a'),
    chair: std('#2d3640', 0.1),
    light: flat({ color: CYAN }),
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
  const picture = (w, h, px, draw) => [new THREE.PlaneGeometry(w, h), flat({ transparent: true, map: canvasTexture(w * px, h * px, draw) })];

  /* room */
  const SIDE = 7.4;
  const HEIGHT = 7.35;
  const wall = canvasTexture(1024, 512, (g, w, h) => {
    const glow = g.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h * 0.45, w * 0.55);
    glow.addColorStop(0, '#2384ab');
    glow.addColorStop(1, '#123a54');
    g.fillStyle = glow;
    g.fillRect(0, 0, w, h);
  });
  put(new THREE.PlaneGeometry(SIDE * 2, 16).rotateX(-PI / 2), M.floor, 0, 0, 3);
  put(new THREE.PlaneGeometry(SIDE * 2, 16).rotateX(PI / 2), M.ceiling, 0, HEIGHT, 3);
  add(new THREE.PlaneGeometry(SIDE * 2, HEIGHT), std('#ffffff', 0.3, { map: wall, emissiveMap: wall }), 0, HEIGHT / 2, -5);
  for (const s of [-1, 1]) put(new THREE.PlaneGeometry(16, HEIGHT).rotateY(-s * PI / 2), M.side, s * SIDE, HEIGHT / 2, 3);
  for (const x of [-4.5, -1.5, 1.5, 4.5]) rbox(0.16, 0.05, 9, 0.02, M.light, x, HEIGHT - 0.03, 0.5);
  rbox(SIDE * 2, 0.06, 0.06, 0.02, M.light, 0, 0.1, -4.95);

  /* the call window, with an opening for every tile */
  const front = outline(new THREE.Shape(), X - W / 2, Y - H / 2, W, H, 0.14);
  TILES.forEach((_, i) => front.holes.push(outline(new THREE.Path(), tileX(i) - TILE_W / 2, tileY(i) - TILE_H / 2, TILE_W, TILE_H, 0.1)));
  put(new THREE.ExtrudeGeometry(front, { depth: 0.08, bevelEnabled: false, curveSegments: 8 }), M.frame, 0, 0, Z - 0.08);
  for (const s of [-1, 1]) {
    rbox(0.14, 1, 0.14, 0.04, M.frame, X + s * 2, 0.5, Z - 0.2);
    rbox(0.2, 0.1, 1.2, 0.04, M.frame, X + s * 2, 0.05, Z - 0.1);
  }

  /* people at their desks, one small room behind each opening */
  const DEPTH = 1.2;
  const people = createAttendees();
  TILES.forEach(([, color], i) => {
    const x = tileX(i);
    const y = tileY(i);
    const bottom = y - TILE_H / 2;
    add(new THREE.BoxGeometry(TILE_W + 0.06, TILE_H + 0.06, DEPTH), std(color, 0.25, { side: THREE.BackSide }), x, y, Z - 0.05 - DEPTH / 2);
    const person = people[i];
    if (!person) return;
    rbox(TILE_W, 0.1, 0.42, 0.02, M.desk, x, bottom + 0.05, Z - 0.3);
    rbox(0.62, 0.8, 0.09, 0.04, M.chair, x, bottom + 0.42, Z - 0.92);
    // a mug, or a pile of books
    if (i % 2) {
      put(new THREE.CylinderGeometry(0.055, 0.05, 0.13, 20), M.light, x + 0.62, bottom + 0.165, Z - 0.25);
    } else {
      rbox(0.34, 0.06, 0.22, 0.01, M.chair, x - 0.6, bottom + 0.13, Z - 0.28);
      rbox(0.3, 0.05, 0.2, 0.01, M.light, x - 0.6, bottom + 0.185, Z - 0.28);
    }
    person.root.traverse((o) => { o.castShadow = o.receiveShadow = false; });
  });

  for (const [mat, geos] of bins) {
    const mesh = add(mergeGeometries(geos.map((g) => { g.deleteAttribute('uv'); return g; })), mat);
    mesh.receiveShadow = mat === M.floor;
  }

  /* names, buttons, the lit frame of the speaker */
  TILES.forEach(([name], i) => {
    const w = 0.24 + name.length * 0.072;
    add(...picture(w, 0.22, 400, (g, pw, ph) => {
      round(g, 'rgba(12,28,42,.86)', 0, 0, pw, ph, 30);
      g.textAlign = 'center';
      write(g, name, pw / 2, ph / 2 + 3, 54);
    }), tileX(i) - TILE_W / 2 + w / 2 + 0.07, tileY(i) - TILE_H / 2 + 0.17, Z + 0.015);
  });
  add(...picture(2.6, 0.24, 400, (g, w, h) => {
    g.beginPath();
    g.fillStyle = '#ff4d4d';
    g.arc(40, h / 2, 17, 0, 2 * PI);
    g.fill();
    write(g, 'Department meeting', 76, h / 2 + 3, 62);
  }), X - W / 2 + 1.42, Y + H / 2 - 0.17, Z + 0.015);
  add(...picture(1.7, 0.3, 400, (g, w, h) => {
    ['#33495a', '#33495a', '#33495a', '#e5383b'].forEach((color, i) => {
      const x = w / 2 + (i - 1.5) * 165;
      round(g, color, x - 70, 6, 140, h - 12, 54);
      g.save();
      g.translate(x, h / 2);
      g.fillStyle = g.strokeStyle = '#fff';
      g.lineWidth = 7;
      g.lineCap = 'round';
      if (i === 0) { // microphone
        g.beginPath();
        g.roundRect(-10, -32, 20, 38, 10);
        g.fill();
        g.stroke(new Path2D('M-20 -4a20 20 0 0 0 40 0M0 16V30'));
      } else if (i === 1) { // camera
        g.fill(new Path2D('M-32 -18H10V18H-32zM15 -5L32 -17V17L15 5z'));
      } else if (i === 2) { // people
        g.fill(new Path2D('M-9 -14a11 11 0 1 0 22 0a11 11 0 1 0 -22 0M-18 26a20 22 0 0 1 40 0z'));
      } else { // hang up
        g.lineWidth = 15;
        g.stroke(new Path2D('M-27 9Q0 -19 27 9'));
      }
      g.restore();
    });
  }), X, Y - H / 2 + 0.2, Z + 0.015);
  const speaker = add(...picture(TILE_W + 0.06, TILE_H + 0.06, 300, (g, w, h) => {
    g.strokeStyle = CYAN;
    g.lineWidth = 18;
    g.beginPath();
    g.roundRect(9, 9, w - 18, h - 18, 34);
    g.stroke();
  }));

  /* Fathom's own tile: its symbol, listening */
  const mark = add(...picture(0.62, 0.62, 600, (g, w, h) => g.drawImage(logo, 1405, 0, 250, 250, 0, 0, w, h)), tileX(5), tileY(5) + 0.2, Z - 0.3);
  const bars = Array.from({ length: 9 }, (_, i) => add(new RoundedBoxGeometry(0.05, 0.3, 0.02, 2, 0.01), M.light, tileX(5) + (i - 4) * 0.1, tileY(5) - 0.27, Z - 0.3));

  /* logo and panels */
  const LOGO_W = 3.7;
  const sign = add(...picture(LOGO_W, (LOGO_W * 250) / 1660, 500, (g, w, h) => g.drawImage(logo, 0, 0, w, h)), 0, 5.8, -2);
  const steps = [0, 1, 2, 3, 4];
  const said = steps.map(saidPanel);
  const noted = steps.map(notedPanel);
  const panels = [said, noted].map((maps) => add(new THREE.PlaneGeometry(3.05, 2.38), flat({ transparent: true, map: maps[4] })));

  function update(time) {
    sign.position.y = 5.8 + 0.05 * sin(time * 1.1);
    sign.rotation.y = 0.05 * sin(time * 0.6);
    // everyone speaks once, then a pause with the finished notes
    const t = (max(0, time) / SECONDS) % (TALK.length + 1);
    const turn = floor(t);
    const talking = TALK[turn]?.[0] ?? -1;
    speaker.visible = talking >= 0;
    if (speaker.visible) speaker.position.set(tileX(talking), tileY(talking), Z + 0.02);
    panels[0].material.map = said[Math.min(4, turn + 1)];
    panels[1].material.map = noted[Math.min(4, turn + (t - turn > 0.45 ? 1 : 0))]; // the note follows the words
    panels.forEach((p, i) => {
      p.position.set(i ? 5.1 : -5.1, 5.3 + 0.04 * sin(time * 0.9 + i * 2), -3.2);
      p.rotation.y = (i ? -1 : 1) * (0.06 + 0.03 * sin(time * 0.6 + i));
    });
    people.forEach((person, i) => {
      if (person.root.parent !== root) root.add(person.root); // they also visit the library
      person.root.scale.setScalar(1.06);
      person.root.position.set(tileX(i), tileY(i) - TILE_H / 2 - 0.95, Z - 0.68);
      person.root.rotation.set(0, 0, 0);
      const on = i === talking ? 1 : 0;
      const wave = i === 0 && on ? THREE.MathUtils.smoothstep(t - turn, 0, 0.15) * (1 - THREE.MathUtils.smoothstep(t - turn, 0.8, 1)) : 0; // goodbye
      person.update(time + i * 1.9, { seat: 1, talk: on, wave });
    });
    mark.scale.setScalar(1 + 0.03 * sin(time * 2));
    bars.forEach((b, i) => { b.scale.y = talking < 0 ? 0.2 : 0.25 + 0.75 * abs(sin(time * 5 + i * 1.3) * sin(time * 2.3 + i)); });
  }
  update(0);
  return { root, update, people };
}
