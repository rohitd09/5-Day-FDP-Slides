// The whole show as one timeline: the walk into Capabl Academy and every page after it.
// Everything is driven by the plain numbers in `s`, so the timeline can be
// played, skipped or rewound and always gives the same picture.
import gsap from 'gsap';
import * as THREE from 'three';
import { DOOR, groundHeight } from './street.js';
import { SCALE } from './person.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

const START = V(0.75, 0, 2.5);
const START_TURN = -0.12;
const street = new THREE.CatmullRomCurve3([
  START, V(1.7, 0, 1.7), V(3.4, 0, 0.45), V(4.45, 0, -0.9), V(DOOR.x, 0, -2.6), V(DOOR.x, 0, -4.6),
], false, 'centripetal');
const lobby = new THREE.CatmullRomCurve3([V(-5.6, 0, -0.1), V(-4.4, 0, 0.4), V(-3.15, 0, 0.9)]);
const streetLength = street.getLength();
const lobbyLength = lobby.getLength();
const LOBBY_TURN = 0.3;

// Volunteers come in from the right and stop side by side: [stop, start]
const WALK_IN = [[0.2, 6.0], [1.95, 7.3], [3.7, 8.6]];
const PACE = 1.65; // units per second
const walkTime = (distance) => distance / PACE / 0.925;

const LEAVE = 6; // how far the volunteers walk to be out of sight
const STEP_ASIDE = 1.25; // Cooper makes room for Smark
const SMARK = { from: -6.4, stop: -3.75, z: 0.9 };
const EXIT = 4; // how far both walk in the lobby before the picture changes
const ROOM = { walk: 3.4, cooper: -2.75, smark: 2.6, apart: 1.25 }; // where they stop in the Prompt Lab

const heading = (curve, u) => {
  const t = curve.getTangentAt(THREE.MathUtils.clamp(u, 0, 1));
  return Math.atan2(t.x, t.z);
};
// speeds up over the first steps, then keeps an even pace
const steady = (t) => (t < 0.15 ? (t * t) / 0.3 : t - 0.075) / 0.925;
const blendAngle = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;

export function createEntrance({ cooper, volunteers, smark, llm, promptLab, notebookRoom, claudeRoom, napkinRoom, fathomRoom, classroom, geniallyRoom, heygenRoom, library, studioRoom, n8nRoom, camera, home, streetScene, lobbyScene, setWipe, setPanel }) {
  const s = {
    wave: 1, turn: 0, step: 0, stride: 0, walk: 0, door: 0, cam: 0, wipe: 0, inside: 0,
    walk2: 0, stride2: 0, turn2: 0, step2: 0, present: 0, ask: 0, panel: 0,
    aside: 0, asideStride: 0, asideTurn: 0, glance: 0,
    smark: 0, smarkStride: 1, smarkTurn: 0, smarkWave: 0, work: 0, name: 0, power: 0, board: 0,
    smarkGlance: 0, smart: 0, yes: 0, exit: 0, exitTurn: 0, exitStride: 0,
    room: 0, enter: 0, enterStride: 1, face: 0, teach: 0, alert: 0, better: 0, prompt: 0,
    part: 0, partTurn: 0, partStride: 0, screen: 0,
    tech: 0, few: 0, few2: 0, chain: 0, chain2: 0, role: 0, role2: 0, wait: 0, context: 0, tips: 0, which: 0, confused: 0, all: 0, master: 0,
    talk: 0, tool: 0, go: 0, goTurn: 0, goStride: 0, enter2: 0, notebook: 0, link: 0,
    cool: 0, go2: 0, enter3: 0, daily: 0, claudeLink: 0, artifacts: 0, show: 0,
    claude: 0, projects: 0, makeIt: 0, testTime: 0, quiz: 0, quizLink: 0, book: 0, bookLink: 0, skills: 0, tools: 0, up: 0, topic: 0,
    go3: 0, enter4: 0, napkin: 0, napkinLink: 0,
    process: 0, onward: 0, go4: 0, enter5: 0, fathom: 0, fathomLink: 0, go5: 0, enter6: 0, ohNo: 0, fixIt: 0, fix: 0, updated: 0, curipodLink: 0, go6: 0, enter7: 0, more: 0, genially: 0, geniallyLink: 0, go7: 0, enter8: 0,
    repository: 0, channels: 0, heygen: 0, heygenLink: 0, go8: 0, enter9: 0,
    doing: 0, researching: 0, tedious: 0, rightTool: 0, future: 0, researchAgents: 0, elicitLink: 0, consensusLink: 0, paperpalLink: 0,
    everBuilt: 0, whyWould: 0, online: 0, waitWhat: 0, showYou: 0, go9: 0, enter10: 0, studio: 0, studioLink: 0, go10: 0, enter11: 0, n8nLink: 0, thanks: 0, happy: 0,
    byeTurn: 0, byeStride: 0, bye: 0, grad: 0, out: 0, outStride: 1, outTurn: 0, outWave: 0,
  };
  const initial = [0, 0, 0];
  const word = [0, 0, 0];
  const crew = volunteers.map(() => ({ walk: 0, stride: 1, turn: 0, wave: 0, leave: 0, away: 0 }));

  const tl = gsap.timeline({ paused: true });
  tl.to(s, { wave: 0, duration: 0.5, ease: 'power2.inOut' }, 0)
    .to(s, { turn: 1, duration: 0.75, ease: 'sine.inOut' }, 0.3)
    .to(s, { step: 1, duration: 0.3, yoyo: true, repeat: 1 }, 0.35)
    .to(s, { stride: 1, duration: 0.45, ease: 'sine.out' }, 0.9)
    .to(s, { walk: 1, duration: 5.75, ease: steady }, 0.85)
    .to(s, { cam: 1, duration: 5.6, ease: 'sine.inOut' }, 0.7)
    .to(s, { door: 1, duration: 0.9, ease: 'power2.inOut' }, 3.6)
    .to(s, { wipe: 1, duration: 0.6, ease: 'sine.inOut' }, 5.45)
    .set(s, { inside: 1 }, 6.1)
    .to(s, { wipe: 0, duration: 0.75, ease: 'sine.out' }, 6.2)
    .set(s, { stride2: 1 }, 6.1)
    .to(s, { walk2: 1, duration: 2.4, ease: 'sine.out' }, 6.1)
    .to(s, { stride2: 0, duration: 0.55, ease: 'sine.inOut' }, 7.8)
    .to(s, { turn2: 1, duration: 0.6, ease: 'sine.inOut' }, 7.95)
    .to(s, { present: 1, duration: 0.6, ease: 'back.out(1.4)' }, 8.3)
    .to(s, { ask: 1, duration: 0.4, ease: 'power2.out' }, 8.5)
    .to(s, { panel: 1, duration: 0.6, ease: 'power2.out' }, 12.4);
  crew.forEach((c, i) => {
    const time = walkTime(WALK_IN[i][1] - WALK_IN[i][0]);
    const end = 9.4 + time;
    tl.to(c, { walk: 1, duration: time, ease: (t) => 1 - steady(1 - t) }, 9.4)
      .to(c, { stride: 0, duration: 0.5, ease: 'sine.inOut' }, end - 0.45)
      .to(c, { turn: 1, duration: 0.55, ease: 'sine.inOut' }, end - 0.25)
      .to(c, { wave: 1, duration: 0.4, ease: 'sine.inOut' }, end + 0.15)
      .to(c, { wave: 0, duration: 0.5, ease: 'sine.inOut' }, end + 1.7);
  });

  // where each page comes to rest; "next" plays on to the following stop
  const stops = [0, tl.duration()];

  // Page 3: the volunteers leave and Smark joins Cooper
  const p3 = stops[1];
  tl.to(s, { ask: 0, panel: 0, present: 0, duration: 0.4, ease: 'power2.in' }, p3)
    .to(s, { asideTurn: 1, duration: 0.45, ease: 'sine.inOut' }, p3 + 0.4)
    .to(s, { asideStride: 1, duration: 0.3, ease: 'sine.out' }, p3 + 0.6)
    .to(s, { aside: 1, duration: 1.2, ease: 'sine.inOut' }, p3 + 0.6)
    .to(s, { asideStride: 0, duration: 0.35, ease: 'sine.inOut' }, p3 + 1.5)
    .to(s, { asideTurn: 0, glance: 1, duration: 0.6, ease: 'sine.inOut' }, p3 + 1.7);
  crew.forEach((c, i) => {
    const at = p3 + 0.2 + (2 - i) * 0.15;
    tl.to(c, { away: 1, duration: 0.5, ease: 'sine.inOut' }, at)
      .to(c, { stride: 1, duration: 0.35, ease: 'sine.out' }, at + 0.1)
      .to(c, { leave: 1, duration: walkTime(LEAVE), ease: steady }, at + 0.1);
  });
  const smarkTime = walkTime(SMARK.stop - SMARK.from);
  const here = p3 + 1.6 + smarkTime;
  tl.to(s, { smark: 1, duration: smarkTime, ease: (t) => 1 - steady(1 - t) }, p3 + 1.6)
    .to(s, { smarkStride: 0, duration: 0.45, ease: 'sine.inOut' }, here - 0.4)
    .to(s, { smarkTurn: 1, duration: 0.5, ease: 'sine.inOut' }, here - 0.2)
    .to(s, { smarkWave: 1, duration: 0.4, ease: 'sine.inOut' }, here + 0.1)
    .to(s, { work: 1, duration: 0.35, ease: 'power2.out' }, here + 0.3)
    .to(s, { smarkWave: 0, duration: 0.5, ease: 'sine.inOut' }, here + 2.4);
  stops.push(tl.duration());

  // Page 4: Smark introduces himself, "powered using a..." and L / L / M appear
  const p4 = stops[2];
  tl.to(s, { work: 0, duration: 0.3, ease: 'power2.in' }, p4)
    .to(s, { name: 1, duration: 0.35, ease: 'power2.out' }, p4 + 0.35)
    .to(s, { name: 0, duration: 0.3, ease: 'power2.in' }, p4 + 5)
    .to(s, { power: 1, duration: 0.35, ease: 'power2.out' }, p4 + 5.35)
    .to(s, { board: 1, duration: 0.9, ease: 'power3.out' }, p4 + 6.7)
    .to(s, { glance: 0, present: 1, duration: 0.6, ease: 'sine.inOut' }, p4 + 7.1);
  [0, 1, 2].forEach((i) => tl.to(initial, { [i]: 1, duration: 0.8, ease: 'power1.out' }, p4 + 7.6 + i * 0.7));
  stops.push(tl.duration());

  // Pages 5, 6 and 7: Large, Language, Model
  [0, 1, 2].forEach((i) => {
    const at = stops.at(-1);
    if (i === 0) tl.to(s, { power: 0, duration: 0.3, ease: 'power2.in' }, at);
    tl.to(word, { [i]: 1, duration: i === 1 ? 1.7 : 1.3, ease: 'none' }, at + 0.05);
    stops.push(tl.duration());
  });

  // Page 8: Cooper wonders if Smark can do everything
  const p8 = stops.at(-1);
  tl.to(s, { present: 0, glance: 1, smarkGlance: 1, duration: 0.6, ease: 'sine.inOut' }, p8)
    .to(s, { smart: 1, duration: 0.35, ease: 'power2.out' }, p8 + 0.5)
    .to(s, { smart: 0, duration: 0.3, ease: 'power2.in' }, p8 + 4.4)
    .to(s, { yes: 1, duration: 0.35, ease: 'power2.out' }, p8 + 4.75);
  stops.push(tl.duration());

  // Page 9: they walk into the Prompt Lab and Cooper tries a question
  const p9 = stops.at(-1);
  const enter = p9 + 2.3;
  const enterTime = walkTime(ROOM.walk);
  tl.to(s, { yes: 0, duration: 0.3, ease: 'power2.in' }, p9)
    .to(s, { exitTurn: 1, duration: 0.5, ease: 'sine.inOut' }, p9 + 0.1)
    .to(s, { exitStride: 1, duration: 0.35, ease: 'sine.out' }, p9 + 0.35)
    .to(s, { exit: 1, duration: walkTime(EXIT), ease: steady }, p9 + 0.35)
    .to(s, { wipe: 1, duration: 0.5, ease: 'sine.inOut' }, enter - 0.55)
    .set(s, { room: 1 }, enter)
    .to(s, { wipe: 0, duration: 0.6, ease: 'sine.out' }, enter + 0.05)
    .to(s, { enter: 1, duration: enterTime, ease: (t) => 1 - steady(1 - t) }, enter)
    .to(s, { enterStride: 0, duration: 0.45, ease: 'sine.inOut' }, enter + enterTime - 0.4)
    .to(s, { face: 1, duration: 0.6, ease: 'sine.inOut' }, enter + enterTime - 0.2)
    .to(s, { present: 1, duration: 0.6, ease: 'back.out(1.4)' }, enter + enterTime + 0.4)
    .to(s, { teach: 1, duration: 0.35, ease: 'power2.out' }, enter + enterTime + 0.5);
  stops.push(tl.duration());

  // Page 10: a red question mark, "Could be better"
  const p10 = stops.at(-1);
  tl.to(s, { present: 0, duration: 0.5, ease: 'sine.inOut' }, p10)
    .to(s, { alert: 1, duration: 0.6, ease: 'back.out(2.2)' }, p10 + 0.1)
    .to(s, { better: 1, duration: 0.45, ease: 'power2.out' }, p10 + 0.7);
  stops.push(tl.duration());

  // Page 11: Smark's better question
  const p11 = stops.at(-1);
  tl.to(s, { better: 0, duration: 0.25, ease: 'power2.in' }, p11)
    .to(s, { prompt: 1, duration: 0.45, ease: 'power2.out' }, p11 + 0.3);
  stops.push(tl.duration());

  // Page 12: they step apart and a screen names the technique
  const p12 = stops.at(-1);
  tl.to(s, { teach: 0, prompt: 0, duration: 0.3, ease: 'power2.in' }, p12)
    .to(s, { alert: 0, duration: 0.35, ease: 'power2.in' }, p12)
    .to(s, { partTurn: 1, duration: 0.4, ease: 'sine.inOut' }, p12 + 0.2)
    .to(s, { partStride: 1, duration: 0.3, ease: 'sine.out' }, p12 + 0.4)
    .to(s, { part: 1, duration: 1.2, ease: 'sine.inOut' }, p12 + 0.4)
    .to(s, { partStride: 0, duration: 0.35, ease: 'sine.inOut' }, p12 + 1.3)
    .to(s, { partTurn: 0, duration: 0.5, ease: 'sine.inOut' }, p12 + 1.5)
    .to(s, { screen: 1, duration: 1.1, ease: 'power3.out' }, p12 + 1.3)
    .to(s, { present: 1, duration: 0.6, ease: 'back.out(1.4)' }, p12 + 2.1);
  stops.push(tl.duration());

  // Pages 13 to 24: each technique repeats the same four pages:
  // Cooper's prompt, "Could be better", Smark's refined prompt, the screen
  [['few', 'few2'], ['chain', 'chain2'], ['role', 'role2']].forEach(([ask, refined], i) => {
    const a = stops.at(-1);
    tl.to(s, { screen: 0, duration: 0.8, ease: 'power2.in' }, a)
      .set(s, { tech: i + 1 }, a + 0.85) // only once the screen is out of sight
      .to(s, { [ask]: 1, duration: 0.35, ease: 'power2.out' }, a + 0.9);
    stops.push(tl.duration());

    const b = stops.at(-1);
    tl.to(s, { present: 0, duration: 0.5, ease: 'sine.inOut' }, b)
      .to(s, { alert: 1, duration: 0.6, ease: 'back.out(2.2)' }, b + 0.1)
      .to(s, { better: 1, duration: 0.45, ease: 'power2.out' }, b + 0.7);
    stops.push(tl.duration());

    const c = stops.at(-1);
    tl.to(s, { better: 0, [ask]: 0, duration: 0.25, ease: 'power2.in' }, c)
      .to(s, { alert: 0, duration: 0.35, ease: 'power2.in' }, c)
      .to(s, { [refined]: 1, duration: 0.45, ease: 'power2.out' }, c + 0.3);
    stops.push(tl.duration());

    const d = stops.at(-1);
    tl.to(s, { [refined]: 0, duration: 0.3, ease: 'power2.in' }, d)
      .to(s, { screen: 1, duration: 1.1, ease: 'power3.out' }, d + 0.25)
      .to(s, { present: 1, duration: 0.6, ease: 'back.out(1.4)' }, d + 0.9);
    stops.push(tl.duration());
  });

  // Page 25: Smark names what they were doing all along
  const last = stops.at(-1);
  tl.to(s, { screen: 0, duration: 0.8, ease: 'power2.in' }, last)
    .to(s, { present: 0, duration: 0.5, ease: 'sine.inOut' }, last)
    .to(s, { smarkWave: 1, duration: 0.4, ease: 'sine.inOut' }, last + 0.7)
    .to(s, { wait: 1, duration: 0.35, ease: 'power2.out' }, last + 0.9)
    .to(s, { smarkWave: 0, duration: 0.5, ease: 'sine.inOut' }, last + 3)
    .to(s, { wait: 0, duration: 0.3, ease: 'power2.in' }, last + 4)
    .to(s, { context: 1, duration: 0.45, ease: 'power2.out' }, last + 4.35);
  stops.push(tl.duration());

  // Page 26: four more tips on the screen
  const p26 = stops.at(-1);
  tl.to(s, { context: 0, duration: 0.3, ease: 'power2.in' }, p26)
    .set(s, { tech: 4 }, p26 + 0.1)
    .to(s, { tips: 1, duration: 0.35, ease: 'power2.out' }, p26 + 0.4)
    .to(s, { screen: 1, duration: 1.1, ease: 'power3.out' }, p26 + 0.9)
    .to(s, { present: 1, duration: 0.6, ease: 'back.out(1.4)' }, p26 + 1.6);
  stops.push(tl.duration());

  // Page 27: Cooper is confused
  const p27 = stops.at(-1);
  tl.to(s, { tips: 0, duration: 0.3, ease: 'power2.in' }, p27)
    .to(s, { present: 0, duration: 0.45, ease: 'sine.inOut' }, p27)
    .to(s, { confused: 1, duration: 0.6, ease: 'back.out(1.6)' }, p27 + 0.35)
    .to(s, { which: 1, duration: 0.35, ease: 'power2.out' }, p27 + 0.7);
  stops.push(tl.duration());

  // Page 28: "All of them!" and the master prompt
  const p28 = stops.at(-1);
  tl.to(s, { which: 0, duration: 0.3, ease: 'power2.in' }, p28)
    .to(s, { all: 1, duration: 0.35, ease: 'power2.out' }, p28 + 0.3)
    .to(s, { confused: 0, duration: 0.5, ease: 'sine.inOut' }, p28 + 0.5)
    .to(s, { screen: 0, duration: 0.8, ease: 'power2.in' }, p28 + 0.9)
    .to(s, { master: 1, duration: 0.5, ease: 'power2.out' }, p28 + 1.7);
  stops.push(tl.duration());

  // Page 29: Cooper feels ready
  const p29 = stops.at(-1);
  tl.to(s, { all: 0, master: 0, duration: 0.3, ease: 'power2.in' }, p29)
    .to(s, { present: 1, duration: 0.6, ease: 'back.out(1.4)' }, p29 + 0.3)
    .to(s, { talk: 1, duration: 0.35, ease: 'power2.out' }, p29 + 0.4);
  stops.push(tl.duration());

  // Page 30: Smark disagrees
  const p30 = stops.at(-1);
  tl.to(s, { talk: 0, duration: 0.3, ease: 'power2.in' }, p30)
    .to(s, { present: 0, duration: 0.5, ease: 'sine.inOut' }, p30)
    .to(s, { smarkWave: 1, duration: 0.4, ease: 'sine.inOut' }, p30 + 0.2)
    .to(s, { tool: 1, duration: 0.35, ease: 'power2.out' }, p30 + 0.35)
    .to(s, { smarkWave: 0, duration: 0.5, ease: 'sine.inOut' }, p30 + 2.2);
  stops.push(tl.duration());

  // both walk out of the picture and into the next room; returns when they have arrived
  const walkTo = (room, at, out, into) => {
    const enter = at + 2.3;
    const there = enter + enterTime;
    tl.to(s, { goTurn: 1, duration: 0.5, ease: 'sine.inOut' }, at + 0.1)
      .to(s, { goStride: 1, duration: 0.35, ease: 'sine.out' }, at + 0.35)
      .to(s, { [out]: 1, duration: walkTime(EXIT), ease: steady }, at + 0.35)
      .to(s, { wipe: 1, duration: 0.5, ease: 'sine.inOut' }, enter - 0.55)
      .set(s, { room }, enter)
      .to(s, { wipe: 0, duration: 0.6, ease: 'sine.out' }, enter + 0.05)
      .to(s, { [into]: 1, duration: enterTime, ease: (t) => 1 - steady(1 - t) }, enter)
      .to(s, { goStride: 0, duration: 0.45, ease: 'sine.inOut' }, there - 0.4)
      .to(s, { goTurn: 0, duration: 0.6, ease: 'sine.inOut' }, there - 0.2);
    return there;
  };

  // Page 31: the Gemini Notebook room
  const p31 = stops.at(-1);
  tl.to(s, { tool: 0, duration: 0.3, ease: 'power2.in' }, p31);
  const there2 = walkTo(2, p31, 'go', 'enter2');
  tl.to(s, { notebook: 1, duration: 0.35, ease: 'power2.out' }, there2 + 0.4)
    .to(s, { link: 1, duration: 0.35, ease: 'power2.out' }, there2 + 0.8);
  stops.push(tl.duration());

  // Page 32: only the start
  const p32 = stops.at(-1);
  tl.to(s, { notebook: 0, duration: 0.3, ease: 'power2.in' }, p32)
    .to(s, { cool: 1, duration: 0.35, ease: 'power2.out' }, p32 + 0.35);
  stops.push(tl.duration());

  // Page 33: the Claude room
  const p33 = stops.at(-1);
  tl.to(s, { cool: 0, link: 0, duration: 0.3, ease: 'power2.in' }, p33);
  const there4 = walkTo(4, p33, 'go2', 'enter4');
  tl.to(s, { claude: 1, duration: 0.35, ease: 'power2.out' }, there4 + 0.4)
    .to(s, { claudeLink: 1, duration: 0.35, ease: 'power2.out' }, there4 + 0.8);
  stops.push(tl.duration());

  // the boards over the table: 0 projects, 1 quiz, 2 digital book, 3 skills, 4 connectors
  const openBoard = (topic, at) => tl.set(s, { topic }, at).to(s, { up: 1, duration: 0.9, ease: 'back.out(1.3)' }, at + 0.02);
  const closeBoard = (at) => tl.to(s, { up: 0, duration: 0.45, ease: 'power2.in' }, at);

  // Page 34: creating projects
  const p34 = stops.at(-1);
  tl.to(s, { claude: 0, claudeLink: 0, duration: 0.3, ease: 'power2.in' }, p34)
    .to(s, { projects: 1, duration: 0.35, ease: 'power2.out' }, p34 + 0.35);
  openBoard(0, p34 + 0.7);
  stops.push(tl.duration());

  // Page 35: creating artifacts. Cooper asks, and they pop up from the laptops
  const p35 = stops.at(-1);
  tl.to(s, { projects: 0, duration: 0.3, ease: 'power2.in' }, p35)
    .to(s, { makeIt: 1, duration: 0.35, ease: 'power2.out' }, p35 + 0.6)
    .to(s, { present: 1, duration: 0.6, ease: 'back.out(1.4)' }, p35 + 0.6)
    .to(s, { show: 1, duration: 1.8, ease: 'none' }, p35 + 2.4)
    .to(s, { artifacts: 1, claudeLink: 1, duration: 0.35, ease: 'power2.out' }, p35 + 3.8);
  closeBoard(p35);
  stops.push(tl.duration());

  // Page 36: take the quiz, an artifact itself
  const p36 = stops.at(-1);
  tl.to(s, { makeIt: 0, artifacts: 0, claudeLink: 0, duration: 0.3, ease: 'power2.in' }, p36)
    .to(s, { present: 0, duration: 0.5, ease: 'sine.inOut' }, p36)
    .to(s, { show: 0, duration: 0.7, ease: 'none' }, p36)
    .to(s, { testTime: 1, duration: 0.35, ease: 'power2.out' }, p36 + 0.7)
    .to(s, { quiz: 1, duration: 0.35, ease: 'power2.out' }, p36 + 2.2)
    .to(s, { quizLink: 1, duration: 0.35, ease: 'power2.out' }, p36 + 2.6);
  openBoard(1, p36 + 1);
  stops.push(tl.duration());

  // Page 37: the LeetCode booklet, a digital book made as an artifact
  const p37 = stops.at(-1);
  tl.to(s, { testTime: 0, quiz: 0, quizLink: 0, duration: 0.3, ease: 'power2.in' }, p37)
    .to(s, { book: 1, duration: 0.35, ease: 'power2.out' }, p37 + 1.3)
    .to(s, { bookLink: 1, duration: 0.35, ease: 'power2.out' }, p37 + 1.7);
  closeBoard(p37);
  openBoard(2, p37 + 0.55);
  stops.push(tl.duration());

  // Page 38: creating skills
  const p38 = stops.at(-1);
  tl.to(s, { book: 0, bookLink: 0, duration: 0.3, ease: 'power2.in' }, p38)
    .to(s, { skills: 1, duration: 0.35, ease: 'power2.out' }, p38 + 1.2);
  closeBoard(p38);
  openBoard(3, p38 + 0.55);
  stops.push(tl.duration());

  // Page 39: the connectors fly in
  const p39 = stops.at(-1);
  tl.to(s, { skills: 0, duration: 0.3, ease: 'power2.in' }, p39)
    .to(s, { tools: 1, duration: 2, ease: 'none' }, p39 + 0.4)
    .to(s, { daily: 1, duration: 0.35, ease: 'power2.out' }, p39 + 1.6)
    .to(s, { claudeLink: 1, duration: 0.35, ease: 'power2.out' }, p39 + 2);
  closeBoard(p39);
  openBoard(4, p39 + 2.2);
  stops.push(tl.duration());

  // Page 40: the Napkin room
  const p40 = stops.at(-1);
  tl.to(s, { daily: 0, claudeLink: 0, duration: 0.3, ease: 'power2.in' }, p40);
  const there3 = walkTo(3, p40, 'go4', 'enter3');
  tl.to(s, { napkin: 1, duration: 0.35, ease: 'power2.out' }, there3 + 0.4)
    .to(s, { napkinLink: 1, duration: 0.35, ease: 'power2.out' }, there3 + 0.8);
  stops.push(tl.duration());

  // Page 41: the Fathom room
  const p41 = stops.at(-1);
  tl.to(s, { napkin: 0, napkinLink: 0, duration: 0.3, ease: 'power2.in' }, p41);
  const there5 = walkTo(5, p41, 'go3', 'enter5');
  tl.to(s, { fathom: 1, duration: 0.35, ease: 'power2.out' }, there5 + 0.4)
    .to(s, { fathomLink: 1, duration: 0.35, ease: 'power2.out' }, there5 + 0.8);
  stops.push(tl.duration());

  // Page 42: a classroom where nobody listens
  const p42 = stops.at(-1);
  tl.to(s, { fathom: 0, fathomLink: 0, duration: 0.3, ease: 'power2.in' }, p42);
  const there6 = walkTo(6, p42, 'go5', 'enter6');
  tl.to(s, { ohNo: 1, duration: 0.35, ease: 'power2.out' }, there6 + 2) // time to look around first
    .to(s, { confused: 1, duration: 0.6, ease: 'back.out(1.6)' }, there6 + 1.8)
    .to(s, { fixIt: 1, duration: 0.35, ease: 'power2.out' }, there6 + 4.8);
  stops.push(tl.duration());

  // Page 43: Smark turns it into a Curipod class
  const p43 = stops.at(-1);
  tl.to(s, { ohNo: 0, fixIt: 0, duration: 0.3, ease: 'power2.in' }, p43)
    .to(s, { confused: 0, duration: 0.5, ease: 'sine.inOut' }, p43)
    .to(s, { smarkWave: 1, duration: 0.4, ease: 'sine.inOut' }, p43 + 0.1)
    .to(s, { fix: 1, duration: 3.8, ease: 'sine.inOut' }, p43 + 0.3)
    .to(s, { smarkWave: 0, duration: 0.5, ease: 'sine.inOut' }, p43 + 2.6)
    .to(s, { updated: 1, duration: 0.35, ease: 'power2.out' }, p43 + 4.2)
    .to(s, { curipodLink: 1, duration: 0.35, ease: 'power2.out' }, p43 + 4.6);
  stops.push(tl.duration());

  // Page 44: Smark wants more
  const p44 = stops.at(-1);
  tl.to(s, { updated: 0, duration: 0.3, ease: 'power2.in' }, p44)
    .to(s, { more: 1, duration: 0.35, ease: 'power2.out' }, p44 + 0.35);
  stops.push(tl.duration());

  // Page 45: the Genially room, where everyone plays study games
  const p45 = stops.at(-1);
  tl.to(s, { more: 0, curipodLink: 0, duration: 0.3, ease: 'power2.in' }, p45);
  const there7 = walkTo(7, p45, 'go6', 'enter7');
  tl.to(s, { genially: 1, duration: 0.35, ease: 'power2.out' }, there7 + 0.4)
    .to(s, { geniallyLink: 1, duration: 0.35, ease: 'power2.out' }, there7 + 0.8);
  stops.push(tl.duration());

  // Page 46: Smark on what educators know
  const p46 = stops.at(-1);
  tl.to(s, { genially: 0, duration: 0.3, ease: 'power2.in' }, p46)
    .to(s, { repository: 1, duration: 0.35, ease: 'power2.out' }, p46 + 0.35)
    .to(s, { repository: 0, duration: 0.3, ease: 'power2.in' }, p46 + 5.6)
    .to(s, { channels: 1, duration: 0.35, ease: 'power2.out' }, p46 + 5.95);
  stops.push(tl.duration());

  // Page 47: the HeyGen room, a new video every second
  const p47 = stops.at(-1);
  tl.to(s, { channels: 0, geniallyLink: 0, duration: 0.3, ease: 'power2.in' }, p47);
  const there8 = walkTo(8, p47, 'go7', 'enter8');
  tl.to(s, { heygen: 1, duration: 0.35, ease: 'power2.out' }, there8 + 0.4)
    .to(s, { heygenLink: 1, duration: 0.35, ease: 'power2.out' }, there8 + 0.8);
  stops.push(tl.duration());

  // Page 48: the library, full of people looking for papers
  const p48 = stops.at(-1);
  tl.to(s, { heygen: 0, heygenLink: 0, duration: 0.3, ease: 'power2.in' }, p48);
  const there9 = walkTo(9, p48, 'go8', 'enter9');
  tl.to(s, { doing: 1, duration: 0.35, ease: 'power2.out' }, there9 + 0.4)
    .to(s, { researching: 1, duration: 0.35, ease: 'power2.out' }, there9 + 2.2);
  stops.push(tl.duration());

  // Page 49: tedious, even with a computer
  const p49 = stops.at(-1);
  tl.to(s, { doing: 0, researching: 0, duration: 0.3, ease: 'power2.in' }, p49)
    .to(s, { tedious: 1, duration: 0.35, ease: 'power2.out' }, p49 + 0.35)
    .to(s, { rightTool: 1, duration: 0.35, ease: 'power2.out' }, p49 + 2.6);
  stops.push(tl.duration());

  // Page 50: the library turns into a research lab, from the floor to the ceiling
  const p50 = stops.at(-1);
  tl.to(s, { tedious: 0, rightTool: 0, duration: 0.3, ease: 'power2.in' }, p50)
    .to(s, { smarkWave: 1, duration: 0.4, ease: 'sine.inOut' }, p50 + 0.1)
    .to(s, { future: 1, duration: 4.4, ease: 'sine.inOut' }, p50 + 0.4)
    .to(s, { smarkWave: 0, duration: 0.5, ease: 'sine.inOut' }, p50 + 2.6)
    .to(s, { elicitLink: 1, consensusLink: 1, paperpalLink: 1, duration: 0.35, ease: 'power2.out' }, p50 + 4.9)
    .to(s, { researchAgents: 1, duration: 0.35, ease: 'power2.out' }, p50 + 5.3);
  stops.push(tl.duration());

  // Page 51: has Cooper ever built an app?
  const p51 = stops.at(-1);
  tl.to(s, { researchAgents: 0, duration: 0.3, ease: 'power2.in' }, p51)
    .to(s, { everBuilt: 1, duration: 0.35, ease: 'power2.out' }, p51 + 0.35)
    .to(s, { whyWould: 1, duration: 0.35, ease: 'power2.out' }, p51 + 2.6);
  stops.push(tl.duration());

  // Page 52: this world is a website
  const p52 = stops.at(-1);
  tl.to(s, { everBuilt: 0, whyWould: 0, duration: 0.3, ease: 'power2.in' }, p52)
    .to(s, { online: 1, duration: 0.35, ease: 'power2.out' }, p52 + 0.35)
    .to(s, { waitWhat: 1, duration: 0.35, ease: 'power2.out' }, p52 + 4)
    .to(s, { confused: 1, duration: 0.5, ease: 'sine.inOut' }, p52 + 4);
  stops.push(tl.duration());

  // Page 53: "Come, let me show you!" and into the Google AI Studio room
  const p53 = stops.at(-1);
  tl.to(s, { online: 0, waitWhat: 0, duration: 0.3, ease: 'power2.in' }, p53)
    .to(s, { confused: 0, duration: 0.5, ease: 'sine.inOut' }, p53)
    .to(s, { showYou: 1, duration: 0.35, ease: 'power2.out' }, p53 + 0.35)
    .to(s, { smarkWave: 1, duration: 0.4, ease: 'sine.inOut' }, p53 + 0.35)
    .to(s, { smarkWave: 0, duration: 0.4, ease: 'sine.inOut' }, p53 + 2.1)
    .to(s, { showYou: 0, elicitLink: 0, consensusLink: 0, paperpalLink: 0, duration: 0.3, ease: 'power2.in' }, p53 + 2.7);
  const there10 = walkTo(10, p53 + 2.7, 'go9', 'enter10');
  tl.to(s, { studio: 1, duration: 0.35, ease: 'power2.out' }, there10 + 0.4)
    .to(s, { studioLink: 1, duration: 0.35, ease: 'power2.out' }, there10 + 0.8);
  stops.push(tl.duration());

  // Page 54: Cooper on the process people have to follow
  const p54 = stops.at(-1);
  tl.to(s, { studio: 0, duration: 0.3, ease: 'power2.in' }, p54)
    .to(s, { process: 1, duration: 0.35, ease: 'power2.out' }, p54 + 0.35);
  stops.push(tl.duration());

  // Page 55: "Then let's automate the process ..." and into the n8n room
  const p55 = stops.at(-1);
  tl.to(s, { process: 0, duration: 0.3, ease: 'power2.in' }, p55)
    .to(s, { onward: 1, duration: 0.35, ease: 'power2.out' }, p55 + 0.35)
    .to(s, { smarkWave: 1, duration: 0.4, ease: 'sine.inOut' }, p55 + 0.35)
    .to(s, { smarkWave: 0, duration: 0.4, ease: 'sine.inOut' }, p55 + 2.1)
    .to(s, { onward: 0, studioLink: 0, duration: 0.3, ease: 'power2.in' }, p55 + 4.6);
  const there11 = walkTo(11, p55 + 4.6, 'go10', 'enter11');
  tl.to(s, { n8nLink: 1, duration: 0.35, ease: 'power2.out' }, there11 + 0.4);
  stops.push(tl.duration());

  // Page 56: thank you
  const p56 = stops.at(-1);
  tl.to(s, { thanks: 1, duration: 0.35, ease: 'power2.out' }, p56 + 0.1)
    .to(s, { present: 1, duration: 0.6, ease: 'back.out(1.4)' }, p56 + 0.1)
    .to(s, { present: 0, duration: 0.5, ease: 'sine.inOut' }, p56 + 2.4)
    .to(s, { happy: 1, duration: 0.35, ease: 'power2.out' }, p56 + 2.8);
  stops.push(tl.duration());

  // Page 57: Cooper says goodbye and leaves the academy as a graduate
  const p57 = stops.at(-1);
  const door = p57 + 3.3; // the street appears
  const outTime = 6.2;
  tl.to(s, { thanks: 0, happy: 0, n8nLink: 0, duration: 0.3, ease: 'power2.in' }, p57)
    .to(s, { byeTurn: 1, duration: 0.5, ease: 'sine.inOut' }, p57 + 0.2)
    .to(s, { byeStride: 1, duration: 0.35, ease: 'sine.out' }, p57 + 0.45)
    .to(s, { bye: 1, duration: walkTime(EXIT), ease: steady }, p57 + 0.45)
    .to(s, { smarkWave: 1, duration: 0.4, ease: 'sine.inOut' }, p57 + 0.5)
    .to(s, { wipe: 1, duration: 0.5, ease: 'sine.inOut' }, door - 0.55)
    .set(s, { room: 0, inside: 0, grad: 1, door: 0, cam: 0.62 }, door)
    .to(s, { wipe: 0, duration: 0.7, ease: 'sine.out' }, door + 0.05)
    .to(s, { door: 1, duration: 0.8, ease: 'power2.inOut' }, door + 0.1)
    .to(s, { out: 1, duration: outTime, ease: (t) => 1 - steady(1 - t) }, door + 0.3)
    .to(s, { cam: 0, duration: outTime - 0.6, ease: 'sine.inOut' }, door + 0.9)
    .to(s, { door: 0, duration: 0.9, ease: 'power2.inOut' }, door + 3)
    .to(s, { outStride: 0, duration: 0.5, ease: 'sine.inOut' }, door + outTime - 0.15)
    .to(s, { outTurn: 1, duration: 0.6, ease: 'sine.inOut' }, door + outTime - 0.1)
    .to(s, { outWave: 1, duration: 0.5, ease: 'sine.inOut' }, door + outTime + 0.4);
  stops.push(tl.duration());

  const camPos = new THREE.CatmullRomCurve3([V(), V(), V(), V()]);
  const camLook = new THREE.CatmullRomCurve3([V(), V(), V(), V()]);
  const look = V();
  const pose = {};

  function apply(time) {
    const inside = s.inside === 1;
    pose.confused = s.confused;
    pose.cap = s.grad === 1;
    streetScene.root.visible = !inside;
    if (!inside) smark.root.visible = false;
    const asking = s.room > 0; // in the Prompt Lab (1), Gemini Notebook room (2), Napkin room (3), Claude room (4), Fathom room (5), classroom (6), Genially room (7), HeyGen room (8), library (9), Google AI Studio room (10) or n8n room (11)
    lobbyScene.root.visible = inside && !asking;
    promptLab.root.visible = s.room === 1;
    notebookRoom.root.visible = s.room === 2;
    napkinRoom.root.visible = s.room === 3;
    claudeRoom.root.visible = s.room === 4;
    fathomRoom.root.visible = s.room === 5;
    classroom.root.visible = s.room === 6;
    geniallyRoom.root.visible = s.room === 7;
    heygenRoom.root.visible = s.room === 8;
    library.root.visible = s.room === 9;
    studioRoom.root.visible = s.room === 10;
    n8nRoom.root.visible = s.room === 11;

    const curve = inside ? lobby : street;
    const u = inside ? s.walk2 : s.walk;
    curve.getPointAt(u, cooper.root.position);
    if (inside) {
      cooper.root.position.x += STEP_ASIDE * s.aside;
      cooper.root.rotation.y = blendAngle(blendAngle(heading(lobby, u), LOBBY_TURN, s.turn2), Math.PI / 2, s.asideTurn) - 0.75 * s.glance;
      Object.assign(pose, { wave: 0, stride: Math.max(s.stride2, s.asideStride), lift: 0, distance: u * lobbyLength + STEP_ASIDE * s.aside, present: s.present });
      camera.position.set(0.25 * Math.sin(time * 0.2), 2.95 + 0.04 * Math.sin(time * 0.31), home.lobbyZ);
      look.set(0, 2.72, 0);
      if (!asking) crew.forEach((c, i) => {
        const [stop, from] = WALK_IN[i];
        const { root } = volunteers[i];
        if (root.parent !== lobbyScene.root) lobbyScene.root.add(root); // they also visit the library
        root.scale.setScalar(SCALE);
        root.visible = c.leave < 1;
        root.position.set(from + (stop - from) * c.walk + LEAVE * c.leave, 0, 0.9);
        root.rotation.y = blendAngle(blendAngle(-Math.PI / 2, -0.12 - 0.07 * i, c.turn), Math.PI / 2, c.away);
        volunteers[i].update(time + 1.3 * (i + 1), { stride: c.stride, distance: (from - stop) * c.walk + LEAVE * c.leave + i * 0.4, wave: c.wave });
      });
      const path = SMARK.stop - SMARK.from;
      smark.root.visible = s.smark > 0;
      smark.root.position.set(SMARK.from + path * s.smark, 0, SMARK.z);
      smark.root.rotation.y = blendAngle(blendAngle(Math.PI / 2, 0.25 + 0.5 * s.smarkGlance, s.smarkTurn), Math.PI / 2, s.exitTurn);
      let smarkWalk = { stride: Math.max(s.smarkStride, s.exitStride), distance: path * s.smark + EXIT * s.exit };
      cooper.root.position.x += EXIT * s.exit;
      smark.root.position.x += EXIT * s.exit;
      cooper.root.rotation.y = blendAngle(cooper.root.rotation.y, Math.PI / 2, s.exitTurn);
      pose.stride = Math.max(pose.stride, s.exitStride);
      pose.distance += EXIT * s.exit;
      if (asking) {
        const [into, out] = [[s.enter, s.go], [s.enter2, s.go2], [s.enter3, s.go3], [s.enter4, s.go4], [s.enter5, s.go5], [s.enter6, s.go6], [s.enter7, s.go7], [s.enter8, s.go8], [s.enter9, s.go9], [s.enter10, s.go10], [s.enter11, 0]][s.room - 1];
        const left = ROOM.walk * (1 - into) - EXIT * out;
        const apart = ROOM.apart * s.part;
        cooper.root.position.set(ROOM.cooper - left - apart, 0, 0.9);
        smark.root.position.set(ROOM.smark - left + apart, 0, 0.9);
        cooper.root.rotation.y = blendAngle(blendAngle(Math.PI / 2, 0.5, s.face), -Math.PI / 2, s.partTurn);
        cooper.root.rotation.y = blendAngle(cooper.root.rotation.y, Math.PI / 2, s.goTurn);
        smark.root.rotation.y = blendAngle(blendAngle(Math.PI / 2, -0.4, s.face), Math.PI / 2, Math.max(s.partTurn, s.goTurn));
        smarkWalk = {
          stride: Math.max(s.enterStride, s.partStride, s.goStride),
          distance: ROOM.walk * (s.enter + s.enter2 + s.enter3 + s.enter4 + s.enter5 + s.enter6 + s.enter7 + s.enter8 + s.enter9 + s.enter10 + s.enter11) + apart + EXIT * (s.go + s.go2 + s.go3 + s.go4 + s.go5 + s.go6 + s.go7 + s.go8 + s.go9 + s.go10),
        };
        Object.assign(pose, smarkWalk);
        cooper.root.position.x -= EXIT * s.bye; // Cooper leaves on his own, the way they came
        cooper.root.rotation.y = blendAngle(cooper.root.rotation.y, -Math.PI / 2, s.byeTurn);
        pose.stride = Math.max(pose.stride, s.byeStride);
        pose.distance += EXIT * s.bye;
        promptLab.update(time, s.screen, s.tech);
        if (s.room === 2) notebookRoom.update(time);
        if (s.room === 3) napkinRoom.update(time);
        if (s.room === 4) claudeRoom.update(time, s);
        if (s.room === 5) fathomRoom.update(time);
        if (s.room === 6) classroom.update(time, s.fix);
        // the same children and teacher: first put phones away and colours back
        if (s.room === 7 || s.room === 8) classroom.update(time, 1);
        if (s.room === 7) geniallyRoom.update(time);
        if (s.room === 8) heygenRoom.update(time);
        if (s.room === 9) library.update(time, s.future);
        if (s.room === 10) studioRoom.update(time);
        if (s.room === 11) n8nRoom.update(time);
      }
      smark.update(time + 2.1, { ...smarkWalk, wave: s.smarkWave, alert: s.alert });
      llm.update(time, { board: s.board, initial, word });
    } else {
      cooper.root.position.y = groundHeight(cooper.root.position.z);
      cooper.root.rotation.y = blendAngle(START_TURN, heading(street, u), s.turn);
      Object.assign(pose, { wave: s.wave, stride: s.stride, lift: s.step, distance: u * streetLength + s.turn * 0.48 * SCALE, present: 0 });
      if (s.grad) { // the same path, walked back out
        const v = 1 - s.out;
        street.getPointAt(v, cooper.root.position);
        cooper.root.position.y = groundHeight(cooper.root.position.z);
        cooper.root.rotation.y = blendAngle(heading(street, v) + Math.PI, START_TURN, s.outTurn);
        Object.assign(pose, { wave: s.outWave, stride: s.outStride, lift: 0, distance: s.out * streetLength });
      }
      const calm = 1 - s.cam;
      const dx = 0.22 * Math.sin(time * 0.23) * calm;
      const dy = 0.09 * Math.sin(time * 0.31) * calm;
      camPos.points[0].copy(home.position).add(look.set(dx, dy, 0));
      camPos.points[1].set(1.9, 3.5, 11.2);
      camPos.points[2].set(4.3, 2.6, 4.6);
      camPos.points[3].set(DOOR.x, 1.85, -1.3);
      camLook.points[0].copy(home.look);
      camLook.points[1].set(3.0, 1.9, -1);
      camLook.points[2].set(4.7, 1.5, -4);
      camLook.points[3].set(DOOR.x, 1.4, -9);
      camera.position.copy(camPos.getPoint(s.cam));
      camLook.getPoint(s.cam, look);
    }
    camera.lookAt(look);
    cooper.update(time, pose);
    setWipe(s.wipe);
    setPanel(s.panel);
    return s.door;
  }

  return { timeline: tl, stops, apply, state: s, lengths: [streetLength, lobbyLength] };
}
