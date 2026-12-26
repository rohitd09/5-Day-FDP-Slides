// The floating L / L / M that grows into Large / Language / Model.
import * as THREE from 'three';
import { Font } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import letters from './letters.json'; // outlines of just these letters, from Outfit Bold

const WORDS = ['Large', 'Language', 'Model'];
const SIZE = 1.36;
const PITCH = 1.55; // distance between rows
const { clamp, lerp } = THREE.MathUtils;
const pop = (t) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2; // overshoots a little

export function createLLM() {
  const root = new THREE.Group();
  const yellow = new THREE.MeshStandardMaterial({ color: '#ffcf08', roughness: 0.35, emissive: '#ffb400', emissiveIntensity: 0.22 });
  const white = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35, emissive: '#ffffff', emissiveIntensity: 0.12 });

  // dark screen that comes down behind the letters
  const board = new THREE.Mesh(
    new RoundedBoxGeometry(7.8, 5.55, 0.2, 4, 0.1),
    new THREE.MeshStandardMaterial({ color: '#222327', roughness: 0.5 }),
  );
  board.receiveShadow = true;
  board.castShadow = true;
  root.add(board);

  const font = new Font(letters);
  const group = new THREE.Group();
  root.add(group);
  const rows = WORDS.map((word) => {
    const row = new THREE.Group();
    group.add(row);
    let x = 0;
    const glyphs = [...word].map((c, k) => {
      const width = (letters.glyphs[c].ha / letters.resolution) * SIZE;
      const geo = new TextGeometry(c, {
        font, size: SIZE, depth: 0.2, curveSegments: 8, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.018, bevelSegments: 3,
      }).translate(-width / 2, 0, -0.1); // spin around the middle of the letter
      const mesh = new THREE.Mesh(geo, k ? white : yellow);
      mesh.castShadow = true;
      mesh.position.x = x + width / 2;
      x += width;
      row.add(mesh);
      return mesh;
    });
    return { row, glyphs };
  });

  // board, initial[i] and word[i] all run from 0 (hidden) to 1 (shown)
  function update(time, { board: down, initial, word }) {
    root.visible = down > 0;
    if (!root.visible) return;
    board.position.set(2.6, 2.95 + (1 - down) * 6, -2.2);
    const spread = word[0];
    group.position.set(lerp(2.1, -0.82, spread), 2.86, -0.6);
    group.scale.setScalar(lerp(1.05, 1, spread));
    rows.forEach(({ row, glyphs }, i) => {
      row.position.y = (1 - i) * PITCH - 0.45 + 0.045 * Math.sin(time * 1.2 + i * 1.4);
      row.rotation.x = 0.035 * Math.sin(time * 0.9 + i);
      glyphs.forEach((g, k) => {
        const n = glyphs.length - 1;
        const t = k ? clamp(word[i] * (1 + 0.28 * (n - 1)) - 0.28 * (k - 1), 0, 1) : initial[i];
        const shown = pop(t);
        g.visible = t > 0;
        g.scale.setScalar(Math.max(0.001, shown));
        g.position.y = (1 - t) * -0.5;
        g.position.z = 0.05 * Math.sin(time * 1.3 + i + k * 0.5);
        g.rotation.y = (1 - t) * -2.2 + 0.07 * Math.sin(time * 0.8 + i * 1.1 + k * 0.4);
      });
    });
  }

  return { root, update };
}
