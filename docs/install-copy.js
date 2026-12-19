async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.append(ta);
  ta.select();
  try {
    if (!document.execCommand('copy')) throw new Error('Copy unavailable');
  } finally {
    ta.remove();
  }
}

function bindCopy(button, text, status, source) {
  const label = button.querySelector('.copy-label');
  const original = label.textContent;
  let timer;
  function reset() {
    label.textContent = original;
    button.classList.remove('is-copied');
  }

  button.addEventListener('click', async () => {
    try {
      await copyText(text);
      clearTimeout(timer);
      label.textContent = 'Copied';
      button.classList.add('is-copied');
      if (source) source.hidden = true;
      status.textContent = source ? 'Agent instructions copied.' : `Copied ${text} to clipboard.`;
      timer = setTimeout(reset, 2000);
    } catch {
      reset();
      if (source) source.hidden = false;
      status.textContent = 'Copy unavailable in this browser.';
    }
  });
}

export async function initInstallCopy() {
  const status = document.querySelector('#copy-status');
  document.querySelectorAll('#install [data-copy-text]').forEach(button => {
    bindCopy(button, button.dataset.copyText, status);
  });

  const prompts = [...document.querySelectorAll('.agent-install')].map(container => {
    container.innerHTML = `
      <button class="install-copy-btn" title="Copy installation instructions for your AI agent" type="button" disabled>
        <span class="agent-icons" aria-hidden="true">
          <img src="assets/agents/claude-color.svg" alt="" width="28" height="28">
          <img src="assets/agents/openai.svg" alt="" width="28" height="28">
          <img src="assets/agents/antigravity-color.svg" alt="" width="28" height="28">
        </span>
        <span class="copy-label">Copy prompt</span>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="8" y="8" width="13" height="13" rx="3"/>
          <path d="M15 5V4a2 2 0 0 0-2-2H5a3 3 0 0 0-3 3v8a2 2 0 0 0 2 2h1"/>
        </svg>
      </button>
      <a href="llms-full.txt" hidden>View agent instructions ↗</a>
      <span class="visually-hidden" role="status"></span>`;
    const button = container.querySelector('button');
    if (container.closest('#install')) button.id = 'copy-agent-install';
    return { button, source: container.querySelector('a'), status: container.querySelector('[role=status]') };
  });
  if (!prompts.length) return;

  // Read the source once, before either button needs clipboard user activation.
  try {
    const response = await fetch(prompts[0].source.href);
    if (!response.ok) throw new Error('Reference unavailable');
    const reference = await response.text();
    const section = reference.match(/^### Agent-Assisted Install & Update\b[\s\S]*?(?=^---\s*$|^#{1,3} )/m);
    if (!section) throw new Error('Agent instructions missing');
    const prompt = section[0].trim();
    for (const { button, source, status } of prompts) {
      bindCopy(button, prompt, status, source);
      button.disabled = false;
    }
  } catch {
    for (const { button, source } of prompts) {
      button.hidden = true;
      source.href = 'https://github.com/assignment-sets/new-tab-dashboard/blob/main/docs/llms-full.txt';
      source.hidden = false;
    }
  }
}
