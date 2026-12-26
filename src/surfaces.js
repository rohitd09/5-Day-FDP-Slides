// Helpers for modelling smooth character parts in code.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const { PI, sin, cos, abs, sign, pow, sqrt, min, max } = Math;
const clamp = THREE.MathUtils.clamp;
const lerp = THREE.MathUtils.lerp;

/* ---------- surface helpers ---------- */

// Smooth body part from horizontal rings: [y, rx, rz, cz = 0, squareness = 2.3]
export function loft(rings, capBottom = 0.03, capTop = capBottom) {
  rings = [...rings].sort((a, b) => a[0] - b[0]);
  const y0 = rings[0][0];
  const y1 = rings.at(-1)[0];
  const val = (i, k) => rings[clamp(i, 0, rings.length - 1)][k] ?? (k === 3 ? 0 : 2.3);
  const slope = (i, k) => {
    const a = clamp(i - 1, 0, rings.length - 1);
    const b = clamp(i + 1, 0, rings.length - 1);
    return (val(b, k) - val(a, k)) / (val(b, 0) - val(a, 0));
  };
  const at = (y, k) => {
    let i = 0;
    while (i < rings.length - 2 && y > rings[i + 1][0]) i++;
    const h = rings[i + 1][0] - rings[i][0];
    const t = clamp((y - rings[i][0]) / h, 0, 1);
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * val(i, k) + (t3 - 2 * t2 + t) * h * slope(i, k)
      + (3 * t2 - 2 * t3) * val(i + 1, k) + (t3 - t2) * h * slope(i + 1, k);
  };
  const round = (d, c) => (d >= c ? 1 : sqrt(max(0, 1 - (1 - d / c) ** 2)));
  const dims = (y) => {
    const s = round(y - y0, capBottom) * round(y1 - y, capTop);
    return [at(y, 1) * s, at(y, 2) * s, at(y, 3), at(y, 4)];
  };
  const surf = (a, y) => {
    y = clamp(y, y0, y1);
    const [rx, rz, cz, n] = dims(y);
    if (rx < 1e-6) return new THREE.Vector3(0, y, cz);
    const r = pow(pow(abs(sin(a)) / rx, n) + pow(abs(cos(a)) / rz, n), -1 / n);
    return new THREE.Vector3(r * sin(a), y, r * cos(a) + cz);
  };
  surf.front = (x, y) => {
    const [rx, rz, cz, n] = dims(y);
    return new THREE.Vector3(x, y, cz + rz * pow(max(0, 1 - pow(abs(x) / rx, n)), 1 / n));
  };
  const ys = [];
  for (let i = 0; i < 5; i++) ys.push(y0 + capBottom * (1 - cos((i / 5) * PI / 2)));
  for (let i = 0; i <= 11; i++) ys.push(lerp(y0 + capBottom, y1 - capTop, i / 11));
  for (let i = 4; i >= 0; i--) ys.push(y1 - capTop * (1 - cos((i / 5) * PI / 2)));
  surf.geometry = grid(28, ys.length - 1, (i, j) => surf(-PI + (i / 28) * 2 * PI, ys[j]), 'i');
  return surf;
}

export function ellipsoid(rx, ry, rz) {
  return (a, e) => new THREE.Vector3(rx * sin(a) * cos(e), ry * sin(e), rz * cos(a) * cos(e));
}

export function grid(nx, ny, point, closed) {
  const pos = [];
  const uv = [];
  const idx = [];
  for (let j = 0; j <= ny; j++) {
    for (let i = 0; i <= nx; i++) {
      const p = point(i, j);
      pos.push(p.x, p.y, p.z);
      uv.push(...(p.uv ?? [i / nx, j / ny]));
      if (i < nx && j < ny) {
        const a = j * (nx + 1) + i;
        const c = a + nx + 1;
        idx.push(a, a + 1, c + 1, a, c + 1, c);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  if (closed) {
    // average the normals along the seam so it is invisible
    const N = g.attributes.normal;
    const A = new THREE.Vector3();
    const B = new THREE.Vector3();
    const count = closed === 'i' ? ny : nx;
    for (let k = 0; k <= count; k++) {
      const p = closed === 'i' ? k * (nx + 1) : k;
      const q = closed === 'i' ? p + nx : ny * (nx + 1) + k;
      A.fromBufferAttribute(N, p).add(B.fromBufferAttribute(N, q)).normalize();
      N.setXYZ(p, A.x, A.y, A.z);
      N.setXYZ(q, A.x, A.y, A.z);
    }
  }
  return g;
}

// Point lifted off a surface along its normal
export function lift(surf, a, v, h) {
  const e = 1e-3;
  const du = surf(a + e, v).sub(surf(a - e, v));
  const dv = surf(a, v + e).sub(surf(a, v - e));
  return surf(a, v).addScaledVector(du.cross(dv).normalize(), h);
}

// Raised plate with a free outline, centred at (a0, v0)
export function plate(surf, a0, v0, outline, h) {
  const steps = [0, 0.25, 0.5, 0.7, 0.85, 0.93, 0.97, 0.99, 1];
  const rise = [1, 1, 1, 1, 1, 0.95, 0.75, 0.4, -0.6];
  return grid(steps.length - 1, 40, (i, j) => {
    const [x, y] = outline((j / 40) * 2 * PI);
    const t = steps[i];
    const p = lift(surf, a0 + x * t, v0 + y * t, h * rise[i]);
    p.uv = [0.5 + x * t / 2 / outline.w, 0.5 + y * t / 2 / outline.h];
    return p;
  }, 'j');
}

export const blob = (w, h, n = 2.6) => Object.assign(
  (t) => [w * sign(cos(t)) * pow(abs(cos(t)), 2 / n), h * sign(sin(t)) * pow(abs(sin(t)), 2 / n)],
  { w, h },
);

// Raised band between two curves
export function band(surf, a0, a1, low, high, h) {
  const vs = [0, 0.02, 0.07, 0.15, 0.35, 0.65, 0.85, 0.93, 0.98, 1];
  const rise = [-0.6, 0.4, 0.85, 1, 1, 1, 1, 0.85, 0.4, -0.6];
  const n = 40;
  const full = a1 - a0 > 6.2;
  return grid(n, vs.length - 1, (i, j) => {
    const a = lerp(a0, a1, i / n);
    const end = full ? 1 : min(1, min(i, n - i) / 2 - 0.3);
    return lift(surf, a, lerp(low(a), high(a), vs[j]), h * min(rise[j], end));
  }, full ? 'i' : undefined);
}

// Bake every rigid part of a joint into one mesh per material (far fewer draw calls)
export function mergeByJoint(root) {
  root.updateMatrixWorld(true);
  const joints = [];
  root.traverse((o) => o.userData.joint && joints.push(o));
  for (const j of joints) {
    const inv = j.matrixWorld.clone().invert();
    const byMat = new Map();
    const collect = (o) => {
      if (o.userData.joint) return;
      if (o.isMesh) {
        const g = o.geometry.clone().applyMatrix4(o.matrixWorld.clone().premultiply(inv));
        byMat.set(o.material, [...(byMat.get(o.material) ?? []), g]);
      }
      o.children.forEach(collect);
    };
    const parts = j.children.filter((c) => !c.userData.joint);
    parts.forEach(collect);
    j.remove(...parts);
    for (const [m, geos] of byMat) {
      const mesh = new THREE.Mesh(mergeGeometries(geos), m);
      mesh.castShadow = !m.transparent;
      mesh.receiveShadow = true;
      j.add(mesh);
    }
  }
}
