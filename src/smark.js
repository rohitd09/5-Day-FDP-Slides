// Smark, the Capabl robot: modelled in code from reference/mascot-reference.png.
// Faces +z, feet on y = 0. Moves with the same pose numbers as the people.
import * as THREE from 'three';
import { band, blob, ellipsoid, grid, loft, mergeByJoint, plate } from './surfaces.js';
import { SCALE } from './person.js';
import { questionMark } from './promptlab.js';

const { PI, sin, cos, abs, max } = Math;
const clamp = THREE.MathUtils.clamp;
const smooth = THREE.MathUtils.smoothstep;
const lerp = THREE.MathUtils.lerp;

const THIGH = 0.36;
const SHIN = 0.37;
const HIP_Y = 0.9;
const CYCLE = 0.96; // distance covered by one full left + right walk cycle

/* ---------- face ---------- */

function createFace() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const g = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  let last = -1;
  const draw = (open) => {
    open = Math.round(open * 6) / 6;
    if (open === last) return;
    last = open;
    g.fillStyle = '#000';
    g.fillRect(0, 0, 512, 512);
    g.shadowColor = '#0af';
    g.shadowBlur = 26;
    g.fillStyle = g.strokeStyle = '#3fd0ff';
    for (const x of [142, 370]) {
      g.beginPath();
      g.ellipse(x, 226, 40, max(5, 62 * open), 0, 0, 2 * PI);
      g.fill();
    }
    g.lineWidth = 17;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(256, 282, 74, PI * 0.2, PI * 0.8);
    g.stroke();
    g.shadowBlur = 0;
    g.fillStyle = 'rgba(0,20,45,.42)'; // LED pixel grid
    for (let i = 0; i < 512; i += 8) {
      g.fillRect(i, 0, 2, 512);
      g.fillRect(0, i, 512, 2);
    }
    texture.needsUpdate = true;
  };
  draw(1);
  return { texture, draw };
}

/* ---------- model ---------- */

export function createSmark(wordmark) {
  const face = createFace();
  const mat = {
    white: new THREE.MeshPhysicalMaterial({ color: '#f1f2f4', roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.12 }),
    yellow: new THREE.MeshPhysicalMaterial({ color: '#ffc400', roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.15 }),
    dark: new THREE.MeshStandardMaterial({ color: '#34363b', roughness: 0.42, metalness: 0.35 }),
    glow: new THREE.MeshStandardMaterial({ color: '#ffc21a', emissive: '#ffb000', emissiveIntensity: 0.9 }),
    visor: new THREE.MeshPhysicalMaterial({
      color: '#05070c', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 0.7,
      emissive: '#ffffff', emissiveMap: face.texture, emissiveIntensity: 1.5,
    }),
    logo: new THREE.MeshStandardMaterial({ map: wordmark, transparent: true, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2 }),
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
  const ball = (r) => new THREE.SphereGeometry(r, 18, 12);
  // Round hinge cap with a yellow ring, facing along x (or z)
  const hinge = (parent, r, w, x, y, z, axis = 'x') => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    if (axis === 'x') g.rotation.z = PI / 2; else g.rotation.x = PI / 2;
    parent.add(g);
    add(g, new THREE.CylinderGeometry(r, r, w, 28), 'dark');
    for (const s of [-1, 1]) {
      add(g, new THREE.TorusGeometry(r * 0.62, r * 0.09, 8, 28), 'glow', 0, s * w / 2, 0).rotation.x = PI / 2;
    }
  };

  const root = new THREE.Group();
  root.scale.setScalar(SCALE);
  const body = joint(root, 0, 0, 0);

  /* pelvis */
  const pelvis = loft([
    [0.8, 0.055, 0.07], [0.86, 0.095, 0.095], [0.93, 0.15, 0.112], [0.99, 0.166, 0.118], [1.04, 0.158, 0.112],
  ], 0.03, 0.025);
  add(body, pelvis.geometry, 'white');
  add(body, band(pelvis, -0.62, 0.62, (a) => 0.965 + 0.05 * smooth(abs(a), 0.35, 0.62), () => 1.026, 0.007), 'yellow');

  /* abdomen: three stacked dark segments */
  const spine = joint(body, 0, 1.03, 0);
  for (const [i, w] of [0.138, 0.142, 0.148].entries()) {
    add(spine, loft([[0, w, 0.1], [0.075, w + 0.003, 0.103]], 0.014).geometry, 'dark', 0, -0.03 + i * 0.062, 0);
  }

  /* chest */
  const chest = loft([
    [0.05, 0.168, 0.118], [0.12, 0.188, 0.138], [0.24, 0.208, 0.152, 0.004, 2.5], [0.34, 0.203, 0.142, 0, 2.5],
    [0.41, 0.158, 0.112], [0.455, 0.1, 0.085],
  ], 0.03, 0.02);
  add(spine, chest.geometry, 'white');
  const arch = (a) => 0.075 + 0.05 * cos(a) ** 2;
  add(spine, band(chest, -PI, PI, (a) => arch(a) - 0.01, (a) => arch(a) + 0.058, 0.009), 'yellow');
  add(spine, band(chest, -PI, PI, (a) => 0.413 - 0.05 * (1 - smooth(abs(a), 0.28, 0.5)), () => 0.449, 0.007), 'yellow');
  const lw = 0.125;
  const lh = lw * 438 / 1280;
  add(spine, grid(24, 8, (i, j) => {
    const p = chest.front((i / 12 - 1) * lw, 0.268 + (j / 4 - 1) * lh);
    p.z += 0.002;
    return p;
  }), 'logo');
  // back panel, seen when the mascot walks into the building
  add(spine, plate(chest, PI, 0.27, blob(0.5, 0.085, 4), 0.01), 'dark');
  add(spine, plate(chest, PI, 0.27, blob(0.36, 0.055, 4), 0.018), 'yellow');

  /* head */
  const neck = joint(spine, 0, 0.44, 0);
  for (let i = 0; i < 3; i++) add(neck, new THREE.CylinderGeometry(0.07, 0.072, 0.024, 28), 'dark', 0, i * 0.026, 0);
  const head = joint(neck, 0, 0.05, 0);
  const skull = new THREE.Group();
  skull.position.y = 0.232;
  head.add(skull);
  const helmet = ellipsoid(0.226, 0.234, 0.228);
  add(skull, new THREE.SphereGeometry(1, 40, 28).scale(0.226, 0.234, 0.228), 'white');
  const visorShape = (w, h) => {
    const base = blob(w, h, 4.2);
    return Object.assign((t) => {
      const [x, y] = base(t);
      return [x, y - (y > 0 ? 0.075 * (1 - smooth(abs(x), 0.22, 0.42)) : 0)];
    }, { w, h });
  };
  add(skull, plate(helmet, 0, -0.04, visorShape(0.96, 0.7), 0.004), 'dark');
  add(skull, plate(helmet, 0, -0.04, visorShape(0.92, 0.66), 0.009), 'visor');
  for (const s of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(s * 0.218, 0, -0.01);
    ear.rotation.z = -s * PI / 2;
    skull.add(ear);
    add(ear, new THREE.CylinderGeometry(0.076, 0.088, 0.034, 40), 'dark');
    add(ear, new THREE.TorusGeometry(0.073, 0.0075, 10, 44), 'glow', 0, 0.016, 0).rotation.x = PI / 2;
    add(ear, new THREE.CylinderGeometry(0.052, 0.06, 0.03, 40), 'white', 0, 0.016, 0);
    add(ear, new THREE.TorusGeometry(0.036, 0.004, 8, 36), 'glow', 0, 0.031, 0).rotation.x = PI / 2;
  }

  /* arms */
  const arms = [-1, 1].map((s) => {
    const shoulder = joint(spine, s * 0.25, 0.335, 0);
    add(spine, new THREE.CylinderGeometry(0.066, 0.066, 0.05, 28), 'dark', s * 0.2, 0.335, 0).rotation.z = PI / 2;
    add(shoulder, ball(0.068), 'dark');
    const pad = add(shoulder, new THREE.SphereGeometry(1, 32, 16, 0, 2 * PI, 0, PI * 0.56).scale(0.092, 0.098, 0.092), 'yellow', s * 0.012, -0.004, 0);
    pad.rotation.z = -s * 0.5;
    add(shoulder, loft([[-0.12, 0.048, 0.048], [-0.02, 0.055, 0.055]], 0.01).geometry, 'dark');
    add(shoulder, loft([[-0.215, 0.05, 0.05], [-0.16, 0.062, 0.062], [-0.085, 0.057, 0.058]], 0.012).geometry, 'white');

    const elbow = joint(shoulder, 0, -0.255, 0);
    add(elbow, ball(0.043), 'dark');
    hinge(elbow, 0.036, 0.1, 0, 0, 0, 'z');
    const fore = loft([[-0.25, 0.045, 0.045], [-0.17, 0.056, 0.056], [-0.09, 0.063, 0.063], [-0.03, 0.05, 0.05]], 0.012, 0.02);
    add(elbow, fore.geometry, 'white');
    add(elbow, band(fore, -PI, PI, () => -0.243, (a) => -0.205 + 0.075 * smooth(cos(a - s * PI / 2), 0.35, 0.75), 0.006), 'yellow');

    const wrist = joint(elbow, 0, -0.262, 0);
    add(wrist, new THREE.CylinderGeometry(0.031, 0.034, 0.04, 24), 'dark');
    add(wrist, loft([[-0.105, 0.043, 0.017], [-0.06, 0.046, 0.021], [-0.012, 0.032, 0.022]], 0.014).geometry, 'white');
    const finger = (parent, x, y, tilt, lens, r) => {
      const f = new THREE.Group();
      f.position.set(x, y, 0);
      f.rotation.z = tilt;
      parent.add(f);
      let d = 0;
      for (const l of lens) {
        add(f, new THREE.SphereGeometry(r * 1.02, 8, 6), 'dark', 0, -d, 0);
        add(f, new THREE.CapsuleGeometry(r, l - r * 0.9, 3, 8), 'white', 0, -d - l / 2 - r * 0.55, 0);
        d += l + r * 0.9;
      }
    };
    [[-0.034, 0.9], [-0.0115, 1.02], [0.0115, 1], [0.034, 0.82]].forEach(([x, k]) => {
      finger(wrist, -s * x, -0.107, -s * x * 5.5, [0.031 * k, 0.026 * k, 0.022 * k], 0.0108);
    });
    finger(wrist, s * 0.042, -0.045, s * 0.75, [0.034, 0.028], 0.0125);
    wrist.scale.setScalar(1.18);
    return { s, shoulder, elbow, wrist };
  });

  /* legs */
  const legs = [-1, 1].map((s) => {
    const hip = joint(body, s * 0.112, HIP_Y, 0);
    add(hip, ball(0.082), 'dark');
    hinge(hip, 0.06, 0.02, s * 0.07, 0, 0);
    const thigh = loft([
      [-0.315, 0.062, 0.062], [-0.24, 0.078, 0.079], [-0.14, 0.092, 0.092], [-0.06, 0.09, 0.09], [-0.02, 0.076, 0.078],
    ], 0.018, 0.03);
    add(hip, thigh.geometry, 'white');
    add(hip, plate(thigh, s * 1.35, -0.165, blob(0.42, 0.115, 2.4), 0.007), 'yellow');

    const knee = joint(hip, 0, -THIGH, 0);
    add(knee, ball(0.057), 'dark');
    hinge(knee, 0.04, 0.128, 0, 0, 0);
    add(knee, plate(ellipsoid(0.066, 0.085, 0.07), 0, 0, blob(0.72, 0.72, 3), 0.006), 'yellow');
    const calf = loft([
      [-0.33, 0.052, 0.052], [-0.24, 0.063, 0.064, -0.003], [-0.13, 0.076, 0.078, -0.008], [-0.045, 0.064, 0.064],
    ], 0.014, 0.022);
    add(knee, calf.geometry, 'white');
    add(knee, plate(calf, s * 1.6, -0.15, blob(0.36, 0.075, 2.4), 0.006), 'yellow');

    const ankle = joint(knee, 0, -SHIN, 0);
    add(ankle, loft([[-0.02, 0.046, 0.05], [0.055, 0.044, 0.046]], 0.01).geometry, 'dark');
    hinge(ankle, 0.034, 0.108, 0, 0.012, 0);
    add(ankle, loft([[-0.17, 0.083, 0.158, 0.05], [-0.138, 0.085, 0.16, 0.05]], 0.008).geometry, 'dark');
    const shoe = loft([
      [-0.145, 0.079, 0.153, 0.05], [-0.105, 0.079, 0.143, 0.042], [-0.06, 0.068, 0.103, 0.017], [-0.015, 0.056, 0.07], [0.0, 0.054, 0.064],
    ], 0.006, 0.012);
    add(ankle, shoe.geometry, 'white');
    add(ankle, band(shoe, 0.62, 2 * PI - 0.62, () => -0.128, () => -0.012, 0.005), 'yellow');
    add(ankle, band(shoe, -0.75, 0.75, () => -0.068, () => -0.008, 0.006), 'yellow');
    for (const y of [-0.055, -0.032]) {
      const p = shoe(0, y);
      add(ankle, new THREE.CapsuleGeometry(0.007, 0.055, 4, 10), 'white', 0, y + 0.006, p.z + 0.006).rotation.z = PI / 2;
    }
    ankle.rotation.y = s * 0.16;
    return { s, hip, knee, ankle };
  });

  mergeByJoint(root);

  // red alert mark that pops up on the forehead
  const alert = new THREE.Mesh(
    questionMark(0.62, 0.09),
    new THREE.MeshStandardMaterial({ color: '#dd0f17', roughness: 0.35, emissive: '#d8000c', emissiveIntensity: 0.3 }),
  );
  alert.position.set(0, 0.66, 0.2);
  alert.castShadow = true;
  head.add(alert);

  /* ---------- animation ---------- */

  // pose: { wave, stride, lift, distance, present } — all plain numbers, so any
  // frame of the entrance can be drawn directly.
  function update(time, pose) {
    const { wave = 0, stride = 0, lift: step = 0, distance = 0, present = 0, alert: mark = 0 } = pose;
    alert.visible = mark > 0;
    alert.scale.setScalar(max(0.001, mark * (1 + 0.07 * sin(time * 5))));
    alert.rotation.set(-0.1, 0.18 * sin(time * 2.2), 0);

    const breathe = sin(time * 1.9);
    const phase = distance / SCALE / CYCLE;

    const drop = 0.004 + 0.045 * stride + 0.012 * step - 0.012 * stride * cos(phase * 4 * PI);
    body.position.y = -drop + 0.0022 * breathe;
    body.rotation.z = 0.025 * stride * sin(phase * 2 * PI);
    spine.rotation.x = 0.05 * stride + 0.008 * breathe;
    spine.rotation.y = 0.1 * stride * sin(phase * 2 * PI);

    head.rotation.z = -0.07 * wave * (0.6 + 0.4 * sin(time * 1.3)) + 0.02 * sin(time * 0.8);
    head.rotation.y = 0.12 * sin(time * 0.55) * (1 - stride) + 0.18 * present;
    head.rotation.x = 0.025 * sin(time * 0.9);

    for (const { s, hip, knee, ankle } of legs) {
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
      hip.rotation.z = s * 0.045 * (1 - stride);
      ankle.rotation.z = -hip.rotation.z;
    }

    for (const { s, shoulder, elbow, wrist } of arms) {
      const up = s < 0 ? wave : 0;
      const show = s > 0 ? present : 0;
      const swing = stride * sin(phase * 2 * PI) * s;
      const w = sin(time * 6.2);
      shoulder.rotation.x = 0.55 * swing - 0.35 * show;
      shoulder.rotation.z = s * lerp(0.17 + 0.012 * breathe, 0.78 + 0.05 * w, up) + s * 0.55 * show;
      elbow.rotation.x = lerp(-0.16 - 0.45 * stride - 0.2 * swing, 0, up) - 0.5 * show;
      elbow.rotation.z = s * lerp(-0.06, 1.88 + 0.24 * w, up) + s * 0.55 * show;
      wrist.rotation.y = -s * lerp(1.0, 0, max(up, show));
      wrist.rotation.z = s * 0.16 * sin(time * 6.2 - 0.6) * up;
    }

    const b = time % 3.7;
    face.draw(b < 0.2 ? abs(b - 0.1) / 0.1 : 1);
  }

  update(0, { wave: 1 });
  return { root, update };
}
