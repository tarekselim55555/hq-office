import { CONFIG, store, session, auth, esc, todayStr, STATUS, PERSON_STATUS, KIND, uid, fmtDate, relTime } from './core.js?v=15';
import { seedState, day } from './seed.js?v=16';
import {
  deptOf, personOf, projectOf, deptName, personName, visibleTasks, canEdit, canStatus,
  renderTopbar, renderSaveChip, renderNav, render2D, kindChip
} from './views.js?v=16';
import { personPanel, deptPanel, taskPanel, todayPanel, teamPanel, newTaskForm, editTaskForm } from './panels.js?v=16';
import { settingsPanel, personForm, deptForm } from './settings.js?v=16';
import { createOffice } from './scene.js?v=16';

const panelEl = document.getElementById('panel');
const view2dEl = document.getElementById('view2d');
let office = null;
let current = null;

const EMPTY = { company: {}, departments: [], people: [], tasks: [], leads: [], projects: [], integrations: [] };
function S() { return store.state || EMPTY; }

function toast(msg, isErr) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.className = 'on' + (isErr ? ' err' : '');
  clearTimeout(t._h);
  t._h = setTimeout(() => { t.className = ''; }, 2600);
}

function setView(v) {
  if (!store.state) { session.view = v; return; }
  session.view = v;
  session.save();
  const is3d = v === '3d';
  document.getElementById('scene').style.display = is3d ? 'block' : 'none';
  document.getElementById('map-mini').style.display = is3d ? '' : 'none';
  document.getElementById('quicknav').style.display = is3d ? '' : 'none';
  view2dEl.hidden = is3d;
  const hint = document.querySelector('.stage-hint');
  if (hint) hint.style.display = is3d ? '' : 'none';
  renderTopbar(S(), session);
  if (is3d) {
    if (office) office.resize();
  } else {
    render2D(S(), session);
  }
}

function openPanel(html, ref) {
  panelEl.innerHTML = html;
  panelEl.hidden = false;
  panelEl.querySelector('.panel-body') && (panelEl.querySelector('.panel-body').scrollTop = 0);
  current = ref || null;
}

function closePanel() {
  panelEl.hidden = true;
  panelEl.innerHTML = '';
  current = null;
  if (office) office.setSelected(null);
}

function open(kind, id) {
  const st = S();
  if (kind === 'person') {
    if (office) office.setSelected(id);
    openPanel(personPanel(st, session, id), { kind, id });
  } else if (kind === 'dept') {
    if (office) office.setSelected(null);
    openPanel(deptPanel(st, session, id), { kind, id });
  } else if (kind === 'task') {
    openPanel(taskPanel(st, session, id), { kind, id });
  } else if (kind === 'today') {
    openPanel(todayPanel(st, session), { kind, id });
  } else if (kind === 'team') {
    openPanel(teamPanel(st, session), { kind, id });
  } else if (kind === 'settings') {
    openPanel(settingsPanel(st, session), { kind, id });
  } else if (kind === 'new-task') {
    openPanel(newTaskForm(st, session, id || {}), { kind, id });
  }
}

function refreshCurrent() {
  if (!current) return;
  if (current.kind === 'person' && !personOf(S(), current.id)) return closePanel();
  open(current.kind, current.id);
}

function rerenderAll() {
  if (!store.state) return;
  renderTopbar(S(), session);
  renderNav(S(), session, go);
  if (session.view === '2d') render2D(S(), session);
  if (office) office.build(S());
  refreshCurrent();
  document.title = (S().company.name || 'المقر') + ' · المقر الافتراضي';
}

function go(id) {
  if (!id) return;
  if (id === 'today') { open('today'); return; }
  if (id === 'meeting') { if (office) office.focusZone('meeting'); return; }
  if (id === 'reception') { if (office) office.focusZone('reception'); return; }
  const dep = deptOf(S(), id);
  if (dep) {
    if (office) office.focusZone(id);
    open('dept', id);
  }
}

/* ---------- mutations ---------- */
function mutate(fn, msg) {
  fn(S());
  store.touch();
  rerenderAll();
  if (msg) toast(msg);
}

function handleAct(act, el) {
  const id = el.dataset.id;
  const st = S();
  switch (act) {
    case 'close': return closePanel();
    case 'person': return open('person', id);
    case 'dept': return open('dept', id);
    case 'task': return open('task', id);
    case 'today': return open('today');
    case 'team': return open('team');
    case 'settings': return open('settings');
    case 'new-task': return open('new-task', { dept: el.dataset.dept, owner: el.dataset.owner });
    case 'edit-task': {
      const t = (st.tasks || []).find((x) => x.id === id);
      if (t) openPanel(editTaskForm(st, t), { kind: 'task', id });
      return;
    }
    case 'del-task': {
      if (!confirm('تحذف المهمة دي؟')) return;
      mutate((s) => { s.tasks = s.tasks.filter((x) => x.id !== id); }, 'المهمة اتحذفت');
      closePanel();
      return;
    }
    case 'task-status': {
      const status = el.dataset.status;
      mutate((s) => {
        const t = s.tasks.find((x) => x.id === id);
        if (!t) return;
        const old = t.status;
        t.status = status;
        t.updatedAt = new Date().toISOString();
        if (old !== status) {
          t.handoffs = t.handoffs || [];
          t.handoffs.push({
            at: new Date().toISOString(), fromId: t.ownerId, toId: t.ownerId,
            note: `تغيير الحالة من "${STATUS[old].label}" لـ "${STATUS[status].label}"`,
            next: status === 'review' ? 'مراجعة المالك' : status === 'done' ? 'خلاص' : ''
          });
        }
      }, 'الحالة اتحدثت');
      return;
    }
    case 'person-status': {
      const status = el.dataset.status;
      mutate((s) => {
        const p = s.people.find((x) => x.id === id);
        if (p) p.status = status;
      }, 'حالة التوفر اتحدثت');
      return;
    }
    case 'edit-person': {
      const p = personOf(st, id);
      if (p) openPanel(personForm(st, p), { kind: 'person', id });
      return;
    }
    case 'del-person': {
      if (!confirm('تحذف العضو ده؟ مهامه هتفضل موجودة بدون مسؤول.')) return;
      mutate((s) => {
        s.people = s.people.filter((x) => x.id !== id);
        s.tasks.forEach((t) => { if (t.ownerId === id) t.ownerId = ''; });
      }, 'العضو اتحذف');
      closePanel();
      return;
    }
    case 'edit-dept': {
      const d = deptOf(st, id);
      if (d) openPanel(deptForm(st, d), { kind: 'dept', id });
      return;
    }
    case 'del-dept': {
      if (!confirm('تحذف القسم ده؟')) return;
      mutate((s) => { s.departments = s.departments.filter((x) => x.id !== id); }, 'القسم اتحذف');
      closePanel();
      return;
    }
    case 'clear-demo': {
      if (!confirm('تشيل كل البيانات التجريبية؟')) return;
      mutate((s) => {
        s.tasks = (s.tasks || []).filter((t) => !t.demo);
        s.leads = (s.leads || []).filter((l) => !l.demo);
        s.projects = (s.projects || []).filter((p) => !p.demo);
        s.meta = s.meta || {};
        s.meta.seeded = false;
      }, 'البيانات التجريبية اتشالت');
      return;
    }
    case 'reset-all': {
      if (!confirm('ترجع المقر لأصله؟ كل التعديلات هتضيع.')) return;
      mutate((s) => {
        const fresh = seedState();
        Object.keys(s).forEach((k) => { delete s[k]; });
        Object.assign(s, fresh);
      }, 'المقر رجع لأصله');
      closePanel();
      return;
    }
    default: return;
  }
}

/* ---------- forms ---------- */
function handleSubmit(form) {
  const kind = form.dataset.form;
  const id = form.dataset.id;
  const fd = new FormData(form);
  const val = (k) => (fd.get(k) || '').toString().trim();
  const lines = (k) => val(k).split('\n').map((x) => x.trim()).filter(Boolean);

  if (kind === 'company') {
    mutate((s) => {
      s.company = s.company || {};
      s.company.name = val('name') || 'الشركة';
      s.company.tagline = val('tagline');
      s.company.ownerName = val('ownerName');
      s.company.goals = [val('goal0'), val('goal1'), val('goal2')];
      s.company.layout = val('layout') || 'grid';
      s.company.showLeads = !!fd.get('showLeads');
    }, 'بيانات الشركة اتحفظت');
    return;
  }

  if (kind === 'add-dept') {
    mutate((s) => {
      s.departments = s.departments || [];
      s.departments.push({ id: uid('dep'), name: val('name'), color: val('color') || '#4a8fe0' });
    }, 'القسم اتضاف');
    return;
  }

  if (kind === 'save-dept') {
    mutate((s) => {
      const d = s.departments.find((x) => x.id === id);
      if (d) { d.name = val('name'); d.color = val('color'); }
    }, 'القسم اتحفظ');
    open('dept', id);
    return;
  }

  if (kind === 'add-person' || kind === 'save-person') {
    const deliverables = lines('deliverables').map((ln) => {
      const [what, to] = ln.split('|');
      return { what: (what || '').trim(), to: (to || '').trim() };
    }).filter((d) => d.what);
    const payload = {
      name: val('name'), title: val('title'), deptId: val('deptId'),
      kind: val('kind') || 'agent', status: val('status') || 'ready',
      responsibilities: lines('responsibilities'), deliverables,
      note: val('note')
    };
    if (kind === 'add-person') {
      const newId = uid('p');
      mutate((s) => {
        s.people = s.people || [];
        s.people.push({ id: newId, ...payload, lastUpdate: { text: 'اتضاف للمقر', at: new Date().toISOString() } });
      }, 'العضو اتضاف');
      open('person', newId);
    } else {
      mutate((s) => {
        const p = s.people.find((x) => x.id === id);
        if (p) Object.assign(p, payload);
      }, 'بيانات العضو اتحفظت');
      open('person', id);
    }
    return;
  }

  if (kind === 'person-update') {
    mutate((s) => {
      const p = s.people.find((x) => x.id === id);
      if (p) p.lastUpdate = { text: val('text'), at: new Date().toISOString() };
    }, 'التحديث اتسجل');
    return;
  }

  if (kind === 'new-task') {
    const t = {
      id: uid('t'), title: val('title'), project: val('project'), ownerId: val('ownerId'),
      deptId: val('deptId'), due: val('due'), status: val('status') || 'new',
      output: val('output'), demo: false,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), handoffs: []
    };
    mutate((s) => { s.tasks = s.tasks || []; s.tasks.push(t); }, 'المهمة اتضافت');
    open('task', t.id);
    return;
  }

  if (kind === 'edit-task') {
    mutate((s) => {
      const t = s.tasks.find((x) => x.id === id);
      if (!t) return;
      const before = t.ownerId;
      Object.assign(t, {
        title: val('title'), project: val('project'), ownerId: val('ownerId'),
        deptId: val('deptId'), due: val('due'), status: val('status'), output: val('output'),
        updatedAt: new Date().toISOString()
      });
      if (before !== t.ownerId) {
        t.handoffs = t.handoffs || [];
        t.handoffs.push({
          at: new Date().toISOString(), fromId: before, toId: t.ownerId,
          note: 'تغيير المسؤول من شاشة التعديل', next: ''
        });
      }
    }, 'المهمة اتعدلت');
    open('task', id);
    return;
  }

  if (kind === 'handoff') {
    mutate((s) => {
      const t = s.tasks.find((x) => x.id === id);
      if (!t) return;
      const from = t.ownerId;
      t.handoffs = t.handoffs || [];
      t.handoffs.push({
        at: new Date().toISOString(), fromId: from, toId: val('toId'),
        note: val('note'), next: val('next')
      });
      t.ownerId = val('toId');
      const nd = personOf(s, t.ownerId);
      if (nd) t.deptId = nd.deptId;
      t.status = val('status') || t.status;
      t.updatedAt = new Date().toISOString();
    }, 'التسليم اتسجل');
    open('task', id);
    return;
  }
}

/* ---------- wiring ---------- */
document.addEventListener('click', (e) => {
  const goEl = e.target.closest('[data-go]');
  if (goEl) { go(goEl.dataset.go); return; }
  const actEl = e.target.closest('[data-act]');
  if (actEl && panelEl.contains(actEl) || (actEl && view2dEl.contains(actEl))) {
    e.preventDefault();
    handleAct(actEl.dataset.act, actEl);
  }
});

panelEl.addEventListener('submit', (e) => {
  e.preventDefault();
  handleSubmit(e.target);
});

view2dEl.addEventListener('go', (e) => go(e.detail));

document.getElementById('btnToday').addEventListener('click', () => open('today'));
document.getElementById('btnTeam').addEventListener('click', () => open('team'));
document.getElementById('btnSettings').addEventListener('click', () => open('settings'));
document.getElementById('btnView').addEventListener('click', () => setView(session.view === '3d' ? '2d' : '3d'));
document.getElementById('roleSel').addEventListener('change', (e) => {
  session.role = e.target.value;
  if (session.role === 'team' && !session.personId) session.personId = 'selim';
  if (session.role === 'client' && !session.projectId) {
    const p = (S().projects || [])[0];
    session.projectId = p ? p.id : null;
  }
  session.save();
  closePanel();
  rerenderAll();
  if (session.role === 'client' && !session.projectId) toast('مفيش مشاريع مسجلة للعميل', true);
  else toast(`العرض بقى بدور: ${session.role === 'owner' ? 'المالك' : session.role === 'team' ? 'فريق' : 'عميل'}`);
});

/* ---------- حساب المالك ---------- */
function authButtonLabel() {
  const b = document.querySelector('#btnAuth span');
  if (b) b.textContent = auth.signedIn ? 'الحساب' : 'دخول';
}

function authPanel() {
  if (auth.signedIn) {
    return `<div class="panel-head">
      <div><h2>الحساب</h2><div class="sub">${esc(auth.who || '')}</div></div>
      <button class="panel-close" data-act="close">×</button>
    </div>
    <div class="panel-body">
      <div class="card"><div class="small">إنت داخل كمالك. أي تعديل بيتحفظ على السيرفر فورًا.</div></div>
      <button class="btn" id="btnSignOut" style="margin-top:10px">تسجيل الخروج</button>
    </div>`;
  }
  return `<div class="panel-head">
    <div><h2>تسجيل الدخول</h2><div class="sub">للمالك فقط</div></div>
    <button class="panel-close" data-act="close">×</button>
  </div>
  <div class="panel-body">
    <div class="card"><div class="small">المكتب مقروء للزوار. التعديل والحفظ محتاج تسجيل دخول المالك. هنبعتلك رابط على إيميلك، تدوس عليه وترجع هنا.</div></div>
    <form data-form="send-link" style="margin-top:10px">
      <label class="field"><span>الإيميل</span><input type="email" name="email" value="${esc(auth.who || '')}" required autocomplete="email"></label>
      <button class="btn primary" type="submit" style="margin-top:8px">ابعت رابط الدخول</button>
    </form>
  </div>`;
}

function openAuth() { openPanel(authPanel(), { kind: 'auth', id: 'auth' }); authButtonLabel(); }

document.getElementById('btnAuth').addEventListener('click', openAuth);

document.addEventListener('click', async (e) => {
  const out = e.target.closest('#btnSignOut');
  if (!out) return;
  await auth.signOut();
  toast('خرجت من الحساب');
  authButtonLabel();
  renderSaveChip(store.mode, false, false);
  closePanel();
});

document.addEventListener('submit', async (e) => {
  const form = e.target.closest('form[data-form="send-link"]');
  if (!form) return;
  e.preventDefault();
  const email = (form.querySelector('input[name="email"]') || {}).value || '';
  const btn = form.querySelector('button');
  if (btn) { btn.disabled = true; btn.textContent = 'بنبعت...'; }
  try {
    await auth.sendLink(email.trim());
    openPanel(`<div class="panel-head"><div><h2>شوف إيميلك</h2><div class="sub">${esc(email.trim())}</div></div><button class="panel-close" data-act="close">×</button></div>
      <div class="panel-body"><div class="card"><div class="small">بعتنالك رابط دخول. افتحه من نفس الجهاز وهترجع هنا داخلة تلقائيًا.</div></div></div>`, { kind: 'auth', id: 'auth' });
  } catch (err) {
    toast('مش قادر أبعت الرابط: ' + err.message, true);
    if (btn) { btn.disabled = false; btn.textContent = 'ابعت رابط الدخول'; }
  }
});

function updateDemoBar() {
  const bar = document.getElementById('demoBar');
  if (!bar) return;
  bar.hidden = store.mode !== 'demo';
}

async function reloadOffice() {
  await store.load(seedState);
  store.denied = false;
  updateDemoBar();
  rerenderAll();
  toast(store.mode === 'cloud' ? 'داخل على مكتب الشركة الحقيقي' : 'دي النسخة التجريبية');
}

const demoBtn = document.getElementById('demoSignIn');
if (demoBtn) demoBtn.addEventListener('click', openAuth);

auth.on(() => {
  authButtonLabel();
  renderSaveChip(store.mode, store.dirty, store.denied && !auth.signedIn);
  if (auth.signedIn || store.mode === 'cloud') reloadOffice();
});

/* ---------- boot ---------- */
async function boot() {
  session.load();
  await auth.fromUrl();
  if (!auth.signedIn && auth.refresh) await auth.refreshSession();
  const state = await store.load(seedState);
  authButtonLabel();
  updateDemoBar();
  renderSaveChip(store.mode, false, store.denied && !auth.signedIn);
  try {
    office = createOffice(document.getElementById('scene'), {
      onPick: (type, id) => {
        if (!type) return closePanel();
        if (type === 'person') return open('person', id);
        if (type === 'dept') return open('dept', id);
        if (type === 'reception') return open('person', 'instinct');
        if (type === 'meeting') return open('dept', (S().departments[0] || {}).id);
        if (type === 'today') return open('today');
      },
      onHover: (id) => { /* cursor handled in scene */ }
    });
    office.build(state);
  } catch (err) {
    session.view = '2d';
    toast('متصفحك مش بيدعم العرض ثلاثي الأبعاد، فتحنا العرض 2D', true);
  }
  setView(session.view === '3d' && office ? '3d' : '2d');
  rerenderAll();
  store.on((evt) => {
    if (evt === 'saving') renderSaveChip(store.mode, true, store.denied && !auth.signedIn);
    if (evt === 'saved') {
      renderSaveChip(store.mode, false, store.denied && !auth.signedIn);
      if (store.denied && !auth.signedIn) toast('التعديل مش بيتحفظ على السيرفر. سجّل دخول المالك.', true);
    }
    if (evt === 'remote') { rerenderAll(); toast('فيه تحديث من جهاز تاني'); }
  });
  setInterval(() => {
    if (document.visibilityState === 'visible' && !current) store.pull();
  }, 45000);
  window.addEventListener('beforeunload', () => { if (store.dirty) store.saveNow(); });
}

boot();
