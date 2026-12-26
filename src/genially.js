// The Genially room: the children from the classroom now play study games in three teams.
// Every team has a big screen with its own game; when it wins, it cheers and confetti falls.
// Logo: public/genially.svg
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTexture, seeded } from './textures.js';

const { PI, sin, cos, abs, max, min, floor } = Math;
const smooth = THREE.MathUtils.smoothstep;
const mod = THREE.MathUtils.euclideanModulo;
const INK = '#00092d';
const RAINBOW = ['#f2b344', '#f5695e', '#ef4b87', '#8a4bff', '#4f7bff', '#4fd8e8', '#7be495'];
const TEAMS = ['#ef4b87', '#8a4bff', '#1fa8c9'];
const RIGHT = '#1f9d68';
const SECONDS = 9; // one round of a game
const WIN = 0.62; // the part of a round where the team wins

const write = (g, text, x, y, size, color = INK, align = 'center', weight = 600) => {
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
const tick = (g, x, y, s, color = '#fff') => {
  g.strokeStyle = color;
  g.lineWidth = s * 0.28;
  g.lineCap = g.lineJoin = 'round';
  g.stroke(new Path2D(`M${x - s * 0.5} ${y}l${s * 0.36} ${s * 0.4} ${s * 0.64} ${-s * 0.8}`));
};

/* the games; each one is a list of pictures shown one after another during a round.
   They are drawn when the room is made, because the font has to be loaded first */
const SW = 960;
const SH = 780;
const screen = (title, color, draw) => canvasTexture(SW, SH, (g) => {
  round(g, '#fff', 0, 0, SW, SH, 50);
  g.save();
  g.beginPath();
  g.roundRect(0, 0, SW, SH, 50);
  g.clip();
  g.fillStyle = color;
  g.fillRect(0, 0, SW, 142);
  g.restore();
  write(g, title, SW / 2, 72, 84, '#fff', 'center', 700);
  draw(g);
});

const drawQuiz = () => [0, 1].map((answered) => screen('Quiz', TEAMS[0], (g) => {
  write(g, 'Which planet is', SW / 2, 212, 76);
  write(g, 'the largest?', SW / 2, 296, 76);
  ['Mars', 'Jupiter', 'Venus', 'Earth'].forEach((name, i) => {
    const x = 50 + (i % 2) * 440;
    const y = 372 + floor(i / 2) * 192;
    const right = answered && i === 1;
    round(g, right ? RIGHT : answered ? '#e9e9f2' : ['#f2b344', '#ef6f9f', '#8f7bff', '#5cc7da'][i], x, y, 420, 168, 34);
    write(g, name, x + 210 - (right ? 34 : 0), y + 86, 74, answered && !right ? '#8b8fa5' : right ? '#fff' : INK);
    if (right) tick(g, x + 358, y + 84, 56);
  });
}));

const PAIRS = [['H₂O', 0], ['Salt', 1], ['CO₂', 2], ['NaCl', 1], ['Carbon dioxide', 2], ['Water', 0]];
const PAIR_COLORS = ['#5cc7da', '#f2b344', '#7be495'];
const drawMemory = () => [0, 1, 2, 3].map((found) => screen('Match the pairs', TEAMS[1], (g) => {
  PAIRS.forEach(([text, pair], i) => {
    const x = 40 + (i % 3) * 300;
    const y = 180 + floor(i / 3) * 292;
    const open = pair < found;
    round(g, open ? PAIR_COLORS[pair] : '#d9d0ff', x, y, 280, 268, 34);
    if (!open) return write(g, '?', x + 140, y + 134, 150, TEAMS[1], 'center', 700);
    const lines = text.split(' ');
    lines.forEach((l, k) => write(g, l, x + 140, y + 134 + (k - (lines.length - 1) / 2) * 66, lines.length > 1 ? 58 : 82));
  });
}));

// squares of the board race, from the start to the flag
const PATH = [];
for (let i = 0; i < 5; i++) PATH.push([110 + i * 185, 670]);
PATH.push([850, 540]);
for (let i = 4; i >= 0; i--) PATH.push([110 + i * 185, 410]);
PATH.push([110, 285]);
const TRACK = [...PATH, [330, 285]]; // the counters go on to the flag
const drawRace = () => [screen('Race to the flag', TEAMS[2], (g) => {
  g.strokeStyle = '#e3e6f3';
  g.lineWidth = 60;
  g.lineJoin = 'round';
  g.beginPath();
  PATH.forEach(([x, y]) => g.lineTo(x, y));
  g.lineTo(300, 240);
  g.stroke();
  PATH.forEach(([x, y], i) => {
    round(g, RAINBOW[i % 7], x - 62, y - 50, 124, 100, 26);
    write(g, i % 4 === 2 ? '?' : i + 1, x, y, 60, '#fff', 'center', 700);
  });
  g.fillStyle = INK;
  g.fillRect(300, 172, 12, 130);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { // chequered flag
    g.fillStyle = (i + j) % 2 ? '#fff' : INK;
    g.fillRect(312 + i * 22, 172 + j * 20, 22, 20);
  }
  write(g, 'Finish!', 640, 240, 78, INK, 'center', 700);
})];

// a door with three locks: every solved clue opens one
const drawEscape = () => [0, 1, 2, 3].map((solved) => canvasTexture(900, 700, (g, w, h) => {
  round(g, INK, 0, 0, w, h, 56);
  write(g, 'Escape room', w / 2, 84, 80, '#fff', 'center', 700);
  const open = solved === 3;
  round(g, open ? '#ffe9a8' : '#6b4a3a', 70, 160, 300, 480, 20); // door, or the light behind it
  if (open) {
    g.fillStyle = '#6b4a3a';
    g.fill(new Path2D('M70 160L170 205V595L70 640Z'));
  } else {
    round(g, '#7d5947', 105, 200, 230, 180, 12);
    round(g, '#7d5947', 105, 420, 230, 180, 12);
    g.fillStyle = '#f2b344';
    g.beginPath();
    g.arc(335, 402, 17, 0, 2 * PI);
    g.fill();
  }
  ['7 × 8 = 56', 'Fe is iron', 'Past of go: went'].forEach((clue, i) => {
    const y = 222 + i * 128;
    const done = i < solved;
    round(g, done ? RIGHT : '#2a3358', 420, y - 48, 430, 98, 26);
    if (done) write(g, clue, 635, y, 48, '#fff');
    else write(g, `Clue ${i + 1}`, 635, y, 54, '#aab2d8');
  });
  write(g, open ? 'You are out!' : 'Solve to escape', 635, 612, 58, open ? '#7be495' : '#fff');
}));

export function createGeniallyRoom(logo, children) {
  const root = new THREE.Group();
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
  const lit = (color, o = {}) => std(color, { emissive: color, emissiveIntensity: 0.2, ...o });
  const flat = (o) => new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, ...o });
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = root) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const rbox = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 3, r);

  const [quiz, memory, race, escape] = [drawQuiz(), drawMemory(), drawRace(), drawEscape()];

  /* room */
  const SIDE = 7.4;
  const HEIGHT = 7.35;
  const wall = canvasTexture(2048, 1018, (g, w, h) => {
    g.fillStyle = '#f1eeff';
    g.fillRect(0, 0, w, h);
    // a rainbow rises behind the class, like the ring of the logo
    RAINBOW.forEach((color, i) => {
      g.strokeStyle = color;
      g.globalAlpha = 0.34;
      g.lineWidth = 46;
      g.beginPath();
      g.arc(w / 2, h * 1.05, 960 - i * 46, PI, 0);
      g.stroke();
    });
  });
  const back = add(new THREE.PlaneGeometry(SIDE * 2, HEIGHT), std('#ffffff', { map: wall, emissive: '#ffffff', emissiveMap: wall, emissiveIntensity: 0.22 }), 0, HEIGHT / 2, -5);
  const floor3d = add(new THREE.PlaneGeometry(SIDE * 2, 16).rotateX(-PI / 2), std('#d9d3f7', { roughness: 0.3 }), 0, 0, 3);
  back.receiveShadow = floor3d.receiveShadow = true;
  add(new THREE.PlaneGeometry(SIDE * 2, 16).rotateX(PI / 2), lit('#ffffff', { emissiveIntensity: 0.4 }), 0, HEIGHT, 3);
  for (const s of [-1, 1]) add(new THREE.PlaneGeometry(16, HEIGHT).rotateY(-s * PI / 2), lit(s < 0 ? '#ffc9dc' : '#bfe9f2'), s * SIDE, HEIGHT / 2, 3);
  [-4.5, -1.5, 1.5, 4.5].forEach((x, i) => add(rbox(0.2, 0.05, 9, 0.02), new THREE.MeshBasicMaterial({ color: RAINBOW[i * 2], toneMapped: false }), x, HEIGHT - 0.03, 0.5));

  /* a giant board game on the floor, with its dice */
  for (let i = 0; i < 7; i++) {
    const tile = add(rbox(0.52, 0.05, 0.52, 0.02), lit(RAINBOW[i]), -1.77 + i * 0.57, 0.025, 0.35 + 0.16 * sin(i * 0.9));
    tile.rotation.y = 0.12 * cos(i * 0.9);
    tile.receiveShadow = true;
  }
  const PIPS = [1, 6, 2, 5, 3, 4]; // +x, -x, +y, -y, +z, -z
  const face = (n) => canvasTexture(128, 128, (g) => {
    g.fillStyle = '#fff';
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = INK;
    const at = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[n];
    for (const k of at) {
      g.beginPath();
      g.arc(32 + (k % 3) * 32, 32 + floor(k / 3) * 32, 12, 0, 2 * PI);
      g.fill();
    }
  });
  const dice = add(new THREE.BoxGeometry(0.34, 0.34, 0.34), PIPS.map((n) => std('#ffffff', { map: face(n), roughness: 0.3 })));
  dice.castShadow = true;

  /* three teams: screen, table, two children, tablets */
  const teams = [-1, 0, 1].map((side, i) => {
    const x = -0.08 + side * 1.98;
    const show = add(new THREE.PlaneGeometry(1.84, (1.84 * SH) / SW), flat({ map: [quiz, memory, race][i][0] }), x, 3.28, -3.6);
    add(rbox(1.94, 1.6, 0.08, 0.07), std(INK, { roughness: 0.4 }), x, 3.28, -3.66);
    const table = add(rbox(1.8, 0.08, 0.62, 0.03), std('#ffffff'), x, 0.84, -1.62);
    const panel = add(rbox(1.7, 0.82, 0.07, 0.03), lit(TEAMS[i]), x, 0.41, -1.42);
    for (const m of [table, panel]) m.castShadow = m.receiveShadow = true;
    for (const s of [-1, 1]) {
      const tablet = add(rbox(0.42, 0.03, 0.3, 0.012), std(INK), x + s * 0.43, 0.93, -1.6);
      tablet.rotation.x = 0.4;
      add(new THREE.PlaneGeometry(0.37, 0.25).rotateX(-PI / 2), flat({ color: RAINBOW[(i * 2 + (s + 1) / 2) % 7] }), 0, 0.017, 0, tablet);
    }
    const points = add(new THREE.PlaneGeometry(0.9, 0.36), flat({ map: canvasTexture(450, 180, (g, w, h) => {
      round(g, RIGHT, 0, 0, w, h, h / 2);
      write(g, '+10 points', w / 2, h / 2, 72, '#fff', 'center', 700);
    }) }), x, 2, -1.2);
    return { x, show, points };
  });
  const pawns = ['#ef4b87', INK].map((color, i) => {
    const pawn = new THREE.Group();
    root.add(pawn);
    add(new THREE.CircleGeometry(0.085, 24), flat({ color: '#fff' }), 0, 0, 0, pawn);
    add(new THREE.CircleGeometry(0.066, 24), flat({ color }), 0, 0, 0.005, pawn);
    pawn.userData.lag = i;
    return pawn;
  });

  /* escape room on the left, team scores on the right */
  const PW = 3;
  const PH = (PW * 700) / 900;
  const door = add(new THREE.PlaneGeometry(PW, PH), flat({ map: escape[0] }));
  const scores = add(new THREE.PlaneGeometry(PW, PH), flat({ map: canvasTexture(900, 700, (g, w, h) => {
    round(g, INK, 0, 0, w, h, 56);
    write(g, 'Leaderboard', w / 2, 84, 80, '#fff', 'center', 700);
    ['Pink', 'Purple', 'Blue'].forEach((name, i) => {
      write(g, name, 60, 245 + i * 150, 62, '#fff', 'left');
      round(g, '#2a3358', 290, 200 + i * 150, 550, 90, 45);
    });
  }) }));
  const bars = TEAMS.map((color, i) => add(new THREE.PlaneGeometry(1, 0.3).translate(0.5, 0, 0), flat({ color }), -PW / 2 + 290 / 300, PH / 2 - (245 + i * 150) / 300, 0.01, scores));

  const LOGO_W = 3.9;
  const sign = add(new THREE.PlaneGeometry(LOGO_W, LOGO_W / 3), flat({ map: canvasTexture(1920, 640, (g, w, h) => g.drawImage(logo, 0, 0, w, h)) }));

  /* confetti: a handful of flakes for every team */
  const FLAKES = 22;
  const rnd = seeded(7);
  const flakes = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.09, 0.055), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), FLAKES * 3);
  flakes.frustumCulled = false;
  const seeds = Array.from({ length: FLAKES * 3 }, (_, i) => {
    flakes.setColorAt(i, new THREE.Color(RAINBOW[i % 7]));
    return [rnd(), rnd(), rnd(), rnd()];
  });
  root.add(flakes);
  const flake = new THREE.Object3D();

  function update(time) {
    sign.position.set(0, 5.68 + 0.05 * sin(time * 1.1), -2);
    sign.rotation.y = 0.05 * sin(time * 0.6);

    const rounds = teams.map((_, i) => mod(time / SECONDS + i / 3 + 0.1, 1)); // the teams win in turn
    const won = rounds.map((p) => smooth(p, WIN, WIN + 0.03) * (1 - smooth(p, 0.94, 0.99)));
    teams[0].show.material.map = quiz[rounds[0] > WIN ? 1 : 0];
    teams[1].show.material.map = memory[[0.2, 0.42, WIN].filter((t) => rounds[1] > t).length];
    teams.forEach(({ points, x }, i) => {
      points.visible = won[i] > 0.01;
      points.scale.setScalar(max(0.01, won[i]));
      points.position.set(x, 2.28 + 0.04 * sin(time * 3), -1.2);
    });

    // counters hop from square to square on the race screen
    pawns.forEach((pawn) => {
      const { lag } = pawn.userData;
      const goal = TRACK.length - (lag ? 4 : 1);
      const at = min(goal, smooth(rounds[2], 0, WIN) * goal * 1.02);
      const step = min(TRACK.length - 2, floor(at));
      const k = smooth(at - step, 0.3, 1);
      const mix = (n) => TRACK[step][n] + (TRACK[step + 1][n] - TRACK[step][n]) * k;
      const px = 1.84 / SW;
      const { x, y, z } = teams[2].show.position;
      pawn.position.set(x + (mix(0) - SW / 2 + (lag ? 26 : -26)) * px, y - (mix(1) - 14 - SH / 2) * px + 0.09 * sin(k * PI), z + 0.02 + lag * 0.01);
    });

    children.forEach((person, i) => {
      const team = floor(i / 2);
      const s = i % 2 ? 1 : -1;
      const cheer = won[team];
      const own = time + i * 1.9;
      if (person.root.parent !== root) root.add(person.root);
      person.root.scale.setScalar(1.06);
      person.root.position.set(teams[team].x + s * 0.43, -0.32 + 0.1 * cheer * abs(sin(time * 5 + i)), -2.05);
      person.root.rotation.y = -s * 0.12;
      const chat = smooth(sin(own * 0.9), 0.3, 0.7); // looks at the partner now and then
      person.update(own, { seat: 1, kid: 1, cheer, talk: chat, lookX: 0.24 * (1 - cheer) * (1 - chat), lookY: -s * 0.5 * chat * (1 - cheer) });
    });

    door.material.map = escape[floor(mod(time / 2.5, 4))];
    door.position.set(-5.15, 5.2 + 0.04 * sin(time * 0.9), -3.2);
    scores.position.set(5.15, 5.2 + 0.04 * sin(time * 0.9 + 2), -3.2);
    door.rotation.y = 0.07 + 0.03 * sin(time * 0.6);
    scores.rotation.y = -0.07 - 0.03 * sin(time * 0.6 + 1);
    bars.forEach((b, i) => { b.scale.x = 1.12 + 0.16 * sin(time * 0.35 + i * 2.1) + 0.45 * won[i]; });

    // the dice hops along the floor game
    const hop = mod(time / 1.6, 12);
    const n = floor(hop);
    const q = smooth(hop - n, 0, 0.6);
    const spot = n < 6 ? n + q : 12 - n - q;
    dice.position.set(-1.77 + spot * 0.57, 0.22 + 0.45 * sin(q * PI), 0.35 + 0.16 * sin(spot * 0.9));
    dice.rotation.set((q * PI) / 2 + (n * PI) / 2, 0.3, 0);

    seeds.forEach(([a, b, c, d], i) => {
      const team = floor(i / FLAKES);
      const fall = (rounds[team] - WIN) * SECONDS - d * 0.6;
      const on = fall > 0 && won[team] > 0.01;
      flake.position.set(teams[team].x + (a - 0.5) * 1.9 + 0.12 * sin(time * 3 + i), 4.2 - fall * (0.9 + b * 0.6), -1.9 + c * 0.9);
      flake.rotation.set(time * (2 + a * 4), time * 2 + i, i);
      flake.scale.setScalar(on && flake.position.y > 0.1 ? 1 : 0);
      flake.updateMatrix();
      flakes.setMatrixAt(i, flake.matrix);
    });
    flakes.instanceMatrix.needsUpdate = true;
  }
  return { root, update };
}
