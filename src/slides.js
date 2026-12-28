// The /slides overview. One line per page, in deck order; pictures are public/previews/<page>.jpg.
// Added a page to the deck? Add its line here and its picture there.
import '@fontsource/outfit/400.css';
import '@fontsource/outfit/600.css';
import '@fontsource/outfit/700.css';
import './slides.css';

const SECTIONS = [
  ['Welcome', [
    'Cooper greets everyone outside Capabl Academy.',
    'Three volunteers build a story, one after another.',
    'Smark arrives: "Hey, that\'s how I work."',
  ]],
  ['Large Language Models', [
    'Smark introduces himself and what powers him: L, L, M.',
    'L for Large.',
    'L for Language.',
    'M for Model.',
    'Can Smark do everything? Yes, with the right questions.',
  ]],
  ['Zero Shot prompting', [
    'In the Prompt Lab, Cooper tries his first prompt.',
    'Smark\'s verdict: "Could be better."',
    'Smark suggests a better version of the prompt.',
    'Zero Shot prompting: concept and impact.',
  ]],
  ['Few Shot prompting', [
    'Cooper asks for a 3-line structured summary.',
    'Smark\'s verdict: "Could be better."',
    'The refined prompt adds an example to follow.',
    'Few Shot prompting: concept and impact.',
  ]],
  ['Chain of Thought prompting', [
    'Cooper asks for a detailed review of a paper.',
    'Smark\'s verdict: "Could be better."',
    'The refined prompt asks for step-by-step reasoning.',
    'Chain of Thought prompting: concept and impact.',
  ]],
  ['Role Based prompting', [
    'Cooper asks for a summary of a research paper.',
    'Smark\'s verdict: "Could be better."',
    'The refined prompt gives AI a role and an audience.',
    'Role Based prompting: concept and impact.',
  ]],
  ['Bringing it together', [
    'Context Prompting: what every refined prompt had in common.',
    'Four more prompting tips, each with a sample to copy.',
    'Cooper is confused: which ones should we use?',
    'All of them! One master prompt that combines everything.',
  ]],
  ['Gemini Notebook', [
    'Cooper feels ready to use ChatGPT for slides, reports and images.',
    'Smark: "You know the talk but not the tool."',
    'The Gemini Notebook room, its tools and the link.',
    'This is not the end, just the start.',
  ]],
  ['Claude', [
    'The Claude room: it writes, explains and builds with you.',
    'Creating projects: one course, one project.',
    'Creating artifacts: a live chart, a solar system and a 3D graph.',
    'Take this quiz: 12 questions on LLMs and prompting.',
    'The LeetCode Booklet: a digital book made as an artifact.',
    'Creating skills: teach Claude a task once, your way.',
    'Connectors: Claude enters your daily workspace.',
  ]],
  ['Napkin', [
    'The Napkin room: paste your text, pick a visual, edit every bit.',
  ]],
  ['Fathom', [
    'The Fathom room: it joins an online meeting and writes the notes.',
  ]],
  ['Curipod', [
    'A dull classroom. Cooper: "Oh no! No one\'s listening to the teacher."',
    'Smark turns it into a Curipod class, and every child joins in.',
    'Smark: "We can do more. A lot more!"',
  ]],
  ['Genially', [
    'The Genially room: three teams play study games.',
    'Smark: "Why not turn our knowledge into content?"',
  ]],
  ['HeyGen', [
    'The HeyGen room: a new lesson video every second, straight to social media.',
  ]],
  ['The library', [
    'A busy library. Cooper: "What are they doing?"',
    'Cooper finds it tedious. Smark: "The right tool is not being used."',
    'The library turns into a research lab with Elicit, Consensus and Paperpal.',
  ]],
  ['Google AI Studio', [
    'Smark: "Have you ever built your own app or website?"',
    'This whole world is a website. Cooper: "Wait, what?"',
    'The Google AI Studio room: websites, apps, dashboards and SaaS.',
    'Cooper: "Most people have a process to follow. A process not easily broken."',
  ]],
  ['n8n and goodbye', [
    'Smark automates the process without changing it: the n8n room and the link.',
    'Cooper thanks Smark. Time for doubts and questions.',
    'Cooper leaves the academy as a graduate.',
  ]],
];

let page = 0;
for (const [name, lines] of SECTIONS) {
  const section = document.createElement('section');
  const title = document.createElement('h2');
  title.textContent = name;
  const list = document.createElement('ol');
  list.start = page + 1;
  for (const line of lines) {
    page += 1;
    const link = Object.assign(document.createElement('a'), { href: `./#${page}`, target: '_blank', rel: 'noopener' });
    const picture = Object.assign(document.createElement('img'), { loading: 'lazy', width: 800, height: 450, alt: '', src: `./previews/${page}.jpg` });
    const text = document.createElement('p');
    const number = document.createElement('b');
    number.textContent = page;
    text.append(number, line);
    link.append(picture, text);
    const item = document.createElement('li');
    item.append(link);
    list.append(item);
  }
  section.append(title, list);
  document.querySelector('#slides').append(section);
}
