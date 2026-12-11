import { analyse, briefMarkdown, VAGUE_TERMS } from './engine.js';

const EXAMPLES = [
  {
    label: 'Website, no details',
    text: 'Hi, we need a modern website for our bakery. Build it quickly, we launch soon. I will send the photos. Make it look professional and add a contact form. Budget is flexible.',
  },
  {
    label: 'Mobile app',
    text: 'We want a simple app for booking our gym classes. It needs login, a class list and payments. Deadline is end of next month. We will review it when it is ready.',
  },
  {
    label: 'Logo and brand',
    text: 'Can you design a clean logo for my startup? Something modern and minimal that works on social media. I need it by Friday, ASAP. I will share some references.',
  },
];

const FIELDS = [
  ['summary', 'What the client asked for'],
  ['deliverables', 'Deliverables'],
  ['features', 'Features in scope'],
  ['constraints', 'Constraints and dates'],
  ['responsibilities', 'What the client supplies'],
  ['timeline', 'Timeline'],
  ['outOfScope', 'Out of scope'],
  ['done', 'Definition of done'],
];

const input = document.getElementById('input');
const result = document.getElementById('result');
const examplesBox = document.getElementById('examples');

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function marked(text) {
  const re = new RegExp('\\b(' + VAGUE_TERMS.map(escapeRe).join('|') + ')\\b', 'gi');
  const out = [];
  let last = 0;
  let m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(esc(text.slice(last, m.index)));
    out.push('<mark>' + esc(m[0]) + '</mark>');
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(esc(text.slice(last)));
  return out.join('');
}

function card(f) {
  return '<div class="finding">' +
    '<div class="finding-head"><span class="pill ' + f.status.toLowerCase() + '">' + f.status + '</span><span class="cat">' + esc(f.category) + '</span></div>' +
    (f.quote ? '<blockquote>&ldquo;' + esc(f.quote) + '&rdquo;</blockquote>' : '<p class="none">The request does not settle this.</p>') +
    '<p class="note">' + esc(f.note) + '</p>' +
    '</div>';
}

async function copyText(text, button) {
  const original = button.dataset.label || button.textContent;
  button.dataset.label = original;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-1000px';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }
    button.classList.add('is-done');
    button.textContent = 'Copied';
  } catch (error) {
    button.textContent = 'Copy blocked';
  }
  setTimeout(() => {
    button.classList.remove('is-done');
    button.textContent = button.dataset.label;
  }, 1600);
}

let state = null;

function render(analysis, text) {
  state = { analysis, text, brief: { ...analysis.brief } };
  const a = analysis;

  result.innerHTML =
    '<hr class="rule">' +
    '<section class="group"><h2>The result</h2>' +
      '<dl class="facts">' +
        '<div><dt>Confirmed points</dt><dd>' + a.confirmed + '</dd></div>' +
        '<div><dt>Unclear points</dt><dd>' + a.unclear + '</dd></div>' +
        '<div><dt>Decisions left open</dt><dd>' + a.missing + '</dd></div>' +
        '<div><dt>Quotes checked against your text</dt><dd>' + a.verified + ' of ' + a.quoteCount + '</dd></div>' +
      '</dl>' +
    '</section>' +
    '<section class="group"><h2>Your words, with vague terms marked</h2>' +
      '<p class="original">' + marked(text) + '</p>' +
      '<p>' + (a.vague.length
        ? a.vague.length + ' vague term' + (a.vague.length === 1 ? '' : 's') + ' found. Each one is a decision the client has not made yet.'
        : 'No vague terms from the watch list appear in this request.') + '</p>' +
    '</section>' +
    '<section class="group"><h2>What the request asks for</h2><div class="findings">' + a.asks.map(card).join('') + '</div></section>' +
    '<section class="group"><h2>Decisions it leaves open</h2><div class="findings">' + a.decisions.map(card).join('') + '</div></section>' +
    '<section class="group"><h2>Questions to send the client</h2>' +
      (a.questions.length
        ? '<ol class="questions">' + a.questions.map((q) => '<li>' + esc(q) + '</li>').join('') + '</ol>' +
          '<button class="btn secondary" id="copy-questions" type="button">Copy questions</button>'
        : '<p>Every decision this tool checks is covered in the request.</p>') +
    '</section>' +
    '<section class="group"><h2>The brief, edit anything</h2>' +
      '<p class="hint">Fields the request does not settle say &ldquo;To be confirmed&rdquo;. Replace them once the client answers.</p>' +
      FIELDS.map(([key, label]) =>
        '<div class="field"><label for="f-' + key + '">' + label + '</label>' +
        '<textarea id="f-' + key + '" data-field="' + key + '" rows="' + (key === 'summary' ? 2 : 3) + '">' + esc(state.brief[key]) + '</textarea></div>'
      ).join('') +
      '<div class="actions"><button class="btn primary" id="copy-brief" type="button">Copy brief</button>' +
      '<button class="btn ghost" id="reset-brief" type="button">Reset to draft</button></div>' +
    '</section>' +
    '<section class="group"><h2>Deliverables checklist</h2><div id="checklist"></div></section>' +
    '<section class="group"><h2>How this reads your text</h2>' +
      '<p>A fixed word list flags vague terms, and a checklist of ten standard project decisions finds what is absent. Every quote is checked against your pasted text, so a point marked Confirmed always cites words you can see. Nothing is inferred or invented: a detail the request does not state appears as Missing, never as a guess.</p>' +
    '</section>';

  result.hidden = false;

  result.querySelectorAll('textarea[data-field]').forEach((area) => {
    area.addEventListener('input', () => { state.brief[area.dataset.field] = area.value; });
  });

  const copyQuestions = document.getElementById('copy-questions');
  if (copyQuestions) copyQuestions.addEventListener('click', () => copyText(a.questions.map((q, i) => (i + 1) + '. ' + q).join('\n'), copyQuestions));

  const copyBrief = document.getElementById('copy-brief');
  copyBrief.addEventListener('click', () => copyText(briefMarkdown(state.brief, text), copyBrief));

  document.getElementById('reset-brief').addEventListener('click', () => {
    state.brief = { ...a.brief };
    result.querySelectorAll('textarea[data-field]').forEach((area) => { area.value = state.brief[area.dataset.field]; });
  });

  renderChecklist();
}

function renderChecklist() {
  const box = document.getElementById('checklist');
  if (!box || !state) return;
  const items = state.analysis.asks.filter((f) => f.status === 'Confirmed');
  if (!items.length) {
    box.innerHTML = '<p>No confirmed deliverables yet. Answer the questions above, add the answers to the request, and draft again.</p>';
    return;
  }
  box.innerHTML = items.map((f) =>
    '<label class="check"><input type="checkbox"><span>' + esc(f.quote) + '</span></label>'
  ).join('');
  box.querySelectorAll('input[type="checkbox"]').forEach((input) => {
    input.addEventListener('change', () => input.parentElement.classList.toggle('done', input.checked));
  });
}

const EMPTY_STATE = '<div class="empty"><p class="empty-title">Nothing drafted yet</p>' +
  '<p>Paste a request above, or start from one of the three examples. Everything runs in this page.</p></div>';

function showEmptyState() {
  result.innerHTML = EMPTY_STATE;
  result.hidden = false;
}

function run(text) {
  const value = text.trim();
  if (!value) {
    input.focus();
    return;
  }
  const button = document.getElementById('analyse');
  const label = button.dataset.label || button.textContent;
  button.dataset.label = label;
  button.disabled = true;
  button.classList.add('is-busy');
  button.textContent = 'Drafting\u2026';
  setTimeout(() => {
    render(analyse(value), value);
    button.disabled = false;
    button.classList.remove('is-busy');
    button.textContent = button.dataset.label;
  }, 180);
}

document.getElementById('analyse').addEventListener('click', () => run(input.value));

document.getElementById('copy-request').addEventListener('click', (event) => copyText(input.value, event.currentTarget));

input.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) run(input.value);
});

showEmptyState();

EXAMPLES.forEach((example) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn secondary compact';
  button.textContent = example.label;
  button.addEventListener('click', () => { input.value = example.text; run(example.text); });
  examplesBox.appendChild(button);
});
