// The HeyGen room: the teacher sits at a desktop, and every second a new lesson video leaves the
// screen and flies to one of the social media channels.
// Logo: public/heygen.svg. The channel icons come from simpleicons.org.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTexture } from './textures.js';

const { PI, sin, max, floor, exp } = Math;
const smooth = THREE.MathUtils.smoothstep;
const lerp = THREE.MathUtils.lerp;
const mod = THREE.MathUtils.euclideanModulo;
const MINT = '#3fe0a8';
const PINK = '#ff9dfb';
const CYAN = '#00e0ff';
const DARK = '#15161f';

// [colour, x, y, icon in a 24 x 24 box], in the order they get their videos
const CHANNELS = [
  ['#ff0000', -5.95, 5.85, 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z'], // youtube
  ['#e4405f', 5.95, 5.85, 'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077'], // instagram
  ['#25d366', -4.0, 5.3, 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z'], // whatsapp
  ['#0a66c2', 4.0, 5.3, 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z'], // linkedin
  ['#0866ff', -5.6, 4.45, 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z'], // facebook
  ['#000000', 5.6, 4.45, 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z'], // x
];
// the lessons: [two lines of the title, language, colour]
const LESSONS = [
  ['What is', 'AI?', 'English', '#7a5cff'], ["Newton's", 'laws', 'Hindi', '#ef6c3f'], ['Python', 'basics', 'Tamil', '#2f7fd6'],
  ['Exam', 'tips', 'English', '#d6457f'], ["Ohm's", 'law', 'Telugu', '#1f9d68'], ['Lab', 'safety', 'Marathi', '#c98a12'],
  ['Algebra in', '1 minute', 'Bengali', '#5a4bd0'], ['Cell', 'division', 'Kannada', '#17939b'], ['Essay', 'writing', 'Gujarati', '#b8443a'],
  ['Research', 'skills', 'Spanish', '#3c6e2f'], ['Career', 'advice', 'French', '#8a3fa8'], ['Data', 'science', 'Punjabi', '#31507a'],
];

const write = (g, text, x, y, size, color = '#fff', align = 'left', weight = 600) => {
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
const disc = (g, color, x, y, rx, ry = rx) => {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, 2 * PI);
  g.fill();
};

// the teacher's avatar, head and shoulders, standing on y = 0 and about 230 tall
function avatar(g) {
  g.fillStyle = '#241815';
  g.fill(new Path2D('M-74 -60C-88 -190 -50 -236 0 -236C50 -236 88 -190 74 -60Z'));
  g.fillStyle = '#8e3b5e';
  g.fill(new Path2D('M-105 0C-105 -56 -70 -72 0 -72C70 -72 105 -56 105 0Z'));
  g.fillStyle = '#b97a55';
  g.fillRect(-20, -98, 40, 40);
  disc(g, '#c98a63', 0, -140, 56, 64);
  g.fillStyle = '#241815';
  g.fill(new Path2D('M-60 -146C-58 -200 -20 -214 14 -208C50 -204 62 -180 60 -146C48 -170 30 -182 8 -186C-20 -184 -48 -176 -60 -146Z'));
  g.strokeStyle = '#26272b';
  g.lineWidth = 5;
  for (const s of [-1, 1]) {
    disc(g, '#fff', s * 24, -142, 13, 14);
    disc(g, '#241008', s * 24, -141, 7, 8);
    g.beginPath();
    g.arc(s * 24, -142, 20, 0, 2 * PI);
    g.stroke();
  }
  g.fillStyle = '#fff';
  g.fill(new Path2D('M-20 -112H20C16 -90 -16 -90 -20 -112Z'));
}

const lessonTexture = ([a, b, language, color]) => canvasTexture(640, 420, (g, w, h) => {
  round(g, '#fff', 0, 0, w, h, 44);
  g.save();
  g.beginPath();
  g.roundRect(12, 12, w - 24, h - 24, 34);
  g.clip();
  g.fillStyle = color;
  g.fillRect(0, 0, w, h);
  disc(g, 'rgba(255,255,255,.18)', 470, 230, 190);
  g.translate(500, h - 12);
  g.scale(1.3, 1.3);
  avatar(g);
  g.restore();
  write(g, a, 42, 88, 70, '#fff', 'left', 700);
  write(g, b, 42, 162, 70, '#fff', 'left', 700);
  round(g, '#fff', 42, 304, 210, 68, 34);
  write(g, language, 147, 338, 44, color, 'center');
  disc(g, '#fff', 306, 338, 34);
  g.fillStyle = color;
  g.fill(new Path2D('M296 320L324 338L296 356Z'));
});

const editorTexture = () => canvasTexture(1088, 680, (g, w, h) => {
  g.fillStyle = '#f4f5fb';
  g.fillRect(0, 0, w, h);
  g.fillStyle = DARK;
  g.fillRect(0, 0, w, 84);
  write(g, 'New video', 40, 42, 50);
  round(g, '#fff', 36, 120, 480, 420, 28);
  write(g, 'My lesson', 70, 178, 56, DARK);
  g.strokeStyle = '#b9bdd0';
  g.lineWidth = 14;
  g.lineCap = 'round';
  [380, 330, 390, 280, 350].forEach((length, i) => g.stroke(new Path2D(`M78 ${252 + i * 56}h${length}`)));
  round(g, '#7a5cff', 552, 120, 500, 420, 28);
  g.save();
  g.beginPath();
  g.roundRect(552, 120, 500, 420, 28);
  g.clip();
  disc(g, 'rgba(255,255,255,.2)', 802, 350, 190);
  g.translate(802, 540);
  g.scale(1.55, 1.55);
  avatar(g);
  g.restore();
  round(g, '#d9dcea', 36, 590, 1016, 44, 22);
});

export function createHeygenRoom(logo, teacher) {
  const root = new THREE.Group();
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
  const lit = (color, glow = 0.2) => std(color, { emissive: color, emissiveIntensity: glow });
  const flat = (o) => new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, ...o });
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = root) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const rbox = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 3, r);
  const solid = (...a) => {
    const m = add(...a);
    m.castShadow = m.receiveShadow = true;
    return m;
  };

  /* room */
  const SIDE = 7.4;
  const HEIGHT = 7.35;
  const wall = canvasTexture(1024, 512, (g, w, h) => {
    const base = g.createLinearGradient(0, 0, w, 0);
    ['#1f6b66', '#3c4a80', '#7a4285'].forEach((color, i) => base.addColorStop(i / 2, color));
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    const glow = g.createRadialGradient(w / 2, h * 0.6, 0, w / 2, h * 0.6, w * 0.4);
    glow.addColorStop(0, 'rgba(255,255,255,.22)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, w, h);
  });
  add(new THREE.PlaneGeometry(SIDE * 2, HEIGHT), std('#ffffff', { map: wall, emissive: '#ffffff', emissiveMap: wall, emissiveIntensity: 0.3 }), 0, HEIGHT / 2, -5).receiveShadow = true;
  add(new THREE.PlaneGeometry(SIDE * 2, 16).rotateX(-PI / 2), std('#5d5a86', { roughness: 0.28 }), 0, 0, 3).receiveShadow = true;
  add(new THREE.PlaneGeometry(SIDE * 2, 16).rotateX(PI / 2), lit('#2a2b45', 0.3), 0, HEIGHT, 3);
  for (const s of [-1, 1]) add(new THREE.PlaneGeometry(16, HEIGHT).rotateY(-s * PI / 2), lit(s < 0 ? '#1d5f5b' : '#6d3a78', 0.25), s * SIDE, HEIGHT / 2, 3);
  [MINT, CYAN, CYAN, PINK].forEach((color, i) => add(rbox(0.18, 0.05, 9, 0.02), flat({ color }), -4.5 + i * 3, HEIGHT - 0.03, 0.5));

  /* desk, desktop computer, microphone, ring light */
  const Z = -1.9;
  const TOP = 0.98;
  solid(rbox(4.7, 0.1, 1.05, 0.04), std('#ffffff'), -0.08, TOP - 0.05, Z);
  solid(rbox(4.5, TOP - 0.1, 0.08, 0.03), lit('#2b2d49', 0.15), -0.08, (TOP - 0.1) / 2, Z + 0.42);
  add(rbox(4.5, 0.04, 0.02, 0.01), flat({ color: MINT }), -0.08, 0.06, Z + 0.47);
  const computer = new THREE.Group();
  computer.position.set(1.02, TOP, Z - 0.05);
  computer.rotation.y = -0.2;
  root.add(computer);
  const SW = 1.92;
  const SH = 1.2;
  const SY = 0.92;
  solid(rbox(0.7, 0.04, 0.4, 0.02), std('#d5d8e2', { roughness: 0.35 }), 0, 0.02, 0, computer);
  solid(rbox(0.16, 0.5, 0.06, 0.02), std('#d5d8e2', { roughness: 0.35 }), 0, 0.25, -0.06, computer);
  solid(rbox(SW + 0.1, SH + 0.1, 0.07, 0.04), std(DARK, { roughness: 0.4 }), 0, SY, 0, computer);
  add(new THREE.PlaneGeometry(SW, SH), flat({ map: editorTexture() }), 0, SY, 0.037, computer);
  const bar = add(new THREE.PlaneGeometry(1, 0.078).translate(0.5, 0, 0), flat({ color: '#7a5cff' }), -SW / 2 + 0.064, SY + SH / 2 - 1.08, 0.04, computer);
  solid(rbox(0.72, 0.035, 0.24, 0.015), std('#e8eaf2'), -0.95, TOP + 0.02, Z + 0.24);
  solid(new THREE.CylinderGeometry(0.075, 0.065, 0.17, 24), lit(PINK), -2.05, TOP + 0.085, Z + 0.2);
  const ringX = -2.75;
  solid(new THREE.CylinderGeometry(0.03, 0.03, 2.5, 12), std('#22232e'), ringX, 1.25, -3.6);
  add(new THREE.TorusGeometry(0.46, 0.065, 14, 48), flat({ color: '#fff4dc' }), ringX, 2.95, -3.6);
  solid(rbox(0.78, 1.6, 0.12, 0.06), std('#3a3c55'), -0.95, 1.05, Z - 0.92); // back of the chair

  /* counter on the front of the desk */
  const counter = canvasTexture(1150, 170, () => {});
  const digits = counter.image.getContext('2d');
  add(new THREE.PlaneGeometry(3.5, 0.517), flat({ map: counter }), -0.08, 0.5, Z + 0.475);
  let shown = -1;
  const count = (n) => {
    if (n === shown) return;
    shown = n;
    digits.clearRect(0, 0, 1150, 170);
    write(digits, 'Videos published', 40, 85, 88, '#fff');
    write(digits, String(n), 1100, 85, 128, MINT, 'right', 700);
    counter.needsUpdate = true;
  };

  /* channels, each with a heart that floats up when a video arrives */
  const heart = canvasTexture(128, 128, (g) => {
    g.fillStyle = '#ff4d6d';
    g.fill(new Path2D('M64 112C-8 62 10 14 40 14C54 14 64 26 64 36C64 26 74 14 88 14C118 14 136 62 64 112Z'));
  });
  const channels = CHANNELS.map(([color, x, y, icon]) => {
    const tile = add(new THREE.PlaneGeometry(1, 1), flat({ map: canvasTexture(384, 384, (g) => {
      round(g, '#fff', 6, 6, 372, 372, 90);
      g.translate(72, 72);
      g.scale(10, 10);
      g.fillStyle = color;
      g.fill(new Path2D(icon), 'evenodd');
    }) }), x, y, -3.1);
    const like = add(new THREE.PlaneGeometry(0.36, 0.36), flat({ map: heart }), x, y, -3);
    return { tile, like, x, y };
  });

  const videos = LESSONS.map((lesson) => add(new THREE.PlaneGeometry(2.1, 1.378), flat({ map: lessonTexture(lesson) })));

  const LOGO_W = 3.7;
  const sign = add(new THREE.PlaneGeometry(LOGO_W, (LOGO_W * 437) / 1812), flat({ map: canvasTexture(1812, 437, (g, w, h) => g.drawImage(logo, 0, 0, w, h)) }));

  const ARRIVE = 1.95; // seconds from the computer to the channel
  const from = new THREE.Vector3(1.0, 1.95, -1.75);
  const stage = new THREE.Vector3(-0.05, 3.5, -1.7);
  function update(time) {
    sign.position.set(0, 5.75 + 0.05 * sin(time * 1.1), -2);
    sign.rotation.y = 0.05 * sin(time * 0.6);

    // a new video every second: out of the screen, a moment in the middle, off to a channel
    videos.forEach((video, i) => {
      const age = mod(time - i, LESSONS.length);
      video.visible = age < ARRIVE;
      if (!video.visible) return;
      const { x, y } = channels[i % channels.length];
      const rise = smooth(age, 0, 0.4);
      const go = smooth(age, 0.95, ARRIVE);
      video.position.copy(from).lerp(stage, rise);
      video.position.x = lerp(video.position.x, x, go);
      video.position.y = lerp(video.position.y, y, go) + 0.35 * sin(go * PI);
      video.position.z = lerp(video.position.z, -2.95, go) + 0.02 * (1 - rise);
      video.scale.setScalar(max(0.01, rise * (1 + 0.12 * sin(rise * PI)) * lerp(1, 0.24, go)));
      video.rotation.z = 0.25 * sin(go * PI) * (x < 0 ? 1 : -1);
    });
    count(1 + floor(max(0, time)));
    bar.scale.x = max(0.01, mod(time, 1) * 1.79);

    channels.forEach(({ tile, like, x, y }, i) => {
      const since = mod(time - i - ARRIVE, channels.length);
      tile.position.y = y + 0.04 * sin(time * 1.2 + i * 1.3);
      tile.scale.setScalar(1 + 0.3 * exp(-since * 5) * smooth(since, 0, 0.06));
      like.visible = since < 1.4;
      like.position.set(x + 0.42 + 0.08 * sin(since * 6), y + 0.35 + since * 0.45, -3);
      like.material.opacity = 1 - smooth(since, 0.8, 1.4);
    });

    if (teacher.root.parent !== root) root.add(teacher.root);
    teacher.root.scale.setScalar(1.32);
    teacher.root.position.set(-0.95, -0.36, Z - 0.45);
    teacher.root.rotation.y = 0.22;
    const smiles = smooth(sin(time * 0.7), 0.5, 0.8); // looks up at the audience now and then
    teacher.update(time, { seat: 1, talk: 1 - smiles, lookX: 0.12 * (1 - smiles), lookY: lerp(0.5, -0.2, smiles) });
  }
  return { root, update };
}
