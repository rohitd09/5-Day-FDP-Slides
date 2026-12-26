// The classroom: grey and boring, every child busy with a phone or a daydream while the teacher
// talks. `fix` (0 to 1) flies a rocket through the room; whatever it has passed turns into a
// Curipod class, where everyone looks up and joins in.
// Logo: public/curipod.svg. The mascot, rocket, stars and question marks follow its artwork.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createPupils, createTeacher } from './person.js';
import { canvasTexture } from './textures.js';

const { PI, sin, cos, abs, max, min } = Math;
const lerp = THREE.MathUtils.lerp;
const smooth = THREE.MathUtils.smoothstep;
const ORANGE = '#ff9c4a';
const GREEN = '#5fb597';
const RED = '#dc5044';
const DARK = '#263238';
const CREAM = '#fff3df';
const SIDE = 7.4;
const HEIGHT = 7.35;

const STAR = 'M0 -50C6 -14 14 -6 50 0C14 6 6 14 0 50C-6 14 -14 6 -50 0C-14 -6 -6 -14 0 -50Z';
const BOLT = 'M-34 -44L-30 34L0 6L4 46L38 -26L10 0L6 -30Z';

// what is on each child's mind, drawn around 0, 0 in a 100 x 100 box
const MINDS = {
  chat(g) {
    g.fillStyle = '#4aa3df';
    g.beginPath();
    g.roundRect(-46, -36, 92, 62, 18);
    g.fill();
    g.fill(new Path2D('M-26 20L-30 46L0 22Z'));
    g.fillStyle = '#fff';
    g.fill(new Path2D('M0 18C-26 0 -24 -22 -10 -22C-4 -22 0 -16 0 -13C0 -16 4 -22 10 -22C24 -22 26 0 0 18Z'));
  },
  football(g) {
    g.fillStyle = '#fff';
    g.strokeStyle = '#2b2b2b';
    g.lineWidth = 5;
    g.beginPath();
    g.arc(0, 0, 42, 0, 2 * PI);
    g.fill();
    g.stroke();
    g.fillStyle = '#2b2b2b';
    const five = (x, y, r, a) => {
      g.beginPath();
      for (let i = 0; i < 5; i++) g.lineTo(x + r * sin(a + i * 0.4 * PI), y - r * cos(a + i * 0.4 * PI));
      g.fill();
    };
    five(0, 0, 16, 0);
    for (let i = 0; i < 5; i++) {
      const a = i * 0.4 * PI;
      g.beginPath();
      g.moveTo(16 * sin(a), -16 * cos(a));
      g.lineTo(31 * sin(a), -31 * cos(a));
      g.stroke();
      five(33 * sin(a), -33 * cos(a), 9, a + PI);
    }
  },
  game(g) {
    g.fillStyle = '#7a5cd6';
    g.fill(new Path2D('M-24 -26H24C46 -26 52 28 38 32C26 34 22 14 12 14H-12C-22 14 -26 34 -38 32C-52 28 -46 -26 -24 -26Z'));
    g.fillStyle = '#fff';
    g.fillRect(-32, -11, 22, 7);
    g.fillRect(-24.5, -18.5, 7, 22);
    for (const [x, y] of [[16, -8], [28, -8], [22, -15], [22, -1]]) {
      g.beginPath();
      g.arc(x, y, 4, 0, 2 * PI);
      g.fill();
    }
  },
  sleep(g) {
    g.fillStyle = '#5a6b8c';
    g.textAlign = 'center';
    for (const [size, x, y] of [[62, -18, 34], [46, 14, 8], [34, 34, -16]]) {
      g.font = `700 ${size}px Outfit, sans-serif`;
      g.fillText('Z', x, y);
    }
  },
  icecream(g) {
    g.fillStyle = '#e0a45c';
    g.fill(new Path2D('M-20 4H20L0 50Z'));
    for (const [x, y, c] of [[-14, -4, '#f48fb1'], [14, -4, '#8d5a3b'], [0, -26, '#fff0b8']]) {
      g.fillStyle = c;
      g.beginPath();
      g.arc(x, y, 18, 0, 2 * PI);
      g.fill();
    }
  },
  music(g) {
    g.fillStyle = g.strokeStyle = '#e0527a';
    g.lineWidth = 9;
    g.stroke(new Path2D('M-16 28V-30L30 -40V18'));
    g.fillRect(-16, -36, 46, 0);
    for (const [x, y] of [[-27, 29], [19, 19]]) {
      g.beginPath();
      g.ellipse(x, y, 15, 11, -0.3, 0, 2 * PI);
      g.fill();
    }
  },
};
// what goes up instead: [colour, draw]
const mark = (text) => (g) => {
  g.font = '700 104px Outfit, sans-serif';
  g.textAlign = 'center';
  g.fillText(text, 0, 38);
};
const JOINS = [[ORANGE, STAR], [RED, mark('?')], [GREEN, BOLT], [ORANGE, mark('!')], [GREEN, mark('?')], [RED, STAR]];

// columns lean on the teacher's side: [x, y of the floor, z, mind, phone, hand goes up]
const SEATS = [
  [-0.7, 0, -1.7, 'chat', 1, 0], [0.52, 0, -1.7, 'football', 0, 1], [1.74, 0, -1.7, 'game', 1, 0],
  [-0.1, 0.85, -3.6, 'sleep', 0, 0], [1.12, 0.85, -3.6, 'music', 1, 1], [2.34, 0.85, -3.6, 'icecream', 0, 1],
];
const ZOOM = 1.2; // the class is built small and scaled up as one group
const SHIFT = -0.1;
const across = (x) => x * ZOOM + SHIFT; // where a seat ends up in the room
// where the daydreamers look: [turn, tilt]
const GAZE = [[0.1, 0.42], [0.85, -0.25], [-0.1, 0.42], [0.25, 0.55], [0.15, 0.4], [0.75, -0.3]];

function mascot(g) { // in a 200 x 200 box around 0, 0
  g.fillStyle = RED;
  g.beginPath();
  g.arc(6, 5, 84, 0, 2 * PI);
  g.fill();
  g.fillStyle = ORANGE;
  g.fill(new Path2D('M-22 -72C-20 -112 6 -112 4 -92C22 -108 40 -92 18 -74Z'));
  g.beginPath();
  g.arc(0, 0, 84, 0, 2 * PI);
  g.fill();
  for (const s of [-1, 1]) {
    for (const [r, color] of [[31, '#fff'], [23, DARK]]) {
      g.fillStyle = color;
      g.beginPath();
      g.arc(s * 35, -20, r, 0, 2 * PI);
      g.fill();
    }
    g.save();
    g.translate(s * 35 + 3, -23);
    g.scale(0.28, 0.28);
    g.fillStyle = '#fff';
    g.fill(new Path2D(STAR));
    g.restore();
  }
  g.fillStyle = DARK;
  const mouth = new Path2D('M-42 20H42C42 74 -42 74 -42 20Z');
  g.fill(mouth);
  g.save();
  g.clip(mouth);
  g.fillStyle = RED;
  g.beginPath();
  g.ellipse(0, 66, 30, 18, 0, 0, 2 * PI);
  g.fill();
  g.restore();
}

export function createClassroom(logo) {
  const root = new THREE.Group();
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.65, ...o });
  const flat = (o) => new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, ...o });
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = root) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const rbox = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 3, r);
  const icon = (size, px, draw) => add(new THREE.PlaneGeometry(size, size), flat({ map: canvasTexture(px, px, (g) => {
    g.translate(px / 2, px / 2);
    g.scale(px / 100, px / 100);
    draw(g);
  }) }));

  // things that change colour when the rocket passes: [material, before, after, x]
  const changing = [];
  const change = (before, after, x, o = {}) => {
    const m = std(before, { emissive: before, emissiveIntensity: 0.12, ...o });
    changing.push([m, new THREE.Color(before), new THREE.Color(after), x]);
    return m;
  };

  /* room: the bright wall and floor grow from the left over the grey ones */
  const wipes = [];
  const wipe = (h, map, x, y, z, o = {}) => {
    const m = add(new THREE.PlaneGeometry(1, h).translate(0.5, 0, 0), std('#ffffff', { map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.22, ...o }), x, y, z);
    m.receiveShadow = true;
    wipes.push(m);
    return m;
  };
  const wall = add(new THREE.PlaneGeometry(SIDE * 2, HEIGHT), std('#a3a6a6'), 0, HEIGHT / 2, -5);
  const floor = add(new THREE.PlaneGeometry(SIDE * 2, 16).rotateX(-PI / 2), std('#8d8a85'), 0, 0, 3);
  wall.receiveShadow = floor.receiveShadow = true;
  add(new THREE.PlaneGeometry(SIDE * 2, 0.9), std('#878b8c'), 0, 0.45, -4.995);
  wipe(HEIGHT, canvasTexture(2048, 1018, (g, w, h) => {
    g.fillStyle = CREAM;
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffe2bd';
    g.beginPath(); // a soft hill of colour behind the class
    g.moveTo(0, h);
    g.lineTo(0, h * 0.62);
    g.bezierCurveTo(w * 0.3, h * 0.35, w * 0.6, h * 0.8, w, h * 0.42);
    g.lineTo(w, h);
    g.fill();
    g.fillStyle = '#cfe9dd';
    g.beginPath();
    g.moveTo(0, h);
    g.lineTo(0, h * 0.86);
    g.bezierCurveTo(w * 0.35, h * 0.7, w * 0.65, h * 0.98, w, h * 0.72);
    g.lineTo(w, h);
    g.fill();
    [[0.42, 0.13, 0.5, ORANGE], [0.07, 0.42, 0.6, GREEN], [0.93, 0.12, 0.7, ORANGE], [0.88, 0.33, 0.4, RED], [0.67, 0.3, 0.45, GREEN]].forEach(([x, y, s, color]) => {
      g.save();
      g.translate(x * w, y * h);
      g.scale(s, s);
      g.fillStyle = color;
      g.fill(new Path2D(STAR));
      g.restore();
    });
  }), -SIDE, HEIGHT / 2, -4.98);
  const carpet = canvasTexture(1024, 1024, (g, w, h) => {
    g.fillStyle = '#ffd9ab';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffcf98';
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) g.fillRect((i * w) / 8, (j * h) / 8, w / 8, h / 8);
  });
  wipe(16, carpet, -SIDE, 0.006, 3, { roughness: 0.35 }).rotation.x = -PI / 2;
  add(new THREE.PlaneGeometry(SIDE * 2, 16).rotateX(PI / 2), change('#a9abab', '#fffaf2', 0), 0, HEIGHT, 3);
  for (const s of [-1, 1]) add(new THREE.PlaneGeometry(16, HEIGHT).rotateY(-s * PI / 2), change('#949898', s < 0 ? '#ffc48c' : '#a9d9c6', s * SIDE), s * SIDE, HEIGHT / 2, 3);
  const lamps = [-4.5, -1.5, 1.5, 4.5].map((x) => {
    const lamp = add(rbox(0.2, 0.05, 9, 0.02), new THREE.MeshBasicMaterial({ toneMapped: false }), x, HEIGHT - 0.03, 0.5);
    lamp.userData.x = x;
    return lamp;
  });

  /* the board: a wall of chalk notes, then a live question */
  const BX = -3.45;
  const BY = 4.3;
  add(rbox(4.3, 2.5, 0.1, 0.05), change('#6f6a62', ORANGE, BX), BX, BY, -4.9);
  add(new THREE.PlaneGeometry(4.1, 2.3), flat({ map: canvasTexture(1435, 805, (g, w, h) => {
    g.fillStyle = '#4b5650';
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.07)';
    for (let i = 0; i < 6; i++) g.fillRect(i * 260, 60 + ((i * 97) % 400), 330, 90);
    g.fillStyle = '#d5dad6';
    g.font = '600 66px Outfit, sans-serif';
    g.fillText('Chapter 7: Photosynthesis', 60, 95);
    g.strokeStyle = 'rgba(225,230,226,.62)';
    g.lineWidth = 5;
    for (let row = 0; row < 11; row++) { // notes nobody reads
      let x = 60;
      for (let k = 0; x < 1330; k++) {
        const word = 40 + ((row * 53 + k * 71) % 95);
        const y = 160 + row * 57;
        g.beginPath();
        for (let q = 0; q <= word; q += 6) g.lineTo(x + q, y + 9 * sin(q * 0.42 + row + k));
        g.stroke();
        x += word + 26;
      }
    }
  }) }), BX, BY, -4.84);
  const slide = add(new THREE.PlaneGeometry(4.1, 2.3), flat({ map: canvasTexture(1435, 805, (g, w, h) => {
    g.fillStyle = '#fff';
    g.fillRect(0, 0, w, h);
    g.fillStyle = DARK;
    g.font = '700 82px Outfit, sans-serif';
    g.fillText('What does a plant', 60, 120);
    g.fillText('need to make food?', 60, 212);
    ['Sunlight', 'Water', 'Air'].forEach((word, i) => {
      g.fillStyle = '#f3ede4';
      g.beginPath();
      g.roundRect(330, 300 + i * 158, 1045, 110, 30);
      g.fill();
      g.fillStyle = DARK;
      g.font = '600 62px Outfit, sans-serif';
      g.fillText(word, 60, 376 + i * 158);
    });
    g.translate(1240, 145);
    g.scale(1.15, 1.15);
    mascot(g);
  }) }), BX, BY, -4.83);
  const bars = [[ORANGE, 0.92], [GREEN, 0.74], [RED, 0.58]].map(([color, size], i) => {
    const m = add(new THREE.PlaneGeometry(1, 0.314).translate(0.5, 0, 0), flat({ color }), BX - 2.05 + 0.943, BY + 1.15 - 1.014 - i * 0.4514, -4.82);
    m.userData.size = size * 2.986;
    return m;
  });

  /* teacher */
  const teacher = createTeacher();

  /* children: a solid desk each, a tier for the back row */
  const group = new THREE.Group();
  group.scale.setScalar(ZOOM);
  group.position.set(SHIFT, 0, 0.3);
  root.add(group);
  const tier = add(rbox(4.6, 0.85, 1.9, 0.04), change('#777a7b', '#ffb877', 1.3), 1.15, 0.425, -4.05, group);
  tier.castShadow = tier.receiveShadow = true;
  const DESK = 0.7;
  const pupils = createPupils().map((person, i) => {
    const [x, y, z, mind] = SEATS[i];
    const desk = new THREE.Group();
    desk.position.set(x, y, z);
    desk.rotation.y = -0.12;
    group.add(desk);
    const top = change('#8b8378', '#fff8ee', across(x));
    const panel = change('#6f7374', [ORANGE, GREEN, RED][i % 3], across(x));
    for (const m of [add(rbox(1.08, 0.07, 0.5, 0.03), top, 0, DESK, 0.36, desk), add(rbox(1, DESK, 0.06, 0.02), panel, 0, DESK / 2, 0.52, desk), add(rbox(0.5, 0.62, 0.07, 0.04), panel, 0, DESK + 0.25, -0.26, desk)]) m.castShadow = m.receiveShadow = true;
    // an unread book, then a tablet to answer on
    const book = add(rbox(0.34, 0.05, 0.24, 0.01), std('#6d7f8c'), 0.34, DESK + 0.06, 0.36, desk);
    const tablet = add(rbox(0.3, 0.025, 0.22, 0.01), std(DARK), -0.3, DESK + 0.05, 0.36, desk);
    tablet.rotation.x = 0.25;
    add(new THREE.PlaneGeometry(0.26, 0.18).rotateX(-PI / 2), flat({ color: [GREEN, RED, ORANGE][i % 3] }), 0, 0.014, 0, tablet);

    const phone = add(rbox(0.13, 0.23, 0.02, 0.01), std(['#e0527a', '', '#7a5cd6', '', '#3aa6c9', ''][i] || '#333'), 0, 1.33, 0.5, person.root);
    phone.rotation.x = -0.5;
    add(new THREE.CircleGeometry(0.018, 16), std('#222'), -0.035, 0.08, 0.0105, phone);

    const cloud = icon(0.78, 320, (g) => { // thought bubble
      g.fillStyle = '#fff';
      for (const [cx, cy, r] of [[-22, -8, 20], [22, -8, 20], [0, -20, 23], [0, 4, 23], [-14, 28, 6], [-20, 41, 3.8]]) {
        g.beginPath();
        g.arc(cx, cy, r, 0, 2 * PI);
        g.fill();
      }
      g.translate(0, -8);
      g.scale(0.5, 0.5);
      MINDS[mind](g);
    });
    const [color, draw] = JOINS[i];
    const join = icon(0.44, 260, (g) => {
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(0, 0, 49, 0, 2 * PI);
      g.fill();
      g.fillStyle = color;
      g.scale(0.68, 0.68);
      if (typeof draw === 'string') g.fill(new Path2D(draw));
      else draw(g);
    });
    group.add(cloud, join);
    // clothes lose their colour in the grey room
    const tints = new Set();
    person.root.traverse((o) => { if (o.isMesh && !o.material.map && o.material !== phone.material) tints.add(o.material); });
    return { person, book, tablet, phone, cloud, join, tints: [...tints] };
  });
  const faded = [...pupils.map((p, i) => [p.tints, across(SEATS[i][0])]), [(() => {
    const all = new Set();
    teacher.root.traverse((o) => { if (o.isMesh && !o.material.map) all.add(o.material); });
    return [...all];
  })(), -2.05]].flatMap(([mats, x]) => mats.map((m) => {
    const hsl = m.color.getHSL({});
    return [m, new THREE.Color().setHSL(hsl.h, hsl.s * 0.45, hsl.l * 0.82), m.color.clone(), x];
  }));
  changing.push(...faded);

  /* bunting under the ceiling, logo, mascot */
  const flags = Array.from({ length: 17 }, (_, i) => {
    const x = -6.8 + i * 0.85;
    const flag = add(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-0.2, 0), new THREE.Vector2(0.2, 0), new THREE.Vector2(0, -0.42)])), new THREE.MeshBasicMaterial({ color: [ORANGE, GREEN, RED][i % 3], side: THREE.DoubleSide, toneMapped: false }), x, 7.02 - 0.16 * abs(sin((i * PI) / 4)), -4.6);
    flag.userData.x = x;
    return flag;
  });
  const LOGO_W = 3.5;
  const sign = add(new THREE.PlaneGeometry(LOGO_W, (LOGO_W * 241) / 857), flat({ map: canvasTexture(1714, 482, (g, w, h) => g.drawImage(logo, 0, 0, w, h)) }));
  const curi = icon(1.35, 600, (g) => {
    g.scale(0.44, 0.44);
    mascot(g);
  });

  /* rocket, flying along +x, with a trail of stars */
  const rocket = new THREE.Group();
  root.add(rocket);
  const spin = (points) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), 28).rotateZ(-PI / 2);
  add(spin([[0.14, -0.5], [0.24, -0.25], [0.27, 0], [0.24, 0.25], [0.17, 0.45]]), std(GREEN, { side: THREE.DoubleSide }), 0, 0, 0, rocket);
  add(spin([[0.17, 0.45], [0.09, 0.62], [0, 0.72]]), std(RED), 0, 0, 0, rocket);
  add(new THREE.TorusGeometry(0.13, 0.035, 12, 28), std('#fff'), 0.05, 0, 0.25, rocket);
  add(new THREE.CircleGeometry(0.12, 28), std(ORANGE), 0.05, 0, 0.27, rocket);
  for (const s of [-1, 1]) {
    const fin = add(new THREE.ExtrudeGeometry(new THREE.Shape([[-0.05, 0.2], [-0.5, 0.14], [-0.72, 0.42], [-0.42, 0.42]].map(([x, y]) => new THREE.Vector2(x, y))), { depth: 0.05, bevelEnabled: false }), std(RED, { side: THREE.DoubleSide }), 0, 0, -0.025, rocket);
    fin.scale.y = s;
  }
  const flame = add(new THREE.ConeGeometry(0.15, 0.6, 20).rotateZ(PI / 2).translate(-0.3, 0, 0), new THREE.MeshBasicMaterial({ color: '#ff8a2a', toneMapped: false }), -0.48, 0, 0, rocket);
  add(new THREE.ConeGeometry(0.08, 0.34, 20).rotateZ(PI / 2).translate(-0.17, 0, 0), new THREE.MeshBasicMaterial({ color: '#ffe27a', toneMapped: false }), 0, 0, 0.09, flame);
  const trail = Array.from({ length: 22 }, (_, i) => {
    const star = add(new THREE.PlaneGeometry(1, 1), flat({ color: [ORANGE, '#ffd15c', GREEN, RED][i % 4], map: canvasTexture(128, 128, (g) => {
      g.translate(64, 64);
      g.scale(1.25, 1.25);
      g.fillStyle = '#fff';
      g.fill(new Path2D(STAR));
    }) }));
    return star;
  });

  const flightY = (x) => 3.1 + 0.75 * sin(x * 0.55 + 0.4);

  function update(time, fix) {
    const front = lerp(-9.2, 10.5, fix); // where the rocket is
    const passed = (x) => smooth(front - x, 0.1, 1.5);
    const pop = (k) => k * (1 + 0.35 * sin(k * PI)); // a little bounce

    for (const [m, before, after, x] of changing) {
      const k = passed(x);
      m.color.lerpColors(before, after, k);
      if (m.emissiveIntensity === 0.12) m.emissive.copy(m.color);
    }
    const width = THREE.MathUtils.clamp(front + SIDE, 0.001, SIDE * 2);
    for (const m of wipes) {
      m.visible = width > 0.01;
      m.scale.x = width;
      m.material.map.repeat.x = width / (SIDE * 2);
    }
    lamps.forEach((lamp, i) => {
      const flicker = i === 2 && sin(time * 23) * sin(time * 1.7) > 0.55 ? 0.45 : 1;
      lamp.material.color.set('#c9cccb').multiplyScalar(flicker).lerp(new THREE.Color('#fff6e6'), passed(lamp.userData.x));
    });

    const board = passed(BX + 1.2);
    slide.material.opacity = board;
    slide.visible = board > 0;
    bars.forEach((b, i) => {
      const k = smooth(front, BX + 2 + i, BX + 5 + i);
      b.visible = k > 0;
      b.scale.x = max(0.001, b.userData.size * k * (1 + 0.03 * sin(time * 1.6 + i * 2)));
    });

    if (teacher.root.parent !== root) root.add(teacher.root); // also works in the HeyGen room
    teacher.root.scale.setScalar(1.2);
    teacher.root.position.set(-2.4, 0, -2.7);
    teacher.root.rotation.y = 0.42 + 0.12 * sin(time * 0.5);
    teacher.update(time + 4, { talk: 1, present: lerp(0.6 + 0.3 * sin(time * 0.9), 0.85 + 0.15 * sin(time * 1.5), passed(-2.05)) });

    pupils.forEach(({ person, book, tablet, phone, cloud, join }, i) => {
      const [x, y, z, mind, hasPhone, hand] = SEATS[i];
      const k = passed(across(x));
      const own = time + i * 1.7;
      const [turn, tilt] = GAZE[i];
      if (person.root.parent !== group) group.add(person.root); // they also play in the Genially room
      person.root.scale.setScalar(0.92);
      person.root.position.set(x, y - 0.36, z);
      person.root.rotation.y = lerp([0.12, 0.3, 0, 0.1, -0.05, 0.25][i], -0.38, k);
      const raised = hand * k * smooth(sin(own * 0.8), -0.9, -0.5);
      person.update(own, {
        seat: 1,
        kid: 1,
        phone: hasPhone * (1 - k),
        wave: raised,
        lookY: lerp(turn + 0.06 * sin(own * 0.7), -0.38, k),
        lookX: lerp(tilt, -0.08, k),
        bored: k < 0.5 && !hasPhone,
        asleep: mind === 'sleep' ? 1 - k : 0,
      });
      phone.visible = hasPhone === 1 && k < 0.98;
      phone.scale.setScalar(max(0.01, 1 - k));
      book.visible = k < 0.5;
      tablet.visible = k >= 0.5;
      tablet.scale.setScalar(max(0.01, pop(k)));
      const headX = x + (y ? 0.36 : 0.04); // the front row's bubbles float between the faces behind
      cloud.visible = k < 0.98;
      cloud.position.set(headX, y + 1.83 + 0.04 * sin(own * 1.4), z + 0.1);
      cloud.scale.setScalar(max(0.01, (1 - k) * (1 + 0.03 * sin(own * 2))));
      join.visible = k > 0.02;
      join.position.set(headX - 0.02, y + 1.72 + 0.07 * sin(own * 1.8), z + 0.1);
      join.rotation.z = 0.14 * sin(own * 1.5);
      join.scale.setScalar(max(0.01, pop(k)));
    });

    flags.forEach((f, i) => {
      const k = passed(f.userData.x);
      f.visible = k > 0;
      f.scale.setScalar(max(0.01, pop(k)));
      f.rotation.x = 0.16 * sin(time * 1.6 + i * 0.6);
    });
    const logoIn = passed(1.4);
    sign.visible = curi.visible = logoIn > 0;
    sign.scale.setScalar(max(0.01, pop(logoIn)));
    sign.position.set(1.15, 5.3 + 0.05 * sin(time * 1.1), -2);
    curi.scale.setScalar(max(0.01, pop(passed(4.4))));
    curi.position.set(4.35, 5.25 + 0.09 * abs(sin(time * 2.2)), -2.6);
    curi.rotation.z = 0.08 * sin(time * 2.2);

    rocket.visible = fix > 0 && fix < 1;
    rocket.position.set(front, flightY(front), 0.4);
    rocket.rotation.set(0.25 * sin(time * 3), 0, 0.4 * cos(front * 0.55 + 0.4));
    rocket.scale.setScalar(1.25);
    flame.scale.x = 1 + 0.25 * sin(time * 31);
    trail.forEach((star, i) => {
      const behind = 0.9 + i * 0.24;
      const at = front - behind;
      star.visible = rocket.visible;
      star.position.set(at, flightY(at) + 0.45 * sin(i * 2.4) * min(1, behind / 3), 0.3);
      star.rotation.z = time * 1.5 + i;
      star.scale.setScalar(0.5 * (1 - i / 24) * (0.7 + 0.3 * sin(time * 9 + i * 2)));
    });
  }
  update(0, 1);
  update(0, 0);
  return { root, update, teacher, children: pupils.map((p) => p.person) };
}
