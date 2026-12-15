/* ============================================================
   مشهد البحر تحت الماء — Three.js محمّل بشكل مؤجل
   لو أي حاجة فشلت، صورة الهيرو الثابتة تفضل ظاهرة
   ============================================================ */
const CDN = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const canvas = document.getElementById("seaCanvas");
const hero = document.getElementById("hero");

function bail() {
  if (canvas) canvas.classList.remove("is-ready");
}

(async function () {
  if (!canvas || !hero) return;

  let THREE;
  try {
    THREE = await import(CDN);
  } catch (e) {
    return bail();
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "low-power" });
  } catch (e) {
    return bail();
  }

  const DPR = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(DPR);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x04222c, 0.052);

  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 120);
  camera.position.set(0, 0, 10);

  const world = new THREE.Group();
  scene.add(world);

  /* ---------- أشعة الضوء من السطح ---------- */
  function rayTexture() {
    const c = document.createElement("canvas");
    c.width = 128; c.height = 512;
    const g = c.getContext("2d");
    const grad = g.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, "rgba(190,245,255,0.85)");
    grad.addColorStop(0.45, "rgba(150,225,245,0.22)");
    grad.addColorStop(1, "rgba(120,200,230,0)");
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(34, 0); g.lineTo(94, 0); g.lineTo(128, 512); g.lineTo(0, 512);
    g.closePath(); g.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.minFilter = THREE.LinearFilter;
    return tex;
  }

  const rays = [];
  const rayTex = rayTexture();
  for (let i = 0; i < 7; i++) {
    const geo = new THREE.PlaneGeometry(6 + Math.random() * 7, 30);
    const mat = new THREE.MeshBasicMaterial({
      map: rayTex, transparent: true, opacity: 0.3 + Math.random() * 0.22,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(-16 + i * 5.2 + Math.random() * 2, 8, -8 - Math.random() * 10);
    m.rotation.z = (Math.random() - 0.5) * 0.5;
    m.userData.spin = (Math.random() - 0.5) * 0.05;
    world.add(m);
    rays.push(m);
  }

  /* ---------- جزيئات (عوالق) ---------- */
  const PCOUNT = 700;
  const pGeo = new THREE.BufferGeometry();
  const pos = new Float32Array(PCOUNT * 3);
  const speed = new Float32Array(PCOUNT);
  for (let i = 0; i < PCOUNT; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 46;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 34;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 30 - 4;
    speed[i] = 0.006 + Math.random() * 0.02;
  }
  pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const points = new THREE.Points(pGeo, new THREE.PointsMaterial({
    color: 0xcdf4ff, size: 0.075, transparent: true, opacity: 0.7,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
  }));
  world.add(points);

  /* ---------- فقاعات ---------- */
  const bubbles = [];
  const bGeo = new THREE.SphereGeometry(1, 6, 5);
  for (let i = 0; i < 26; i++) {
    const m = new THREE.Mesh(bGeo, new THREE.MeshBasicMaterial({
      color: 0xd9f6ff, transparent: true, opacity: 0.14 + Math.random() * 0.18, depthWrite: false
    }));
    const s = 0.03 + Math.random() * 0.09;
    m.scale.setScalar(s);
    m.position.set((Math.random() - 0.5) * 26, -12 + Math.random() * 26, -3 - Math.random() * 16);
    m.userData.vy = 0.14 + Math.random() * 0.3;
    m.userData.ph = Math.random() * Math.PI * 2;
    world.add(m);
    bubbles.push(m);
  }

  /* ---------- أسماك صغيرة ---------- */
  const fish = [];
  const bodyGeo = new THREE.ConeGeometry(0.16, 0.72, 5);
  bodyGeo.rotateZ(Math.PI / 2);
  const tailGeo = new THREE.ConeGeometry(0.17, 0.34, 3);
  tailGeo.rotateZ(-Math.PI / 2);
  const fishMat = new THREE.MeshBasicMaterial({ color: 0x1d6f80, transparent: true, opacity: 0.95 });
  const fishMatLight = new THREE.MeshBasicMaterial({ color: 0x53b8c9, transparent: true, opacity: 0.85 });

  for (let i = 0; i < 24; i++) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(bodyGeo, i % 3 === 0 ? fishMatLight : fishMat);
    const tail = new THREE.Mesh(tailGeo, body.material);
    tail.position.x = -0.46;
    g.add(body, tail);
    const s = 0.9 + Math.random() * 1.3;
    g.scale.setScalar(s);
    g.position.set((Math.random() - 0.5) * 24, (Math.random() - 0.5) * 13, 1 - Math.random() * 15);
    g.userData = {
      speed: 0.35 + Math.random() * 0.55,
      dir: Math.random() > 0.5 ? 1 : -1,
      baseY: g.position.y,
      amp: 0.5 + Math.random() * 1.1,
      ph: Math.random() * Math.PI * 2,
      freq: 0.5 + Math.random() * 0.7,
      tail: tail
    };
    if (g.userData.dir < 0) g.scale.x = -s;
    world.add(g);
    fish.push(g);
  }

  /* ---------- وهج السطح ---------- */
  function glowTexture() {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d");
    const rg = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    rg.addColorStop(0, "rgba(190,245,255,0.95)");
    rg.addColorStop(0.45, "rgba(140,225,245,0.35)");
    rg.addColorStop(1, "rgba(120,200,230,0)");
    g.fillStyle = rg;
    g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }
  const surface = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 70),
    new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  surface.rotation.x = Math.PI / 2;
  surface.position.y = 13;
  world.add(surface);

  /* ---------- قاع ---------- */
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(90, 60),
    new THREE.MeshBasicMaterial({ color: 0x021a22, transparent: true, opacity: 0.85 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -12;
  world.add(floor);

  /* ---------- تفاعل مع المؤشر / الميل ---------- */
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener("pointermove", (e) => {
    pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  /* ---------- مقاس ---------- */
  function resize() {
    const w = hero.clientWidth || window.innerWidth;
    const h = hero.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize, { passive: true });

  /* ---------- تشغيل/إيقاف ---------- */
  let running = true;
  document.addEventListener("visibilitychange", () => { running = !document.hidden; });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      running = entries[0].isIntersecting && !document.hidden;
    }, { threshold: 0.02 }).observe(hero);
  }

  const clock = new THREE.Clock();
  let ready = false;

  function frame() {
    requestAnimationFrame(frame);
    if (!running) return;

    const t = clock.getElapsedTime();
    const dt = Math.min(clock.getDelta(), 0.05);

    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;
    camera.position.x = pointer.x * 0.9;
    camera.position.y = -pointer.y * 0.55;
    camera.lookAt(0, -0.4, -6);

    // أشعة
    for (let i = 0; i < rays.length; i++) {
      const r = rays[i];
      r.rotation.z += r.userData.spin * dt;
      r.material.opacity = 0.1 + 0.1 * (0.5 + 0.5 * Math.sin(t * 0.5 + i));
    }

    // جزيئات
    const arr = pGeo.attributes.position.array;
    for (let i = 0; i < PCOUNT; i++) {
      arr[i * 3 + 1] += speed[i] * 60 * dt;
      if (arr[i * 3 + 1] > 18) arr[i * 3 + 1] = -17;
    }
    pGeo.attributes.position.needsUpdate = true;
    points.rotation.y = Math.sin(t * 0.06) * 0.08;

    // فقاعات
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      b.position.y += b.userData.vy * dt;
      b.position.x += Math.sin(t * 0.9 + b.userData.ph) * 0.004;
      if (b.position.y > 15) { b.position.y = -13; b.position.x = (Math.random() - 0.5) * 26; }
    }

    // أسماك
    for (let i = 0; i < fish.length; i++) {
      const f = fish[i], u = f.userData;
      f.position.x += u.dir * u.speed * dt;
      f.position.y = u.baseY + Math.sin(t * u.freq + u.ph) * u.amp * 0.35;
      u.tail.rotation.y = Math.sin(t * 6 * u.freq + u.ph) * 0.5;
      f.rotation.y = u.dir > 0 ? 0 : Math.PI;
      if (f.position.x > 14) { f.position.x = -14; f.position.z = -2 - Math.random() * 14; }
      if (f.position.x < -14) { f.position.x = 14; f.position.z = -2 - Math.random() * 14; }
    }

    renderer.render(scene, camera);

    if (!ready) { ready = true; canvas.classList.add("is-ready"); }
  }

  frame();
})();
