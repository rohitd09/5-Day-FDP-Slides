// The Prompt Lab: the room for every prompt engineering page.
// Question marks and empty speech bubbles are designs on its walls.
import * as THREE from 'three';
import { Font } from 'three/addons/loaders/FontLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import letters from './letters.json';
import { labSignTexture, ledMaterial, seeded, techniqueTexture, tipPanel, tipsTexture } from './textures.js';

// A solid "?" centred on its own middle, `size` units tall (roughly)
export function questionMark(size, depth) {
  const geo = new TextGeometry('?', {
    font: new Font(letters), size: size * 1.35, depth, curveSegments: 10,
    bevelEnabled: true, bevelThickness: size * 0.03, bevelSize: size * 0.018, bevelSegments: 3,
  });
  return geo.center();
}

function emptyBubble(w, h) {
  const r = h * 0.3;
  const x = w / 2;
  const y = h / 2;
  const s = new THREE.Shape();
  s.moveTo(-x + r, -y);
  s.lineTo(-w * 0.2, -y);
  s.lineTo(-w * 0.28, -y - h * 0.3); // tail
  s.lineTo(0, -y);
  s.lineTo(x - r, -y);
  s.quadraticCurveTo(x, -y, x, -y + r);
  s.lineTo(x, y - r);
  s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y);
  s.quadraticCurveTo(-x, y, -x, y - r);
  s.lineTo(-x, -y + r);
  s.quadraticCurveTo(-x, -y, -x + r, -y);
  return new THREE.ExtrudeGeometry(s, { depth: 0.12, curveSegments: 8, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3 });
}

/* What the screen says for each technique. Edit the wording here. */
const TECHNIQUES = [
  {
    title: 'Zero Shot Prompting',
    concept: ['Direct Instructions', 'No Examples'],
    impact: ['Rapid Summarization', 'Quick Definitions'],
  },
  {
    title: 'Few Shot Prompting',
    concept: ['Provide input-output examples', 'Understands the pattern and structure'],
    impact: ['Consistent questions', 'Standardized feedback'],
  },
  {
    title: 'Chain of Thought Prompting',
    concept: ['Instruct AI to “think step by step”'],
    impact: ['Reliable outcome', 'Problem solving', 'Reasoning', 'Logical outlines'],
  },
  {
    title: 'Role Based Prompting',
    concept: ['Make AI think and act in a certain way with an idea of the outcome'],
    impact: ['An output fit for a given situation:', '• Designing lectures', '• Student feedback', '• Preparing interview questions', '• Creating training materials'],
  },
];

/* The last board: four tips, each with a sample prompt */
export const TIPS = [
  { title: 'Multi-Turn Chat', prompt: 'Ask me questions one at a time before you give your final answer.' },
  { title: 'Set Quality Standards', prompt: 'Give me an answer in the top 5%, not what 95% of people would say.' },
  { title: 'Negative Prompting', prompt: 'Design a poster for my class. Do not make a cartoon image.' },
  { title: 'Prompt by AI', prompt: 'Here is my idea and all my details. Write the best prompt for it.' },
];

export function createPromptLab() {
  const root = new THREE.Group();
  const std = (color, glow = 0, roughness = 0.6) => new THREE.MeshStandardMaterial({ color, roughness, emissive: color, emissiveIntensity: glow });
  const add = (geo, mat, x, y, z, cast = false) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.receiveShadow = true;
    m.castShadow = cast;
    root.add(m);
    return m;
  };

  /* room */
  const BACK = -5;
  const SIDE = 7.4;
  const HEIGHT = 7.35;
  const wall = std('#ffcc12', 0.18);
  const white = std('#ffffff', 0.12);
  const amber = std('#f0a800', 0.1);
  const ink = std('#3a3a38');
  add(new THREE.PlaneGeometry(SIDE * 2, 16).rotateX(-Math.PI / 2), std('#ece8df', 0, 0.25), 0, 0, 3);
  add(new THREE.PlaneGeometry(SIDE * 2, HEIGHT), wall, 0, HEIGHT / 2, BACK);
  add(new THREE.PlaneGeometry(SIDE * 2, 16).rotateX(Math.PI / 2), std('#ffffff', 0.45), 0, HEIGHT, 3);
  add(new THREE.BoxGeometry(SIDE * 2, 0.2, 0.06), ink, 0, 0.1, BACK + 0.03);
  for (const s of [-1, 1]) {
    add(new THREE.PlaneGeometry(16, HEIGHT).rotateY(-s * Math.PI / 2), wall, s * SIDE, HEIGHT / 2, 3);
    add(new THREE.BoxGeometry(0.06, 0.2, 16), ink, s * (SIDE - 0.03), 0.1, 3);
  }
  const lamp = new THREE.MeshBasicMaterial({ color: '#fffdf2', toneMapped: false });
  for (const x of [-4.5, -1.5, 1.5, 4.5]) add(new THREE.BoxGeometry(0.2, 0.05, 9), lamp, x, HEIGHT - 0.03, 0.5);

  /* wall designs: question marks and empty speech bubbles in low relief */
  const mark = questionMark(1, 0.1);
  const bubbles = [emptyBubble(1.9, 1.15), emptyBubble(1.4, 1.0)];
  const r = seeded(17);
  const makeBins = () => new Map([[white, []], [amber, []], [ink, []]]);
  const backWall = makeBins();
  const sideWalls = makeBins(); // no shadows: low sun would streak them across the room
  const mount = (bins, row, col, place) => {
    const isBubble = (row + col) % 2 === 0;
    const mat = isBubble ? white : [amber, ink, white][(col + row * 2) % 3];
    const size = isBubble ? 0.55 + r() * 0.22 : 0.62 + r() * 0.42;
    const geo = (isBubble ? bubbles[Math.floor(r() * 2)] : mark).clone();
    geo.scale(size, size, 0.6).rotateZ((r() - 0.5) * 0.45);
    if (place(geo, r() - 0.5, r() - 0.5)) bins.get(mat).push(geo);
  };
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 8; col++) {
      mount(backWall, row, col, (geo, jx, jy) => {
        const x = (col - 3.5) * 1.82 + jx * 0.35;
        if (row === 0 && (Math.abs(x) < 2.9 || Math.abs(Math.abs(x) - 4) < 0.7)) return false; // bench, speakers
        geo.translate(x, 1.35 + row * 1.32 + jy * 0.25, BACK + 0.06);
        return true;
      });
    }
    for (const s of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        mount(sideWalls, row, k + (s > 0 ? 1 : 0), (geo, jx, jy) => {
          geo.rotateY(-s * Math.PI / 2).translate(s * (SIDE - 0.06), 1.35 + row * 1.32 + jy * 0.25, BACK + 1.3 + k * 1.9 + jx * 0.3);
          return true;
        });
      }
    }
  }
  for (const [mat, geos] of backWall) add(mergeGeometries(geos), mat, 0, 0, 0, true);
  for (const [mat, geos] of sideWalls) add(mergeGeometries(geos), mat, 0, 0, 0);

  /* room name, high on the back wall so it stays visible on every page */
  add(new RoundedBoxGeometry(4.3, 0.98, 0.14, 3, 0.06), std('#33353a'), 0, 6.45, BACK + 0.1, true);
  add(new THREE.PlaneGeometry(4.14, 0.82), new THREE.MeshBasicMaterial({ map: labSignTexture(), toneMapped: false }), 0, 6.45, BACK + 0.175);

  /* lab bench with flasks */
  add(new RoundedBoxGeometry(4.6, 0.95, 0.8, 3, 0.05), white, 0, 0.5, BACK + 0.75, true);
  add(new RoundedBoxGeometry(4.8, 0.09, 0.95, 3, 0.04), ink, 0, 1.02, BACK + 0.75, true);
  const glass = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.05, transparent: true, opacity: 0.38, side: THREE.DoubleSide });
  const flask = new THREE.LatheGeometry([[0, 0], [0.26, 0], [0.28, 0.04], [0.08, 0.42], [0.08, 0.62], [0.1, 0.64]].map(([x, y]) => new THREE.Vector2(x, y)), 28);
  const liquid = new THREE.LatheGeometry([[0, 0.02], [0.245, 0.02], [0.255, 0.05], [0.16, 0.25], [0, 0.25]].map(([x, y]) => new THREE.Vector2(x, y)), 28);
  [[-1.7, '#d32228', 1], [-0.95, '#2f9bd8', 0.78], [1.05, '#36a86b', 0.85], [1.75, '#ff8a1f', 1.05]].forEach(([x, color, k]) => {
    add(liquid, std(color, 0.25, 0.3), x, 1.07, BACK + 0.75).scale.setScalar(k);
    add(flask, glass, x, 1.07, BACK + 0.75).scale.setScalar(k);
  });

  // digital screen that comes down between Cooper and Smark
  const screen = new THREE.Group();
  const frame = new THREE.Mesh(new RoundedBoxGeometry(7.94, 5.05, 0.3, 4, 0.1), std('#33353a'));
  frame.position.z = -0.16;
  frame.castShadow = true;
  const boards = [...TECHNIQUES.map(techniqueTexture), tipsTexture(TIPS)];
  const led = ledMaterial(boards[0]);
  screen.scale.setScalar(0.92);
  screen.add(frame, new THREE.Mesh(new THREE.PlaneGeometry(7.6, 4.71), led));
  root.add(screen);

  // down: 0 (above the picture) to 1 (in place); tech: which board it shows
  function update(time, down, tech) {
    led.uniforms.map.value = boards[tech];
    screen.visible = down > 0;
    screen.position.set(0, 2.95 + (1 - down) * 6.5, -1.9);
    led.uniforms.time.value = time;
  }

  // bottom right corner of a tip's panel, for its copy button
  function tipCorner(i, target) {
    screen.updateWorldMatrix(true, false);
    const [x, y] = tipPanel(i);
    return screen.localToWorld(target.set(((x + 960 - 34) / 2048 - 0.5) * 7.6, (0.5 - (y + 571 - 34) / 1270) * 4.71, 0));
  }

  return { root, update, tipCorner };
}
