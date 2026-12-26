// The Gemini Notebook room: its walls run through Google's colours like a
// rainbow, with the Gemini Notebook logo floating in the middle.
import * as THREE from 'three';
import { createAgents } from './agents.js';
import { canvasTexture } from './textures.js';

const COLORS = ['#ea4335', '#fbbc04', '#34a853', '#4285f4']; // left to right

// Redrawn from reference/gemini-notebook-logo.png so it stays sharp on a projector
function logoTexture() {
  return canvasTexture(2720, 330, (g) => {
    g.translate(30, 10);
    g.scale(0.3, 0.3);
    const legs = g.createLinearGradient(0, 0, 600, 0);
    legs.addColorStop(0, '#aca6f7');
    legs.addColorStop(0.3, '#a9a8f8');
    legs.addColorStop(0.75, '#72b8fb');
    g.lineWidth = 105;
    // three arches that share their left leg: [radius, colour]
    for (const [r, color] of [[432, '#2f7dfb'], [335, '#4a9cff'], [240, legs]]) {
      g.strokeStyle = color;
      g.beginPath();
      g.moveTo(53, 850);
      g.lineTo(53, 640);
      g.arc(53 + r, 640, r, Math.PI, 0);
      g.lineTo(53 + 2 * r, 850);
      g.stroke();
    }
    g.fillStyle = '#1f1f1f';
    g.font = '500 100px "Google Sans", sans-serif';
    g.font = `500 ${(100 * 7380) / g.measureText('Gemini Notebook').width}px "Google Sans", sans-serif`;
    g.fillText('Gemini Notebook', 1240, 850);
  });
}

// one smooth rainbow across the whole wall
const wallTexture = () => canvasTexture(1024, 4, (g, w, h) => {
  const rainbow = g.createLinearGradient(0, 0, w, 0);
  ['#f4574a', '#ff9a3d', '#ffd04a', '#6fce7c', '#45b5d9', '#5b95f7'].forEach((color, i, all) => rainbow.addColorStop(i / (all.length - 1), color));
  g.fillStyle = rainbow;
  g.fillRect(0, 0, w, h);
});

export function createNotebookRoom() {
  const root = new THREE.Group();
  const std = (color, glow = 0.12, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, emissive: color, emissiveIntensity: glow, ...o });
  const add = (geo, mat, x, y, z) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.receiveShadow = true;
    root.add(m);
    return m;
  };

  const BACK = -5;
  const SIDE = 7.4;
  const HEIGHT = 7.35;
  const map = wallTexture();
  add(new THREE.PlaneGeometry(SIDE * 2, 16).rotateX(-Math.PI / 2), std('#f4f6fb', 0, { roughness: 0.22 }), 0, 0, 3);
  add(new THREE.PlaneGeometry(SIDE * 2, HEIGHT), std('#ffffff', 0.2, { map, emissiveMap: map }), 0, HEIGHT / 2, BACK);
  add(new THREE.PlaneGeometry(SIDE * 2, 16).rotateX(Math.PI / 2), std('#ffffff', 0.45), 0, HEIGHT, 3);
  add(new THREE.PlaneGeometry(16, HEIGHT).rotateY(Math.PI / 2), std('#f4574a', 0.25), -SIDE, HEIGHT / 2, 3);
  add(new THREE.PlaneGeometry(16, HEIGHT).rotateY(-Math.PI / 2), std('#5b95f7', 0.25), SIDE, HEIGHT / 2, 3);

  // light strips on the ceiling
  COLORS.forEach((color, i) => {
    add(new THREE.BoxGeometry(0.22, 0.05, 9), new THREE.MeshBasicMaterial({ color, toneMapped: false }), (i - 1.5) * 3, HEIGHT - 0.03, 0.5);
  });

  const logo = new THREE.Mesh(
    new THREE.PlaneGeometry(6.3, (6.3 * 330) / 2720),
    new THREE.MeshBasicMaterial({ map: logoTexture(), transparent: true, toneMapped: false }),
  );
  const agents = createAgents();
  root.add(logo, agents.root);

  function update(time) {
    logo.position.set(0, 5.4 + 0.07 * Math.sin(time * 1.1), -2);
    agents.update(time);
    logo.rotation.set(0, 0.06 * Math.sin(time * 0.6), 0.012 * Math.sin(time * 0.8));
  }
  update(0);
  return { root, update };
}
