const day = (n = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA'); };
let db, key, who = '';
const save = () => { try { localStorage.setItem(key, JSON.stringify(db)); } catch { alert('Could not save. Browser storage may be full or blocked.'); } };
function el(tag, props = {}, ...kids) { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; }
const card = (title, ...kids) => el('div', { className: 'card' }, el('h3', { textContent: title }), ...kids);

const LISTS = {
  subjects: ['My Subjects', [['title', 'text', 'Subject'], ['progress', 'number', '% done']]],
  plan: ['Study Planner', [['title', 'text', 'What to study'], ['date', 'date'], ['time', 'time']]],
  goals: ['Daily goals', [['title', 'text', 'Goal for today']]],
  tasks: ['Tasks', [['title', 'text', 'Task or assignment'], ['date', 'date']]],
  notes: ['Notes', [['title', 'text', 'Write a quick note']]],
  exams: ['Exams', [['title', 'text', 'Exam'], ['date', 'date']]],
};

function list(name, title = LISTS[name][0], filter = () => true) {
  const fields = LISTS[name][1];
  const rows = db[name].filter(filter).sort((a, b) => ((a.date || '') + (a.time || '')).localeCompare((b.date || '') + (b.time || ''))).map((x) => {
    const left = x.date ? Math.round((new Date(x.date) - new Date(day())) / 864e5) : null;
    const extra = name === 'exams' && left !== null ? (left < 0 ? ' (over)' : ` (${left} days left)`) : x.date && name !== 'goals' ? `, ${x.date} ${x.time || ''}` : '';
    const row = el('div', { className: 'item' + (x.done ? ' done' : '') });
    if (name === 'tasks' || name === 'goals') row.append(el('input', { type: 'checkbox', checked: !!x.done, ariaLabel: 'Done', onchange: () => { x.done = !x.done; save(); render(); } }));
    row.append(el('span', { textContent: x.title + extra }));
    if (name === 'subjects') row.append(
      el('input', { type: 'range', max: 100, value: x.progress || 0, ariaLabel: x.title + ' progress', onchange: (e) => { x.progress = +e.target.value; save(); render(); } }),
      el('progress', { max: 100, value: x.progress || 0 }));
    row.append(el('button', { textContent: 'Delete', onclick: () => { db[name] = db[name].filter((i) => i !== x); save(); render(); } }));
    return row;
  });
  const inputs = fields.map(([k, type, hint]) => el('input', { name: k, type, placeholder: hint || '', ariaLabel: hint || k, required: k === 'title' }));
  const form = el('form', { className: 'add' }, ...inputs, el('button', { className: 'go', textContent: 'Add' }));
  form.onsubmit = (e) => {
    e.preventDefault();
    const item = Object.fromEntries(new FormData(form));
    if (name === 'goals') item.date = day();
    db[name].push(item); save(); render();
  };
  return card(title, ...(rows.length ? rows : [el('p', { className: 'muted', textContent: 'Nothing here yet. Add one below.' })]), form);
}

let end = 0, left = 1500;
const clock = () => `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
function timer() {
  const set = (m) => { end = 0; left = m * 60; render(); };
  return card('Focus timer', el('div', { className: 'big', id: 'clock', textContent: clock() }), el('div', { className: 'row' },
    el('button', { className: 'go', textContent: end ? 'Pause' : 'Start', onclick: () => { end = end ? 0 : Date.now() + left * 1000; render(); } }),
    el('button', { textContent: 'Focus 25', onclick: () => set(25) }),
    el('button', { textContent: 'Break 5', onclick: () => { set(5); rest = true; } })));
}
let rest = false;
setInterval(() => {
  if (!end) return;
  left = Math.max(0, Math.round((end - Date.now()) / 1000));
  const c = document.getElementById('clock'); if (c) c.textContent = clock();
  if (!left) {
    if (!rest) { db.focus[day()] = (db.focus[day()] || 0) + 25; save(); }
    end = 0; left = 1500; rest = false; render();
  }
}, 500);
document.addEventListener('click', (e) => { if (e.target.textContent === 'Focus 25') rest = false; });

function stats() {
  let streak = 0;
  for (let i = db.focus[day()] ? 0 : -1; db.focus[day(i)]; i--) streak++;
  const week = [-6, -5, -4, -3, -2, -1, 0].map((i) => [day(i), db.focus[day(i)] || 0]);
  const max = Math.max(25, ...week.map((w) => w[1]));
  const bars = el('div', { className: 'bars' }, ...week.map(([d, m]) => {
    const bar = el('i'); bar.style.height = (m / max) * 90 + 'px';
    return el('div', {}, `${m}m`, bar, new Date(d + 'T12:00').toLocaleDateString('en', { weekday: 'short' }));
  }));
  return [card('Study streak', el('div', { className: 'big', textContent: `${streak} day${streak === 1 ? '' : 's'}` })), card('This week', bars)];
}

const LOOKS = { 'Calm Academia': ['#F7F5EF', '#879B7A', '#D8CBB8', '#B69B78'], 'Library Blue': ['#F1F4F8', '#8199B5', '#C9D5E3', '#A99573'], 'Rose Journal': ['#FAF3F2', '#BC8C8C', '#EBD2CF', '#B69B78'], 'Lavender Notes': ['#F5F3F9', '#9C91B8', '#D9D3E8', '#AD9B79'], Terracotta: ['#FAF4EE', '#C28B72', '#EAD3C3', '#A89870'], 'Ocean Desk': ['#EFF6F5', '#6F9F9B', '#C5DEDB', '#B3A078'], Olive: ['#F5F5EA', '#989A62', '#DCDCB8', '#B69468'], Honey: ['#FBF7EA', '#C2A35C', '#EDDDB0', '#A88E68'], Graphite: ['#F3F3F2', '#92958F', '#D5D6D2', '#A99A80'], 'Plum Study': ['#F8F2F6', '#A8849D', '#E2CEDB', '#B39B73'] };
function look() { ['bg', 'go', 'soft', 'gold'].forEach((v, i) => document.documentElement.style.setProperty('--' + v, (LOOKS[db.look] || LOOKS['Calm Academia'])[i])); }

function render() {
  if (!db) return;
  const page = location.hash.slice(1) || 'dashboard';
  document.querySelectorAll('nav a').forEach((a) => a.classList.toggle('on', a.hash === '#' + page));
  document.getElementById('tutor').hidden = page !== 'ai-tutor';
  const today = (x) => x.date === day();
  const views = {
    dashboard: () => [list('plan', "Today's schedule", today), list('goals', 'Daily goals', today), timer(), list('subjects', 'Subject progress'), list('exams', 'Upcoming exams', (x) => !x.date || x.date >= day()), list('tasks', 'Tasks and assignments'), ...stats(), list('notes', 'Quick notes')],
    'my-subjects': () => [list('subjects')], 'study-planner': () => [list('plan')], 'focus-room': () => [timer()],
    tasks: () => [list('tasks')], notes: () => [list('notes')], exams: () => [list('exams')], analytics: stats,
    settings: () => [card('Colour look', el('div', { className: 'row' }, ...Object.keys(LOOKS).map((n) => el('button', { textContent: n, className: n === db.look ? 'go' : '', onclick: () => { db.look = n; save(); look(); render(); } }))))],
  };
  const title = page === 'dashboard' ? `Welcome back, ${who}` : document.querySelector(`nav a[href="#${page}"]`)?.textContent || '';
  document.getElementById('view').replaceChildren(...(views[page] ? [el('h2', { textContent: title }), el('div', { className: 'grid' }, ...views[page]())] : []));
}

function start() {
  const t = sessionStorage.getItem('t');
  if (!t) { db = null; end = 0; left = 1500; document.getElementById('view').replaceChildren(); return; }
  const bytes = Uint8Array.from(atob(t.split('.')[0].replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  who = JSON.parse(new TextDecoder().decode(bytes)).name;
  key = 'studyflow:' + who.toLowerCase();
  let old = {};
  try { old = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
  db = { subjects: [], plan: [], goals: [], tasks: [], notes: [], exams: [], focus: {}, look: 'Calm Academia', ...old };
  look(); render();
}
addEventListener('auth', start);
addEventListener('hashchange', render);
start();
