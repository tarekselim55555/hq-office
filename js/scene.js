import * as THREE from '../vendor/three.module.js';

const FONT = '"SF Arabic","Geeza Pro","Segoe UI",Tahoma,"Noto Kufi Arabic",sans-serif';

const LAYOUTS = {
  grid: [
    [-8.8, -3.2], [0, -3.2], [8.8, -3.2],
    [-8.8, -9.1], [0, -9.1], [8.8, -9.1]
  ],
  rows: [
    [-11.6, -5.6], [-7.0, -5.6], [-2.3, -5.6],
    [2.3, -5.6], [7.0, -5.6], [11.6, -5.6]
  ],
  ring: null
};

function ringPositions(n) {
  const out = [];
  const R = 8.4;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.PI * 0.16;
    out.push([Math.cos(a) * R, -3.6 + Math.sin(a) * R * 0.62]);
  }
  return out;
}

export function createOffice(canvas, opts) {
  const onPick = opts.onPick || (() => {});
  const onHover = opts.onHover || (() => {});

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0a1220, 46, 96);
  scene.background = (() => {
    const c = document.createElement('canvas');
    c.width = 4; c.height = 512;
    const g = c.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0, '#0d1728');
    grd.addColorStop(0.55, '#0a1220');
    grd.addColorStop(1, '#070b12');
    g.fillStyle = grd; g.fillRect(0, 0, 4, 512);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
  const cam = { theta: 0, phi: 0.72, radius: 28, target: new THREE.Vector3(0, 0.5, -1.4) };
  const goal = { theta: cam.theta, phi: cam.phi, radius: cam.radius, target: cam.target.clone() };

  scene.add(new THREE.HemisphereLight(0xdce8ff, 0x1a2334, 1.05));
  const dir = new THREE.DirectionalLight(0xfff2dd, 1.15);
  dir.position.set(-12, 22, 14);
  scene.add(dir);
  const dir2 = new THREE.DirectionalLight(0x8fb8ff, 0.45);
  dir2.position.set(14, 12, -16);
  scene.add(dir2);
  scene.add(new THREE.AmbientLight(0xffffff, 0.34));

  const root = new THREE.Group();
  scene.add(root);
  const pickables = [];
  const avatarGroups = new Map();
  let selectedRing = null;

  /* ---------- static shell ---------- */
  const shell = new THREE.Group();
  root.add(shell);

  const floorMat = new THREE.MeshStandardMaterial({ color: 0x121a29, roughness: 0.94, metalness: 0.04 });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(30.4, 0.5, 23.4), floorMat);
  floor.position.set(0, -0.26, -0.5);
  shell.add(floor);

  const grid = new THREE.GridHelper(64, 42, 0x1e2b42, 0x141e30);
  grid.position.set(0, -0.005, -0.5);
  grid.material.transparent = true;
  grid.material.opacity = 0.55;
  shell.add(grid);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0x16223a, roughness: 0.92, metalness: 0.03 });
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(30.4, 5.2, 0.35), wallMat);
  backWall.position.set(0, 2.35, -12.15);
  shell.add(backWall);

  const wallStrip = new THREE.Mesh(new THREE.BoxGeometry(30.4, 0.09, 0.12), new THREE.MeshBasicMaterial({ color: 0x2f4a72 }));
  wallStrip.position.set(0, 4.98, -11.95);
  shell.add(wallStrip);

  const trimMat = new THREE.MeshStandardMaterial({ color: 0x1b2740, roughness: 0.7, metalness: 0.1 });
  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.5, 23.4), trimMat);
  sideL.position.set(-15.05, 0.45, -0.5);
  shell.add(sideL);
  const sideR = sideL.clone();
  sideR.position.x = 15.05;
  shell.add(sideR);

  // brand sign on the back wall
  const signGroup = new THREE.Group();
  signGroup.position.set(0, 3.9, -11.9);
  shell.add(signGroup);
  let signSprite = null;

  /* ---------- helpers ---------- */
  function label(text, o = {}) {
    const fs = o.fs || 34;
    const padX = 20, padY = 12;
    const measure = document.createElement('canvas').getContext('2d');
    measure.font = `600 ${fs}px ${FONT}`;
    const tw = Math.ceil(measure.measureText(text).width);
    const w = tw + padX * 2, h = fs + padY * 2;
    const dpr = 2;
    const c = document.createElement('canvas');
    c.width = w * dpr; c.height = h * dpr;
    const ctx = c.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.direction = 'rtl';
    const r = Math.min(h / 2, 14);
    ctx.beginPath();
    ctx.moveTo(r, 0); ctx.lineTo(w - r, 0); ctx.quadraticCurveTo(w, 0, w, r);
    ctx.lineTo(w, h - r); ctx.quadraticCurveTo(w, h, w - r, h);
    ctx.lineTo(r, h); ctx.quadraticCurveTo(0, h, 0, h - r);
    ctx.lineTo(0, r); ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.closePath();
    ctx.fillStyle = o.bg || 'rgba(9,14,24,0.82)';
    ctx.fill();
    if (o.border) { ctx.strokeStyle = o.border; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.font = `600 ${fs}px ${FONT}`;
    ctx.fillStyle = o.color || '#e9eef7';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2 + 1);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    const k = (o.scale || 0.0072);
    sprite.scale.set(w * k, h * k, 1);
    return sprite;
  }

  function zoneColor(hex) { return new THREE.Color(hex); }

  function addPick(obj, type, id) {
    obj.userData.pick = { type, id };
    pickables.push(obj);
    return obj;
  }

  function makeAvatar(person, deptColor, pos) {
    const g = new THREE.Group();
    g.position.set(pos[0], 0, pos[1]);
    const color = new THREE.Color(deptColor || '#7f8ea8');
    const isOwner = person.kind === 'owner';
    const isAdvisor = person.kind === 'advisor';

    const bodyMat = new THREE.MeshStandardMaterial({
      color: isOwner ? new THREE.Color('#d8a657') : isAdvisor ? new THREE.Color('#5b4a7a') : color,
      roughness: 0.55, metalness: 0.08,
      transparent: true, opacity: person.status === 'paused' ? 0.55 : 1
    });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.255, 0.5, 6, 12), bodyMat);
    body.position.y = 0.76;
    g.add(body);
    addPick(body, 'person', person.id);

    const headMat = new THREE.MeshStandardMaterial({ color: 0xf2ddc8, roughness: 0.75 });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.195, 18, 14), headMat);
    head.position.y = 1.33;
    g.add(head);
    addPick(head, 'person', person.id);

    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.36, 22),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.3 })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.03;
    g.add(shadow);

    const statusColors = {
      active: 0x48b978, review: 0xe0a33e, meeting: 0x8b7be8, paused: 0x59677d, ready: 0x6b7c96
    };
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.072, 10, 8),
      new THREE.MeshBasicMaterial({ color: statusColors[person.status] || 0x6b7c96 })
    );
    dot.position.set(0.24, 1.58, 0);
    g.add(dot);

    const lb = label(person.name, {
      fs: 30, scale: 0.0062,
      bg: isOwner ? 'rgba(58,42,15,0.9)' : 'rgba(9,14,24,0.82)',
      border: isOwner ? '#a5803c' : null
    });
    lb.position.set(0, 1.92, 0);
    g.add(lb);

    g.userData.bob = Math.random() * Math.PI * 2;
    g.userData.personId = person.id;
    return g;
  }

  function zonePositions(count, layout) {
    if (layout === 'ring') return ringPositions(count);
    const base = LAYOUTS[layout] || LAYOUTS.grid;
    return base.slice(0, count);
  }

  function avatarSpots(n, w, d) {
    const spots = [];
    const cols = Math.min(n, 3);
    const rows = Math.ceil(n / cols);
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / cols), c = i % cols;
      const x = (c - (cols - 1) / 2) * (w / (cols + 0.4));
      const z = d * 0.24 - r * (d * 0.4);
      spots.push([x, z]);
    }
    return spots;
  }

  /* ---------- build ---------- */
  let state = null;
  let positions = [];

  function build(next) {
    state = next;
    for (let i = root.children.length - 1; i >= 0; i--) {
      if (root.children[i] !== shell) root.remove(root.children[i]);
    }
    pickables.length = 0;
    avatarGroups.clear();

    const depts = state.departments || [];
    positions = zonePositions(depts.length, state.company.layout || 'grid');

    // department zones
    depts.forEach((dep, i) => {
      const p = positions[i] || [0, -6];
      const g = new THREE.Group();
      g.position.set(p[0], 0, p[1]);
      const w = 6.3, d = 4.5;

      const plate = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.3, 0.06, d + 0.3),
        new THREE.MeshStandardMaterial({
          color: zoneColor(dep.color), transparent: true, opacity: 0.3, roughness: 0.9
        })
      );
      plate.position.y = 0.02;
      g.add(plate);
      addPick(plate, 'dept', dep.id);

      const rug = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.08, d),
        new THREE.MeshStandardMaterial({
          color: 0x0f1726, roughness: 0.96, transparent: true, opacity: 0.94
        })
      );
      rug.position.y = 0.05;
      g.add(rug);
      addPick(rug, 'dept', dep.id);

      const frame = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(w, 0.09, d)),
        new THREE.LineBasicMaterial({ color: zoneColor(dep.color), transparent: true, opacity: 0.85 })
      );
      frame.position.y = 0.06;
      g.add(frame);

      const desk = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, 0.72, 0.86),
        new THREE.MeshStandardMaterial({ color: 0x1b2740, roughness: 0.7, metalness: 0.12 })
      );
      desk.position.set(0, 0.36, d * 0.36);
      g.add(desk);
      addPick(desk, 'dept', dep.id);

      const deskTop = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.07, 0.96),
        new THREE.MeshStandardMaterial({ color: zoneColor(dep.color), roughness: 0.5, metalness: 0.2 })
      );
      deskTop.position.set(0, 0.735, d * 0.36);
      g.add(deskTop);

      const members = (state.people || []).filter((x) => x.deptId === dep.id);
      const openTasks = (state.tasks || []).filter((t) => t.deptId === dep.id && t.status !== 'done');
      const lb = label(dep.name, { fs: 32, scale: 0.007, border: dep.color, color: '#f2f6fd' });
      lb.position.set(0, 3.35, -d * 0.1);
      g.add(lb);

      const cnt = label(`${members.length} أفراد · ${openTasks.length} مهام مفتوحة`, {
        fs: 24, scale: 0.0062, bg: 'rgba(9,14,24,0.6)'
      });
      cnt.position.set(0, 2.98, -d * 0.1);
      g.add(cnt);

      const spots = avatarSpots(members.length, w, d);
      members.forEach((person, k) => {
        const sp = spots[k] || [0, 0];
        const av = makeAvatar(person, dep.color, sp);
        g.add(av);
        avatarGroups.set(person.id, av);
      });

      root.add(g);
    });

    // reception
    const rec = new THREE.Group();
    rec.position.set(0, 0, 6.6);
    const recPlate = new THREE.Mesh(
      new THREE.BoxGeometry(9.4, 0.06, 5.2),
      new THREE.MeshStandardMaterial({ color: 0x2a2214, transparent: true, opacity: 0.55, roughness: 0.9 })
    );
    recPlate.position.y = 0.02;
    rec.add(recPlate);
    addPick(recPlate, 'reception', 'reception');
    const counter = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.95, 0.8),
      new THREE.MeshStandardMaterial({ color: 0x1b2740, roughness: 0.62, metalness: 0.16 })
    );
    counter.position.set(0, 0.48, 0.4);
    rec.add(counter);
    addPick(counter, 'reception', 'reception');
    const counterTop = new THREE.Mesh(
      new THREE.BoxGeometry(3.55, 0.08, 0.95),
      new THREE.MeshStandardMaterial({ color: 0xd8a657, roughness: 0.42, metalness: 0.3 })
    );
    counterTop.position.set(0, 0.98, 0.4);
    rec.add(counterTop);
    const recLbl = label('الاستقبال', { fs: 30, scale: 0.0066, border: '#a5803c', color: '#f4dfb8' });
    recLbl.position.set(0, 2.2, 0.3);
    rec.add(recLbl);
    root.add(rec);

    // meeting room
    const meet = new THREE.Group();
    meet.position.set(8.9, 0, 5.4);
    const meetPlate = new THREE.Mesh(
      new THREE.BoxGeometry(7.4, 0.06, 5.8),
      new THREE.MeshStandardMaterial({ color: 0x1a1630, transparent: true, opacity: 0.75, roughness: 0.9 })
    );
    meetPlate.position.y = 0.02;
    meet.add(meetPlate);
    addPick(meetPlate, 'meeting', 'meeting');
    const table = new THREE.Mesh(
      new THREE.CylinderGeometry(1.55, 1.55, 0.12, 28),
      new THREE.MeshStandardMaterial({ color: 0x243049, roughness: 0.5, metalness: 0.2 })
    );
    table.position.y = 0.74;
    meet.add(table);
    addPick(table, 'meeting', 'meeting');
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.26, 0.7, 12),
      new THREE.MeshStandardMaterial({ color: 0x1a2337, roughness: 0.7 })
    );
    leg.position.y = 0.35;
    meet.add(leg);
    const meetLbl = label('غرفة الاجتماعات', { fs: 28, scale: 0.0064, border: '#6d5aa8', color: '#d6ccf7' });
    meetLbl.position.set(0, 2.5, 0);
    meet.add(meetLbl);
    const advisors = (state.people || []).filter((p) => p.kind === 'advisor');
    advisors.forEach((person, i) => {
      const a = (i / Math.max(advisors.length, 1)) * Math.PI * 2;
      const av = makeAvatar(person, '#5b4a7a', [Math.cos(a) * 2.3, Math.sin(a) * 1.55]);
      meet.add(av);
      avatarGroups.set(person.id, av);
    });
    root.add(meet);

    // task board on the back wall
    const boardW = 5.2, boardH = 2.5;
    const bctx = document.createElement('canvas');
    bctx.width = 1040; bctx.height = 500;
    const b = bctx.getContext('2d');
    b.direction = 'rtl';
    b.fillStyle = '#101a2b'; b.fillRect(0, 0, 1040, 500);
    b.strokeStyle = '#2a3a58'; b.lineWidth = 6; b.strokeRect(3, 3, 1034, 494);
    b.fillStyle = '#e9eef7'; b.font = `700 46px ${FONT}`; b.textAlign = 'right';
    b.fillText('لوحة المهام', 1000, 70);
    const open = (state.tasks || []).filter((t) => t.status !== 'done').length;
    const done = (state.tasks || []).filter((t) => t.status === 'done').length;
    const late = (state.tasks || []).filter((t) => t.status !== 'done' && t.due && t.due < todayStr()).length;
    b.font = `600 34px ${FONT}`;
    b.fillStyle = '#9fb0c9'; b.fillText('مفتوحة', 900, 160); b.fillText('مكتملة', 620, 160); b.fillText('متأخرة', 340, 160);
    b.font = `700 84px ${FONT}`;
    b.fillStyle = '#e9eef7'; b.fillText(String(open), 900, 265);
    b.fillStyle = '#48b978'; b.fillText(String(done), 620, 265);
    b.fillStyle = late ? '#e2574c' : '#59677d'; b.fillText(String(late), 340, 265);
    b.font = `500 26px ${FONT}`; b.fillStyle = '#6b7c96';
    b.fillText('اضغط على اللوحة لفتح لوحة اليوم', 1000, 400);
    const btex = new THREE.CanvasTexture(bctx);
    btex.colorSpace = THREE.SRGBColorSpace;
    const board = new THREE.Mesh(
      new THREE.PlaneGeometry(boardW, boardH),
      new THREE.MeshBasicMaterial({ map: btex })
    );
    board.position.set(-7.4, 2.5, -11.9);
    root.add(board);
    addPick(board, 'today', 'today');
    const bFrame = new THREE.Mesh(
      new THREE.BoxGeometry(boardW + 0.22, boardH + 0.22, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x1d2a42, roughness: 0.7 })
    );
    bFrame.position.set(-7.4, 2.5, -11.97);
    root.add(bFrame);

    // brand sign
    if (signSprite) { signGroup.remove(signSprite); signSprite.material.map.dispose(); }
    signSprite = label(state.company.name || 'المقر', { fs: 54, scale: 0.0075, color: '#f6e6c4', bg: 'rgba(12,18,30,0.0)' });
    signSprite.position.set(0, 0, 0);
    signGroup.add(signSprite);

    // selection ring
    if (!selectedRing) {
      selectedRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.46, 0.035, 8, 40),
        new THREE.MeshBasicMaterial({ color: 0xd8a657 })
      );
      selectedRing.rotation.x = -Math.PI / 2;
      selectedRing.visible = false;
    }
    if (selectedRing.parent !== root) root.add(selectedRing);
    selectedRing.visible = false;
    lastSelected = null;
  }

  let lastSelected = null;
  function setSelected(id) {
    lastSelected = id;
    if (!selectedRing) return;
    const g = avatarGroups.get(id);
    if (g) {
      selectedRing.position.set(g.position.x + (g.parent ? g.parent.position.x : 0), 0.09, g.position.z + (g.parent ? g.parent.position.z : 0));
      selectedRing.visible = true;
    } else {
      selectedRing.visible = false;
    }
  }

  function focusZone(id) {
    if (id === 'reception') return flyTo(new THREE.Vector3(0, 0.8, 6.0), 16);
    if (id === 'meeting') return flyTo(new THREE.Vector3(8.9, 0.8, 5.4), 15);
    if (id === 'today') return flyTo(new THREE.Vector3(-7.4, 2.2, -9.5), 17);
    const i = (state.departments || []).findIndex((d) => d.id === id);
    if (i < 0) return;
    const p = positions[i] || [0, -6];
    flyTo(new THREE.Vector3(p[0], 0.8, p[1]), 19);
  }

  function flyTo(target, radius) {
    goal.target.copy(target);
    goal.radius = radius;
  }

  function resetView() { fitCamera(); }


  /* ---------- framing ---------- */
  function applyCamera() {
    const sp = new THREE.Spherical(cam.radius, cam.phi, cam.theta);
    camera.position.setFromSpherical(sp).add(cam.target);
    camera.lookAt(cam.target);
    camera.updateMatrixWorld(true);
    camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
  }

  const FRAME_PTS = [];
  for (const x of [-15.2, 15.2]) {
    FRAME_PTS.push(new THREE.Vector3(x, 5.2, -12.15));
    FRAME_PTS.push(new THREE.Vector3(x, 0, -12.15));
    FRAME_PTS.push(new THREE.Vector3(x, 0, 11.2));
  }

  function frameMetrics() {
    cam.theta = goal.theta; cam.phi = goal.phi; cam.radius = goal.radius; cam.target.copy(goal.target);
    applyCamera();
    const v = new THREE.Vector3();
    let ymin = 1e9, ymax = -1e9, xmax = 0;
    for (const p of FRAME_PTS) {
      v.copy(p).project(camera);
      if (v.y < ymin) ymin = v.y;
      if (v.y > ymax) ymax = v.y;
      if (Math.abs(v.x) > xmax) xmax = Math.abs(v.x);
    }
    return { span: ymax - ymin, mid: (ymin + ymax) / 2, xmax };
  }

  let lastPortrait = null;
  function fitCamera() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    const portrait = (w / h) < 0.85;
    lastPortrait = portrait;
    if (portrait) {
      goal.theta = 0; goal.phi = 0.88;
      goal.target.set(0, 1.2, -1.0);
      goal.radius = 40;
      const spanTarget = 1.62, xTarget = 1.12;
      for (let pass = 0; pass < 3; pass++) {
        let lo = 8, hi = 150;
        for (let i = 0; i < 24; i++) {
          goal.radius = (lo + hi) / 2;
          const m = frameMetrics();
          const score = Math.max(m.span / spanTarget, m.xmax / xTarget);
          if (score > 1) lo = goal.radius; else hi = goal.radius;
        }
        goal.radius = (lo + hi) / 2;
        const m = frameMetrics();
        if (Math.abs(m.mid) < 0.015) break;
        goal.target.z -= m.mid * goal.radius * 0.6;
      }
    } else {
      goal.theta = 0; goal.phi = 0.72; goal.radius = 28;
      goal.target.set(0, 0.5, -1.4);
    }
    cam.theta = goal.theta; cam.phi = goal.phi; cam.radius = goal.radius;
    cam.target.copy(goal.target);
    applyCamera();
  }

  try { window.__officeCam = { goal, cam, applyCamera, fitCamera, canvas, scene, renderer }; } catch (e) {}

  /* ---------- camera control ---------- */
  let dragging = false, lastX = 0, lastY = 0, moved = 0;
  let pinchDist = 0;

  function pointerPos(e) {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' && e.isPrimary === false) return;
    dragging = true; moved = 0;
    lastX = e.clientX; lastY = e.clientY;
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (dragging) {
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      goal.theta -= dx * 0.006;
      goal.phi = Math.min(1.34, Math.max(0.3, goal.phi - dy * 0.005));
      return;
    }
    hoverAt(pointerPos(e));
  });

  canvas.addEventListener('pointerup', (e) => {
    const wasDrag = moved > 8;
    dragging = false;
    if (wasDrag) return;
    const p = pointerPos(e);
    const hit = pickAt(p);
    if (hit) onPick(hit.type, hit.id);
    else onPick(null, null);
  });

  canvas.addEventListener('pointerleave', () => { dragging = false; onHover(null); });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    goal.radius = Math.min(52, Math.max(13, goal.radius * (1 + Math.sign(e.deltaY) * 0.09)));
  }, { passive: false });

  canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      pinchDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
    }
  }, { passive: true });
  canvas.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2 && pinchDist) {
      const d = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      goal.radius = Math.min(52, Math.max(13, goal.radius * (pinchDist / Math.max(d, 1))));
      pinchDist = d;
      dragging = false;
    }
  }, { passive: true });

  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let hovered = null;

  function pickAt(p) {
    const r = canvas.getBoundingClientRect();
    ndc.x = (p.x / r.width) * 2 - 1;
    ndc.y = -(p.y / r.height) * 2 + 1;
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(pickables, false);
    if (!hits.length) return null;
    return hits[0].object.userData.pick;
  }

  function hoverAt(p) {
    const hit = pickAt(p);
    canvas.style.cursor = hit ? 'pointer' : 'grab';
    const id = hit && hit.type === 'person' ? hit.id : null;
    if (id !== hovered) {
      hovered = id;
      onHover(id);
    }
  }

  /* ---------- loop ---------- */
  function resize() {
    const r = canvas.getBoundingClientRect();
    const w = Math.max(r.width, 1), h = Math.max(r.height, 1);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const p = (w / h) < 0.85;
    if (lastPortrait !== p) fitCamera();
  }
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock();
  function tick() {
    const t = clock.getElapsedTime();
    cam.theta += (goal.theta - cam.theta) * 0.1;
    cam.phi += (goal.phi - cam.phi) * 0.1;
    cam.radius += (goal.radius - cam.radius) * 0.1;
    cam.target.lerp(goal.target, 0.1);
    applyCamera();

    avatarGroups.forEach((g) => {
      const bob = g.userData.bob || 0;
      g.position.y = Math.sin(t * 1.1 + bob) * 0.028;
      const target = g.userData.personId === hovered ? 1.07 : 1;
      g.scale.lerp(new THREE.Vector3(target, target, target), 0.15);
    });

    if (selectedRing && selectedRing.visible) {
      selectedRing.rotation.z = t * 0.9;
    }
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }

  resize();
  fitCamera();
  tick();

  return { build, setSelected, focusZone, resetView, resize, dispose() { renderer.dispose(); } };
}

function todayStr() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}
