// Page 1: the street, digital screen, Capabl Academy, clouds and birds.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  BRAND, academySignTexture, asphaltTexture, canvasTexture, ledMaterial, paverTexture, screenTexture, seeded, windowsTexture,
} from './textures.js';

export const DOOR = { x: 4.7, z: -2.6, width: 2.5, height: 3.0 };
const KERB = 0.12;
const KERB_Z = 0.2; // front edge of the pavement
const SCREEN = { x: -4.25, y: 2.95, z: -2.1, w: 6.1, h: 3.43 };

// Ground height the mascot walks on (kerb is ramped at the crossing)
export const groundHeight = (z) => KERB * THREE.MathUtils.clamp((KERB_Z - z) / 0.7, 0, 1);

export function createStreet({ logo, wordmark }) {
  const root = new THREE.Group();
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o });
  const M = {
    wall: std('#fbfaf7', { roughness: 0.6 }),
    ink: std('#33353a', { roughness: 0.45, metalness: 0.3 }),
    yellow: std('#ffca08', { roughness: 0.45, emissive: '#ffb400', emissiveIntensity: 0.16 }),
    glass: std('#7fb0d2', { roughness: 0.08, metalness: 0.65, envMapIntensity: 1.3 }),
    paint: std('#f6f6f2', { roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -2 }),
    lane: std('#ffce2b', { roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -2 }),
    kerb: std('#d9d7d0'),
    grass: std('#8fc26a', { roughness: 1 }),
    trunk: std('#8a6547', { roughness: 1 }),
    leaf: std('#ffffff', { roughness: 0.95, vertexColors: true }),
  };

  // Static pieces are collected per material and merged, so the street stays cheap to draw
  const bins = new Map();
  const put = (geo, mat, x = 0, y = 0, z = 0, ry = 0) => {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.applyMatrix4(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z));
    if (!bins.has(mat)) bins.set(mat, []);
    bins.get(mat).push(g);
  };
  const box = (w, h, d, mat, x, y, z) => put(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
  const rbox = (w, h, d, r, mat, x, y, z) => put(new RoundedBoxGeometry(w, h, d, 3, r), mat, x, y, z);
  const flat = (w, d, mat, x, y, z) => put(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), mat, x, y, z);

  /* ground */
  flat(90, 16, std('#ffffff', { map: asphaltTexture([18, 3.2]), roughness: 0.92 }), 0, 0, KERB_Z + 8);
  const paver = std('#ffffff', { map: paverTexture([45, 4.2]), roughness: 0.85 });
  const rampW = 3.2;
  const rampX = 3.1;
  const left = 45 + rampX - rampW / 2;
  const right = 45 - rampX - rampW / 2;
  box(left, KERB, 0.24, M.kerb, -45 + left / 2, KERB / 2, KERB_Z - 0.12);
  box(right, KERB, 0.24, M.kerb, 45 - right / 2, KERB / 2, KERB_Z - 0.12);
  flat(90, 7.6, paver, 0, KERB, KERB_Z - 0.7 - 3.8);
  flat(left, 0.46, paver, -45 + left / 2, KERB, KERB_Z - 0.47);
  flat(right, 0.46, paver, 45 - right / 2, KERB, KERB_Z - 0.47);
  const ramp = new THREE.PlaneGeometry(rampW, Math.hypot(0.7, KERB)).rotateX(-Math.PI / 2 + Math.atan2(KERB, 0.7));
  put(ramp, M.lane, rampX, KERB / 2, KERB_Z - 0.35);
  flat(90, 40, M.grass, 0, 0.1, -27);

  /* road markings */
  for (let i = 0; i < 7; i++) flat(rampW, 0.42, M.paint, rampX, 0.004, 0.75 + i * 0.84);
  for (let i = -8; i < 9; i++) {
    const x = i * 3.4 - 0.6;
    if (Math.abs(x - rampX) > 2.9) flat(1.9, 0.13, M.paint, x, 0.004, 3.6);
  }
  flat(rampX - 2.2 + 45, 0.09, M.lane, (rampX - 2.2 - 45) / 2, 0.004, 0.5);
  flat(45 - rampX - 2.2, 0.09, M.lane, (45 + rampX + 2.2) / 2, 0.004, 0.5);

  /* digital screen */
  const S = SCREEN;
  for (const s of [-1, 1]) {
    rbox(0.24, S.y, 0.24, 0.05, M.ink, S.x + s * 2.1, S.y / 2, S.z - 0.16);
    rbox(0.9, 0.18, 0.8, 0.05, M.ink, S.x + s * 2.1, KERB + 0.09, S.z - 0.1);
  }
  rbox(S.w + 0.34, S.h + 0.34, 0.34, 0.09, M.ink, S.x, S.y, S.z - 0.18);
  box(S.w + 0.34, 0.07, 0.36, M.yellow, S.x, S.y - S.h / 2 - 0.2, S.z - 0.18);
  const led = ledMaterial(screenTexture(logo));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(S.w, S.h), led);
  face.position.set(S.x, S.y, S.z + 0.002);
  root.add(face);

  /* Capabl Academy */
  const { x: dx, z: dz, width: dw, height: dh } = DOOR;
  const bl = 1.75;
  const br = 17;
  const bw = br - bl;
  const depth = 9;
  const H = 21;
  const groundH = 4.75;
  // ground floor is hollow behind the doors
  const inner = dw + 0.5;
  box(dx - inner / 2 - bl, groundH, depth, M.wall, (bl + dx - inner / 2) / 2, groundH / 2, dz - depth / 2);
  box(br - dx - inner / 2, groundH, depth, M.wall, (br + dx + inner / 2) / 2, groundH / 2, dz - depth / 2);
  box(inner, groundH - dh, depth, M.wall, dx, (groundH + dh) / 2, dz - depth / 2);
  box(bw, H - groundH, depth, M.wall, (bl + br) / 2, (H + groundH) / 2, dz - depth / 2);
  // upper floors: window grid on front and side
  const floorH = 1.75;
  const winW = 1.25;
  const pitch = 1.53;
  for (let f = 0; f < 8; f++) {
    const y = groundH + 1.45 + f * floorH;
    for (let i = 0; i < 9; i++) {
      const x = bl + 1.0 + i * pitch;
      box(winW + 0.12, 1.22, 0.1, M.ink, x, y, dz + 0.01);
      box(winW, 1.1, 0.1, M.glass, x, y, dz + 0.03);
      box(0.05, 1.1, 0.12, M.ink, x, y, dz + 0.04);
    }
    for (let i = 0; i < 5; i++) {
      const z = dz - 1.1 - i * 1.7;
      box(0.1, 1.22, 1.32, M.ink, bl - 0.01, y, z);
      box(0.1, 1.1, 1.2, M.glass, bl - 0.03, y, z);
    }
    if (f) box(bw + 0.16, 0.09, depth + 0.16, M.kerb, (bl + br) / 2, y - floorH / 2, dz - depth / 2);
  }
  // shopfront glazing beside the entrance
  for (const x of [8.0, 10.2, 12.4, 14.6]) {
    box(1.96, 2.7, 0.1, M.ink, x, 1.65, dz + 0.01);
    box(1.84, 2.58, 0.1, M.glass, x, 1.65, dz + 0.03);
  }
  for (let i = 0; i < 3; i++) {
    box(0.1, 2.7, 2.5, M.ink, bl - 0.01, 1.65, dz - 1.6 - i * 2.8);
    box(0.1, 2.58, 2.38, M.glass, bl - 0.03, 1.65, dz - 1.6 - i * 2.8);
  }
  // entrance portal in brand yellow
  const pw = 0.38;
  const portalD = 0.95;
  for (const s of [-1, 1]) rbox(pw, dh + pw, portalD, 0.06, M.yellow, dx + s * (dw / 2 + pw / 2), (dh + pw) / 2, dz + portalD / 2 - 0.1);
  rbox(dw + pw * 2, pw, portalD, 0.06, M.yellow, dx, dh + pw / 2, dz + portalD / 2 - 0.1);
  // sign directly above the entrance
  const sw = 5.0;
  const sh = 1.25;
  const sy = dh + pw + 0.2 + sh / 2;
  rbox(sw + 0.16, sh + 0.16, 0.26, 0.05, M.ink, dx, sy, dz + 0.2);
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(sw, sh),
    new THREE.MeshBasicMaterial({ map: academySignTexture(wordmark), toneMapped: false }),
  );
  sign.position.set(dx, sy, dz + 0.335);
  root.add(sign);

  // bright entrance hall seen through the doors
  const hall = new THREE.Mesh(
    new THREE.BoxGeometry(inner - 0.06, dh - 0.05, depth - 0.2).translate(dx, dh / 2, dz - depth / 2),
    new THREE.MeshBasicMaterial({
      side: THREE.BackSide,
      map: canvasTexture(256, 256, (g) => {
        const b = g.createLinearGradient(0, 0, 0, 256);
        b.addColorStop(0, '#fffdf4');
        b.addColorStop(1, '#ffeeb8');
        g.fillStyle = b;
        g.fillRect(0, 0, 256, 256);
      }),
    }),
  );
  root.add(hall);
  const hallFloor = new THREE.Mesh(new THREE.PlaneGeometry(inner, depth).rotateX(-Math.PI / 2), std('#efe6cf', { roughness: 0.4 }));
  hallFloor.position.set(dx, KERB + 0.006, dz - depth / 2);
  hallFloor.receiveShadow = true;
  root.add(hallFloor);

  // sliding doors
  const doorGlass = new THREE.MeshPhysicalMaterial({
    color: '#cfe6f5', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.42, envMapIntensity: 1.6,
  });
  const doors = [-1, 1].map((s) => {
    const d = new THREE.Group();
    const w = dw / 2;
    d.add(new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, dh - KERB - 0.08, 0.03), doorGlass));
    const bars = [
      new THREE.BoxGeometry(0.06, dh - KERB, 0.07).translate(-w / 2 + 0.03, 0, 0),
      new THREE.BoxGeometry(0.06, dh - KERB, 0.07).translate(w / 2 - 0.03, 0, 0),
      new THREE.BoxGeometry(w, 0.08, 0.07).translate(0, (dh - KERB) / 2 - 0.04, 0),
      new THREE.BoxGeometry(w, 0.1, 0.07).translate(0, -(dh - KERB) / 2 + 0.05, 0),
      new THREE.BoxGeometry(0.04, 0.9, 0.14).translate(-s * (w / 2 - 0.16), -0.2, 0.02),
    ];
    d.add(new THREE.Mesh(mergeGeometries(bars), M.ink));
    d.position.set(0, KERB + (dh - KERB) / 2, dz - 0.16);
    root.add(d);
    return { s, d, w };
  });

  /* street furniture */
  const lamp = (x, z, s) => {
    put(new THREE.CylinderGeometry(0.045, 0.07, 4.6, 14), M.ink, x, 2.3 + KERB, z);
    put(new THREE.CylinderGeometry(0.13, 0.16, 0.3, 14), M.ink, x, 0.15 + KERB, z);
    rbox(1.2, 0.08, 0.1, 0.03, M.ink, x + s * 0.52, 4.68, z);
    rbox(0.6, 0.07, 0.2, 0.03, M.yellow, x + s * 0.95, 4.63, z);
  };
  lamp(-8.4, -0.5, 1);
  lamp(9.2, -0.5, -1);

  const rand = seeded(42);
  const leafy = (r, x, y, z, tint) => {
    const ico = new THREE.IcosahedronGeometry(r, 4);
    ico.deleteAttribute('normal');
    ico.deleteAttribute('uv');
    const g = mergeVertices(ico);
    const p = g.attributes.position;
    const col = [];
    const c = new THREE.Color();
    const base = new THREE.Color(tint);
    for (let i = 0; i < p.count; i++) {
      const X = p.getX(i);
      const Y = p.getY(i);
      const Z = p.getZ(i);
      const k = 1 + 0.07 * Math.sin(X * 9 / r * 0.6 + x) * Math.cos(Z * 7 / r * 0.6) + 0.04 * Math.sin(Y * 11 / r * 0.6);
      p.setXYZ(i, X * k, Y * k * 0.94, Z * k);
      c.copy(base).multiplyScalar(0.72 + 0.4 * (Y / r * 0.5 + 0.5));
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    put(g, M.leaf, x, y, z);
  };
  const tree = (x, z, s, tint) => {
    put(new THREE.CylinderGeometry(0.08 * s, 0.13 * s, 1.7 * s, 10), M.trunk, x, 0.85 * s, z);
    leafy(0.85 * s, x, 2.3 * s, z, tint);
    leafy(0.6 * s, x - 0.62 * s, 1.95 * s, z + 0.15, tint);
    leafy(0.62 * s, x + 0.6 * s, 2.05 * s, z - 0.1, tint);
    leafy(0.55 * s, x + 0.1 * s, 2.95 * s, z, tint);
  };
  const greens = ['#7fbf5a', '#94cc62', '#6bb060', '#a5d36c'];
  for (const [x, z, s] of [[-9.4, -4.6, 1.35], [-6.6, -7.5, 1.6], [-3.4, -9, 1.7], [-0.35, -8.4, 1.4], [0.2, -10.5, 1.7],
    [-11.5, -8, 1.7], [-13.5, -5, 1.5], [-15, -10, 1.9], [-5.4, -13, 1.9], [-18, -7, 1.8]]) {
    tree(x, z, s, greens[Math.floor(rand() * 4)]);
  }
  const planter = (x, z, w) => {
    rbox(w, 0.46, 0.56, 0.05, M.wall, x, KERB + 0.23, z);
    for (let i = 0; i < w * 3.2; i++) leafy(0.21 + rand() * 0.07, x - w / 2 + 0.2 + (i * (w - 0.4)) / (w * 3.2 - 1), KERB + 0.55, z, greens[i % 4]);
  };
  planter(2.35, -2.05, 0.9);
  planter(8.0, -2.05, 2.2);
  planter(11.6, -2.05, 2.2);
  planter(S.x, S.z + 0.35, 3.0);

  for (const [mat, geos] of bins) {
    const keep = ['position', 'normal', mat.vertexColors ? 'color' : 'uv'];
    geos.forEach((g) => Object.keys(g.attributes).forEach((k) => keep.includes(k) || g.deleteAttribute(k)));
    const mesh = new THREE.Mesh(mergeGeometries(geos), mat);
    mesh.castShadow = ![M.paint, M.lane, M.grass, paver].includes(mat);
    mesh.receiveShadow = true;
    root.add(mesh);
  }

  /* skyline */
  for (const [z, tint, glass, seed, base] of [[-42, '#cfe0ee', '#b9d1e5', 3, 3.6], [-58, '#dce9f4', '#cfe0ee', 11, 5.5]]) {
    const r = seeded(seed);
    const geos = [];
    for (let x = -46; x < 46;) {
      const w = 3 + r() * 3.5;
      const h = base + r() * r() * 7;
      const g = new THREE.BoxGeometry(w, h, 4).translate(x + w / 2, h / 2, z);
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.round(w) * 0.25, uv.getY(i) * Math.round(h) * 0.12);
      geos.push(g);
      x += w + r() * 0.8;
    }
    const map = windowsTexture(4, 8, tint, glass, seed);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    root.add(new THREE.Mesh(mergeGeometries(geos), new THREE.MeshBasicMaterial({ map, toneMapped: false })));
  }

  /* clouds */
  const cloudMat = new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#cfe3f5', emissiveIntensity: 0.42 });
  const cr = seeded(5);
  const clouds = [
    [-15, 10.2, -36, 1.0, 0.34], [-6, 11.6, -40, 1.35, 0.24], [5, 9.6, -36, 0.9, 0.4],
    [16, 11.2, -40, 1.3, 0.22], [-25, 11.8, -41, 1.3, 0.28], [26, 10.4, -37, 1.1, 0.32],
  ].map(([x, y, z, s, speed]) => {
    const puffs = [];
    const n = 6 + Math.floor(cr() * 3);
    for (let i = 0; i < n; i++) {
      const u = (i / (n - 1)) * 2 - 1;
      const r = 0.55 + 0.75 * (1 - u * u) * (0.75 + cr() * 0.4);
      puffs.push(new THREE.SphereGeometry(r, 20, 14).translate(u * 2.3, r * 0.55, (cr() - 0.5) * 0.7));
    }
    const m = new THREE.Mesh(mergeGeometries(puffs).scale(1, 0.72, 0.8), cloudMat);
    m.scale.setScalar(s);
    m.position.set(x, y, z);
    root.add(m);
    return { m, x, speed };
  });

  /* birds */
  const wing = (s) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([
      0, 0, 0.1, 0, 0, -0.1, s * 0.34, 0.05, -0.02,
      s * 0.34, 0.05, -0.02, 0, 0, -0.1, s * 0.7, 0, -0.16,
    ], 3));
    return g;
  };
  const birdMat = new THREE.MeshBasicMaterial({ color: '#4b5563', side: THREE.DoubleSide });
  const bodyGeo = new THREE.SphereGeometry(0.075, 10, 8).scale(0.8, 0.75, 2.6);
  const wingGeo = [wing(-1), wing(1)];
  const birds = [];
  const br2 = seeded(9);
  [[7, 7.9, -18, 1.5, 12], [5, 9.0, -25, 1.15, 2], [4, 6.9, -14, 1.9, 31]].forEach(([n, y, z, speed, offset]) => {
    for (let i = 0; i < n; i++) {
      const b = new THREE.Group();
      b.add(new THREE.Mesh(bodyGeo, birdMat));
      const w = wingGeo.map((g) => new THREE.Mesh(g, birdMat));
      b.add(...w);
      b.rotation.y = Math.PI / 2;
      b.scale.setScalar(0.8);
      root.add(b);
      const row = Math.ceil(i / 2);
      birds.push({
        b, w, speed, offset: offset - row * 0.95 - br2() * 0.3, y: y + (i % 2 ? 1 : -1) * row * 0.36 + br2() * 0.2,
        z: z + (i % 2 ? 1 : -1) * row * 0.7, flap: 6.5 + br2() * 2, phase: br2() * 6,
      });
    }
  });

  function update(time, doorOpen) {
    led.uniforms.time.value = time;
    for (const c of clouds) c.m.position.x = THREE.MathUtils.euclideanModulo(c.x + time * c.speed + 32, 64) - 32;
    for (const o of birds) {
      const x = THREE.MathUtils.euclideanModulo(time * o.speed + o.offset + 10, 44) - 22;
      o.b.position.set(x, o.y + 0.25 * Math.sin(time * 0.7 + o.phase), o.z);
      const f = 0.12 + 0.6 * Math.sin(time * o.flap + o.phase);
      o.w[0].rotation.z = -f;
      o.w[1].rotation.z = f;
    }
    for (const { s, d, w } of doors) d.position.x = dx + s * (w / 2 + doorOpen * w * 0.96);
  }

  return { root, update };
}
