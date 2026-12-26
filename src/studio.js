// The Google AI Studio room: a prompt types itself, and what it asks for gets built piece by piece:
// a website, an app, a dashboard and a SaaS product.
// Logo: public/aistudio.png. The website on show is this presentation (public/previews/1.jpg).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTexture } from './textures.js';

const { PI, sin, cos, max, floor } = Math;
const smooth = THREE.MathUtils.smoothstep;
const lerp = THREE.MathUtils.lerp;
const mod = THREE.MathUtils.euclideanModulo;
const BLUE = '#3186ff';
const GREEN = '#00b95c';
const RED = '#fc413d';
const YELLOW = '#fbbc04';
const INK = '#1f2430';
const GREY = '#6b7280';
const PX = 260; // canvas pixels per unit

const write = (g, text, x, y, size, color = INK, align = 'left', weight = 600) => {
  g.fillStyle = color;
  g.font = `${weight} ${size}px Outfit, sans-serif`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(text, x, y + size * 0.05);
};
const round = (g, color, x, y, w, h, r) => {
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};
const lines = (g, color, x, y, widths, step = 22, tall = 10) => widths.forEach((w, i) => round(g, color, x, y + i * step, w, tall, tall / 2));

// Each thing: [name, who it is for, colour, prompt, x, y, w, h, title of its window, parts].
// A part is [x, y, w, h, draw] in units from the middle of the window.
const things = (world) => [
  ['Website', 'like the one you are in!', BLUE, 'Build a 3D world as a website', -1.42, 3.58, 2.55, 1.6, 'our-3d-world', [
    [0, 0.17, 2.4, 0.86, (g, w, h) => {
      g.beginPath(); g.roundRect(0, 0, w, h, 16); g.clip();
      const tall = (w * world.height) / world.width;
      g.drawImage(world, 0, (h - tall) * 0.55, w, tall);
    }],
    ...[BLUE, GREEN, RED].map((color, i) => [-0.81 + i * 0.81, -0.52, 0.76, 0.36, (g, w, h) => {
      round(g, '#eef3fc', 0, 0, w, h, 14);
      round(g, color, 14, 18, 52, 58, 12);
      lines(g, '#b9c2d3', 80, 24, [100, 80, 92], 20, 9);
    }]),
  ]],
  ['Apps', 'for your class', GREEN, 'Make an attendance app', -1.42, 1.83, 2.55, 1.6, null, [
    [GREEN, 'Attendance', (g, w) => ['Asha', 'Ravi', 'Neha', 'Imran'].forEach((name, i) => {
      const y = 122 + i * 66;
      write(g, name, 18, y, 32);
      round(g, i === 2 ? '#e3e7ee' : GREEN, w - 56, y - 19, 38, 38, 19);
      if (i === 2) return;
      g.strokeStyle = '#fff';
      g.lineWidth = 5;
      g.stroke(new Path2D(`M${w - 46} ${y}l7 7l13-14`));
    })],
    [BLUE, 'Quiz', (g, w) => {
      write(g, '7 x 8 = ?', w / 2, 128, 40, INK, 'center', 700);
      [54, 56, 58].forEach((n, i) => {
        round(g, i === 1 ? GREEN : '#e8eefb', 20, 168 + i * 66, w - 40, 54, 16);
        write(g, String(n), w / 2, 195 + i * 66, 34, i === 1 ? '#fff' : INK, 'center', 700);
      });
    }],
    [RED, 'Bus', (g, w, h) => {
      round(g, '#e6f1e4', 14, 92, w - 28, h - 112, 16);
      g.lineWidth = 12;
      g.strokeStyle = '#fff';
      g.stroke(new Path2D(`M14 190H${w - 14}M90 92V${h - 20}`));
      g.lineWidth = 8;
      g.strokeStyle = BLUE;
      g.stroke(new Path2D(`M90 ${h - 40}V190H${w - 40}`));
      g.fillStyle = RED;
      g.beginPath(); g.arc(w - 44, 190, 17, 0, 2 * PI); g.fill();
    }],
  ].map(([color, name, draw], i) => [-0.76 + i * 0.76, 0, 0.7, 1.5, (g, w, h) => {
    round(g, INK, 0, 0, w, h, 34);
    round(g, '#fff', 8, 8, w - 16, h - 16, 27);
    round(g, color, 8, 8, w - 16, 66, [27, 27, 0, 0]);
    write(g, name, w / 2, 42, 29, '#fff', 'center', 700);
    draw(g, w, h);
  }])],
  ['Dashboards', 'for your results', YELLOW, 'Show my class results in a dashboard', 1.42, 3.58, 2.55, 1.6, 'class-results', [
    ...[['Pass', '94%', GREEN], ['Average', '78', BLUE], ['Need help', '6', RED]].map(([name, value, color], i) => [-0.81 + i * 0.81, 0.4, 0.76, 0.38, (g, w, h) => {
      round(g, '#f2f5fb', 0, 0, w, h, 14);
      write(g, name, 16, 26, 26, GREY);
      write(g, value, 16, 68, 46, color, 'left', 700);
    }]),
    [-0.42, -0.26, 1.54, 0.86, (g, w, h) => {
      round(g, '#f2f5fb', 0, 0, w, h, 14);
      [70, 104, 90, 134, 120, 168].forEach((tall, i) => round(g, [BLUE, GREEN, YELLOW, RED][i % 4], 26 + i * 60, h - 20 - tall, 40, tall, 8));
    }],
    [0.81, -0.26, 0.76, 0.86, (g, w, h) => {
      round(g, '#f2f5fb', 0, 0, w, h, 14);
      g.lineWidth = 30;
      [[0, 0.55, BLUE], [0.55, 0.8, GREEN], [0.8, 1, YELLOW]].forEach(([from, to, color]) => {
        g.strokeStyle = color;
        g.beginPath(); g.arc(w / 2, h / 2, 62, -PI / 2 + from * 2 * PI, -PI / 2 + to * 2 * PI); g.stroke();
      });
    }],
  ]],
  ['SaaS', 'software others subscribe to', RED, 'Turn my quiz tool into a product', 1.42, 1.83, 2.55, 1.6, 'quiz-maker', [
    [0, 0.42, 2.14, 0.36, (g, w, h) => {
      write(g, 'Quiz Maker', 6, h / 2, 48, INK, 'left', 700);
      round(g, BLUE, w - 172, 16, 166, h - 32, 30);
      write(g, 'Sign up', w - 89, h / 2, 36, '#fff', 'center');
    }],
    ...[['Free', '₹0', GREY], ['Teacher', '₹199', BLUE], ['Campus', '₹4,999', GREEN]].map(([name, price, color], i) => [-0.72 + i * 0.72, -0.27, 0.67, 0.92, (g, w, h) => {
      round(g, color, 0, 0, w, h, 18);
      round(g, '#fff', 5, 5, w - 10, h - 10, 14);
      write(g, name, w / 2, 38, 34, color, 'center', 700);
      write(g, price, w / 2, 92, 40, INK, 'center', 700);
      lines(g, '#c8cfdb', 28, 132, [w - 56, w - 80, w - 64], 20, 9);
      round(g, color, 24, h - 44, w - 48, 28, 14);
    }]),
  ]],
];

export function createStudioRoom(logo, world) {
  const root = new THREE.Group();
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
  const flat = (o) => new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, ...o });
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = root) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const solid = (...a) => {
    const m = add(...a);
    m.castShadow = m.receiveShadow = true;
    return m;
  };
  const rbox = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 3, r);
  const picture = (w, h, draw, x, y, z, parent, px = PX) => add(new THREE.PlaneGeometry(w, h), flat({ map: canvasTexture(Math.round(w * px), Math.round(h * px), draw) }), x, y, z, parent);

  /* room */
  const SIDE = 7.4;
  const HEIGHT = 7.35;
  const wall = canvasTexture(1024, 512, (g, w, h) => {
    g.fillStyle = '#f7f9ff';
    g.fillRect(0, 0, w, h);
    [[BLUE, 0.05, 0.25, 0.42], [GREEN, 0.2, 1, 0.36], [YELLOW, 0.82, 1, 0.36], [RED, 0.98, 0.3, 0.34], [BLUE, 0.5, 0.55, 0.36]].forEach(([color, x, y, r]) => {
      const glow = g.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * w);
      glow.addColorStop(0, `${color}70`);
      glow.addColorStop(1, `${color}00`);
      g.fillStyle = glow;
      g.fillRect(0, 0, w, h);
    });
    g.fillStyle = 'rgba(255,255,255,.75)';
    for (let x = 16; x < w; x += 32) for (let y = 16; y < h; y += 32) g.fillRect(x, y, 3, 3);
  });
  add(new THREE.PlaneGeometry(SIDE * 2, HEIGHT), std('#ffffff', { map: wall, emissive: '#ffffff', emissiveMap: wall, emissiveIntensity: 0.25 }), 0, HEIGHT / 2, -5).receiveShadow = true;
  add(new THREE.PlaneGeometry(SIDE * 2, 16).rotateX(-PI / 2), std('#dfe7f7', { roughness: 0.3 }), 0, 0, 3).receiveShadow = true;
  add(new THREE.PlaneGeometry(SIDE * 2, 16).rotateX(PI / 2), std('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.2 }), 0, HEIGHT, 3);
  for (const s of [-1, 1]) add(new THREE.PlaneGeometry(16, HEIGHT).rotateY(-s * PI / 2), std(s < 0 ? '#c4dcff' : '#ffd3d0', { emissive: s < 0 ? '#c4dcff' : '#ffd3d0', emissiveIntensity: 0.2 }), s * SIDE, HEIGHT / 2, 3);
  [BLUE, GREEN, YELLOW, RED].forEach((color, i) => add(rbox(0.16, 0.05, 9, 0.02), flat({ color }), -4.5 + i * 3, HEIGHT - 0.03, 0.5));

  /* the prompt, on a low stand in front */
  const Z = -1;
  const Y = 0.5;
  const BAR = 4.6;
  const BAR_H = 0.62;
  const white = std('#ffffff');
  for (const s of [-1, 1]) solid(rbox(0.5, 0.3, 0.5, 0.08), white, s * 1.6 - 0.05, 0.15, Z - 0.2);
  solid(rbox(BAR + 0.12, BAR_H + 0.12, 0.08, 0.04), std(INK, { roughness: 0.35 }), -0.05, Y, Z);
  picture(BAR, BAR_H, (g, w, h) => round(g, '#fff', 0, 0, w, h, 24), -0.05, Y, Z + 0.045);
  const TEXT = 3.75; // width of the typing area
  const LEFT = -0.05 - BAR / 2 + 0.16;
  const button = picture(0.62, 0.44, (g, w, h) => {
    const c = g.createLinearGradient(0, 0, w, 0);
    c.addColorStop(0, GREEN);
    c.addColorStop(1, BLUE);
    round(g, c, 0, 0, w, h, h / 2);
    write(g, 'Build', w / 2, h / 2, 50, '#fff', 'center', 700);
  }, -0.05 + BAR / 2 - 0.42, Y, Z + 0.06);
  const caret = add(new THREE.PlaneGeometry(0.03, 0.34), flat({ color: BLUE }), 0, Y, Z + 0.06);

  /* what gets built */
  const SIZE = 0.82;
  const exhibits = things(world).map(([name, use, color, prompt, x, y, w, h, title, parts], i) => {
    const group = new THREE.Group();
    const z = -3;
    group.position.set(x, y, z);
    group.scale.setScalar(SIZE);
    root.add(group);
    if (title) {
      solid(rbox(w + 0.08, h + 0.08, 0.07, 0.03), std('#ffffff'), 0, 0, -0.04, group);
      picture(w, h, (g, W, H) => {
        round(g, '#fff', 0, 0, W, H, 20);
        round(g, '#e6ebf5', 0, 0, W, 50, [20, 20, 0, 0]);
        [RED, YELLOW, GREEN].forEach((c, k) => round(g, c, 18 + k * 26, 17, 16, 16, 8));
        round(g, '#fff', 110, 9, W - 130, 32, 16);
        write(g, title, 128, 25, 25, GREY);
      }, 0, 0, 0, group);
    }
    const frame = title && add(rbox(w + 0.2, h + 0.2, 0.05, 0.02), flat({ color }), 0, 0, -0.07, group);
    const pieces = parts.map(([px, py, pw, ph, draw], k) => picture(pw, ph, draw, px, py, 0.02 + k * 0.002, group));
    pieces.forEach((piece) => { piece.renderOrder = 1; }); // always over the window
    const label = add(new THREE.PlaneGeometry(2.8, 0.31), flat({ map: canvasTexture(1080, 120, (g, W, H) => {
      g.font = '700 92px Outfit, sans-serif';
      const first = g.measureText(name).width + 22;
      g.font = '600 54px Outfit, sans-serif';
      const left = (W - first - g.measureText(use).width) / 2;
      write(g, name, left, H / 2, 92, INK, 'left', 700);
      write(g, use, left + first, H / 2 + 10, 54, '#414a5c');
    }) }), x, y - (h / 2) * SIZE - 0.2, z + 0.05);
    let typed = 0;
    const text = canvasTexture(TEXT * PX, 120, (g, W, H) => {
      g.font = '600 52px Outfit, sans-serif';
      typed = Math.min(1, (g.measureText(prompt).width + 8) / W);
      write(g, prompt, 0, H / 2, 52);
    });
    return { group, frame, pieces, label, text, typed, x, y, z, low: (h / 2) * SIZE + 0.2 };
  });
  const words = add(new THREE.PlaneGeometry(1, 120 / PX).translate(0.5, 0, 0), flat({ map: exhibits[0].text }), LEFT, Y, Z + 0.055);
  [words, caret, button].forEach((m) => { m.renderOrder = 2; }); // always over the white bar

  // sparks carry the prompt to the thing being built
  const sparks = Array.from({ length: 12 }, (_, i) => add(new THREE.SphereGeometry(0.05 + 0.02 * (i % 3), 12, 8), flat({ color: [BLUE, GREEN, YELLOW, RED][i % 4] })));

  /* the logo */
  const LOGO_W = 4.7;
  const sign = picture(LOGO_W, 0.95, (g, w, h) => {
    g.font = '500 142px "Google Sans", sans-serif';
    const text = 'Google AI Studio';
    const wide = g.measureText(text).width;
    const x = (w - wide - h * 0.95) / 2;
    g.drawImage(logo, x, h * 0.05, h * 0.9, h * 0.9);
    g.fillStyle = '#3c4043';
    g.textBaseline = 'middle';
    g.fillText(text, x + h * 0.95, h / 2 + 8);
  }, 0, 5.8, -2, root, 300);

  const SECONDS = 5; // for each thing
  function update(time) {
    const t = max(0, time);
    sign.position.y = 5.8 + 0.05 * sin(t * 1.1);
    sign.rotation.y = 0.05 * sin(t * 0.6);
    const now = floor(t / SECONDS) % exhibits.length;
    const p = mod(t, SECONDS);
    const at = exhibits[now];

    // typing shows more and more of the finished text
    const shown = max(0.001, smooth(p, 0.1, 0.12) * Math.min(1, max(0, p - 0.1) / 1.3) * at.typed);
    words.material.map = at.text;
    at.text.repeat.x = shown;
    words.scale.x = shown * TEXT;
    caret.position.x = LEFT + shown * TEXT + 0.03;
    caret.visible = p < 1.4 || mod(t, 0.9) < 0.5;
    button.scale.setScalar(1 - 0.18 * smooth(p, 1.55, 1.65) * (1 - smooth(p, 1.7, 1.85)));

    sparks.forEach((spark, i) => {
      const go = (p - 1.7 - i * 0.05) / 0.8;
      spark.visible = go > 0 && go < 1;
      if (!spark.visible) return;
      const e = smooth(go, 0, 1);
      spark.position.set(lerp(1.9, at.x, e) + 0.35 * sin(i * 2.4) * sin(e * PI), lerp(Y, at.y, e) + 0.5 * sin(e * PI) + 0.2 * cos(i * 1.9) * sin(e * PI), lerp(Z + 0.15, at.z + 0.2, e));
    });

    exhibits.forEach(({ group, frame, pieces, label, y, low }, i) => {
      const active = i === now;
      group.position.y = y + 0.02 * sin(t * 1.1 + i * 1.6);
      label.position.y = group.position.y - low;
      group.rotation.y = 0.03 * sin(t * 0.7 + i);
      if (frame) {
        const on = active ? smooth(p, 1.7, 2) * (1 - smooth(p, 4.7, 5)) : 0;
        frame.visible = on > 0;
        frame.material.opacity = on;
      }
      // the old version goes, then the new one arrives piece by piece
      pieces.forEach((piece, k) => {
        const done = !active ? 1 : p < 2.2 ? 1 - smooth(p, 1.75, 2.05) : smooth(p, 2.35 + k * 0.3, 2.75 + k * 0.3);
        piece.visible = done > 0;
        piece.scale.setScalar(max(0.01, done * (1 + 0.12 * sin(done * PI))));
      });
    });
  }
  return { root, update };
}
