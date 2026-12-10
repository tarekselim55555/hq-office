import { esc, fmtDate, todayStr, STATUS, PERSON_STATUS, KIND } from './core.js';

export function deptOf(state, id) { return (state.departments || []).find((d) => d.id === id); }
export function personOf(state, id) { return (state.people || []).find((p) => p.id === id); }
export function projectOf(state, id) { return (state.projects || []).find((p) => p.id === id); }
export function deptName(state, id) { const d = deptOf(state, id); return d ? d.name : 'بدون قسم'; }
export function personName(state, id) { const p = personOf(state, id); return p ? p.name : 'غير مسند'; }

export function isLate(t) {
  return t.status !== 'done' && t.due && t.due < todayStr();
}

export function visibleTasks(state, ses) {
  const all = (state.tasks || []).slice();
  if (ses.role === 'owner') return all;
  if (ses.role === 'team') {
    const me = personOf(state, ses.personId);
    if (!me) return [];
    return all.filter((t) => t.ownerId === me.id || t.deptId === me.deptId);
  }
  if (ses.role === 'client') {
    return all.filter((t) => t.project === ses.projectId);
  }
  return all;
}

export function canEdit(ses) { return ses.role === 'owner'; }
export function canStatus(ses, t) {
  if (ses.role === 'owner') return true;
  if (ses.role === 'team') return t.ownerId === ses.personId;
  return false;
}

export function buckets(state, ses) {
  const ts = visibleTasks(state, ses).filter((t) => t.status !== 'done');
  const today = todayStr();
  return {
    late: ts.filter((t) => t.due && t.due < today),
    today: ts.filter((t) => t.due === today),
    review: ts.filter((t) => t.status === 'review'),
    open: ts
  };
}

export function statusPill(t) {
  const s = STATUS[t.status] || STATUS.new;
  const late = isLate(t);
  return `<span class="status-pill ${late ? 'st-late' : s.cls}">${late ? 'متأخرة' : s.label}</span>`;
}

export function kindChip(p) {
  const k = KIND[p.kind] || KIND.agent;
  return `<span class="chip ${k.cls}">${k.label}</span>`;
}

export function personDot(state, id, size = 26) {
  const p = personOf(state, id);
  const d = p ? deptOf(state, p.deptId) : null;
  const color = d ? d.color : '#59677d';
  const initials = p ? p.name.slice(0, 1) : '؟';
  return `<span class="avatar-dot" style="width:${size}px;height:${size}px;background:${color};font-size:${Math.round(size * 0.42)}px">${esc(initials)}</span>`;
}

export function taskCard(state, t, compact) {
  const p = personOf(state, t.ownerId);
  const pr = projectOf(state, t.project);
  return `<div class="card tap" data-act="task" data-id="${esc(t.id)}">
    <div class="row between">
      <div class="task-title">${esc(t.title)}</div>
      ${statusPill(t)}
    </div>
    <div class="meta">
      <span>${esc(pr ? pr.name : 'بدون مشروع')}</span>
      <span>·</span>
      <span>${esc(p ? p.name : 'غير مسند')}</span>
      <span>·</span>
      <span>${esc(fmtDate(t.due))}</span>
    </div>
  </div>`;
}

/* ---------- top bar ---------- */
export function renderTopbar(state, ses) {
  const c = state.company || {};
  const nameEl = document.getElementById('brandName');
  const subEl = document.getElementById('brandSub');
  if (nameEl) nameEl.textContent = c.name || 'المقر';
  if (subEl) subEl.textContent = c.tagline || 'مقر افتراضي للفريق';
  const st = document.getElementById('btnSettings');
  if (st) st.hidden = !canEdit(ses);
  const sel = document.getElementById('roleSel');
  if (sel && sel.value !== ses.role) sel.value = ses.role;
  const vl = document.getElementById('viewLbl');
  if (vl) vl.textContent = ses.view === '3d' ? 'عرض 2D' : 'دخول المكتب 3D';
}

export function renderSaveChip(mode, dirty, denied) {
  const el = document.getElementById('saveState');
  if (!el) return;
  if (mode === 'loading') {
    el.innerHTML = '<span class="dot" style="background:#6b7c96"></span> جاري التحميل';
    return;
  }
  if (dirty) {
    el.innerHTML = '<span class="dot" style="background:#e0a33e"></span> جاري الحفظ';
    return;
  }
  if (mode === 'demo') {
    el.innerHTML = '<span class="dot" style="background:#8b7be8"></span> نسخة تجريبية';
    return;
  }
  if (denied) {
    el.innerHTML = '<span class="dot" style="background:#e0563e"></span> التعديل متاح بعد تسجيل الدخول';
    return;
  }
  if (mode === 'cloud') {
    el.innerHTML = '<span class="dot" style="background:#48b978"></span> محفوظ على السيرفر';
  } else {
    el.innerHTML = '<span class="dot" style="background:#e0a33e"></span> محفوظ على الجهاز بس';
  }
}

/* ---------- quick nav + mini map ---------- */
export function renderNav(state, ses, onGo) {
  const nav = document.getElementById('quicknav');
  const map = document.getElementById('mapGrid');
  if (!nav || !map) return;
  const ts = visibleTasks(state, ses);
  const items = [
    { id: 'reception', label: 'الاستقبال' },
    ...(state.departments || []).map((d) => ({
      id: d.id,
      label: d.name,
      count: ts.filter((t) => t.deptId === d.id && t.status !== 'done').length
    })),
    { id: 'meeting', label: 'غرفة الاجتماعات' },
    { id: 'today', label: 'لوحة اليوم' }
  ];
  nav.innerHTML = items.map((i) =>
    `<button class="nav-chip" data-go="${esc(i.id)}">${esc(i.label)}${i.count ? ` <span class="count">${i.count}</span>` : ''}</button>`
  ).join('');
  map.innerHTML = items.map((i) =>
    `<div class="map-cell ${i.id === 'meeting' ? 'meeting' : ''} ${i.id === 'reception' ? 'reception' : ''}" data-go="${esc(i.id)}">${esc(i.label)}</div>`
  ).join('');
  nav.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => onGo(b.dataset.go)));
  map.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => onGo(b.dataset.go)));
}

/* ---------- 2D view ---------- */
export function render2D(state, ses) {
  const el = document.getElementById('view2d');
  if (!el) return;
  const ts = visibleTasks(state, ses);
  const b = buckets(state, ses);
  const showLeads = (state.company.showLeads !== false) && ses.role !== 'client';

  const deptCards = (state.departments || []).map((d) => {
    const members = (state.people || []).filter((p) => p.deptId === d.id);
    const open = ts.filter((t) => t.deptId === d.id && t.status !== 'done').length;
    const late = ts.filter((t) => t.deptId === d.id && isLate(t)).length;
    return `<button class="dept-card" data-go="${esc(d.id)}">
      <span class="bar" style="background:${esc(d.color)}"></span>
      <div class="name">${esc(d.name)}</div>
      <div class="members">${members.length ? members.map((m) => esc(m.name)).join('، ') : 'بدون أفراد'}</div>
      <div class="stats"><span>${open} مفتوحة</span>${late ? `<span style="color:#ffb4ad">${late} متأخرة</span>` : ''}</div>
    </button>`;
  }).join('');

  const cols = ['new', 'prog', 'review', 'done'].map((st) => {
    const list = ts.filter((t) => t.status === st);
    return `<div>
      <div class="col-head"><span>${STATUS[st].label}</span><span>${list.length}</span></div>
      <div class="col-body">${list.length ? list.map((t) => `<div class="tcard" data-act="task" data-id="${esc(t.id)}">
        <div class="t">${esc(t.title)}</div>
        <div class="m">${esc(personName(state, t.ownerId))} · ${esc(fmtDate(t.due))}${isLate(t) ? ' · متأخرة' : ''}</div>
      </div>`).join('') : '<div class="empty">فاضي</div>'}</div>
    </div>`;
  }).join('');

  const leads = showLeads ? `<div class="section">
      <div class="section-title"><span>سجل العملاء المحتملين</span><span class="line"></span></div>
      ${(state.leads || []).map((l) => `<div class="card">
        <div class="row between"><div class="bold small">${esc(l.org)}</div><span class="chip">${esc(l.stage)}</span></div>
        <div class="meta"><span>آخر تواصل ${esc(fmtDate(l.lastContact))}</span><span>·</span><span>${esc(l.nextAction)}</span><span>·</span><span>${esc(fmtDate(l.nextDate))}</span></div>
      </div>`).join('') || '<div class="empty">لا يوجد</div>'}
    </div>` : '';

  el.innerHTML = `
    <div class="section">
      <div class="section-title"><span>لوحة اليوم</span><span class="line"></span></div>
      <div class="dept-grid">
        <div class="dept-card"><div class="name" style="color:#ffb4ad">${b.late.length} متأخرة</div><div class="members">مستنية قرار أو تنفيذ</div></div>
        <div class="dept-card"><div class="name" style="color:#ffd79a">${b.today.length} مستحقة اليوم</div><div class="members">مطلوب خلاصها النهاردة</div></div>
        <div class="dept-card"><div class="name" style="color:#cbbdf5">${b.review.length} بانتظار مراجعة</div><div class="members">محتاجة قرار المالك</div></div>
      </div>
    </div>
    <div class="section">
      <div class="section-title"><span>الأقسام</span><span class="line"></span></div>
      <div class="dept-grid">${deptCards}</div>
    </div>
    <div class="section">
      <div class="section-title"><span>المهام</span><span class="line"></span></div>
      <div class="board-cols">${cols}</div>
    </div>
    ${leads}
    <p class="hint">ده العرض ثنائي الأبعاد، فيه نفس الشغل. تقدر ترجع للمكتب ثلاثي الأبعاد من الزر فوق.</p>
  `;
  el.querySelectorAll('[data-go]').forEach((btn) => btn.addEventListener('click', () => {
    const ev = new CustomEvent('go', { detail: btn.dataset.go, bubbles: true });
    el.dispatchEvent(ev);
  }));
}
