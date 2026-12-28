// What floats over the work table in the Claude room, one board at a time:
// 0 projects, 1 the quiz, 2 the digital book, 3 skills, 4 connectors.
// Pictures: public/quiz.jpg, public/book-1.jpg to book-4.jpg, and a QR code for each link.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTexture } from './textures.js';

/* The wording on the boards. Edit it here. */
const PROJECTS = {
  title: 'Create a project',
  steps: ['Projects > “+ New Project”', 'Name it after one course', 'Add your syllabus and notes', 'Set project instructions'],
  note: 'Free plan: up to 5 projects',
};
const SKILLS = {
  title: 'Create a skill',
  steps: ['Settings > Capabilities: turn on file creation', 'Ask Claude to write your skill and zip it', 'Upload the ZIP in Customize > Skills', 'Switch it on, then just ask'],
  note: 'Some accounts show “Plugins” in place of “Customize”',
};
const CONNECT = ['Click “+” in a chat and open Connectors', 'Pick an app and press Connect', 'Ask: “What is on my calendar today?”'];
const FILES = ['Syllabus', 'Unit notes', 'Old papers'];
const PAPERS = ['Unit 1', 'Unit 2', 'Unit 3'];
const COURSE = 'Thermodynamics';
const SKILL = 'Question paper maker';

const INK = '#2b2725';
const CLAY = '#d97757';
const CREAM = '#fffaf2';
const { sin, cos, PI } = Math;
const { clamp } = THREE.MathUtils;
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const PX = 300; // canvas pixels per unit

const font = (weight, size) => `${weight} ${size}px Outfit, sans-serif`;
function wrap(g, text, width) {
  const rows = [''];
  for (const word of text.split(' ')) {
    const next = `${rows.at(-1)} ${word}`.trim();
    if (g.measureText(next).width > width && rows.at(-1)) rows.push(word);
    else rows[rows.length - 1] = next;
  }
  return rows;
}

function panel(w, h, color, draw = () => {}, radius = 0.12) {
  const map = canvasTexture(Math.round(w * PX), Math.round(h * PX), (g, cw, ch) => {
    g.fillStyle = color;
    g.beginPath();
    g.roundRect(0, 0, cw, ch, radius * PX);
    g.fill();
    draw(g, cw, ch);
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false }));
}

// a number in a clay circle
function number(g, n, x, y, r) {
  g.fillStyle = CLAY;
  g.beginPath();
  g.arc(x, y, r, 0, 2 * PI);
  g.fill();
  g.fillStyle = '#fff';
  g.font = font(700, r * 1.25);
  g.textAlign = 'center';
  g.fillText(n, x, y + r * 0.44);
  g.textAlign = 'left';
}

const TALL = 3.05; // the two boards with steps use the room under the logo
const stepsPanel = ({ title, steps, note }) => panel(3.95, TALL, INK, (g, w, h) => {
  g.fillStyle = '#ffb59b';
  g.font = font(700, 104);
  g.fillText(title, 62, 136);
  g.font = font(400, 68);
  let y = 200;
  steps.forEach((step, i) => {
    const rows = wrap(g, step, w - 220);
    number(g, i + 1, 102, y + 36, 38);
    g.fillStyle = '#fff';
    g.font = font(400, 68);
    rows.forEach((row, k) => g.fillText(row, 168, y + 60 + k * 72));
    y += rows.length * 72 + (steps.some((x) => wrap(g, x, w - 220).length > 1) ? 22 : 66);
  });
  g.fillStyle = '#ffd9a8';
  g.font = font(400, 42);
  g.fillText(note, 62, h - 34);
});

// a sheet of paper with a heading and grey lines
const sheet = (name, tick = false) => panel(0.72, 0.92, '#ffffff', (g, w, h) => {
  g.strokeStyle = '#d8cfc5';
  g.lineWidth = 6;
  g.beginPath();
  g.roundRect(3, 3, w - 6, h - 6, 18);
  g.stroke();
  g.fillStyle = INK;
  g.font = font(700, 38);
  g.textAlign = 'center';
  g.fillText(name, w / 2, 60);
  g.fillStyle = '#d5ccc2';
  for (let i = 0; i < (tick ? 4 : 6); i++) g.fillRect(28, 92 + i * 28, (w - 56) * (i % 3 === 2 ? 0.6 : 1), 11);
  if (!tick) return;
  g.fillStyle = '#1e7b46';
  g.beginPath();
  g.arc(w - 46, h - 44, 27, 0, 2 * PI);
  g.fill();
  g.strokeStyle = '#fff';
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(w - 58, h - 44);
  g.lineTo(w - 49, h - 34);
  g.lineTo(w - 33, h - 54);
  g.stroke();
}, 0.06);

export function createClaudeBoards({ quiz, quizCode, bookPages, bookCode }) {
  const root = new THREE.Group();
  root.position.set(-0.4, 2.52, -1.5);
  const boards = Array.from({ length: 5 }, () => {
    const g = new THREE.Group();
    root.add(g);
    return g;
  });
  const put = (parent, mesh, x = 0, y = 0, z = 0) => {
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const picture = (map, w, h) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, toneMapped: false }));
  const solid = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, emissive: color, emissiveIntensity: 0.15 });

  /* 0: files drop into a project folder */
  put(boards[0], stepsPanel(PROJECTS), -1.45);
  put(boards[0], panel(2.75, TALL, CREAM), 2.0);
  put(boards[0], new THREE.Mesh(new RoundedBoxGeometry(2.0, 1.12, 0.05, 3, 0.02), solid('#b9552f')), 2.0, -0.7, 0.05);
  put(boards[0], new THREE.Mesh(new RoundedBoxGeometry(0.8, 0.2, 0.05, 3, 0.02), solid('#b9552f')), 1.4, -0.09, 0.05);
  put(boards[0], panel(2.06, 0.92, CLAY, (g, w, h) => {
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.font = font(700, 74);
    g.fillText(COURSE, w / 2, h / 2 + 4);
    g.font = font(400, 48);
    g.fillText('project', w / 2, h / 2 + 66);
  }, 0.08), 2.0, -0.82, 0.3);
  const files = FILES.map((name, i) => put(boards[0], sheet(name), 1.35 + i * 0.65, 0, 0.12 + i * 0.05));

  /* 1 and 2: a link to open, with its QR code */
  const invite = (parent, code, lines) => {
    put(parent, panel(2.3, 2.45, '#ffffff', (g, w, h) => {
      g.fillStyle = INK;
      g.textAlign = 'center';
      g.font = font(700, 62);
      g.fillText(lines[0], w / 2, 82);
      g.font = font(400, 46);
      g.fillText(lines[1], w / 2, h - 42);
    }), 2.2);
    code.magFilter = THREE.NearestFilter;
    put(parent, picture(code, 1.75, 1.75), 2.2, 0, 0.02);
  };
  put(boards[1], panel(4.1, 2.45, INK), -1.35);
  put(boards[1], picture(quiz, 3.94, 3.94 * 9 / 16), -1.35, 0, 0.02);
  invite(boards[1], quizCode, ['Scan to play', '12 questions, no timer']);

  /* 2: an open book that turns its page */
  const PW = 1.76;
  const PH = 2.275;
  const book = put(boards[2], new THREE.Group(), -1.5, 0, 0.1);
  put(book, new THREE.Mesh(new RoundedBoxGeometry(PW * 2 + 0.16, PH + 0.14, 0.08, 3, 0.03), solid('#33353a')), 0, 0, -0.08);
  put(book, new THREE.Mesh(new THREE.BoxGeometry(PW * 2 + 0.03, PH + 0.02, 0.05), solid('#f1ece2')), 0, 0, -0.028);
  put(book, picture(bookPages[0], PW, PH), -PW / 2);
  put(book, picture(bookPages[3], PW, PH), PW / 2);
  const N = 18;
  const front = new THREE.PlaneGeometry(PW, PH, N, 1).translate(PW / 2, 0, 0);
  const back = front.clone();
  for (let i = 0; i < back.attributes.uv.count; i++) back.attributes.uv.setX(i, 1 - back.attributes.uv.getX(i));
  back.setAttribute('position', front.attributes.position); // one bending leaf, two printed sides
  const leaf = [[front, bookPages[1], THREE.FrontSide], [back, bookPages[2], THREE.BackSide]].map(([geo, map, side]) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map, side, toneMapped: false }));
    m.frustumCulled = false;
    return put(book, m);
  });
  const bend = (turn) => { // turn: 0 lies on the right, 1 lies on the left
    const p = leaf[0].geometry.attributes.position;
    let x = 0;
    let z = 0.012;
    for (let i = 0; i <= N; i++) {
      p.setXYZ(i, x, PH / 2, z);
      p.setXYZ(i + N + 1, x, -PH / 2, z);
      const a = clamp(turn * PI - 0.9 * sin(turn * PI) * (i / N - 0.35), 0, PI);
      x += (cos(a) * PW) / N;
      z += (sin(a) * PW) / N;
    }
    p.needsUpdate = true;
  };
  invite(boards[2], bookCode, ['Scan to read', 'Works on your phone']);

  /* 3: one skill keeps making papers in the same format */
  put(boards[3], stepsPanel(SKILLS), -1.45);
  put(boards[3], panel(2.75, TALL, CREAM), 2.0);
  const papers = PAPERS.map((name) => put(boards[3], sheet(name, true)));
  const skill = put(boards[3], panel(2.35, 0.82, CLAY, (g, w, h) => {
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.font = font(400, 46);
    g.fillText('skill', w / 2, 74);
    g.font = font(700, 62);
    g.fillText(SKILL, w / 2, h - 76);
  }, 0.1), 2.0, 0.95, 0.3);

  /* 4: three steps under the connector tiles */
  put(boards[4], panel(6.85, 1.2, INK, (g, w, h) => {
    CONNECT.forEach((text, i) => {
      const x = 50 + (i * (w - 60)) / 3;
      number(g, i + 1, x + 42, h / 2, 42);
      g.fillStyle = '#fff';
      g.font = font(600, 56);
      const rows = wrap(g, text, (w - 60) / 3 - 150);
      rows.forEach((row, k) => g.fillText(row, x + 108, h / 2 + 20 + (k - (rows.length - 1) / 2) * 66));
    });
  }), 0, -0.33);

  // up: 0 (folded away) to 1 (in place); topic: which board
  function update(time, up, topic) {
    root.visible = up > 0;
    if (!root.visible) return;
    root.scale.setScalar(Math.max(0.001, up));
    root.position.y = 1.3 + (topic === 0 || topic === 3 ? 1.52 : 1.22) * up + 0.02 * sin(time * 1.2);
    root.rotation.set((1 - up) * -0.9, 0.025 * sin(time * 0.6), 0);
    boards.forEach((b, i) => { b.visible = i === topic; });
    if (topic === 0) {
      files.forEach((f, i) => {
        const t = (time * 0.55 + 3 - i * 0.55) % 3; // one after another, then again
        const fall = smooth(t / 0.9);
        f.position.y = 0.95 - 1.45 * fall + (t > 0.9 ? 0.02 * sin(time * 2 + i) : 0);
        f.rotation.z = (1 - fall) * 0.25 * (i - 1) + (i - 1) * -0.05;
        f.visible = t > 0.03 && t < 2.95;
        f.scale.setScalar(Math.max(0.001, smooth(t / 0.25) * (1 - smooth((t - 2.7) / 0.28))));
      });
    }
    if (topic === 2) {
      const t = time % 9; // read, turn, read, turn back
      bend(t < 4.5 ? smooth((t - 2.6) / 1.7) : 1 - smooth((t - 7.1) / 1.7));
      book.rotation.set(-0.06, 0.05 * sin(time * 0.7), 0);
    }
    if (topic === 3) {
      skill.scale.setScalar(1 + 0.02 * sin(time * 3));
      papers.forEach((p, i) => {
        const t = (time * 0.6 + 4 - i * 0.6) % 4;
        const out = smooth(t / 0.8);
        p.position.set(2.0 + (i - 1) * 0.84 * out, 0.85 - 1.5 * out, 0.1 + i * 0.03);
        p.rotation.z = (1 - out) * 0.3 * (i - 1);
        p.visible = t > 0.03 && t < 3.95;
        p.scale.setScalar(Math.max(0.001, smooth(t / 0.3) * (1 - smooth((t - 3.7) / 0.28))));
      });
    }
  }
  return { root, update };
}
