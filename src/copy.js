// A "Copy" button for a prompt shown in a speech bubble or card.

// The prompt alone: no heading, "Try asking:" label, button or outer quotes
function promptText(el) {
  const copy = el.cloneNode(true);
  copy.querySelectorAll('h2, strong, button').forEach((x) => x.remove());
  copy.querySelectorAll('br').forEach((x) => x.replaceWith(' '));
  return [...copy.querySelectorAll('p')]
    .map((p) => p.textContent.replace(/\s+/g, ' ').trim())
    .join('\n\n')
    .replace(/^“|”$/g, '');
}

async function toClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch { // the clipboard API is missing on plain http sites
    const area = document.createElement('textarea');
    area.value = text;
    area.style.cssText = 'position:fixed;opacity:0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    if (!ok) throw new Error('copy failed');
  }
}

export function addCopyButton(el, text = () => promptText(el)) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'copy';
  button.textContent = 'Copy';
  let timer;
  button.addEventListener('click', async () => {
    button.blur(); // so Space and Enter go back to turning pages
    const ok = await toClipboard(text()).then(() => true, () => false);
    button.textContent = ok ? 'Copied' : 'Not copied';
    button.classList.toggle('done', ok);
    clearTimeout(timer);
    timer = setTimeout(() => {
      button.textContent = 'Copy';
      button.classList.remove('done');
    }, 1800);
  });
  (el.matches('.bubble') ? el.querySelector('p') : el).append(button);
  return button;
}
