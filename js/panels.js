import { esc, fmtDate, relTime, todayStr, STATUS, PERSON_STATUS, KIND, uid } from './core.js';
import {
  deptOf, personOf, projectOf, deptName, personName, visibleTasks, buckets,
  canEdit, canStatus, isLate, statusPill, kindChip, personDot, taskCard
} from './views.js';

export function personPanel(state, ses, id) {
  const p = personOf(state, id);
  if (!p) return `<div class="panel-head"><h2>مش موجود</h2><button class="panel-close" data-act="close">×</button></div>`;
  const d = deptOf(state, p.deptId);
  const ts = visibleTasks(state, ses).filter((t) => t.ownerId === p.id);
  const open = ts.filter((t) => t.status !== 'done');
  const editable = canEdit(ses) || (ses.role === 'team' && ses.personId === p.id);
  const st = PERSON_STATUS[p.status] || PERSON_STATUS.ready;

  return `<div class="panel-head">
    <div>${personDot(state, p.id, 40)}</div>
    <div>
      <h2>${esc(p.name)}</h2>
      <div class="sub">${esc(p.title)} · ${esc(d ? d.name : 'بدون قسم')}</div>
      <div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap">${kindChip(p)}<span class="chip"><span class="dot" style="background:${st.color}"></span> ${esc(st.label)}</span></div>
    </div>
    <button class="panel-close" data-act="close">×</button>
  </div>
  <div class="panel-body">
    ${p.note ? `<div class="card" style="border-color:#3a3222;background:#1d1a12"><div class="small">${esc(p.note)}</div></div>` : ''}

    <div class="section">
      <div class="section-title"><span>المسؤوليات</span><span class="line"></span></div>
      ${(p.responsibilities || []).length
        ? `<ul class="list">${p.responsibilities.map((r, i) => `<li><span class="idx">${i + 1}</span><span>${esc(r)}</span></li>`).join('')}</ul>`
        : '<div class="empty">مفيش مسؤوليات مسجلة</div>'}
    </div>

    <div class="section">
      <div class="section-title"><span>بيسلّم إيه ولمين</span><span class="line"></span></div>
      ${(p.deliverables || []).length
        ? `<ul class="list">${p.deliverables.map((x) => `<li><span class="idx">←</span><span>${esc(x.what)} <span class="muted2">لـ ${esc(x.to)}</span></span></li>`).join('')}</ul>`
        : '<div class="empty">مفيش تسليمات مسجلة</div>'}
    </div>

    <div class="section">
      <div class="section-title"><span>المهام الحالية (${open.length})</span><span class="line"></span></div>
      ${open.length ? open.map((t) => taskCard(state, t)).join('') : '<div class="empty">مفيش مهام مفتوحة</div>'}
      ${editable ? `<button class="btn sm" data-act="new-task" data-dept="${esc(p.deptId)}" data-owner="${esc(p.id)}" style="margin-top:6px">أضف مهمة لـ ${esc(p.name)}</button>` : ''}
    </div>

    <div class="section">
      <div class="section-title"><span>آخر تحديث</span><span class="line"></span></div>
      <div class="card">
        <div class="small">${esc((p.lastUpdate && p.lastUpdate.text) || 'مفيش تحديث')}</div>
        <div class="meta"><span>${esc(relTime(p.lastUpdate && p.lastUpdate.at))}</span></div>
      </div>
      ${editable ? `<form data-form="person-update" data-id="${esc(p.id)}">
        <label class="field"><span>تحديث جديد</span><textarea name="text" placeholder="إيه اللي اتعمل النهاردة"></textarea></label>
        <button class="btn primary sm" type="submit">احفظ التحديث</button>
      </form>` : ''}
    </div>

    ${editable ? `<div class="section">
      <div class="section-title"><span>حالة التوفر</span><span class="line"></span></div>
      <div class="pill-tabs">${Object.entries(PERSON_STATUS).map(([k, v]) =>
        `<button data-act="person-status" data-id="${esc(p.id)}" data-status="${k}" class="${p.status === k ? 'on' : ''}">${esc(v.label)}</button>`
      ).join('')}</div>
      <p class="hint">الحالة بتتظبط بالإيد. مفيش مصدر حقيقي بيقول إن الدور ده شغال دلوقتي.</p>
      ${canEdit(ses) ? `<div class="row" style="gap:6px;margin-top:8px">
        <button class="btn sm" data-act="edit-person" data-id="${esc(p.id)}">تعديل البيانات</button>
        <button class="btn sm danger" data-act="del-person" data-id="${esc(p.id)}">حذف</button>
      </div>` : ''}
    </div>` : ''}
  </div>`;
}

export function deptPanel(state, ses, id) {
  const d = deptOf(state, id);
  if (!d) return `<div class="panel-head"><h2>مش موجود</h2><button class="panel-close" data-act="close">×</button></div>`;
  const members = (state.people || []).filter((p) => p.deptId === d.id);
  const ts = visibleTasks(state, ses).filter((t) => t.deptId === d.id);
  const open = ts.filter((t) => t.status !== 'done');
  const late = open.filter(isLate);
  return `<div class="panel-head">
    <div><span class="avatar-dot" style="width:40px;height:40px;background:${esc(d.color)};font-size:16px">${esc(d.name.slice(0, 1))}</span></div>
    <div><h2>${esc(d.name)}</h2><div class="sub">${members.length} أفراد · ${open.length} مهام مفتوحة${late.length ? ` · ${late.length} متأخرة` : ''}</div></div>
    <button class="panel-close" data-act="close">×</button>
  </div>
  <div class="panel-body">
    <div class="section">
      <div class="section-title"><span>الأفراد</span><span class="line"></span></div>
      ${members.map((p) => {
        const st = PERSON_STATUS[p.status] || PERSON_STATUS.ready;
        return `<div class="card tap" data-act="person" data-id="${esc(p.id)}">
          <div class="row">${personDot(state, p.id, 32)}
            <div style="flex:1">
              <div class="bold small">${esc(p.name)}</div>
              <div class="tiny muted2">${esc(p.title)}</div>
            </div>
            <span class="chip"><span class="dot" style="background:${st.color}"></span> ${esc(st.label)}</span>
          </div>
        </div>`;
      }).join('') || '<div class="empty">مفيش أفراد في القسم ده</div>'}
    </div>
    <div class="section">
      <div class="section-title"><span>المهام المفتوحة</span><span class="line"></span></div>
      ${open.length ? open.map((t) => taskCard(state, t)).join('') : '<div class="empty">مفيش مهام مفتوحة</div>'}
      ${canEdit(ses) ? `<button class="btn sm" data-act="new-task" data-dept="${esc(d.id)}" style="margin-top:6px">أضف مهمة للقسم</button>` : ''}
    </div>
  </div>`;
}

export function taskPanel(state, ses, id) {
  const t = (state.tasks || []).find((x) => x.id === id);
  if (!t) return `<div class="panel-head"><h2>المهمة مش موجودة</h2><button class="panel-close" data-act="close">×</button></div>`;
  const pr = projectOf(state, t.project);
  const owner = personOf(state, t.ownerId);
  const d = deptOf(state, t.deptId);
  const editable = canEdit(ses);
  const mayStatus = canStatus(ses, t);
  return `<div class="panel-head">
    <div><h2>${esc(t.title)}</h2>
      <div class="sub">${esc(pr ? pr.name : 'بدون مشروع')}${t.demo ? ' · بيانات تجريبية' : ''}</div></div>
    <button class="panel-close" data-act="close">×</button>
  </div>
  <div class="panel-body">
    <div class="card">
      <dl class="kv">
        <dt>المسؤول</dt><dd>${esc(owner ? owner.name : 'غير مسند')}</dd>
        <dt>القسم</dt><dd>${esc(d ? d.name : 'بدون قسم')}</dd>
        <dt>الموعد</dt><dd>${esc(fmtDate(t.due))}${isLate(t) ? ' <span style="color:#ffb4ad">(متأخرة)</span>' : ''}</dd>
        <dt>الحالة</dt><dd>${statusPill(t)}</dd>
        <dt>المخرج المطلوب</dt><dd>${esc(t.output || 'غير محدد')}</dd>
      </dl>
    </div>

    ${mayStatus ? `<div class="section">
      <div class="section-title"><span>تغيير الحالة</span><span class="line"></span></div>
      <div class="pill-tabs">${Object.entries(STATUS).map(([k, v]) =>
        `<button data-act="task-status" data-id="${esc(t.id)}" data-status="${k}" class="${t.status === k ? 'on' : ''}">${esc(v.label)}</button>`
      ).join('')}</div>
    </div>` : ''}

    <div class="section">
      <div class="section-title"><span>سجل التسليم بين الأقسام</span><span class="line"></span></div>
      ${(t.handoffs || []).length ? t.handoffs.slice().reverse().map((h) => `<div class="handoff">
        <div class="arrow">←</div>
        <div style="flex:1">
          <div class="small"><b>${esc(personName(state, h.fromId))}</b> سلّم لـ <b>${esc(personName(state, h.toId))}</b></div>
          <div class="tiny muted">${esc(h.note || '')}</div>
          ${h.next ? `<div class="tiny muted2">الخطوة الجاية: ${esc(h.next)}</div>` : ''}
          <div class="tiny muted2">${esc(relTime(h.at))}</div>
        </div>
      </div>`).join('') : '<div class="empty">مفيش تسليم مسجل</div>'}
    </div>

    ${mayStatus ? `<div class="section">
      <div class="section-title"><span>تسليم لشخص تاني</span><span class="line"></span></div>
      <form data-form="handoff" data-id="${esc(t.id)}">
        <label class="field"><span>المكلّف الجديد</span>
          <select name="toId">${(state.people || []).filter((p) => p.kind !== 'advisor').map((p) =>
            `<option value="${esc(p.id)}" ${p.id === t.ownerId ? 'selected' : ''}>${esc(p.name)} · ${esc(deptName(state, p.deptId))}</option>`
          ).join('')}</select>
        </label>
        <label class="field"><span>إيه اللي اتسلّم</span><input type="text" name="note" placeholder="مثال: المسودة الفنية خلصت" required></label>
        <label class="field"><span>الخطوة الجاية</span><input type="text" name="next" placeholder="مثال: تحرير ومصطلحات"></label>
        <label class="field"><span>حالة المهمة بعد التسليم</span>
          <select name="status">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${k === 'review' ? 'selected' : ''}>${esc(v.label)}</option>`).join('')}</select>
        </label>
        <button class="btn primary sm" type="submit">سجّل التسليم</button>
      </form>
    </div>` : ''}

    ${editable ? `<div class="section">
      <div class="row" style="gap:6px">
        <button class="btn sm" data-act="edit-task" data-id="${esc(t.id)}">تعديل</button>
        <button class="btn sm danger" data-act="del-task" data-id="${esc(t.id)}">حذف</button>
      </div>
    </div>` : ''}
  </div>`;
}

export function todayPanel(state, ses) {
  const b = buckets(state, ses);
  const leads = (state.leads || []).filter((l) => l.nextDate && l.nextDate <= todayStr());
  const showLeads = state.company.showLeads !== false && ses.role !== 'client';
  const group = (title, list, color) => `<div class="section">
    <div class="section-title"><span style="color:${color}">${title} (${list.length})</span><span class="line"></span></div>
    ${list.length ? list.map((t) => taskCard(state, t)).join('') : '<div class="empty">مفيش</div>'}
  </div>`;
  return `<div class="panel-head">
    <div><h2>لوحة اليوم</h2><div class="sub">${esc(fmtDate(todayStr()))}</div></div>
    <button class="panel-close" data-act="close">×</button>
  </div>
  <div class="panel-body">
    ${group('متأخرة', b.late, '#ffb4ad')}
    ${group('مستحقة اليوم', b.today, '#ffd79a')}
    ${group('بانتظار المراجعة', b.review, '#cbbdf5')}
    ${showLeads ? `<div class="section">
      <div class="section-title"><span>متابعات عملاء مستحقة</span><span class="line"></span></div>
      ${leads.length ? leads.map((l) => `<div class="card">
        <div class="row between"><div class="bold small">${esc(l.org)}</div><span class="chip">${esc(l.stage)}</span></div>
        <div class="meta"><span>${esc(l.nextAction)}</span><span>·</span><span>${esc(fmtDate(l.nextDate))}</span></div>
      </div>`).join('') : '<div class="empty">مفيش متابعات مستحقة</div>'}
    </div>` : ''}
  </div>`;
}

export function teamPanel(state, ses) {
  const rows = (state.departments || []).map((d) => {
    const members = (state.people || []).filter((p) => p.deptId === d.id);
    if (!members.length) return '';
    return `<div class="section">
      <div class="section-title"><span style="color:${esc(d.color)}">${esc(d.name)}</span><span class="line"></span></div>
      ${members.map((p) => {
        const st = PERSON_STATUS[p.status] || PERSON_STATUS.ready;
        const open = (state.tasks || []).filter((t) => t.ownerId === p.id && t.status !== 'done').length;
        return `<div class="card tap" data-act="person" data-id="${esc(p.id)}">
          <div class="row">${personDot(state, p.id, 32)}
            <div style="flex:1"><div class="bold small">${esc(p.name)}</div><div class="tiny muted2">${esc(p.title)}</div></div>
            <div style="text-align:center"><span class="chip"><span class="dot" style="background:${st.color}"></span> ${esc(st.label)}</span>
            <div class="tiny muted2" style="margin-top:4px">${open} مهام</div></div>
          </div>
        </div>`;
      }).join('')}
    </div>`;
  }).join('');
  return `<div class="panel-head">
    <div><h2>الفريق</h2><div class="sub">${(state.people || []).length} أدوار في المقر</div></div>
    <button class="panel-close" data-act="close">×</button>
  </div>
  <div class="panel-body">${rows}
    <p class="hint">الأدوار دي معرّفة في مساحة العمل، والتطبيق بيسجل حالتها ومهامها. التشغيل الفعلي مش من هنا.</p>
  </div>`;
}

export function newTaskForm(state, ses, preset = {}) {
  const projects = state.projects || [];
  return `<div class="panel-head">
    <div><h2>مهمة جديدة</h2><div class="sub">المسؤول عن التسليم شخص واحد بس</div></div>
    <button class="panel-close" data-act="close">×</button>
  </div>
  <div class="panel-body">
    <form data-form="new-task">
      <label class="field"><span>عنوان المهمة</span><input type="text" name="title" required placeholder="مثال: مراجعة العرض قبل التقديم"></label>
      <label class="field"><span>المشروع</span>
        <select name="project">${projects.map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}</select>
      </label>
      <div class="grid2">
        <label class="field"><span>المسؤول</span>
          <select name="ownerId">${(state.people || []).filter((p) => p.kind !== 'advisor').map((p) =>
            `<option value="${esc(p.id)}" ${preset.owner === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>
        </label>
        <label class="field"><span>القسم</span>
          <select name="deptId">${(state.departments || []).map((d) =>
            `<option value="${esc(d.id)}" ${preset.dept === d.id ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select>
        </label>
      </div>
      <div class="grid2">
        <label class="field"><span>الموعد</span><input type="date" name="due" value="${esc(todayStr())}"></label>
        <label class="field"><span>الحالة</span>
          <select name="status">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}">${esc(v.label)}</option>`).join('')}</select>
        </label>
      </div>
      <label class="field"><span>المخرج المطلوب</span><input type="text" name="output" placeholder="مثال: نسخة نهائية PDF"></label>
      <button class="btn primary" type="submit">أضف المهمة</button>
    </form>
  </div>`;
}

export function editTaskForm(state, t) {
  return `<div class="panel-head">
    <div><h2>تعديل المهمة</h2><div class="sub">${esc(t.title)}</div></div>
    <button class="panel-close" data-act="close">×</button>
  </div>
  <div class="panel-body">
    <form data-form="edit-task" data-id="${esc(t.id)}">
      <label class="field"><span>العنوان</span><input type="text" name="title" value="${esc(t.title)}" required></label>
      <label class="field"><span>المشروع</span>
        <select name="project">${(state.projects || []).map((p) => `<option value="${esc(p.id)}" ${p.id === t.project ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>
      </label>
      <div class="grid2">
        <label class="field"><span>المسؤول</span>
          <select name="ownerId">${(state.people || []).filter((p) => p.kind !== 'advisor').map((p) =>
            `<option value="${esc(p.id)}" ${p.id === t.ownerId ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>
        </label>
        <label class="field"><span>القسم</span>
          <select name="deptId">${(state.departments || []).map((d) => `<option value="${esc(d.id)}" ${d.id === t.deptId ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select>
        </label>
      </div>
      <div class="grid2">
        <label class="field"><span>الموعد</span><input type="date" name="due" value="${esc(t.due || '')}"></label>
        <label class="field"><span>الحالة</span>
          <select name="status">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${k === t.status ? 'selected' : ''}>${esc(v.label)}</option>`).join('')}</select>
        </label>
      </div>
      <label class="field"><span>المخرج المطلوب</span><input type="text" name="output" value="${esc(t.output || '')}"></label>
      <button class="btn primary" type="submit">احفظ</button>
    </form>
  </div>`;
}
