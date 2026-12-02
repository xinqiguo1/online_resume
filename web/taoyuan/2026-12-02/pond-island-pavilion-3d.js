const THREE_CDN = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const PAVILION_ITEMS = [
  {
    id: 'garmin',
    name: '大肥鱼喊你睡觉了',
    kicker: 'Garmin 手表应用 · 智能催睡',
    summary: '给佳明手表做的一款主动催睡应用。结合佳明睡眠教练每天的时长建议，与平时习惯的入睡、起床作息，它会自动推算今晚真正该上床的时刻——到点，表盘上的大肥鱼就出来喊你睡觉，越晚催得越认真。',
    media: {
      video: 'assets/island-pavilion-bedtime-watch-only.mp4',
      poster: 'assets/island-pavilion-bedtime-watch-poster.webp',
      caption: '演示里的配音由 Mac 播放。',
    },
  },
  {
    id: 'agent-hub',
    name: 'Agent Hub',
    kicker: 'AI 资讯与一手信源聚合',
    summary: 'AI 与 Agent 的重要更新散落在各家博客、发布页和技术社区里。Agent Hub 把这些一手信源收拢到同一处，按时间线和主题理清脉络，不用到处翻找，打开就能一眼看清最新进展。',
    media: {
      image: 'assets/island-pavilion-agent-hub.webp',
      alt: 'Agent Hub 网站首页，显示 AI 演进的四个阶段与可筛选的时间线',
      url: 'https://agent-hub-xinqi.xinqiguo101.chatgpt.site/',
      caption: '查看 Agent Hub 网站',
    },
    artifact: '项目计划开源。',
  },
  {
    id: 'film',
    name: '《桃花源》',
    kicker: '个人短片 · 纯 GIF 剪辑合成',
    summary: '一部纯由 GIF 逐段剪辑合成的短片，全程没有使用任何 AI 视频生成。故事里，大肥鱼坐着木盆漂进桃花源，吃了一顿饭，临走顺手把整座山装进了包袱——眼前这个网站的湖水与山村，也正是从这段故事里长出来的。',
    media: {
      video: 'assets/island-pavilion-taoyuan-official-v001.mp4',
      poster: 'assets/island-pavilion-taoyuan-official-poster.webp',
    },
  },
];

let threePromise = null;
function loadThree() {
  if (!threePromise) threePromise = import(THREE_CDN);
  return threePromise;
}

const pavilionPortrait = matchMedia('(max-aspect-ratio: 13/10)');
const pavilionBackdrops = new Map();
function loadPavilionBackdrop(portrait = pavilionPortrait.matches) {
  const theme = document.documentElement.dataset.islandLight === 'day' ? 'day' : 'night';
  const path = `assets/island-pavilion-bench-${portrait ? 'portrait' : 'wide'}-${theme}.webp`;
  if (!pavilionBackdrops.has(path)) {
    const image = new Image();
    image.src = path;
    pavilionBackdrops.set(path, image.decode().then(() => image, () => portrait ? loadPavilionBackdrop(false) : null));
  }
  return pavilionBackdrops.get(path);
}

function createWatchFaceTexture(THREE, artwork) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, 512, 512);
  if (artwork) ctx.drawImage(artwork, 96, 86, 320, 320);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#d1dcf9';
  ctx.font = '600 34px "PingFang SC", sans-serif';
  ctx.fillText('大肥鱼', 256, 70);
  ctx.fillStyle = '#fff1dd';
  ctx.font = '600 38px "PingFang SC", sans-serif';
  ctx.fillText('今晚早点睡', 256, 457);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function buildGarminWatch(THREE, fishArtwork) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0x353b42,
    metalness: 0.42,
    roughness: 0.55,
  });
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x20252b,
    metalness: 0.36,
    roughness: 0.48,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0xe36b3e,
    metalness: 0.45,
    roughness: 0.36,
  });
  const strapMat = new THREE.MeshStandardMaterial({
    color: 0x1c2126,
    metalness: 0.08,
    roughness: 0.84,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xc2cbd1,
    metalness: 0.57,
    roughness: 0.49,
  });

  // Main circular watch case
  const caseMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.4, 0.14, 48), titaniumMat);
  caseMesh.castShadow = true;
  caseMesh.receiveShadow = true;
  body.add(caseMesh);

  // Knurled metallic bezel ring
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.395, 0.038, 16, 48), bezelMat);
  bezel.rotation.x = Math.PI / 2;
  bezel.position.y = 0.068;
  bezel.castShadow = true;
  body.add(bezel);

  // Fine inner metallic ring
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.355, 0.01, 12, 48), steelMat);
  innerRing.rotation.x = Math.PI / 2;
  innerRing.position.y = 0.078;
  body.add(innerRing);

  // Live glowing watch screen
  const watchFace = createWatchFaceTexture(THREE, fishArtwork);
  const screenMat = new THREE.MeshStandardMaterial({
    map: watchFace,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: watchFace,
    emissiveIntensity: 0.52,
    roughness: 0.12,
    metalness: 0.08,
  });
  const screen = new THREE.Mesh(new THREE.CircleGeometry(0.352, 48), screenMat);
  screen.rotation.x = -Math.PI / 2;
  screen.position.y = 0.076;
  body.add(screen);

  // Subtle sapphire glass dome highlight
  const glass = new THREE.Mesh(
    new THREE.CircleGeometry(0.358, 48),
    new THREE.MeshPhysicalMaterial({
      color: 0xdff7ff,
      transparent: true,
      opacity: 0.13,
      roughness: 0.05,
      metalness: 0.1,
      clearcoat: 1,
    })
  );
  glass.rotation.x = -Math.PI / 2;
  glass.position.y = 0.082;
  body.add(glass);

  // Classic 5 Garmin side buttons (3 left, 2 right with orange start button)
  const buttonAngles = [
    { angle: Math.PI * 0.72, accent: false },
    { angle: Math.PI, accent: false },
    { angle: Math.PI * 1.28, accent: false },
    { angle: -Math.PI * 0.22, accent: true },
    { angle: Math.PI * 0.22, accent: false },
  ];
  for (const cfg of buttonAngles) {
    const btn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.07, 16),
      cfg.accent ? accentMat : steelMat
    );
    btn.rotation.z = Math.PI / 2;
    btn.rotation.y = -cfg.angle;
    btn.position.set(Math.cos(cfg.angle) * 0.435, 0.01, Math.sin(cfg.angle) * 0.435);
    btn.castShadow = true;
    body.add(btn);
  }

  // Watch lugs (top and bottom pairs)
  for (const zDir of [-1, 1]) {
    for (const xDir of [-1, 1]) {
      const lug = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 0.18), titaniumMat);
      lug.position.set(xDir * 0.19, -0.01, zDir * 0.44);
      lug.castShadow = true;
      body.add(lug);
    }
  }

  // Curved silicone strap segments and buckle
  function addStrap(zDir) {
    const segCount = 6;
    for (let i = 0; i < segCount; i++) {
      const t = i / (segCount - 1);
      const seg = new THREE.Mesh(new THREE.BoxGeometry(0.31 - t * 0.03, 0.042, 0.145), strapMat);
      const z = zDir * (0.51 + i * 0.125);
      const y = -0.015 - Math.sin(t * Math.PI * 0.65) * 0.095;
      seg.position.set(0, y, z);
      seg.rotation.x = zDir * (0.12 + t * 0.22);
      seg.castShadow = true;
      seg.receiveShadow = true;
      body.add(seg);
    }
    // Buckle on top strap
    if (zDir === -1) {
      const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.08), steelMat);
      buckle.position.set(0, -0.105, -1.21);
      buckle.rotation.x = -0.24;
      body.add(buckle);
    }
  }
  addStrap(-1);
  addStrap(1);

  return root;
}

function buildAgentCompass(THREE) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc49a55,
    metalness: 0.48,
    roughness: 0.43,
  });
  const jadeMat = new THREE.MeshStandardMaterial({
    color: 0x7cba9e,
    emissive: new THREE.Color(0x2da892),
    emissiveIntensity: 0.26,
    roughness: 0.5,
    metalness: 0.18,
  });

  const baseWood = new THREE.MeshStandardMaterial({ color: 0x4b2d21, roughness: .81 });
  addPavilionMesh(THREE, root, new THREE.CylinderGeometry(.38, .43, .10, 32), baseWood, 0, -.688, -.08);
  addPavilionMesh(THREE, root, new THREE.CylinderGeometry(.34, .37, .044, 32), brassMat, 0, -.621, -.08);
  addPavilionMesh(THREE, root, new THREE.CylinderGeometry(.061, .12, .219, 20), brassMat, 0, -.498, -.082);

  // The rings move within the fixed outer rim.
  body.add(new THREE.Mesh(new THREE.TorusGeometry(.417, .024, 14, 48), brassMat));
  const armillary = new THREE.Group();
  body.add(armillary);

  const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.022, 16, 48), brassMat);
  ringOuter.rotation.x = Math.PI * .37;
  ringOuter.castShadow = true;
  armillary.add(ringOuter);

  const ringMid = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.018, 16, 42), brassMat);
  ringMid.rotation.y = Math.PI / 3;
  ringMid.rotation.x = 0.45;
  ringMid.castShadow = true;
  armillary.add(ringMid);

  const ringInner = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.014, 14, 36), brassMat);
  ringInner.rotation.x = Math.PI / 2.2;
  ringInner.rotation.z = 0.5;
  armillary.add(ringInner);

  // Glowing celadon-jade core orb
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.115, 2), jadeMat);
  armillary.add(core);

  // Small orbiting node spheres
  const nodes = new THREE.Group();
  armillary.add(nodes);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const node = new THREE.Mesh(
      new THREE.SphereGeometry(0.028, 12, 12),
      new THREE.MeshStandardMaterial({
        color: 0xffdf99,
        emissive: new THREE.Color(0xffb85c),
        emissiveIntensity: 0.9,
      })
    );
    node.userData.angle = a;
    node.position.set(Math.cos(a) * 0.285, Math.sin(a) * 0.14, Math.sin(a) * 0.24);
    nodes.add(node);
  }

  return {
    group: root,
    body,
    update(elapsed, focus) {
      ringOuter.rotation.y = .68 + elapsed * .36;
      ringMid.rotation.x = .6 + elapsed * .52;
      ringInner.rotation.z = .84 + elapsed * .62;
      nodes.rotation.y = -elapsed * .57;
      const radius = .27 - focus * .105;
      for (const node of nodes.children) {
        const angle = node.userData.angle + elapsed * .72;
        node.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, Math.sin(angle) * .15);
      }
      jadeMat.emissiveIntensity = .31 + focus * .31 + Math.sin(elapsed * 2.1) * .055;
    },
  };
}

function addPavilionMesh(THREE, parent, geometry, material, x, y, z) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function buildPavilionWatch(THREE, _filmArtwork, fishArtwork) {
  const group = new THREE.Group();
  const body = new THREE.Group();
  const tilt = new THREE.Group();
  tilt.rotation.x = Math.PI * .405;
  tilt.add(buildGarminWatch(THREE, fishArtwork));
  body.add(tilt);
  group.add(body);

  const walnut = new THREE.MeshStandardMaterial({ color: 0x563526, roughness: .73 });
  const bronze = new THREE.MeshStandardMaterial({ color: 0xa87848, roughness: .43, metalness: .51 });
  const padding = new THREE.MeshStandardMaterial({ color: 0x3e4b49, roughness: .87 });
  const add = (geometry, material, x, y, z) => addPavilionMesh(THREE, group, geometry, material, x, y, z);
  add(new THREE.BoxGeometry(1.13, .106, .77), walnut, 0, -1.257, -.03).rotation.x = .12;
  add(new THREE.BoxGeometry(1.04, .030, .70), bronze, 0, -1.197, -.03).rotation.x = .12;
  add(new THREE.BoxGeometry(.94, .052, .62), padding, 0, -1.167, -.03).rotation.x = .12;
  add(new THREE.BoxGeometry(.24, 1.08, .13), walnut, 0, -.58, -.27).rotation.x = -.25;
  for (const x of [-.446, .446]) {
    add(new THREE.CylinderGeometry(.031, .031, .016, 16), bronze, x, -1.153, .22);
  }

  return { group, body };
}

let pavilionFilmArtwork;
let pavilionFishArtwork;
function loadPavilionArtwork(src) {
  const image = new Image();
  image.src = src;
  return image.decode().then(() => image, () => null);
}

function loadPavilionAssets() {
  pavilionFilmArtwork ??= loadPavilionArtwork('assets/island-pavilion-taoyuan-official-stills.webp');
  pavilionFishArtwork ??= loadPavilionArtwork('assets/island-pavilion-bedtime-face.webp');
  return Promise.all([loadThree(), loadPavilionBackdrop(), pavilionFilmArtwork, pavilionFishArtwork]);
}

function buildPavilionViewer(THREE, frames) {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);
  body.rotation.y = -.16;
  const wood = document.createElement('canvas');
  wood.width = 384;
  wood.height = 192;
  const grain = wood.getContext('2d');
  grain.fillStyle = '#855336';
  grain.fillRect(0, 0, wood.width, wood.height);
  for (let y = 0; y < wood.height; y += 1.7) {
    grain.beginPath();
    for (let x = 0; x <= wood.width; x += 8) {
      const line = y + Math.sin(x * .024 + y * .52) * 1.25 + Math.sin(x * .057 + y * .18) * .76;
      if (x === 0) grain.moveTo(x, line);
      else grain.lineTo(x, line);
    }
    grain.strokeStyle = y % 3.3 < 1.9 ? '#edd0a952' : '#2a150d5c';
    grain.lineWidth = .64;
    grain.stroke();
  }
  const woodMap = new THREE.CanvasTexture(wood);
  woodMap.colorSpace = THREE.SRGBColorSpace;
  const walnut = new THREE.MeshStandardMaterial({ color: 0xbca992, map: woodMap, roughness: .76 });
  const trim = new THREE.MeshStandardMaterial({ color: 0xe6c6a2, map: woodMap, roughness: .69 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xcd9f5e, roughness: .39, metalness: .48 });
  const darkBrass = new THREE.MeshStandardMaterial({ color: 0x6c4c30, roughness: .43, metalness: .46 });
  const black = new THREE.MeshStandardMaterial({ color: 0x211411, roughness: .84 });
  const add = (geometry, material, x, y, z, parent = body) =>
    addPavilionMesh(THREE, parent, geometry, material, x, y, z);
  const box = (w, h, d, x, y, z, material) => add(new THREE.BoxGeometry(w, h, d), material, x, y, z);
  const stud = (radius, x, y, z) => {
    const node = add(new THREE.CylinderGeometry(radius, radius, .025, 16), brass, x, y, z);
    node.rotation.x = Math.PI / 2;
  };

  box(1.64, .952, .51, 0, .011, 0, walnut);
  box(1.73, .085, .58, 0, .495, -.006, trim);
  box(1.76, .102, .60, 0, -.481, -.006, trim);
  box(1.57, .817, .05, 0, .019, .271, trim);
  box(1.40, .722, .047, -.025, .056, .31, darkBrass);
  box(1.26, .662, .045, -.025, .055, .339, black);
  box(1.21, .018, .04, -.025, -.275, .377, brass);
  box(1.21, .016, .04, -.025, .383, .377, brass);
  box(.018, .66, .041, -.638, .055, .376, brass);
  box(.018, .66, .041, .589, .055, .376, brass);
  for (const x of [-.734, .72]) {
    for (const y of [-.354, .383]) stud(.025, x, y, .306);
  }
  for (let i = 0; i < 7; i++) {
    box(.084, .025, .022, -.323 + i * .104, -.365, .304, darkBrass);
  }

  for (const x of [-.63, .63]) {
    box(.182, .102, .35, x, -.566, -.094, walnut);
    box(.218, .03, .37, x, -.622, -.094, darkBrass);
  }

  const reel = new THREE.Group();
  reel.position.set(.865, .34, -.188);
  reel.rotation.y = -.27;
  body.add(reel);
  const spool = add(new THREE.CylinderGeometry(.259, .259, .081, 34), black, 0, 0, 0, reel);
  spool.rotation.x = Math.PI / 2;
  for (const z of [-.055, .055]) {
    add(new THREE.TorusGeometry(.276, .034, 12, 48), brass, 0, 0, z, reel);
  }
  const hub = add(new THREE.CylinderGeometry(.049, .051, .168, 19), brass, 0, 0, 0, reel);
  hub.rotation.x = Math.PI / 2;
  for (let i = 0; i < 5; i++) {
    const spoke = add(new THREE.BoxGeometry(.047, .228, .026), brass, 0, 0, .066, reel);
    const angle = i * 2 * Math.PI / 5;
    spoke.rotation.z = angle;
    spoke.position.set(-Math.sin(angle) * .13, Math.cos(angle) * .13, .066);
  }

  const screen = document.createElement('canvas');
  screen.width = 640;
  screen.height = 360;
  const ctx = screen.getContext('2d');
  const texture = new THREE.CanvasTexture(screen);
  texture.colorSpace = THREE.SRGBColorSpace;
  add(new THREE.PlaneGeometry(1.162, .626), new THREE.MeshBasicMaterial({
    map: texture, toneMapped: false,
  }), -.025, .054, .379);
  let frameIndex = 2;
  let frameAt = 0;

  function showFrame(index, time) {
    frameIndex = index;
    frameAt = time;
    ctx.fillStyle = '#211813';
    ctx.fillRect(0, 0, screen.width, screen.height);
    if (frames) {
      const frameW = frames.naturalWidth / 2;
      const frameH = frames.naturalHeight / 2;
      ctx.drawImage(frames, (index % 2) * frameW, Math.floor(index / 2) * frameH,
        frameW, frameH, 0, 0, screen.width, screen.height);
      const shade = ctx.createLinearGradient(0, 0, 0, screen.height);
      shade.addColorStop(0, '#7d4f292e');
      shade.addColorStop(.26, '#00000000');
      shade.addColorStop(.81, '#00000000');
      shade.addColorStop(1, '#11090151');
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, screen.width, screen.height);
    }
    texture.needsUpdate = true;
  }

  showFrame(2, 0);
  return {
    group,
    hasFrames: Boolean(frames),
    setActive(active, time) { showFrame(active ? 0 : 2, time); },
    next(time) { showFrame((frameIndex + 1) % 4, time); },
    update(time, focus, active, still) {
      if (!still && active && focus > .8) {
        if (time - frameAt > 2.55) this.next(time);
        reel.rotation.z = -time * .28;
      }
    },
  };
}

function createPavilion3DController() {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  let THREE;
  let room;
  let canvas;
  let backdrop;
  let artwork;
  let renderer;
  let scene;
  let camera;
  let sky;
  let keyLight;
  let raycaster;
  let pointer;
  let items;
  let labels;
  let onSelect;
  let onBackdrop;
  let selection = null;
  let hovered = null;
  let press = null;
  let flight = null;
  let frame = 0;
  let clockStart = 0;
  let width = 0;
  let height = 0;
  let portrait = false;
  let view = { zoom: 1, x: 0, y: 0 };

  const configs = [
    { id: 'garmin', build: buildPavilionWatch,
      wide: [.285, .736], tall: [.223, .706], size: [171, .255], modelSize: 2.56,
      foot: -1.31, shadow: [.61, .145], zoom: [2.16, 2.13], focus: [.324, .538, .382], hit: [1.10, 2.53, .68] },
    { id: 'agent-hub', build: buildAgentCompass,
      wide: [.505, .704], tall: [.50, .680], size: [146, .241], modelSize: 1.19,
      foot: -.737, shadow: [.90, .22], zoom: [2.18, 2.02], focus: [.354, .519, .373], hit: [1.01, 1.25, .91] },
    { id: 'film', build: buildPavilionViewer,
      wide: [.71, .672], tall: [.778, .705], size: [205, .255], modelSize: 1.97,
      foot: -.637, shadow: [1.02, .175], zoom: [2.24, 2.15], focus: [.651, .532, .381], hit: [2, 1.33, .86] },
  ];

  function elapsed() {
    return (performance.now() - clockStart) * .001;
  }

  function useArtwork(image) {
    artwork = image;
    backdrop.style.backgroundImage = image ? `url("${image.src}")` : '';
    portrait = Boolean(image && image.naturalHeight > image.naturalWidth);
    onBackdrop?.(image, backdrop);
  }

  function build(frames, fishArtwork) {
    backdrop = document.createElement('div');
    backdrop.className = 'island-pavilion-backdrop';
    canvas = document.createElement('canvas');
    canvas.className = 'island-pavilion-canvas';

    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setClearColor(0, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(39, 1, .1, 40);
    camera.position.set(0, 0, 9);
    camera.updateMatrixWorld();

    sky = new THREE.HemisphereLight(0xfff2db, 0xbd8860, 2.05);
    keyLight = new THREE.DirectionalLight(0xffd299, 2.7);
    keyLight.position.set(-3, 4.7, 6);
    const rim = new THREE.DirectionalLight(0x9acacd, .94);
    rim.position.set(3.7, 1.3, -1.8);
    scene.add(sky, keyLight, rim);

    raycaster = new THREE.Raycaster();
    pointer = new THREE.Vector2();
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = shadowCanvas.height = 96;
    const shadowContext = shadowCanvas.getContext('2d');
    const shadowGradient = shadowContext.createRadialGradient(48, 48, 4, 48, 48, 47);
    shadowGradient.addColorStop(0, 'rgba(35, 12, 5, .74)');
    shadowGradient.addColorStop(.57, 'rgba(35, 12, 5, .48)');
    shadowGradient.addColorStop(1, 'rgba(35, 12, 5, 0)');
    shadowContext.fillStyle = shadowGradient;
    shadowContext.fillRect(0, 0, 96, 96);
    const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
    const shadowFinish = new THREE.MeshBasicMaterial({
      map: shadowTexture, transparent: true, depthWrite: false, toneMapped: false,
    });
    items = configs.map(config => {
      const model = config.build(THREE, frames, fishArtwork);
      const proxy = new THREE.Mesh(new THREE.BoxGeometry(...config.hit), new THREE.MeshBasicMaterial({ visible: false }));
      proxy.userData.pavilionId = config.id;
      proxy.position.z = .15;
      model.group.add(proxy);
      const contact = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadowFinish);
      contact.renderOrder = -1;
      scene.add(contact);
      scene.add(model.group);
      return { ...config, ...model, proxy, contact, angleX: 0, angleY: 0, attention: 0, x: 0, y: 0 };
    });

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', () => { press = null; });
    canvas.addEventListener('pointerleave', () => setHovered(null));
  }

  function applyLighting() {
    const day = document.documentElement.dataset.islandLight === 'day';
    sky.color.setHex(day ? 0xfff0d5 : 0xbad6d1);
    sky.intensity = day ? 2.38 : 1.83;
    keyLight.color.setHex(day ? 0xffe4c0 : 0xffcb84);
    keyLight.intensity = day ? 2.32 : 3.01;
  }

  function placeObjects() {
    const aspect = artwork ? artwork.naturalWidth / artwork.naturalHeight : 16 / 9;
    const artHeight = Math.max(height, width / aspect);
    // Let the portrait plate retain its whole tabletop on narrow phones.
    const artWidth = portrait ? width : artHeight * aspect;
    backdrop.style.backgroundSize = `${artWidth}px ${artHeight}px`;

    const unitsPerPixel = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / height;
    const compact = width <= 720;
    for (const item of items) {
      const [x, y] = portrait ? item.tall : item.wide;
      item.x = width / 2 + (x - .5) * artWidth;
      const seatY = height / 2 + (y - .5) * artHeight;
      const pixels = compact ? width * item.size[1] : Math.min(item.size[0], height * item.size[0] / 810);
      const scale = pixels * unitsPerPixel / item.modelSize;
      item.y = seatY + item.foot * scale / unitsPerPixel;
      item.group.position.set((item.x - width / 2) * unitsPerPixel,
        (height / 2 - item.y) * unitsPerPixel, 0);
      item.group.scale.setScalar(scale);
      item.contact.position.set((item.x - width / 2 + pixels * .08) * unitsPerPixel,
        (height / 2 - seatY + 1) * unitsPerPixel, -.46 * scale);
      item.contact.scale.set(item.shadow[0] * pixels * unitsPerPixel,
        item.shadow[1] * pixels * unitsPerPixel, 1);
      const label = labels.get(item.id);
      if (label) {
        const halfWidth = (label.offsetWidth || 115) / 2 + 10;
        const tagX = clamp(item.x, halfWidth, width - halfWidth);
        const tagY = clamp(seatY + (compact ? 24 : 27), 72, height - 25);
        label.style.transform = `translate3d(${tagX.toFixed(1)}px, ${tagY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
    }
    scene.updateMatrixWorld(true);
  }

  function targetView(item) {
    if (!item) return { zoom: 1, x: 0, y: 0 };
    const compact = width <= 720;
    const zoom = item.zoom[compact ? 1 : 0];
    const [wideX, wideY, compactY] = item.focus;
    return {
      zoom,
      x: clamp(width * (compact ? .50 : wideX) - item.x * zoom, width * (1 - zoom), 0),
      y: clamp(height * (compact ? compactY : wideY) - item.y * zoom, height * (1 - zoom), 0),
    };
  }

  function draw() {
    const { zoom, x, y } = view;
    camera.setViewOffset(width, height, -x / zoom, -y / zoom, width / zoom, height / zoom);
    backdrop.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${zoom})`;
    renderer.render(scene, camera);
  }

  function resize() {
    if (!room) return;
    width = room.clientWidth || window.innerWidth;
    height = room.clientHeight || window.innerHeight;
    const ratio = renderer.getPixelRatio();
    if (canvas.width !== Math.floor(width * ratio) || canvas.height !== Math.floor(height * ratio)) {
      renderer.setSize(width, height, false);
    }
    placeObjects();
    const target = targetView(selection);
    if (flight) {
      flight = { from: { ...view }, to: target, start: performance.now() };
    } else {
      view = target;
    }
    draw();
  }

  function setHovered(item) {
    if (hovered === item) return;
    hovered = item;
    for (const [id, label] of labels || []) label.classList.toggle('is-hovered', item?.id === id);
  }

  function pick(event) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    pointer.set((event.clientX - rect.left) * 2 / rect.width - 1,
      1 - (event.clientY - rect.top) * 2 / rect.height);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(items.map(item => item.proxy), false)[0];
    return hit ? items.find(item => item.id === hit.object.userData.pavilionId) : null;
  }

  function onPointerDown(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const hit = pick(event);
    press = { x: event.clientX, y: event.clientY, moved: false, model: hit === selection && hit?.body ? hit : null };
    if (press.model) canvas.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event) {
    if (press?.model && !reducedMotion.matches) {
      const dx = event.clientX - press.x;
      const dy = event.clientY - press.y;
      if (!press.moved && Math.hypot(dx, dy) < 4) return;
      press.moved = true;
      press.x = event.clientX;
      press.y = event.clientY;
      press.model.angleY += dx * .012;
      press.model.angleX = clamp(press.model.angleX + dy * .008, -.43, .43);
      canvas.style.cursor = 'grabbing';
      return;
    }
    const hit = pick(event);
    setHovered(hit);
    canvas.style.cursor = hit ? (hit === selection && hit.body ? 'grab' : 'pointer') : '';
  }

  function onPointerUp(event) {
    const down = press;
    press = null;
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    if (!down || down.moved) return;
    const hit = pick(event);
    if (hit && hit === selection && hit.next) {
      nextFilmFrame();
    } else {
      select(hit?.id ?? null);
    }
  }

  function select(id) {
    if (!room) return;
    const next = items.find(item => item.id === id) || null;
    if (selection === next) return;
    selection?.setActive?.(false, elapsed());
    selection = next;
    selection?.setActive?.(true, elapsed());
    onSelect?.(selection?.id ?? null, false);
    for (const label of labels.values()) label.classList.add('is-hidden');
    const target = targetView(selection);
    if (reducedMotion.matches) {
      flight = null;
      view = target;
      draw();
      land();
    } else {
      flight = { from: { ...view }, to: target, start: performance.now() };
    }
  }

  function land() {
    if (!selection) {
      for (const label of labels.values()) label.classList.remove('is-hidden');
    }
    onSelect?.(selection?.id ?? null, true);
  }

  function nextFilmFrame() {
    if (selection?.id !== 'film') return;
    selection.next(elapsed());
    draw();
  }

  function animate(now) {
    if (!room) return;
    frame = requestAnimationFrame(animate);
    if (room.style.opacity === '0' && !flight) return;
    const time = (now - clockStart) * .001;
    const still = reducedMotion.matches;
    if (flight) {
      const progress = still ? 1 : clamp((now - flight.start) / 675, 0, 1);
      const fade = progress * progress * (3 - 2 * progress);
      for (const key of ['zoom', 'x', 'y']) view[key] = THREE.MathUtils.lerp(flight.from[key], flight.to[key], fade);
      if (progress === 1) {
        flight = null;
        land();
      }
    }

    for (const item of items) {
      const active = item === selection;
      const isHovered = !selection && item === hovered;
      if (!active) {
        item.angleX *= .88;
        item.angleY *= .88;
      }
      item.attention = THREE.MathUtils.lerp(item.attention, active ? 1 : isHovered ? .68 : 0, still ? 1 : .11);
      item.hoverLift = THREE.MathUtils.lerp(item.hoverLift || 0, isHovered && !still ? 1 : 0, still ? 1 : .12);
      if (item.body?.isGroup) {
        const hoverSway = item.hoverLift * Math.sin(time * 3.1) * .12;
        const hoverNod = item.hoverLift * -.08;
        item.body.position.y = item.hoverLift * .055;
        item.body.rotation.x = item.angleX + hoverNod;
        item.body.rotation.y = item.angleY + hoverSway;
      }
      item.update?.(still ? 0 : time, item.attention, active, still);
    }
    draw();
  }

  pavilionPortrait.addEventListener('change', async () => {
    if (!room) return;
    const pending = loadPavilionBackdrop();
    const image = await pending;
    if (!room || pending !== loadPavilionBackdrop()) return;
    useArtwork(image);
    resize();
  });

  return {
    items: PAVILION_ITEMS,
    preload() {
      return loadPavilionAssets().catch(() => null);
    },
    async mount(container, { labels: tags, onSelect: onFocus, onBackdrop: onArtwork }) {
      const [engine, image, frames, fishArtwork] = await loadPavilionAssets();
      THREE = engine;
      if (!renderer) build(frames, fishArtwork);
      room = container;
      labels = new Map(tags.map(tag => [tag.dataset.pavilionLabel, tag]));
      onSelect = onFocus;
      onBackdrop = onArtwork;
      selection = hovered = press = flight = null;
      clockStart = performance.now();
      for (const item of items) {
        item.angleX = item.angleY = item.attention = 0;
        item.body?.rotation.set(0, 0, 0);
        item.setActive?.(false, 0);
      }
      useArtwork(image);
      applyLighting();
      room.replaceChildren(backdrop, canvas);
      resize();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(animate);
      return true;
    },
    select,
    resize,
    nextFilmFrame,
    hasFilmFrames() { return items?.find(item => item.id === 'film')?.hasFrames ?? false; },
    unmount() {
      cancelAnimationFrame(frame);
      frame = 0;
      room = labels = onSelect = onBackdrop = null;
      selection = hovered = press = flight = null;
    },
  };
}

window.islandPavilion3D = createPavilion3DController();
