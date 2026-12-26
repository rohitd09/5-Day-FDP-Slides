// Capabl Academy lobby: the backdrop for every page after the first.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { academySignTexture, gradientTexture } from './textures.js';

export function createLobby({ wordmark }) {
  const root = new THREE.Group();
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o });
  const M = {
    wall: std('#f3f1ec'),
    panel: std('#ffffff', { roughness: 0.6 }),
    ceiling: std('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.45 }),
    ink: std('#34363b', { roughness: 0.45 }),
    yellow: std('#ffca08', { roughness: 0.45, emissive: '#ffb400', emissiveIntensity: 0.16 }),
    wood: std('#d3a676', { roughness: 0.6 }),
    leaf: std('#5da653', { roughness: 0.9, side: THREE.DoubleSide }),
    light: new THREE.MeshBasicMaterial({ color: '#fffdf2', toneMapped: false }),
  };
  const bins = new Map();
  const put = (g, m, x = 0, y = 0, z = 0) => {
    g = g.index ? g.toNonIndexed() : g;
    g.translate(x, y, z);
    bins.set(m, [...(bins.get(m) ?? []), g]);
  };
  const box = (w, h, d, m, x, y, z) => put(new THREE.BoxGeometry(w, h, d), m, x, y, z);
  const rbox = (w, h, d, r, m, x, y, z) => put(new RoundedBoxGeometry(w, h, d, 3, r), m, x, y, z);

  const floor = std('#ece8df', { roughness: 0.22 });
  put(new THREE.PlaneGeometry(22, 14).rotateX(-Math.PI / 2), floor, 0, 0, 1);
  box(22, 6, 0.3, M.wall, 0, 3, -5.15);
  box(0.3, 6, 14, M.wall, 9, 3, 1);
  box(22, 0.2, 14, M.ceiling, 0, 5.9, 1);
  box(22, 0.16, 0.06, M.ink, 0, 0.08, -4.97);

  // timber slats and yellow feature wall
  for (let i = 0; i < 17; i++) box(0.12, 5.4, 0.12, M.wood, 2.2 + i * 0.3, 2.7, -4.94);
  rbox(4.7, 3.5, 0.16, 0.08, M.yellow, -3.75, 3.75, -4.95);
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.9, 0.975),
    new THREE.MeshBasicMaterial({ map: academySignTexture(wordmark), toneMapped: false }),
  );
  sign.position.set(-3.75, 4.75, -4.8);
  rbox(4.06, 1.13, 0.1, 0.04, M.panel, -3.75, 4.75, -4.87);
  root.add(sign);

  // reception desk
  rbox(4.2, 1.05, 0.9, 0.08, M.panel, -2.3, 0.55, -3.4);
  rbox(4.4, 0.09, 1.05, 0.04, M.wood, -2.3, 1.1, -3.4);
  box(4.22, 0.09, 0.92, M.yellow, -2.3, 0.2, -3.4);

  // window wall on the left with sky beyond
  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 6).rotateY(Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: gradientTexture([[0, '#8fc8f5'], [0.7, '#dff1fd'], [1, '#f7fbff']]), toneMapped: false }),
  );
  sky.position.set(-7.2, 3, 1);
  root.add(sky);
  for (let i = 0; i < 8; i++) box(0.14, 5.6, 0.1, M.ink, -7.05, 2.8, -4.9 + i * 1.7);
  for (const y of [0.1, 2.9, 5.45]) box(0.14, 0.1, 13, M.ink, -7.05, y, 1);

  // ceiling light strips
  for (const x of [-4.6, -1.4, 1.8, 5]) rbox(0.2, 0.06, 8, 0.02, M.light, x, 5.77, -0.6);

  // potted plants
  const plant = (x, z, s) => {
    put(new THREE.CylinderGeometry(0.3 * s, 0.22 * s, 0.55 * s, 28), M.ink, x, 0.275 * s, z);
    for (let i = 0; i < 17; i++) {
      const leaf = new THREE.SphereGeometry(1, 10, 8).scale(0.085 * s, 0.52 * s, 0.018 * s).translate(0, 0.52 * s, 0);
      leaf.rotateX(0.2 + (i % 4) * 0.2).rotateY(i * 2.4);
      put(leaf, M.leaf, x, 0.5 * s, z);
    }
  };
  plant(-5.7, -3.9, 1.35);
  plant(0.75, -4.1, 1.15);
  plant(7.4, -3.6, 1.4);

  for (const [mat, geos] of bins) {
    const mesh = new THREE.Mesh(mergeGeometries(geos), mat);
    mesh.receiveShadow = true;
    mesh.castShadow = ![M.wall, floor, M.light].includes(mat) && mat !== M.panel && mat !== M.ceiling;
    root.add(mesh);
  }
  return { root };
}
