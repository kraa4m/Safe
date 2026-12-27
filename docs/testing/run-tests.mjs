// Usage (repo root, server running):
//   ADMIN_EMAIL=... ADMIN_PASSWORD=... node docs/testing/run-tests.mjs
// Use a development database only. Rewrites docs/testing/test-cases.md and docs/evidence/*.txt
import fs from 'node:fs';
const BASE = process.env.BASE || 'http://localhost:3000';
const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (same as .env).');
const run = Date.now().toString(36), PW = 'Password123', SPW = 'StaffTest12345';
const mail = tag => `${tag}.${run}@example.test`;
let log = [];
const cookies = r => r.headers.getSetCookie().map(c => c.split(';')[0]);
async function api(method, path, body, cookie = '', csrf = true) {
  const headers = { 'Content-Type': 'application/json', Cookie: cookie };
  if (csrf && !['GET', 'HEAD'].includes(method)) {
    const t = await fetch(BASE + '/api/csrf-token', { headers: { Cookie: cookie } });
    headers['X-CSRF-Token'] = (await t.json()).csrfToken;
    const visitor = cookies(t).find(c => c.startsWith('safe_visitor='));
    if (visitor) headers.Cookie = [cookie, visitor].filter(Boolean).join('; ');
  }
  const r = await fetch(BASE + path, { method, redirect: 'manual', headers,
    body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text(); let data = {}; try { data = JSON.parse(text); } catch {}
  log.push(`${method} ${path}${body ? ' ' + JSON.stringify(body).replace(/"password":"[^"]*"/, '"password":"***"') : ''}\n-> ${r.status} ${text.slice(0, 600)}`);
  return { status: r.status, data, cookie: cookies(r).find(c => c.startsWith('safe_session=')) || '' };
}
const must = (r, what) => { if (r.status >= 300) throw new Error(`Setup failed (${what}): ${r.status}`); return r; };
const register = (name, email, password = PW) => api('POST', '/api/auth/register', { name, email, password });
const login = (email, password) => api('POST', '/api/auth/login', { email, password });
const s1 = must(await register('Test Student One', mail('s1')), 'S1').cookie;
const s2 = must(await register('Test Student Two', mail('s2')), 'S2').cookie;
const admin = must(await login(ADMIN_EMAIL, ADMIN_PASSWORD), 'admin login').cookie;
const staff = {};
for (const role of ['guidance', 'gsu', 'mict', 'faculty']) {
  must(await api('POST', '/api/admin/stakeholders', { name: `Test ${role}`, email: mail(role), password: SPW, role }, admin), role);
  staff[role] = must(await login(mail(role), SPW), role).cookie;
}
const report = (o = {}, c = s1) => api('POST', '/api/feedback', { subject: 'Broken fan', message: 'Fan in Room 201 is broken', category: 'Facilities', ...o }, c);
const newId = async o => must(await report(o), 'report').data.feedback.id;

const cases = [];
const add = (title, category, pre, steps, expected, req, fn, def = '') =>
  cases.push({ id: 'TC-' + String(cases.length + 1).padStart(2, '0'), title, category, pre, steps, expected, req, fn, def });
const S = 'Logged in as S1 (student)';
const chk = (r, status, extra = true) => [r.status === status && extra, `Status ${r.status}` + (r.data.error ? `: ${r.data.error}` : '')];

// ---- field input matrix
const pad = (n, ch = 'a') => ch.repeat(n);
function field(name, req, pre, min, max, send, read, okStatus) {
  const rows = [['empty', '', false], ['one character', 'a', min <= 1], ['minimum', pad(min), true], ['maximum', pad(max), true],
    ['maximum + 1', pad(max + 1), false], ['with ñ', 'Niño Peña', true], ["O'Brien", "O'Brien", true], ['leading/trailing spaces', '  Ana Cruz  ', true]];
  const seen = new Set();
  for (const [label, value, ok] of rows) {
    if (seen.has(value)) continue; seen.add(value);
    const shown = value.length > 20 ? `"a" repeated ${value.length} times` : `"${value}"`;
    add(`${name}: ${label}`, ['empty'].includes(label) || /ñ|Brien|spaces/.test(label) ? (label === 'empty' ? 'Negative' : 'Functional') : 'Boundary',
      pre, `Send ${name} = ${shown}`, ok ? `Status ${okStatus}; value saved${value !== value.trim() ? ' without the outer spaces' : ' exactly as typed'}` : 'Status 400; nothing saved', req,
      async () => { const r = await send(value); if (!ok || r.status !== okStatus) return chk(r, ok ? okStatus : 400);
        const got = read(r); return [got === value.trim(), `Status ${r.status}; saved length ${got?.length}, ${got === value.trim() ? 'matches input' : 'differs from input'}`]; });
  }
}
let n = 0;
field('Sign-up name', 'FR-01', 'Logged out', 2, 100, v => register(v, mail('n' + n++)), r => r.data.user.name, 201);
field('Report subject', 'FR-02', S, 1, 100, v => report({ subject: v }), r => r.data.feedback.subject, 201);
field('Report message', 'FR-02', S, 1, 800, v => report({ message: v }), r => r.data.feedback.message, 201);
const cid = await newId();
field('Comment', 'FR-05', S + '; a public report exists', 1, 500, v => api('POST', `/api/feedback/${cid}/comments`, { message: v }, s2), r => r.data.comment.message, 201);
const prof = (o, c = s2) => api('PATCH', '/api/profile', { name: 'Test Student Two', email: mail('s2'), department: 'BSIT', ...o }, c);
field('Profile name', 'FR-06', 'Logged in as S2 (student)', 2, 100, v => prof({ name: v }), r => r.data.user.name, 200);
field('Profile department', 'FR-06', 'Logged in as S2 (student)', 1, 120, v => prof({ department: v }), r => r.data.user.department, 200);
let m = 0;
field('Staff account name', 'FR-07', 'Logged in as Admin', 2, 100, v => api('POST', '/api/admin/stakeholders', { name: v, email: mail('st' + m++), password: SPW, role: 'mict' }, admin), r => r.data.user.name, 201);

// ---- passwords and e-mail
for (const [len, ok] of [[0, false], [1, false], [7, false], [8, true], [128, true], [129, false]])
  add(`Sign-up password length ${len}`, 'Boundary', 'Logged out', `Register with a password of ${len} characters`, ok ? 'Status 201' : 'Status 400; no account created', 'FR-01',
    async () => chk(await register('Test User', mail('p' + len), pad(len)), ok ? 201 : 400));
for (const [len, ok] of [[11, false], [12, true], [128, true], [129, false]])
  add(`Staff password length ${len}`, 'Boundary', 'Logged in as Admin', `Create a staff account with a password of ${len} characters`, ok ? 'Status 201' : 'Status 400; no account created', 'FR-07',
    async () => chk(await api('POST', '/api/admin/stakeholders', { name: 'Test Staff', email: mail('sp' + len), password: pad(len), role: 'mict' }, admin), ok ? 201 : 400));
const longMail = len => { const tail = `.${run}@example.test`; return pad(len - tail.length) + tail; };
for (const [label, value, ok] of [['empty', '', false], ['one character', 'a', false], ['254 characters', longMail(254), true], ['255 characters', longMail(255), false], ['with outer spaces', `  ${mail('sp')}  `, true]])
  add(`Sign-up e-mail: ${label}`, ok ? 'Boundary' : 'Negative', 'Logged out', `Register with e-mail ${label}`, ok ? 'Status 201' : 'Status 400; no account created', 'FR-01',
    async () => chk(await register('Test User', value), ok ? 201 : 400));

// ---- behaviour
add('Valid log in', 'Functional', 'Account S1 exists', 'Log in as S1 with the correct password', 'Status 200; S1 is returned', 'FR-01',
  async () => chk(await login(mail('s1'), PW), 200));
add('Wrong password', 'Negative', 'Account S1 exists', 'Log in with password "Wrong1234"', 'Status 401; message "The email or password is incorrect."', 'FR-01',
  async () => { const r = await login(mail('s1'), 'Wrong1234'); return chk(r, 401, r.data.error === 'The email or password is incorrect.'); });
add('Duplicate e-mail', 'Negative', 'Account S1 exists', "Register again with S1's e-mail", 'Status 409; no second account', 'FR-01',
  async () => chk(await register('Test User', mail('s1')), 409));
add('Invalid category', 'Negative', S, 'Send category = "Parking"', 'Status 400; nothing saved', 'FR-02',
  async () => chk(await report({ category: 'Parking' }), 400));
add('Invalid urgency', 'Negative', S, 'Send urgency = "banana"', 'Status 400; nothing saved', 'FR-02',
  async () => chk(await report({ urgency: 'banana' }), 400), 'DEF-004');
add('Faculty category limit', 'Security', 'Logged in as Faculty', 'Submit a Facilities report', 'Status 403; nothing saved', 'FR-04',
  async () => chk(await report({}, staff.faculty), 403));
add('Anonymity kept when author comments', 'Security', 'S1 has an anonymous report; logged in as S2', '1. S1 comments "follow up" 2. S2 opens the comments', "Status 200; S1's name is not shown", 'FR-03',
  async () => { const id = await newId({ anonymous: true }); must(await api('POST', `/api/feedback/${id}/comments`, { message: 'follow up' }, s1), 'comment');
    const r = await api('GET', `/api/feedback/${id}/comments`, undefined, s2); const who = r.data.comments?.[0]?.authorName;
    return [r.status === 200 && who !== 'Test Student One', `Status ${r.status}; author shown as "${who}"`]; }, 'DEF-001');
add('Guidance page opens', 'Functional', 'Logged in as Guidance', 'Open /guidance.html (the page the log-in sends Guidance to)', 'Status 200', 'FR-04',
  async () => chk(await api('GET', '/guidance.html', undefined, staff.guidance), 200), 'DEF-002');
for (const [role, category, def] of [['gsu', 'Facilities', ''], ['gsu', 'Cafeteria & Dining', 'DEF-003'], ['gsu', 'Campus Safety', 'DEF-003'], ['mict', 'Technical Support', ''], ['guidance', 'Guidance & Personal', ''], ['admin', 'Academic', '']])
  add(`${role} updates ${category} status`, 'Functional', `Logged in as ${role}; a ${category} report exists`, 'Set the status to "In Progress"', 'Status 200; status saved', 'FR-04',
    async () => { const id = await newId({ category }); const base = { gsu: 'gsu', admin: 'admin' }[role] || 'stakeholder';
      return chk(await api('PATCH', `/api/${base}/feedback/${id}/status`, { status: 'In Progress' }, role === 'admin' ? admin : staff[role]), 200); }, def);
add('Upvote toggles off', 'Functional', S + '; a public report with 0 votes', 'Upvote it twice', 'Vote count is 0 after the second click', 'FR-05',
  async () => { const id = await newId(); await api('POST', `/api/feedback/${id}/vote`, undefined, s1);
    const r = await api('POST', `/api/feedback/${id}/vote`, undefined, s1); return [r.data.votes === 0, `Status ${r.status}; votes = ${r.data.votes}`]; });
for (const [who, cookie] of [['S2', s2], ['Admin', admin]])
  add(`${who} cannot read a confidential report`, 'Security', `S1 has a Guidance & Personal report; logged in as ${who}`, 'Open its comments by id', 'Status 404', 'NFR-01',
    async () => { const id = await newId({ category: 'Guidance & Personal' }); return chk(await api('GET', `/api/feedback/${id}/comments`, undefined, cookie), 404); });
add('Student cannot use the admin list', 'Security', S, 'Open /api/admin/feedback', 'Status 403', 'NFR-01',
  async () => chk(await api('GET', '/api/admin/feedback', undefined, s1), 403));
add('Malformed session cookie', 'Negative', 'Logged out', 'Send cookie safe_session=% to /api/auth/me', 'Status 200 with user null', 'NFR-02',
  async () => { const r = await api('GET', '/api/auth/me', undefined, 'safe_session=%'); return chk(r, 200, r.data.user === null); }, 'DEF-005');

// ---- run
const esc = s => s.replace(/\|/g, '\\|');
const rows = []; let fails = 0;
fs.mkdirSync('docs/evidence', { recursive: true });
for (const c of cases) {
  log = [];
  let ok, actual;
  try { [ok, actual] = await c.fn(); } catch (e) { ok = false; actual = e.message; }
  if (!ok) { fails++; console.log('FAIL', c.id, c.title, '|', actual, c.def || '(no defect yet: log one)'); }
  const file = `docs/evidence/${c.id}.txt`;
  fs.writeFileSync(file, `${c.id} ${c.title}\n${new Date().toISOString()}\n\n${log.join('\n\n')}\n`);
  rows.push([c.id, c.title, c.category, c.pre, c.steps, c.expected, c.req, /^(Report (subject|message)|Invalid (category|urgency))/.test(c.title) ? '1' : '—', actual, ok ? 'Pass' : `Fail → ${c.def || 'DEF-___'}`, file]);
}
// CSRF
{
  log = [];
  const r = await api('POST', '/api/feedback', { subject: 'x', message: 'x', category: 'Facilities' }, s1, false);
  if (r.status !== 403) fails++;
  fs.writeFileSync('docs/evidence/TC-90.txt', `TC-90 Missing CSRF token\n${new Date().toISOString()}\n\n${log.join('\n')}\n`);
  rows.push(['TC-90', 'Missing CSRF token', 'Security', S, 'Send a report without the X-CSRF-Token header', 'Status 403; nothing saved', 'NFR-01', '3', `Status ${r.status}`, r.status === 403 ? 'Pass' : 'Fail → DEF-___', 'docs/evidence/TC-90.txt']);
}
let manualNo = 0;
// manual cases: run these by hand in the browser
for (const [title, category, pre, steps, expected, req] of [
  ['Submit a report without a mouse', 'Accessibility', S, 'Using only Tab, Shift+Tab, Space and Enter, submit a Facilities report', 'Report is submitted and focus is visible on every control', 'NFR-03'],
  ['Log in without a mouse', 'Accessibility', 'Account S1 exists', 'Using only the keyboard, log in from /onboarding.html', 'Portal opens and focus is visible on every control', 'NFR-03'],
  ['Typed values kept after rejection', 'Negative', 'Logged out', 'Sign up with name "Test User", an e-mail already registered, password "Password123"', 'Error is shown and all typed values remain', 'FR-01']]) {
  const id = 'TC-' + String(cases.length + 1 + manualNo++).padStart(2, '0');
  rows.push([id, title, category, pre, steps, expected, req, '—', '', 'Not run', `docs/evidence/${id}.png`]);
}
const reqs = [['FR-01', 'Students register and log in', 'Must'], ['FR-02', 'Users submit feedback', 'Must'], ['FR-03', 'Anonymous reports hide the author', 'Must'],
  ['FR-04', 'Each office handles only its categories', 'Must'], ['FR-05', 'Users vote and comment', 'Should'], ['FR-06', 'Users edit their profile', 'Should'],
  ['FR-07', 'Admin creates staff accounts', 'Must'], ['NFR-01', 'Users see only what they are authorised for', 'Must'], ['NFR-02', 'Bad requests cause no server error', 'Should'], ['NFR-03', 'Main tasks work by keyboard', 'Should']];
let md = `# Test cases — CSPC S.A.F.E.\n\nRun: ${new Date().toISOString()} · ${BASE}\n\nRequirement IDs are provisional: replace them with the CI3 ids.\n\n## Traceability\n\n| Req. | Requirement | Priority | Test cases |\n|---|---|---|---|\n`;
for (const [id, t, p] of reqs) md += `| ${id} | ${t} | ${p} | ${rows.filter(r => r[6] === id).map(r => r[0]).join(', ')} |\n`;
md += `\n## Cases\n\n| ID | Title | Category | Precondition | Steps | Expected result | Req. | AI | Actual | Result | Evidence |\n|${'---|'.repeat(11)}\n`;
md += rows.map(r => '| ' + r.map(esc).join(' | ') + ' |').join('\n') + '\n\nPeer check (step 6): case ___ run cold by ___ on ___.\n';
fs.writeFileSync('docs/testing/test-cases.md', md);
console.log(`${cases.length + 1} automated cases: ${cases.length + 1 - fails} pass, ${fails} fail; ${manualNo} manual.`);
