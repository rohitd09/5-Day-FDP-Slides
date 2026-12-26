// The people in the presentation, all modelled in code on one body and skeleton.
// Cooper follows reference/cooper-reference.png. Everyone faces +z, feet on y = 0, about 2 units tall.
import * as THREE from 'three';
import { band, blob, ellipsoid, grid, lift, loft, mergeByJoint, plate } from './surfaces.js';
import { canvasTexture } from './textures.js';

const { PI, sin, cos, abs, max } = Math;
const clamp = THREE.MathUtils.clamp;
const smooth = THREE.MathUtils.smoothstep;
const lerp = THREE.MathUtils.lerp;

const THIGH = 0.36;
const SHIN = 0.37;
const HIP_Y = 0.9;
export const SCALE = 1.2;
const CYCLE = 0.96; // distance covered by one full left + right walk cycle

const smileTexture = () => canvasTexture(512, 256, (g) => {
  g.fillStyle = '#5a1a1c';
  g.fillRect(0, 0, 512, 256);
  g.fillStyle = '#d9686a';
  g.beginPath();
  g.ellipse(256, 268, 110, 52, 0, 0, 2 * PI);
  g.fill();
  g.fillStyle = '#fffdf8';
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(512, 0);
  g.lineTo(512, 52);
  g.quadraticCurveTo(256, 288, 0, 52);
  g.fill();
});

const blushTexture = () => canvasTexture(128, 128, (g) => {
  const b = g.createRadialGradient(64, 64, 0, 64, 64, 62);
  b.addColorStop(0, 'rgba(236,104,84,.42)');
  b.addColorStop(1, 'rgba(236,104,84,0)');
  g.fillStyle = b;
  g.fillRect(0, 0, 128, 128);
});

const COOPER = {
  skin: '#f3b38d', hair: '#46291c', brow: '#38211a', hairStyle: 'tousled',
  shirt: '#2b2c2f', trim: '#232427', pants: '#f0efec', accent: '#ffc400', headphones: true, sporty: true, cap: true,
};

const VOLUNTEERS = [
  { skin: '#c98a63', hair: '#241815', brow: '#241815', hairStyle: 'long', shirt: '#178a86', trim: '#0f6f6c', pants: '#efe6d6', accent: '#178a86' },
  { skin: '#b97a55', hair: '#8f9094', brow: '#77787c', hairStyle: 'short', shirt: '#3f74bd', trim: '#315d9b', pants: '#3b3f48', accent: '#3f74bd', glasses: true, moustache: true },
  { skin: '#dc9f78', hair: '#3a2119', brow: '#33201a', hairStyle: 'bun', shirt: '#e0603f', trim: '#bf4b2e', pants: '#34466b', accent: '#e0603f', earrings: true },
];

// the people in the Fathom call
const ATTENDEES = [
  { skin: '#d79a72', hair: '#1f1412', brow: '#1f1412', hairStyle: 'long', shirt: '#b8336a', trim: '#962654', pants: '#34466b', accent: '#b8336a', earrings: true },
  { skin: '#a86d49', hair: '#1c1513', brow: '#1c1513', hairStyle: 'short', shirt: '#2f6f9f', trim: '#24587f', pants: '#3b3f48', accent: '#2f6f9f', glasses: true },
  { skin: '#e2ab86', hair: '#4a2a1b', brow: '#3a2116', hairStyle: 'long', shirt: '#2f8f5b', trim: '#247247', pants: '#34466b', accent: '#2f8f5b' },
  { skin: '#c08259', hair: '#2a1b15', brow: '#2a1b15', hairStyle: 'tousled', shirt: '#d9622b', trim: '#b54e20', pants: '#3b3f48', accent: '#d9622b', moustache: true },
  { skin: '#b97a55', hair: '#6d6a6b', brow: '#565354', hairStyle: 'bun', shirt: '#6a4bb0', trim: '#563b93', pants: '#34466b', accent: '#6a4bb0', glasses: true, earrings: true },
];

// the children in the classroom, and their teacher
const PUPILS = [
  { skin: '#d79a72', hair: '#1f1412', brow: '#1f1412', hairStyle: 'long', shirt: '#f2b134', trim: '#cf9420' },
  { skin: '#a86d49', hair: '#1c1513', brow: '#1c1513', hairStyle: 'tousled', shirt: '#2f8fd0', trim: '#2473aa' },
  { skin: '#e2ab86', hair: '#3a2116', brow: '#33201a', hairStyle: 'short', shirt: '#4cae6f', trim: '#398a56' },
  { skin: '#c08259', hair: '#2a1b15', brow: '#2a1b15', hairStyle: 'tousled', shirt: '#e2574c', trim: '#b9433a' },
  { skin: '#b97a55', hair: '#231714', brow: '#231714', hairStyle: 'long', shirt: '#8a63d2', trim: '#6e4cb0' },
  { skin: '#dc9f78', hair: '#2b1a14', brow: '#2b1a14', hairStyle: 'short', shirt: '#26a69a', trim: '#1d827a', glasses: true },
].map((look) => ({ pants: '#34466b', accent: look.shirt, ...look }));
const TEACHER = { skin: '#c98a63', hair: '#241815', brow: '#241815', hairStyle: 'long', shirt: '#8e3b5e', trim: '#71304b', pants: '#33394a', accent: '#8e3b5e', glasses: true, earrings: true };

export const createCooper = (shirtLogo) => createPerson({ ...COOPER, logo: shirtLogo });
export const createVolunteers = () => VOLUNTEERS.map(createPerson);
export const createAttendees = () => ATTENDEES.map(createPerson);
export const createPupils = () => PUPILS.map(createPerson);
export const createTeacher = () => createPerson(TEACHER);

function createPerson(look) {
  const std = (color, roughness = 0.7, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...o });
  const decal = { transparent: true, polygonOffset: true, polygonOffsetFactor: -2 };
  const mat = {
    skin: new THREE.MeshPhysicalMaterial({ color: look.skin, roughness: 0.52, sheen: 0.5, sheenRoughness: 0.5, sheenColor: '#ff9a78' }),
    hair: std(look.hair, 0.5, { side: look.hairStyle === 'long' ? THREE.DoubleSide : THREE.FrontSide }),
    brow: std(look.brow, 0.75),
    shirt: std(look.shirt, 0.86),
    trim: std(look.trim, 0.8),
    pants: std(look.pants, 0.88),
    shoe: std('#f7f7f5', 0.42),
    yellow: std(look.accent, 0.5),
    gloss: new THREE.MeshPhysicalMaterial({ color: '#ffc400', roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15 }),
    cushion: std('#2a2b2e', 0.55),
    eye: new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.18, clearcoat: 1 }),
    iris: std('#6b3d1f', 0.25),
    pupil: std('#140b08', 0.15),
    glint: new THREE.MeshBasicMaterial({ color: '#ffffff' }),
    smile: std('#ffffff', 0.45, { map: smileTexture() }),
    blush: std('#ffffff', 0.6, { map: blushTexture(), ...decal }),
    frame: std('#26272b', 0.35),
    gown: std('#24262b', 0.7),
    logo: std('#ffffff', 0.7, { map: look.logo ?? null, ...decal }),
  };

  const joint = (parent, x, y, z) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.userData.joint = true;
    parent.add(g);
    return g;
  };
  const add = (parent, geo, m, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geo, mat[m]);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const ball = (rx, ry = rx, rz = rx) => new THREE.SphereGeometry(1, 20, 14).scale(rx, ry, rz);

  const root = new THREE.Group();
  root.scale.setScalar(SCALE);
  const body = joint(root, 0, 0, 0);

  /* ---------- trousers (upper part) ---------- */
  const seat = loft([
    [0.755, 0.04, 0.07], [0.8, 0.12, 0.104], [0.86, 0.17, 0.12], [0.94, 0.188, 0.13], [1.0, 0.18, 0.124],
  ], 0.035, 0.02);
  add(body, seat.geometry, 'pants');
  for (const s of look.sporty ? [-1, 1] : []) {
    const p = seat.front(s * 0.033, 0.83);
    const cord = add(body, new THREE.CapsuleGeometry(0.0065, 0.09, 4, 10), 'shoe', p.x, 0.838, p.z + 0.01);
    cord.rotation.x = 0.12;
    add(body, new THREE.CapsuleGeometry(0.0075, 0.02, 4, 10), 'yellow', p.x, 0.782, p.z + 0.003);
  }

  /* ---------- polo shirt ---------- */
  const spine = joint(body, 0, 1.03, 0);
  const shirt = loft([
    [-0.155, 0.218, 0.165], [-0.07, 0.208, 0.154], [0.06, 0.196, 0.143], [0.2, 0.206, 0.148, 0, 2.45],
    [0.31, 0.207, 0.136, 0, 2.45], [0.38, 0.18, 0.114], [0.435, 0.112, 0.092], [0.46, 0.082, 0.08],
  ], 0.012, 0.014);
  add(spine, shirt.geometry, 'shirt');
  add(spine, band(shirt, -PI, PI, () => -0.149, () => -0.128, 0.0035), 'trim');
  add(spine, plate(shirt, 0, 0.345, blob(0.115, 0.075, 7), 0.0045), 'trim');
  for (const y of [0.372, 0.312]) {
    const p = shirt.front(0, y);
    add(spine, new THREE.SphereGeometry(0.0085, 12, 8), 'cushion', 0, y, p.z + 0.006);
  }
  // collar: stand-up band plus two folded flaps
  const collar = loft([[0.405, 0.128, 0.116], [0.44, 0.106, 0.1], [0.475, 0.087, 0.089]], 0.008, 0.01);
  add(spine, band(collar, 0.2, 2 * PI - 0.2, (a) => 0.42 - 0.022 * cos(a), () => 0.472, 0.006), 'trim');
  if (look.logo) {
    const lw = 0.072;
    const lh = (lw * look.logo.image.height) / look.logo.image.width;
    add(spine, grid(24, 8, (i, j) => {
      const p = shirt.front(0.082 + (i / 12 - 1) * lw, 0.268 + (j / 4 - 1) * lh);
      p.z += 0.002;
      return p;
    }), 'logo');
  }

  /* ---------- headphones ---------- */
  if (look.headphones) {
    const phones = new THREE.Group();
    phones.position.set(0, 0.462, 0.012);
    phones.rotation.x = 0.16;
    spine.add(phones);
    const arc = (r, tube, m) => {
      const path = new THREE.CatmullRomCurve3(Array.from({ length: 15 }, (_, i) => {
        const a = lerp(0.62, 2 * PI - 0.62, i / 14);
        return new THREE.Vector3(r * sin(a) * 1.08, 0.028 - 0.018 * cos(a), r * cos(a));
      }));
      const t = new THREE.TubeGeometry(path, 48, tube, 12);
      t.scale(1, 1.5, 1).translate(0, -0.014, 0);
      add(phones, t, m);
    };
    arc(0.138, 0.014, 'gloss');
    arc(0.127, 0.012, 'cushion');
    for (const s of [-1, 1]) {
      const cup = new THREE.Group();
      cup.position.set(s * 0.118, -0.012, 0.106);
      cup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(s * 0.72, 0, 0.69).normalize());
      phones.add(cup);
      add(cup, new THREE.TorusGeometry(0.036, 0.02, 14, 32).rotateX(PI / 2), 'cushion', 0, -0.022, 0);
      add(cup, new THREE.CylinderGeometry(0.053, 0.057, 0.036, 36), 'gloss', 0, 0.008, 0);
      add(cup, new THREE.TorusGeometry(0.047, 0.007, 10, 36).rotateX(PI / 2), 'gloss', 0, 0.026, 0);
      add(cup, new THREE.TorusGeometry(0.032, 0.0035, 8, 32).rotateX(PI / 2), 'glint', 0, 0.028, 0);
      add(cup, new THREE.CylinderGeometry(0.026, 0.028, 0.006, 28), 'gloss', 0, 0.028, 0);
    }
  }

  /* ---------- head ---------- */
  const neck = joint(spine, 0, 0.44, 0);
  add(neck, loft([[-0.05, 0.075, 0.072], [0.03, 0.064, 0.064, 0.002], [0.12, 0.07, 0.068, 0.004]], 0.01).geometry, 'skin');
  const head = joint(neck, 0, 0.05, 0);
  const H = 0.215; // centre of the skull above the head joint
  const skull = new THREE.Group();
  skull.position.y = H;
  head.add(skull);
  const face = loft([
    [-0.208, 0.075, 0.085, 0.035, 2.1], [-0.165, 0.127, 0.132, 0.026, 2.1], [-0.105, 0.168, 0.168, 0.014, 2.15],
    [-0.04, 0.187, 0.183, 0.006, 2.2], [0.04, 0.191, 0.186, 0, 2.2], [0.12, 0.178, 0.175, -0.004, 2.1], [0.21, 0.11, 0.11, -0.006, 2],
  ], 0.034, 0.05);
  add(skull, face.geometry, 'skin');
  const brows = [];
  for (const s of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(s * 0.196, -0.02, -0.012);
    ear.rotation.set(0, s * 0.45, -s * 0.16);
    skull.add(ear);
    add(ear, ball(0.034, 0.052, 0.019), 'skin');
    add(ear, new THREE.TorusGeometry(0.026, 0.0085, 10, 26).scale(1, 1.55, 1), 'skin', s * 0.002, 0.002, 0.013);
    add(skull, plate(face, s * 0.62, -0.075, blob(0.3, 0.05, 2), 0.0016), 'blush');
    // brows
    const arch = blob(0.215, 0.0135, 2.6);
    const brow = joint(head, 0, H, 0);
    brows.push(brow);
    add(brow, plate(face, s * 0.42, 0.092, Object.assign((t) => {
      const [x, y] = arch(t);
      const u = (x * s) / 0.215;
      return [x, y * (1 - 0.35 * max(0, u)) - 0.01 * u * u - 0.004 * u];
    }, { w: 0.215, h: 0.03 }), 0.009), 'brow');
  }
  add(skull, ball(0.03, 0.025, 0.028), 'skin', 0, -0.052, 0.196);
  add(skull, ball(0.017, 0.045, 0.02), 'skin', 0, -0.02, 0.178);
  if (look.moustache) {
    for (const s of [-1, 1]) add(skull, plate(face, s * 0.13, -0.081, blob(0.17, 0.012, 2.2), 0.009), 'hair');
  }
  if (look.earrings) {
    for (const s of [-1, 1]) add(skull, ball(0.012), 'gloss', s * 0.202, -0.08, 0.004);
  }
  if (look.glasses) {
    for (const s of [-1, 1]) {
      add(skull, new THREE.TorusGeometry(0.058, 0.006, 10, 36), 'frame', s * 0.078, 0.01, 0.205).rotation.y = s * 0.22;
      const arm = add(skull, new THREE.CylinderGeometry(0.005, 0.005, 0.19, 8), 'frame', s * 0.168, 0.018, 0.1);
      arm.rotation.set(PI / 2, 0, -s * 0.36);
    }
    add(skull, new THREE.CylinderGeometry(0.005, 0.005, 0.042, 8), 'frame', 0, 0.014, 0.214).rotation.z = PI / 2;
  }
  // open smile
  const W = 0.47;
  const smile = joint(head, 0, H, 0);
  add(smile, plate(face, 0, -0.112, Object.assign((t) => {
    const c = cos(t);
    const x = W * c;
    const y = sin(t) > 0 ? 0.004 + 0.022 * c * c : 0.026 * c * c - 0.034 * Math.sqrt(1 - c * c);
    return [x, y];
  }, { w: W, h: 0.034 }), 0.003), 'smile');
  // small crooked mouth for when he is confused
  const unsure = joint(head, 0, H, 0);
  add(unsure, plate(face, 0.03, -0.118, Object.assign((t) => {
    const x = 0.17 * cos(t);
    return [x, 0.0085 * sin(t) + 0.05 * x];
  }, { w: 0.17, h: 0.02 }), 0.004), 'brow');

  // eyes
  const lids = [-1, 1].map((s) => {
    const p = face(s * 0.415, 0.012);
    // moving parts hang from the head: joints inside the skull group are lost in mergeByJoint
    const eye = joint(head, p.x, H + p.y, p.z - 0.017);
    eye.rotation.y = s * 0.3;
    const white = ellipsoid(0.043, 0.046, 0.028);
    add(eye, ball(0.043, 0.046, 0.028), 'eye');
    const a = -s * 0.2; // look straight ahead
    add(eye, plate(white, a, 0, blob(0.76, 0.64, 2), 0.0012), 'iris');
    add(eye, plate(white, a, 0, blob(0.42, 0.35, 2), 0.002), 'pupil');
    add(eye, plate(white, a + 0.24, 0.22, blob(0.14, 0.12, 2), 0.003), 'glint');
    const lash = new THREE.TorusGeometry(0.0435, 0.0042, 8, 28, PI * 0.9).rotateZ(PI * 0.05).scale(1, 1.08, 1);
    add(eye, lash, 'brow', 0, 0, 0.007);
    // eyelid hangs from the top of the eye and stretches down to blink
    const lid = joint(eye, 0, 0.049, 0);
    add(lid, ball(0.047, 0.051, 0.0365), 'skin', 0, -0.049, 0);
    return lid;
  });

  /* ---------- hair ---------- */
  const scalp = ellipsoid(0.207, 0.226, 0.207);
  const hairY = 0.03;
  const hairline = (a) => {
    const t = abs(Math.atan2(sin(a), cos(a)));
    return lerp(lerp(look.hairStyle === 'tousled' ? 0.82 : 0.56, 0.02, smooth(t, 0.65, 1.3)), -0.62, smooth(t, 1.6, 2.2));
  };
  add(skull, grid(64, 20, (i, j) => {
    const a = -PI + (i / 64) * 2 * PI;
    const e = lerp(hairline(a), PI / 2, j / 20);
    return lift(scalp, a, Math.min(e, 1.569), -0.012 * (1 - smooth(j, 0, 3)));
  }, 'i'), 'hair', 0, hairY, 0);

  // A lock is a flat tapered strand running over the scalp with a lifted tip
  const crown = joint(head, 0, H, 0); // tufts that a cap would flatten
  let tuft = skull;
  const lock = (a0, e0, a1, e1, width, tip, thick = 0.5) => {
    const p0 = lift(scalp, a0, e0, -0.004);
    const p2 = lift(scalp, a1, e1, tip);
    const mid = p0.clone().add(p2).multiplyScalar(0.5);
    const p1 = mid.normalize().multiplyScalar(max(p0.length(), p2.length()) * 1.13 + tip * 0.15);
    const curve = new THREE.QuadraticBezierCurve3(p0, p1, p2);
    const n = 10;
    add(tuft, grid(8, n, (i, j) => {
      const t = j / n;
      const c = curve.getPoint(t);
      const dir = curve.getTangent(t);
      const out = c.clone().normalize();
      const side = new THREE.Vector3().crossVectors(out, dir).normalize();
      const up = new THREE.Vector3().crossVectors(dir, side);
      const r = width * 1.12 * Math.min(1, 0.6 + 2 * t) * Math.pow(1 - t, 0.62); // broad root, long pointed tip
      const q = (i / 8) * 2 * PI;
      return c.addScaledVector(side, r * cos(q)).addScaledVector(up, r * thick * sin(q));
    }, 'i'), 'hair', 0, hairY, 0);
  };
  const styles = {
    tousled() {
    // fringe swept from Cooper's left across the forehead
    lock(0.8, 1.1, 0.12, 0.6, 0.06, 0.016);
    lock(0.7, 1.15, -0.2, 0.5, 0.066, 0.022);
    lock(0.45, 1.25, -0.5, 0.43, 0.066, 0.024);
    lock(0.1, 1.3, -0.78, 0.38, 0.064, 0.028);
    lock(-0.5, 1.2, -1.02, 0.3, 0.06, 0.03);
    lock(0.55, 1.2, 0.5, 0.53, 0.06, 0.02);
    lock(0.8, 1.15, 0.82, 0.42, 0.058, 0.022);
    lock(0.9, 1.1, 1.1, 0.3, 0.056, 0.024);
    // temples and sideburns
    for (const s of [-1, 1]) {
      lock(s * 1.05, 0.8, s * 1.24, -0.02, 0.05, 0.004);
      lock(s * 1.3, 0.75, s * 1.33, -0.24, 0.036, -0.004);
      lock(s * 1.45, 0.85, s * 1.62, 0.12, 0.058, 0.022);
      lock(s * 1.75, 0.8, s * 1.92, -0.05, 0.062, 0.03);
      lock(s * 2.05, 0.7, s * 2.05, -0.4, 0.062, 0.02);
      lock(s * 2.4, 0.7, s * 2.35, -0.62, 0.064, 0.018);
      lock(s * 2.75, 0.75, s * 2.72, -0.72, 0.062, 0.022);
      lock(s * 1.2, 1.0, s * 1.5, 0.42, 0.06, 0.055);
      lock(s * 1.8, 1.0, s * 1.95, 0.35, 0.066, 0.05);
      lock(s * 2.45, 1.0, s * 2.4, 0.2, 0.07, 0.04);
    }
    lock(PI, 0.8, PI, -0.7, 0.066, 0.022);
    lock(PI, 1.1, PI, 0.15, 0.072, 0.04);
    // tousled crown: a raised cushion with tufts breaking its outline
    tuft = crown;
    add(crown, ball(0.176, 0.13, 0.176), 'hair', -0.004, hairY + 0.128, -0.012);
    lock(0.9, 1.1, -0.55, 0.86, 0.056, 0.07);
    lock(0.7, 1.0, -1.0, 0.8, 0.054, 0.08);
    lock(1.3, 1.15, -0.95, 1.12, 0.056, 0.08);
    lock(0.2, 1.1, -1.45, 0.7, 0.054, 0.09);
    lock(2.2, 1.1, -1.3, 1.1, 0.056, 0.1);
    lock(2.6, 0.95, -1.75, 0.8, 0.056, 0.08);
    lock(-0.3, 1.1, 0.85, 0.98, 0.05, 0.1);
    lock(-0.6, 1.2, 1.35, 0.85, 0.052, 0.1);
    lock(-1.0, 1.25, 1.75, 0.75, 0.054, 0.08);
    lock(0.0, 1.05, 2.1, 1.3, 0.05, 0.11);
    lock(0.6, 1.25, 2.3, 0.7, 0.058, 0.06);
    lock(0.2, 1.3, 2.75, 0.62, 0.06, 0.055);
    lock(-0.3, 1.3, -2.95, 0.66, 0.06, 0.055);
    lock(0.6, 1.3, -2.4, 0.7, 0.058, 0.065);
    lock(0.9, 1.3, 3.0, 1.0, 0.056, 0.08);
    },
    // brushed back, clear of the forehead
    short() {
      for (let i = -4; i <= 4; i++) lock(i * 0.2, 0.7, i * 0.26 + 0.25, 1.32, 0.05, 0.03);
      for (let i = -3; i <= 3; i++) lock(i * 0.35, 1.0, PI + i * 0.3, 1.1, 0.066, 0.03);
      for (const s of [-1, 1]) {
        lock(s * 1.05, 0.62, s * 1.5, 0.5, 0.052, 0.014);
        lock(s * 1.3, 0.55, s * 1.34, -0.2, 0.034, -0.004);
        for (const a of [1.6, 2.0, 2.4, 2.8]) lock(s * a, 0.9, s * (a + 0.08), a < 1.9 ? 0.02 : -0.55, 0.066, 0.01);
      }
    },
    // side parting, falling to the shoulders
    long() {
      add(skull, grid(72, 24, (i, j) => {
        const a = lerp(1.12, 2 * PI - 1.12, i / 72);
        const t = j / 24;
        const r = lerp(0.196, 0.222, smooth(t, 0, 0.5)) * (1 - 0.16 * smooth(t, 0.62, 1)) * (1 + 0.022 * sin(a * 17) * (1 - t));
        const front = Math.pow(abs(i / 36 - 1), 6); // hem curves up towards the face
        return new THREE.Vector3(r * sin(a), lerp(-0.3 + 0.07 * front, 0.1, t), r * cos(a) * 0.98 - 0.012);
      }), 'hair', 0, hairY, 0);
      for (let i = 0; i < 6; i++) lock(0.42, 1.25 - i * 0.1, -0.35 - i * 0.17, 0.72 - i * 0.12, 0.058, 0.014);
      for (let i = 0; i < 4; i++) lock(0.42, 1.2 - i * 0.12, 0.8 + i * 0.13, 0.62 - i * 0.16, 0.056, 0.014);
      for (const s of [-1, 1]) {
        lock(s * 1.1, 0.75, s * 1.12, -0.75, 0.056, 0.03);
        lock(s * 1.3, 0.8, s * 1.32, -0.95, 0.06, 0.05);
      }
      for (let i = -4; i <= 4; i++) lock(i * 0.3, 1.35, PI + i * 0.42, 0.1, 0.085, 0.02);
    },
    // combed back into a bun
    bun() {
      for (let i = -6; i <= 6; i++) lock(i * 0.2, 0.74 - 0.05 * abs(i), PI + i * 0.1, 0.95, 0.062, 0.012);
      for (const s of [-1, 1]) for (const a of [1.7, 2.1, 2.5, 2.9]) lock(s * a, a < 2 ? 0 : -0.5, s * (a + 0.25), 0.75, 0.062, 0.01);
      add(skull, ball(0.092, 0.086, 0.086), 'hair', 0, 0.2, -0.185);
      add(skull, new THREE.TorusGeometry(0.058, 0.014, 10, 28), 'shirt', 0, 0.165, -0.155).rotation.x = 0.75;
    },
  };
  styles[look.hairStyle]();

  /* ---------- graduation cap ---------- */
  const cap = joint(head, 0, H, 0);
  const tassel = joint(cap, 0.25, 0.318, 0.1);
  if (look.cap) {
    cap.rotation.x = -0.13;
    add(cap, loft([[0.135, 0.238, 0.24], [0.18, 0.236, 0.238], [0.25, 0.214, 0.214], [0.3, 0.19, 0.19]], 0.004, 0.01).geometry, 'gown');
    add(cap, new THREE.BoxGeometry(0.58, 0.024, 0.58).rotateY(PI / 4 + 0.12), 'gown', 0, 0.31, 0);
    add(cap, new THREE.CylinderGeometry(0.024, 0.028, 0.018, 20), 'gloss', 0, 0.33, 0);
    const cord = new THREE.CatmullRomCurve3([[0, 0.334, 0], [0.13, 0.33, 0.05], [0.24, 0.33, 0.096], [0.255, 0.31, 0.102]].map((q) => new THREE.Vector3(...q)));
    add(cap, new THREE.TubeGeometry(cord, 16, 0.007, 8), 'gloss');
    add(tassel, new THREE.CylinderGeometry(0.007, 0.007, 0.14, 8), 'gloss', 0, -0.07, 0);
    add(tassel, ball(0.018), 'gloss', 0, -0.14, 0);
    add(tassel, new THREE.CylinderGeometry(0.014, 0.027, 0.11, 14), 'gloss', 0, -0.2, 0);
  }

  /* ---------- arms ---------- */
  const arms = [-1, 1].map((s) => {
    const shoulder = joint(spine, s * 0.205, 0.33, 0);
    add(shoulder, ball(0.07, 0.068, 0.078), 'shirt');
    const sleeve = loft([[-0.165, 0.074, 0.076], [-0.1, 0.073, 0.077], [0.0, 0.071, 0.079], [0.055, 0.06, 0.068]], 0.008, 0.055);
    add(shoulder, sleeve.geometry, 'shirt');
    add(shoulder, band(sleeve, -PI, PI, () => -0.162, () => -0.14, 0.004), 'trim');
    add(shoulder, loft([[-0.309, 0.047, 0.047], [-0.262, 0.047, 0.047], [-0.2, 0.052, 0.053], [-0.1, 0.054, 0.056]], 0.047, 0.01).geometry, 'skin');

    const elbow = joint(shoulder, 0, -0.262, 0);
    add(elbow, loft([[-0.28, 0.031, 0.029], [-0.25, 0.031, 0.029], [-0.2, 0.036, 0.035], [-0.09, 0.05, 0.05], [0, 0.047, 0.047], [0.047, 0.047, 0.047]], 0.029, 0.047).geometry, 'skin');

    const wrist = joint(elbow, 0, -0.25, 0);
    add(wrist, loft([[-0.118, 0.043, 0.02], [-0.07, 0.049, 0.026], [-0.02, 0.036, 0.027], [0, 0.031, 0.029], [0.03, 0.031, 0.029]], 0.018, 0.03).geometry, 'skin');
    const finger = (x, y, tilt, len, r) => {
      const f = new THREE.Group();
      f.position.set(x, y, 0);
      f.rotation.z = tilt;
      wrist.add(f);
      const surf = loft([[-len, r * 0.8, r * 0.78], [-len * 0.55, r, r * 0.95], [0.01, r * 1.05, r]], r * 0.8, 0.008);
      add(f, surf.geometry, 'skin');
    };
    [[-0.034, 0.068], [-0.0115, 0.083], [0.0115, 0.086], [0.033, 0.076]].forEach(([x, len]) => {
      finger(s * x, -0.104, s * x * 5.5, len, 0.0132);
    });
    finger(s * 0.034, -0.048, s * 0.62, 0.082, 0.0155);
    return { s, shoulder, elbow, wrist };
  });

  /* ---------- legs ---------- */
  const legs = [-1, 1].map((s) => {
    const hip = joint(body, s * 0.1, HIP_Y, 0);
    const thigh = loft([
      [-0.442, 0.082, 0.085], [-0.36, 0.082, 0.085], [-0.28, 0.087, 0.092], [-0.16, 0.097, 0.108], [-0.06, 0.103, 0.124], [0.03, 0.08, 0.1],
    ], 0.082, 0.05);
    add(hip, thigh.geometry, 'pants');
    if (look.sporty) add(hip, plate(thigh, s * 1.5, -0.18, blob(0.045, 0.19, 8), 0.0025), 'yellow');
    if (look.sporty) add(hip, plate(thigh, s * 1.0, -0.075, Object.assign((t) => {
      const [x, y] = blob(0.05, 0.062, 4)(t);
      return [x + s * (0.3 * (-y / 0.062) + 0.12), y];
    }, { w: 0.4, h: 0.062 }), 0.003), 'yellow');

    const knee = joint(hip, 0, -THIGH, 0);
    const calf = loft([
      [-0.315, 0.056, 0.058], [-0.285, 0.076, 0.08], [-0.2, 0.079, 0.085, -0.004], [-0.08, 0.081, 0.086, -0.003], [0, 0.082, 0.085], [0.082, 0.082, 0.085],
    ], 0.012, 0.082);
    add(knee, calf.geometry, 'pants');
    if (look.sporty) add(knee, plate(calf, s * 1.55, -0.14, blob(0.05, 0.15, 8), 0.0025), 'yellow');
    const cuff = loft([[-0.35, 0.053, 0.057], [-0.325, 0.058, 0.062], [-0.295, 0.058, 0.062]], 0.008);
    add(knee, cuff.geometry, 'pants');

    const ankle = joint(knee, 0, -SHIN, 0);
    add(ankle, loft([[-0.05, 0.04, 0.046], [0.06, 0.037, 0.042]], 0.01).geometry, 'skin');
    add(ankle, loft([[-0.17, 0.081, 0.156, 0.05], [-0.134, 0.084, 0.16, 0.05]], 0.01).geometry, 'shoe');
    const shoe = loft([
      [-0.142, 0.077, 0.15, 0.05], [-0.105, 0.077, 0.14, 0.041], [-0.062, 0.067, 0.103, 0.017], [-0.02, 0.054, 0.072, 0.002], [0.0, 0.052, 0.066],
    ], 0.006, 0.012);
    add(ankle, shoe.geometry, 'shoe');
    add(ankle, band(shoe, 2.2, 2 * PI - 2.2, () => -0.126, () => -0.012, 0.004), 'yellow');
    for (const k of [-1, 1]) {
      // side panel leaning towards the laces
      add(ankle, plate(shoe, k * 0.92, -0.08, Object.assign((t) => {
        const [x, y] = blob(0.17, 0.05, 5)(t);
        return [x + k * 0.16 * (y / 0.05), y];
      }, { w: 0.33, h: 0.05 }), 0.004), 'yellow');
    }
    for (const y of [-0.088, -0.07, -0.052, -0.034]) {
      const p = shoe(0, y);
      const bar = add(ankle, new THREE.CapsuleGeometry(0.0062, 0.052, 4, 10), 'shoe', 0, y + 0.004, p.z + 0.004);
      bar.rotation.z = PI / 2 + 0.12;
    }
    ankle.rotation.y = s * 0.2;
    return { s, hip, knee, ankle };
  });

  mergeByJoint(root);

  /* ---------- animation ---------- */

  // pose: { wave, stride, lift, distance, present }, all plain numbers, so any
  // frame of the entrance can be drawn directly.
  function update(time, pose) {
    const { wave = 0, stride = 0, lift: step = 0, distance = 0, present = 0, confused = 0, seat: sit = 0, talk = 0, kid = 0, phone = 0, lookX = 0, lookY = 0, bored = false, asleep = 0, cheer = 0 } = pose;
    const breathe = sin(time * 1.9);
    const phase = distance / SCALE / CYCLE;

    const drop = 0.004 + 0.045 * stride + 0.012 * step - 0.012 * stride * cos(phase * 4 * PI);
    body.position.y = -drop + 0.0022 * breathe;
    body.rotation.z = 0.02 * stride * sin(phase * 2 * PI);
    spine.rotation.x = 0.04 * stride + 0.008 * breathe;
    spine.rotation.y = 0.08 * stride * sin(phase * 2 * PI);

    head.rotation.z = -0.07 * wave * (0.6 + 0.4 * sin(time * 1.3)) + 0.02 * sin(time * 0.8) - 0.2 * confused;
    head.rotation.y = 0.1 * sin(time * 0.55) * (1 - stride) + 0.18 * present;
    head.rotation.x = 0.025 * sin(time * 0.9) + 0.05 * talk * sin(time * 7) + lookX;
    head.rotation.y += lookY;
    head.scale.setScalar(1 + 0.12 * kid); // children have bigger heads
    smile.scale.y = 1 + 0.12 * talk * sin(time * 13);

    for (const part of body.children) if (part.isMesh) part.visible = !sit; // hips and legs are under the desk
    for (const { s, hip, knee, ankle } of legs) {
      hip.visible = !sit;
      const p = THREE.MathUtils.euclideanModulo(phase + (s > 0 ? 0.5 : 0), 1);
      const A = CYCLE / 4;
      const swing = p > 0.5 ? (p - 0.5) * 2 : 0;
      const z = stride * (p < 0.5 ? A - 4 * A * p : -A * cos(swing * PI));
      const up = 0.11 * max(stride, step * 0.6) * sin(swing * PI);
      const ty = -(HIP_Y - 0.17) + drop + up;
      const D = clamp(Math.hypot(z, ty), 0.2, THIGH + SHIN - 1e-4);
      const reach = Math.atan2(-z, -ty);
      const bend = Math.acos((THIGH ** 2 + D * D - SHIN ** 2) / (2 * THIGH * D));
      hip.rotation.x = reach - bend;
      knee.rotation.x = PI - Math.acos((THIGH ** 2 + SHIN ** 2 - D * D) / (2 * THIGH * SHIN));
      ankle.rotation.x = -(hip.rotation.x + knee.rotation.x) + stride * 0.35 * sin(swing * 2 * PI);
      hip.rotation.z = s * 0.06 * (1 - stride);
      ankle.rotation.z = -hip.rotation.z;
    }

    for (const { s, shoulder, elbow, wrist } of arms) {
      const up = max(s < 0 ? wave : 0, cheer);
      const show = s > 0 ? present : 0;
      const swing = stride * sin(phase * 2 * PI) * s;
      const w = sin(time * 6.2);
      shoulder.rotation.x = 0.55 * swing - 0.35 * show;
      shoulder.rotation.z = s * lerp(0.24 + 0.012 * breathe, 0.8 + 0.05 * w, up) + s * 0.5 * show;
      elbow.rotation.x = lerp(-0.16 - 0.45 * stride - 0.2 * swing, 0, up) - 0.5 * show;
      elbow.rotation.z = s * lerp(-0.1, 1.86 + 0.24 * w, up) + s * 0.55 * show;
      // confused: a shrug, both forearms out
      shoulder.rotation.z += s * 0.22 * confused;
      elbow.rotation.x -= 1.15 * confused;
      elbow.rotation.z += s * 0.95 * confused;
      // sitting: forearms on the desk
      shoulder.rotation.x -= 0.4 * sit * (1 - up);
      elbow.rotation.x -= (1 + 0.15 * talk * sin(time * 4 + s)) * sit * (1 - up);
      elbow.rotation.z -= s * 0.35 * sit * (1 - up);
      // both hands hold a phone in front of the chest
      shoulder.rotation.x -= 0.25 * phone;
      elbow.rotation.x -= 0.85 * phone;
      elbow.rotation.z -= s * 0.1 * phone;
      wrist.rotation.y = -s * lerp(0.9, 0, max(up, show, confused));
      wrist.rotation.z = s * 0.16 * sin(time * 6.2 - 0.6) * up;
    }

    cap.visible = !!pose.cap;
    crown.visible = !cap.visible;
    tassel.rotation.z = 0.1 * sin(time * 2.3) + 0.25 * stride * sin(phase * 4 * PI);

    smile.visible = confused < 0.5 && !bored;
    unsure.visible = !smile.visible;
    brows[0].position.y = H + 0.022 * confused;
    brows[1].position.y = H - 0.006 * confused;

    const b = time % 3.7;
    const shut = b < 0.2 ? 1 - abs(b - 0.1) / 0.1 : 0;
    for (const lid of lids) lid.scale.set(1, max(0.14, shut, asleep), 1);
  }

  update(0, { wave: 1 });
  return { root, update };
}
