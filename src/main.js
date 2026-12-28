import '@fontsource/outfit/400.css';
import '@fontsource/outfit/600.css';
import '@fontsource/outfit/700.css';
import '@fontsource/google-sans/latin-500.css';
import './style.css';
import * as THREE from 'three';
import { createEnvironment } from './env.js';
import { createCooper, createVolunteers } from './person.js';
import { createSmark } from './smark.js';
import { createLLM } from './llm.js';
import { createPromptLab, TIPS } from './promptlab.js';
import { createNotebookRoom } from './notebook.js';
import { createClaudeRoom } from './claude.js';
import { createNapkinRoom } from './napkin.js';
import { createFathomRoom } from './fathom.js';
import { createClassroom } from './classroom.js';
import { createGeniallyRoom } from './genially.js';
import { createHeygenRoom } from './heygen.js';
import { createLibrary, PLAQUES } from './library.js';
import { createStudioRoom } from './studio.js';
import { createN8nRoom } from './n8n.js';
import { createStreet } from './street.js';
import { createLobby } from './lobby.js';
import { createEntrance } from './entrance.js';
import { gradientTexture } from './textures.js';
import { addCopyButton } from './copy.js';

const $ = (sel) => document.querySelector(sel);

async function start() {
  const renderer = new THREE.WebGLRenderer({ canvas: $('#stage'), antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.localClippingEnabled = true; // the library changes from the floor up

  // fonts must be ready before any text is drawn onto the 3D signs
  await Promise.all(['400 100px Outfit', '600 100px Outfit', '700 100px Outfit', '500 100px "Google Sans"'].map((f) => document.fonts.load(f)));
  const loader = new THREE.TextureLoader();
  const [logo, wordmark, shirtLogo, claudeLogo, connectors, napkinLogo, fathomLogo, curipodLogo, geniallyLogo, heygenLogo, elicitLogo, consensusLogo, paperpalLogo, studioLogo, worldPicture, quiz, quizCode, bookCode, ...bookPages] = await Promise.all(['logo.png', 'wordmark.png', 'logo-shirt.png', 'claude.svg', 'connectors.svg', 'napkin.svg', 'fathom.svg', 'curipod.svg', 'genially.svg', 'heygen.svg', 'elicit.svg', 'consensus.svg', 'paperpal.webp', 'aistudio.png', 'previews/1.jpg', 'quiz.jpg', 'qr-quiz.png', 'qr-book.png', 'book-1.jpg', 'book-2.jpg', 'book-3.jpg', 'book-4.jpg'].map(async (name) => {
    const t = await loader.loadAsync(`${import.meta.env.BASE_URL}${name}`);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }));

  const scene = new THREE.Scene();
  scene.background = gradientTexture([[0, '#5fb2f0'], [0.45, '#a9d8f8'], [0.75, '#e6f4fd'], [1, '#fdf6e6']]);
  scene.environment = createEnvironment(renderer);
  scene.environmentIntensity = 0.7;

  const sun = new THREE.DirectionalLight('#fff0d6', 2.5);
  sun.position.set(-7, 13, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 11, bottom: -11, near: 1, far: 45 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 3;
  scene.add(sun);

  const cooper = createCooper(shirtLogo);
  const streetScene = createStreet({ logo: logo.image, wordmark: wordmark.image });
  const lobbyScene = createLobby({ wordmark: wordmark.image });
  const volunteers = createVolunteers();
  const smark = createSmark(wordmark);
  const llm = createLLM();
  lobbyScene.root.add(...volunteers.map((v) => v.root), llm.root);
  const promptLab = createPromptLab();
  const notebookRoom = createNotebookRoom();
  scene.add(smark.root, promptLab.root, notebookRoom.root);
  const claudeRoom = createClaudeRoom({ logo: claudeLogo.image, connectors: connectors.image, pictures: { quiz, quizCode, bookPages, bookCode } });
  const napkinRoom = createNapkinRoom(napkinLogo.image);
  const fathomRoom = createFathomRoom(fathomLogo.image);
  const classroom = createClassroom(curipodLogo.image);
  const geniallyRoom = createGeniallyRoom(geniallyLogo.image, classroom.children);
  const heygenRoom = createHeygenRoom(heygenLogo.image, classroom.teacher);
  const library = createLibrary([[elicitLogo.image], [consensusLogo.image, 'Consensus'], [paperpalLogo.image]], fathomRoom.people, volunteers);
  const studioRoom = createStudioRoom(studioLogo.image, worldPicture.image);
  const n8nRoom = createN8nRoom();
  scene.add(claudeRoom.root, napkinRoom.root, fathomRoom.root, classroom.root, geniallyRoom.root, heygenRoom.root, library.root, studioRoom.root, n8nRoom.root);
  scene.add(cooper.root, streetScene.root, lobbyScene.root);

  /* framing: keep screen, Cooper and academy sign in shot on 16:9, 16:10 and 4:3 */
  const camera = new THREE.PerspectiveCamera(28, 16 / 9, 0.1, 120);
  const home = { position: new THREE.Vector3(), look: new THREE.Vector3(), lobbyZ: 8 };
  function frame() {
    const w = innerWidth;
    const h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const pull = Math.max(1, 1.74 / camera.aspect);
    home.look.set(0.1, 2.8, -2);
    home.position.set(0.1, 2.95 + 1.5 * pull, -2 + 18.2 * pull);
    home.lobbyZ = 0.9 + 12 * pull;
  }
  addEventListener('resize', frame);
  frame();

  /* deck: every page is a stop on one timeline (see entrance.js) */
  const deck = $('#deck');
  const wipe = $('#wipe');
  let page = 0; // 0 = street
  let playing = null;
  const tag = $('#tag'); // "Playing" or "Next", hidden on the last page
  const entrance = createEntrance({
    cooper, volunteers, smark, llm, promptLab, notebookRoom, claudeRoom, napkinRoom, fathomRoom, classroom, geniallyRoom, heygenRoom, library, studioRoom, n8nRoom, camera, home, streetScene, lobbyScene,
    setWipe: (v) => { wipe.style.opacity = v; },
    setPanel: (v) => {
      deck.style.opacity = v;
      deck.style.transform = `translateY(${(1 - v) * 36}px)`;
      deck.style.visibility = v > 0 ? 'visible' : 'hidden';
    },
  });
  const { timeline: tl, stops } = entrance;

  function rest(n) { // go straight to a finished page
    playing?.kill();
    playing = null;
    page = n;
    tl.pause(stops[n]);
  }
  function next() {
    if (playing) rest(page); // pressing again skips the animation
    else if (page < stops.length - 1) {
      page += 1;
      playing = tl.tweenTo(stops[page], { onComplete: () => { playing = null; } });
    }
  }
  const back = () => page > 0 && rest(page - 1);

  addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.closest?.('a, button')) return; // Enter uses a focused link or button
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) next();
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) back();
    else if (e.key === 'f' || e.key === 'F') {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen();
    } else return;
    e.preventDefault();
  });
  addEventListener('click', (e) => {
    if (!e.target.closest('a, button, input, video')) next();
  });

  // speech bubbles float just above the speaker's head
  const tip = new THREE.Vector3();
  const float = (el, person, opacity, y) => {
    el.style.opacity = opacity;
    el.style.visibility = opacity ? 'visible' : 'hidden'; // hidden buttons must not catch clicks
    if (!opacity) return;
    tip.copy(person.root.position).setY(y).project(camera);
    // keep the bubble on screen; its tail still points at the speaker
    const x = (tip.x + 1) / 2 * innerWidth;
    const room = el.offsetWidth / 2 + innerWidth * 0.015;
    const left = THREE.MathUtils.clamp(x, room, innerWidth - room);
    el.style.setProperty('--tail', `${x - left}px`);
    el.style.transform = `translate(${left}px, ${(1 - tip.y) / 2 * innerHeight}px) translate(-50%, -100%)`;
  };
  // [element id, speaker, height of the tail]; opacity is the timeline value of the same name
  const board = { root: { position: new THREE.Vector3(0, 0, -2) } };
  const speech = [
    ['ask', cooper], ['work', smark], ['name', smark], ['power', smark],
    ['smart', cooper], ['yes', smark], ['teach', cooper], ['better', smark, 3.24], ['prompt', smark, 3.24],
    ['few', cooper], ['chain', cooper], ['role', cooper], ['wait', smark], ['context', smark], ['tips', smark],
    ['which', cooper], ['all', smark],
    ['talk', cooper], ['tool', smark], ['notebook', smark],
    ['cool', smark], ['claude', smark], ['projects', smark], ['makeIt', cooper], ['artifacts', smark], ['testTime', cooper], ['quiz', smark], ['book', smark], ['skills', smark], ['daily', smark], ['napkin', smark], ['fathom', smark], ['ohNo', cooper], ['fixIt', smark], ['updated', smark], ['more', smark], ['genially', smark],
    ['repository', smark], ['channels', smark], ['heygen', smark],
    ['doing', cooper], ['researching', smark], ['tedious', cooper], ['rightTool', smark], ['researchAgents', smark],
    ['everBuilt', smark], ['whyWould', cooper], ['online', smark], ['waitWhat', cooper], ['showYou', smark], ['studio', smark],
    ['process', cooper], ['onward', smark], ['thanks', cooper], ['happy', smark],
    ['link', board, 4.1], ['claudeLink', board, 4.1], ['quizLink', board, 4.1], ['bookLink', board, 4.1], ['napkinLink', board, 4.1], ['fathomLink', board, 4.5], ['curipodLink', { root: { position: new THREE.Vector3(1.15, 0, -2) } }, 4], ['geniallyLink', board, 4.38], ['heygenLink', board, 4.5], ...['elicitLink', 'consensusLink', 'paperpalLink'].map((id, i) => [id, { root: { position: new THREE.Vector3(PLAQUES[i], 0, -2) } }, 4.58]), ['studioLink', board, 4.6], ['n8nLink', board, 4.3], // under the floating logo
  ].map(([id, person, y = 2.72]) => ({ el: $(`#${id}`), id, person, y }));
  // refined prompts sit still in the middle of the picture
  const cards = ['few2', 'chain2', 'role2', 'master'].map((id) => ({ el: $(`#${id}`), id }));
  ['teach', 'prompt', 'few', 'few2', 'chain', 'chain2', 'role', 'role2', 'master', 'makeIt'].forEach((id) => addCopyButton($(`#${id}`)));
  const tipButtons = TIPS.map(({ prompt }) => addCopyButton(document.body, () => prompt));
  tipButtons.forEach((b) => b.classList.add('tip'));
  $('#wipe').before(...tipButtons);
  const placeBubbles = () => {
    for (const { el, id } of cards) {
      const v = entrance.state[id];
      el.style.opacity = v;
      el.style.visibility = v ? 'visible' : 'hidden';
      el.style.transform = `translateY(${(1 - v) * 24}px)`;
    }
    const outside = streetScene.root.visible;
    camera.updateMatrixWorld();
    const showTips = !outside && entrance.state.tech === 4 && entrance.state.screen > 0;
    tipButtons.forEach((b, i) => {
      b.style.visibility = showTips ? 'visible' : 'hidden';
      if (!showTips) return;
      promptLab.tipCorner(i, tip).project(camera);
      b.style.transform = `translate(${(tip.x + 1) / 2 * innerWidth}px, ${(1 - tip.y) / 2 * innerHeight}px) translate(-100%, -100%)`;
    });
    float($('#hello'), cooper, outside ? entrance.state.wave : 0, 2.72);
    for (const { el, id, person, y } of speech) float(el, person, outside ? 0 : entrance.state[id], y);
  };

  const clock = new THREE.Timer();
  let frozen = null;
  const draw = () => {
    const time = frozen ?? clock.getElapsed() + 0.6;
    const door = entrance.apply(time);
    if (streetScene.root.visible) streetScene.update(time, door);
    placeBubbles();
    tag.className = playing ? 'playing' : page < stops.length - 1 ? 'next' : '';
    renderer.render(scene, camera);
  };

  // draw every page once behind the loader so nothing stutters on first use
  for (let i = stops.length - 1; i >= 0; i--) {
    rest(i);
    draw();
  }
  // an address ending in #12 opens on page 12 (used by /slides)
  const openAddress = () => {
    const n = Number(location.hash.slice(1));
    if (Number.isInteger(n) && n >= 1 && n <= stops.length) rest(n - 1);
  };
  openAddress();
  addEventListener('hashchange', openAddress);

  renderer.setAnimationLoop((t) => {
    clock.update(t);
    draw();
  });
  $('#loader').classList.add('done');
  document.body.classList.add('ready');

  if (import.meta.env.DEV) {
    window.fdp = {
      tl, stops, renderer, camera, scene, entrance, next, back, page: () => page,
      seek(t, time = 0.5) { // jump to a moment of the walk and hold it
        playing?.kill();
        playing = null;
        frozen = time;
        page = Math.max(0, stops.findIndex((x) => x >= t));
        tl.pause(t);
        draw();
      },
      release() { frozen = null; },
    };
  }
}

start().catch((err) => {
  console.error(err);
  $('#loader').textContent = 'This presentation needs a browser with 3D graphics (WebGL) turned on.';
});
