import * as THREE from "three";

export function initScene({ canvas, skills, accents, photoUrl, skillsSection, reduceMotion }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x07070d, 0.035);
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
  camera.position.set(0, 0, 9);

  scene.add(new THREE.AmbientLight(0xffffff, 0.5));
  const key = new THREE.PointLight(0x7c5cff, 60, 40);
  key.position.set(5, 4, 6);
  scene.add(key);
  const fill = new THREE.PointLight(0x00d4ff, 40, 40);
  fill.position.set(-6, -3, 4);
  scene.add(fill);

  /* Hero core: glowing sphere + wireframe shell + rings */
  const core = new THREE.Group();
  scene.add(core);
  const inner = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.3, 3),
    new THREE.MeshStandardMaterial({ color: 0x3a2bb5, metalness: 0.6, roughness: 0.25, emissive: 0x1a1060 })
  );
  const shell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2, 1),
    new THREE.MeshBasicMaterial({ color: 0x7c5cff, wireframe: true, transparent: true, opacity: 0.5 })
  );
  core.add(inner, shell);
  const rings = [0x00d4ff, 0xff5c8a].map((c, i) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.8 + i * 0.5, 0.012, 8, 160),
      new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.7 })
    );
    ring.rotation.x = Math.PI / 2.4 + i * 0.6;
    core.add(ring);
    return ring;
  });

  /* Portrait: circular photo (or looping video) that floats and follows the mouse.
     If the file is missing or fails to load, the default orb stays visible. */
  const portrait = new THREE.Group();
  scene.add(portrait);
  if (photoUrl) {
    const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1.5, 64), mat);
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(1.52, 1.62, 64),
      new THREE.MeshBasicMaterial({ color: 0x00d4ff, transparent: true, opacity: 0.9 })
    );
    halo.position.z = 0.01;
    portrait.add(disc, halo);
    portrait.visible = false;

    const show = (tex, w, h) => {
      const aspect = w / h; // crop to fill the circle without stretching
      if (aspect > 1) { tex.repeat.set(1 / aspect, 1); tex.offset.set((1 - 1 / aspect) / 2, 0); }
      else { tex.repeat.set(1, aspect); tex.offset.set(0, (1 - aspect) / 2); }
      tex.colorSpace = THREE.SRGBColorSpace;
      mat.map = tex; mat.opacity = 1; mat.needsUpdate = true;
      inner.visible = false;
      portrait.visible = true;
    };

    if (/\.(mp4|webm)$/i.test(photoUrl)) {
      const video = document.createElement("video");
      Object.assign(video, { src: photoUrl, loop: true, muted: true, playsInline: true, autoplay: true });
      video.addEventListener("loadedmetadata", () => {
        show(new THREE.VideoTexture(video), video.videoWidth, video.videoHeight);
        video.play().catch(() => {});
      });
      video.addEventListener("error", () => console.warn("Portrait video not found:", photoUrl));
      video.load();
    } else {
      new THREE.TextureLoader().load(
        photoUrl,
        (tex) => show(tex, tex.image.width, tex.image.height),
        undefined,
        () => console.warn("Portrait image not found:", photoUrl)
      );
    }
  }

  /* Floating shards coloured by project accent */
  const shards = [];
  const palette = accents.length ? accents : ["#7c5cff", "#00d4ff", "#ff5c8a"];
  for (let i = 0; i < 18; i++) {
    const m = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.15 + Math.random() * 0.2),
      new THREE.MeshStandardMaterial({ color: palette[i % palette.length], metalness: 0.5, roughness: 0.3 })
    );
    const a = Math.random() * Math.PI * 2;
    const r = 4 + Math.random() * 5;
    m.position.set(Math.cos(a) * r, (Math.random() - 0.5) * 8 - 3, Math.sin(a) * r - 3);
    m.userData.spin = (Math.random() - 0.5) * 0.02;
    scene.add(m);
    shards.push(m);
  }

  /* Starfield */
  const N = 1800;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 60;
    pos[i * 3 + 1] = Math.random() * -50 + 12;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 60 - 5;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xbfc4ff, size: 0.06, transparent: true, opacity: 0.8 })));

  /* Skills cloud: text sprites on a Fibonacci sphere */
  const CLOUD_Y = -14;
  const cloud = new THREE.Group();
  cloud.position.set(0, CLOUD_Y, 0);
  scene.add(cloud);
  skills.forEach((name, i) => {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / skills.length);
    const theta = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5);
    const sprite = makeLabel(name, palette[i % palette.length]);
    const R = 3.2;
    sprite.position.set(R * Math.cos(theta) * Math.sin(phi), R * Math.sin(theta) * Math.sin(phi), R * Math.cos(phi));
    cloud.add(sprite);
  });
  cloud.add(new THREE.Mesh(
    new THREE.SphereGeometry(3.1, 24, 16),
    new THREE.MeshBasicMaterial({ color: 0x7c5cff, wireframe: true, transparent: true, opacity: 0.08 })
  ));

  function makeLabel(text, color) {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 128;
    const g = c.getContext("2d");
    g.font = "600 64px 'Space Grotesk', sans-serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.shadowColor = color; g.shadowBlur = 18;
    g.fillStyle = "#fff";
    g.fillText(text, 256, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    sp.scale.set(2, 0.5, 1);
    return sp;
  }

  /* Interaction */
  const mouse = { x: 0, y: 0 };
  window.addEventListener("pointermove", (e) => {
    mouse.x = (e.clientX / innerWidth) * 2 - 1;
    mouse.y = (e.clientY / innerHeight) * 2 - 1;
  });

  let dragging = false, lastX = 0, lastY = 0, velX = 0.004, velY = 0;
  skillsSection.addEventListener("pointerdown", (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; });
  window.addEventListener("pointerup", () => (dragging = false));
  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    velX = (e.clientX - lastX) * 0.005;
    velY = (e.clientY - lastY) * 0.005;
    lastX = e.clientX; lastY = e.clientY;
  });

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const narrow = w / h < 1;
    core.position.x = narrow ? 0 : 3;
    core.position.y = narrow ? 2.2 : 0;
    core.scale.setScalar(narrow ? 0.7 : 1);
  }
  addEventListener("resize", resize);
  resize();

  const clock = new THREE.Clock();
  let scrollP = 0;
  const k = reduceMotion ? 0 : 1;

  function frame() {
    const t = clock.getElapsedTime();

    const target = Math.min(scrollY / Math.max(skillsSection.offsetTop, 1), 1);
    scrollP += (target - scrollP) * 0.08;
    camera.position.y = CLOUD_Y * scrollP - mouse.y * 0.4 * k;
    camera.position.x += (mouse.x * 0.6 * k - camera.position.x) * 0.05;
    camera.lookAt(camera.position.x * 0.3, CLOUD_Y * scrollP, 0);

    core.rotation.y = t * 0.25 * k;
    core.rotation.x = Math.sin(t * 0.4) * 0.15 * k;
    shell.rotation.y = -t * 0.15 * k;
    rings.forEach((r, i) => (r.rotation.z = t * (0.2 + i * 0.12) * k));
    inner.scale.setScalar(1 + Math.sin(t * 1.5) * 0.03 * k);

    portrait.position.copy(core.position);
    portrait.position.y += Math.sin(t * 1.2) * 0.12 * k;
    portrait.scale.copy(core.scale);
    portrait.rotation.y += (mouse.x * 0.5 * k - portrait.rotation.y) * 0.08;
    portrait.rotation.x += (mouse.y * 0.35 * k - portrait.rotation.x) * 0.08;

    shards.forEach((s) => { s.rotation.x += s.userData.spin * k; s.rotation.y += s.userData.spin * 1.4 * k; });

    if (!dragging) { velX *= 0.96; velY *= 0.96; if (Math.abs(velX) < 0.0015) velX = 0.0015 * k; }
    cloud.rotation.y += velX;
    cloud.rotation.x += velY;

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  frame();
}
