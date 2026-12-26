import * as THREE from 'three';

// Small sky + softbox scene baked into an environment map: gives the armour and
// glass something bright to reflect without loading an HDR file.
export function createEnvironment(renderer) {
  const scene = new THREE.Scene();
  const geo = new THREE.SphereGeometry(20, 48, 32);
  const top = new THREE.Color('#6fb4ef');
  const mid = new THREE.Color('#ffffff');
  const low = new THREE.Color('#8d8a86');
  const c = new THREE.Color();
  const p = geo.attributes.position;
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 20;
    if (y > 0) c.lerpColors(mid, top, Math.min(1, y * 1.5));
    else c.lerpColors(mid, low, Math.min(1, -y * 5));
    c.toArray(col, i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  scene.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const panel = (x, y, z, w, h, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    m.material.color.setScalar(k);
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    scene.add(m);
  };
  panel(-9, 9, 8, 6, 5, 7);
  panel(10, 6, 5, 2.5, 8, 4);
  panel(0, 6, -12, 10, 3, 3);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const { texture } = pmrem.fromScene(scene, 0.02);
  pmrem.dispose();
  return texture;
}
