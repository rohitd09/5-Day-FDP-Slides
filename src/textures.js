import * as THREE from 'three';

export const BRAND = { yellow: '#FFD006', ink: '#373735', red: '#D32228' };

export function canvasTexture(w, h, draw, { srgb = true, repeat } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  t.anisotropy = 8;
  return t;
}

// Repeatable random numbers, so every venue sees the same street
export function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const font = (weight, size) => `${weight} ${size}px Outfit, sans-serif`;

/* The big digital screen on page 1. Edit the wording here. */
export function screenTexture(logo) {
  return canvasTexture(2048, 1152, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#26272b');
    bg.addColorStop(1, '#131417');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // echo of the yellow tile in the logo
    g.fillStyle = BRAND.yellow;
    g.beginPath();
    g.roundRect(1690, 800, 620, 620, 70);
    g.fill();
    g.fillStyle = BRAND.red;
    g.beginPath();
    g.arc(1812, 1030, 44, 0, Math.PI * 2);
    g.fill();

    g.fillStyle = '#fff';
    g.beginPath();
    g.roundRect(1428, 100, 500, 236, 34);
    g.fill();
    const lw = 420;
    const lh = (lw * logo.height) / logo.width;
    g.drawImage(logo, 1428 + (500 - lw) / 2, 100 + (236 - lh) / 2, lw, lh);

    g.textBaseline = 'alphabetic';
    g.fillStyle = BRAND.yellow;
    g.font = font(600, 140);
    g.fillText('Welcome to', 124, 268);
    g.fillStyle = '#fff';
    g.font = font(700, 256);
    g.fillText('Faculty', 112, 530);
    g.fillText('Development', 112, 775);
    g.fillText('Program', 112, 1020);
  });
}

export function academySignTexture(wordmark) {
  return canvasTexture(2048, 512, (g, w, h) => {
    g.fillStyle = '#fff';
    g.fillRect(0, 0, w, h);
    const lh = 330;
    const lw = (lh * wordmark.width) / wordmark.height;
    g.font = font(600, 218);
    const gap = 56;
    const tw = g.measureText('Academy').width;
    const x = (w - lw - gap - tw) / 2;
    g.drawImage(wordmark, x, 84, lw, lh);
    g.fillStyle = BRAND.ink;
    g.textBaseline = 'alphabetic';
    // share the baseline of the wordmark (its letters sit at 71% of its height)
    g.fillText('Academy', x + lw + gap, 84 + lh * 0.712);
  });
}

export function asphaltTexture(repeat) {
  const r = seeded(7);
  return canvasTexture(1024, 1024, (g, w, h) => {
    g.fillStyle = '#5b5e64';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) {
      const x = r() * w;
      const y = r() * h;
      const s = 60 + r() * 160;
      const b = g.createRadialGradient(x, y, 0, x, y, s);
      b.addColorStop(0, r() > 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.07)');
      b.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = b;
      g.fillRect(x - s, y - s, s * 2, s * 2);
    }
    for (let i = 0; i < 42000; i++) {
      const v = r();
      g.fillStyle = v > 0.6 ? `rgba(255,255,255,${0.05 + r() * 0.16})` : `rgba(20,22,28,${0.08 + r() * 0.25})`;
      const s = 1 + r() * 2;
      g.fillRect(r() * w, r() * h, s, s);
    }
  }, { repeat });
}

export function paverTexture(repeat) {
  const r = seeded(21);
  return canvasTexture(512, 512, (g) => {
    g.fillStyle = '#b9b2a6';
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 4; y++) {
      for (let x = -1; x < 4; x++) {
        const k = 214 + r() * 16;
        g.fillStyle = `rgb(${k + 6},${k},${k - 10})`;
        g.fillRect(x * 128 + (y % 2) * 64 + 2, y * 128 + 2, 124, 124);
      }
    }
  }, { repeat });
}

export function windowsTexture(cols, rows, wall, glass, seed) {
  const r = seeded(seed);
  return canvasTexture(256, 512, (g, w, h) => {
    g.fillStyle = wall;
    g.fillRect(0, 0, w, h);
    const cw = w / cols;
    const ch = h / rows;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        g.globalAlpha = 0.55 + r() * 0.45;
        g.fillStyle = glass;
        g.fillRect(x * cw + cw * 0.2, y * ch + ch * 0.22, cw * 0.6, ch * 0.56);
      }
    }
  });
}

export function gradientTexture(stops) {
  return canvasTexture(4, 512, (g) => {
    const b = g.createLinearGradient(0, 0, 0, 512);
    stops.forEach(([o, c]) => b.addColorStop(o, c));
    g.fillStyle = b;
    g.fillRect(0, 0, 4, 512);
  });
}

/* Digital screen surface: faint LED grid and a slow light sweep. Update uniforms.time. */
export function ledMaterial(map) {
  return new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, time: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform sampler2D map; uniform float time; varying vec2 vUv;
      void main() {
        vec3 c = texture2D(map, vUv).rgb;
        vec2 cell = vUv * vec2(320.0, 180.0);
        vec2 f = abs(fract(cell) - 0.5);
        float visible = 1.0 - smoothstep(0.25, 0.6, max(fwidth(cell.x), fwidth(cell.y)));
        c *= 1.0 - 0.16 * visible * smoothstep(0.3, 0.5, max(f.x, f.y));
        float sweep = fract(time * 0.11) * 3.2 - 0.8;
        c += 0.10 * exp(-pow((vUv.x + vUv.y * 0.35 - sweep) * 7.0, 2.0));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

function darkScreen(g, w, h) {
  const bg = g.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#26272b');
  bg.addColorStop(1, '#131417');
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.textBaseline = 'alphabetic';
}

// Split a line into rows no wider than `width` in the current font
const wrap = (g, line, width) => line.split(' ').reduce((rows, part) => {
  const longer = `${rows.at(-1)} ${part}`.trim();
  if (g.measureText(longer).width <= width) rows[rows.length - 1] = longer;
  else rows.push(part);
  return rows;
}, ['']);

/* Board with four tips, two by two; tipPanel gives a panel's top left corner */
export const tipPanel = (i) => [48 + (i % 2) * 992, 48 + Math.floor(i / 2) * 603];
export function tipsTexture(tips) {
  return canvasTexture(2048, 1270, (g, w, h) => {
    darkScreen(g, w, h);
    const [cw, ch] = [960, 571];
    tips.forEach(({ title, prompt }, i) => {
      const [x, y] = tipPanel(i);
      g.save();
      g.beginPath();
      g.roundRect(x, y, cw, ch, 32);
      g.clip();
      g.fillStyle = '#34363c';
      g.fillRect(x, y, cw, ch);
      g.fillStyle = BRAND.yellow;
      g.fillRect(x, y, 18, ch);
      g.restore();
      const left = x + 62;
      let row = y + 104;
      g.fillStyle = BRAND.yellow;
      g.font = font(700, 80);
      g.fillText(title, left, row);
      g.fillStyle = '#fff';
      g.font = font(400, 70);
      row += 26;
      for (const line of wrap(g, `“${prompt}”`, cw - 104)) g.fillText(line, left, row += 86);
    });
  });
}

/* Board explaining a prompting technique */
export function techniqueTexture({ title, concept, impact }) {
  return canvasTexture(2048, 1270, (g, w, h) => {
    darkScreen(g, w, h);
    g.fillStyle = BRAND.yellow;
    g.font = font(600, 100);
    g.fillText('This is', 124, 218);
    g.fillStyle = '#fff';
    let size = 184;
    do g.font = font(700, size); while (g.measureText(title).width > w - 232 && (size -= 4));
    g.fillText(title, 116, 410);
    // largest text that lets both columns fit
    let body = 86;
    let columns;
    do {
      g.font = font(400, body);
      columns = [concept, impact].map((items) => items.map((line) => wrap(g, line, 840)));
    } while (Math.max(...columns.map((c) => c.flat().length * body * 1.22 + (c.length - 1) * body * 0.27)) > 440 && (body -= 2));
    [['Concept', columns[0], 124], ['Impact', columns[1], 1084]].forEach(([label, items, x]) => {
      g.fillStyle = BRAND.yellow;
      g.fillRect(x, 560, 840, 10);
      g.font = font(700, 104);
      g.fillText(label, x, 720);
      g.fillStyle = '#fff';
      g.font = font(400, body);
      let y = 784 + body;
      for (const rows of items) {
        for (const row of rows) {
          g.fillText(row, x, y);
          y += body * 1.22;
        }
        y += body * 0.27;
      }
    });
  });
}

export function labSignTexture() {
  return canvasTexture(1440, 285, (g, w, h) => {
    g.fillStyle = '#1d1e21';
    g.fillRect(0, 0, w, h);
    g.font = font(700, 200);
    g.textBaseline = 'alphabetic';
    const first = 'Prompt ';
    const x = (w - g.measureText(`${first}Lab`).width) / 2;
    g.fillStyle = '#fff';
    g.fillText(first, x, 206);
    g.fillStyle = BRAND.yellow;
    g.fillText('Lab', x + g.measureText(first).width, 206);
  });
}
