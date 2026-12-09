import { esc, KIND, PERSON_STATUS } from './core.js';
import { personDot, deptName, personOf } from './views.js';

export function settingsPanel(state, ses) {
  const c = state.company || {};
  const goals = c.goals || ['', '', ''];
  const people = state.people || [];
  return `<div class="panel-head">
    <div><h2>الإعدادات</h2><div class="sub">المالك بس يقدر يعدل هنا</div></div>
    <button class="panel-close" data-act="close">×</button>
  </div>
  <div class="panel-body">

    <div class="section">
      <div class="section-title"><span>بيانات الشركة</span><span class="line"></span></div>
      <form data-form="company">
        <label class="field"><span>اسم الشركة (الاسم لسه مؤقت)</span><input type="text" name="name" value="${esc(c.name || '')}" placeholder="اسم الشركة"></label>
        <label class="field"><span>المجال والخدمات</span><textarea name="tagline">${esc(c.tagline || '')}</textarea></label>
        <label class="field"><span>صاحب القرار</span><input type="text" name="ownerName" value="${esc(c.ownerName || '')}"></label>
        <label class="field"><span>الهدف 1</span><input type="text" name="goal0" value="${esc(goals[0] || '')}"></label>
        <label class="field"><span>الهدف 2</span><input type="text" name="goal1" value="${esc(goals[1] || '')}"></label>
        <label class="field"><span>الهدف 3</span><input type="text" name="goal2" value="${esc(goals[2] || '')}"></label>
        <label class="field"><span>شكل المقر</span>
          <select name="layout">
            <option value="grid" ${c.layout === 'grid' ? 'selected' : ''}>شبكة (صفين)</option>
            <option value="rows" ${c.layout === 'rows' ? 'selected' : ''}>صف واحد</option>
            <option value="ring" ${c.layout === 'ring' ? 'selected' : ''}>دائري</option>
          </select>
        </label>
        <label class="field row" style="gap:8px"><input type="checkbox" name="showLeads" style="width:auto" ${c.showLeads !== false ? 'checked' : ''}><span style="margin:0">اعرض سجل العملاء المحتملين</span></label>
        <button class="btn primary sm" type="submit">احفظ بيانات الشركة</button>
      </form>
    </div>

    <div class="section">
      <div class="section-title"><span>الأقسام (${(state.departments || []).length})</span><span class="line"></span></div>
      ${(state.departments || []).map((d) => `<div class="card">
        <div class="row between">
          <div class="row"><span class="dot" style="background:${esc(d.color)};width:10px;height:10px"></span><span class="small bold">${esc(d.name)}</span></div>
          <div class="row" style="gap:4px">
            <button class="btn sm" data-act="edit-dept" data-id="${esc(d.id)}">تعديل</button>
            <button class="btn sm danger" data-act="del-dept" data-id="${esc(d.id)}">حذف</button>
          </div>
        </div>
      </div>`).join('')}
      <form data-form="add-dept" class="card">
        <div class="grid2">
          <label class="field" style="margin:0"><span>اسم القسم</span><input type="text" name="name" placeholder="مثال: البحث والتقييم" required></label>
          <label class="field" style="margin:0"><span>اللون</span><input type="text" name="color" value="#4a8fe0" placeholder="#4a8fe0"></label>
        </div>
        <button class="btn sm" type="submit" style="margin-top:8px">أضف قسم</button>
      </form>
    </div>

    <div class="section">
      <div class="section-title"><span>الفريق (${people.length})</span><span class="line"></span></div>
      ${people.map((p) => `<div class="card">
        <div class="row">
          ${personDot(state, p.id, 28)}
          <div style="flex:1"><div class="small bold">${esc(p.name)}</div>
            <div class="tiny muted2">${esc(p.title)} · ${esc(deptName(state, p.deptId))}</div></div>
          <span class="chip ${KIND[p.kind] ? KIND[p.kind].cls : 'off'}">${esc(KIND[p.kind] ? KIND[p.kind].label : p.kind)}</span>
        </div>
        <div class="row" style="gap:4px;margin-top:6px">
          <button class="btn sm" data-act="edit-person" data-id="${esc(p.id)}">تعديل</button>
          <button class="btn sm danger" data-act="del-person" data-id="${esc(p.id)}">حذف</button>
        </div>
      </div>`).join('')}
      <form data-form="add-person" class="card">
        <div class="grid2">
          <label class="field"><span>الاسم</span><input type="text" name="name" required placeholder="اسم الدور"></label>
          <label class="field"><span>المسمى</span><input type="text" name="title" placeholder="مثال: باحث فرص"></label>
        </div>
        <div class="grid2">
          <label class="field"><span>القسم</span>
            <select name="deptId">${(state.departments || []).map((d) => `<option value="${esc(d.id)}">${esc(d.name)}</option>`).join('')}</select>
          </label>
          <label class="field"><span>النوع</span>
            <select name="kind">${Object.entries(KIND).map(([k, v]) => `<option value="${k}" ${k === 'agent' ? 'selected' : ''}>${esc(v.label)}</option>`).join('')}</select>
          </label>
        </div>
        <label class="field"><span>المسؤوليات (كل واحدة في سطر)</span><textarea name="responsibilities" placeholder="سطر لكل مسؤولية"></textarea></label>
        <button class="btn sm" type="submit">أضف عضو</button>
      </form>
    </div>

    <div class="section">
      <div class="section-title"><span>التكاملات</span><span class="line"></span></div>
      ${(state.integrations || []).map((i) => `<div class="card">
        <div class="row between">
          <div class="small bold">${esc(i.name)}</div>
          <span class="chip ${i.state === 'linked' ? 'live' : 'off'}">${i.state === 'linked' ? 'مربوط' : 'مش متوصل'}</span>
        </div>
        <div class="tiny muted2" style="margin-top:3px">${esc(i.note || '')}</div>
        <div style="margin-top:7px">
          ${i.url
            ? `<a class="btn sm" href="${esc(i.url)}" target="_blank" rel="noopener">افتح</a>`
            : `<button class="btn sm" disabled>ربط (لسه مش متاح)</button>`}
        </div>
      </div>`).join('')}
      <p class="hint">التطبيق مابيبعتش رسائل ولا بينشر محتوى ولا بيغير بيانات في أي نظام خارجي. الأزرار المعطلة دي مش متوصلة فعلًا.</p>
    </div>

    <div class="section">
      <div class="section-title"><span>البيانات</span><span class="line"></span></div>
      <div class="card">
        <div class="small">البيانات محفوظة على سيرفر، فأي جهاز يفتح نفس الحالة.</div>
        <div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap">
          <button class="btn sm" data-act="clear-demo">امسح البيانات التجريبية</button>
          <button class="btn sm danger" data-act="reset-all">إرجاع المقر لأصله</button>
        </div>
        <p class="hint" style="margin-top:6px">مسح التجريبي بيشيل المهام والمشاريع والعملاء المعلّمين "تجريبي" ويسيب الفريق والأقسام.</p>
      </div>
    </div>

    <div class="section">
      <div class="section-title"><span>الصلاحيات</span><span class="line"></span></div>
      <div class="card">
        <ul class="list">
          <li><span class="idx">1</span><span>المالك: يشوف كل حاجة ويعدل الإعدادات ويوزع المهام.</span></li>
          <li><span class="idx">2</span><span>الفريق: يشوف مهام قسمه والمهام المسندة له، ويغير حالتها بس.</span></li>
          <li><span class="idx">3</span><span>العميل: يشوف مهام مشروعه بس، قراءة فقط.</span></li>
        </ul>
        <p class="hint" style="margin-top:6px">التبديل بين الأدوار من فوق. الدخول الحقيقي بحساب لكل واحد لسه مش مبني.</p>
      </div>
    </div>
  </div>`;
}

export function personForm(state, p) {
  const isNew = !p;
  const x = p || { name: '', title: '', deptId: (state.departments[0] || {}).id, kind: 'agent', status: 'ready', responsibilities: [], deliverables: [], note: '' };
  return `<div class="panel-head">
    <div><h2>${isNew ? 'عضو جديد' : 'تعديل عضو'}</h2><div class="sub">${esc(x.name || '')}</div></div>
    <button class="panel-close" data-act="close">×</button>
  </div>
  <div class="panel-body">
    <form data-form="save-person" data-id="${esc(p ? p.id : '')}">
      <label class="field"><span>الاسم</span><input type="text" name="name" value="${esc(x.name)}" required></label>
      <label class="field"><span>المسمى</span><input type="text" name="title" value="${esc(x.title)}"></label>
      <div class="grid2">
        <label class="field"><span>القسم</span>
          <select name="deptId">${(state.departments || []).map((d) => `<option value="${esc(d.id)}" ${d.id === x.deptId ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select>
        </label>
        <label class="field"><span>النوع</span>
          <select name="kind">${Object.entries(KIND).map(([k, v]) => `<option value="${k}" ${k === x.kind ? 'selected' : ''}>${esc(v.label)}</option>`).join('')}</select>
        </label>
      </div>
      <label class="field"><span>حالة التوفر</span>
        <select name="status">${Object.entries(PERSON_STATUS).map(([k, v]) => `<option value="${k}" ${k === x.status ? 'selected' : ''}>${esc(v.label)}</option>`).join('')}</select>
      </label>
      <label class="field"><span>المسؤوليات (كل واحدة في سطر)</span><textarea name="responsibilities">${esc((x.responsibilities || []).join('\n'))}</textarea></label>
      <label class="field"><span>بيسلّم إيه ولمين (سطر لكل تسليم، بالشكل: المخرج | المستلم)</span><textarea name="deliverables">${esc((x.deliverables || []).map((d) => `${d.what} | ${d.to}`).join('\n'))}</textarea></label>
      <label class="field"><span>ملاحظة</span><input type="text" name="note" value="${esc(x.note || '')}"></label>
      <button class="btn primary" type="submit">احفظ</button>
    </form>
  </div>`;
}

export function deptForm(state, d) {
  const isNew = !d;
  const x = d || { name: '', color: '#4a8fe0' };
  return `<div class="panel-head">
    <div><h2>${isNew ? 'قسم جديد' : 'تعديل قسم'}</h2></div>
    <button class="panel-close" data-act="close">×</button>
  </div>
  <div class="panel-body">
    <form data-form="save-dept" data-id="${esc(d ? d.id : '')}">
      <label class="field"><span>الاسم</span><input type="text" name="name" value="${esc(x.name)}" required></label>
      <label class="field"><span>اللون</span><input type="text" name="color" value="${esc(x.color)}"></label>
      <button class="btn primary" type="submit">احفظ</button>
    </form>
  </div>`;
}
