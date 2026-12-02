/* Three workshop props, registered to the perspective of the painted table. */
function makeWorkshopModels(THREE, artwork) {
  const material = (color, roughness = .68, metalness = 0) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });

  const canvasMap = (width, height, draw) => {
    const surface = document.createElement('canvas');
    surface.width = width;
    surface.height = height;
    draw(surface.getContext('2d'), width, height);
    const map = new THREE.CanvasTexture(surface);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  };

  const grain = canvasMap(384, 192, (ctx, w, h) => {
    const base = ctx.createLinearGradient(0, 0, 0, h);
    base.addColorStop(0, '#a46740');
    base.addColorStop(.46, '#925431');
    base.addColorStop(1, '#794328');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 1.8) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 8) {
        const offset = 1.7 * Math.sin(x * .044 + y * .49) + 2 * Math.cos(x * .009 + y * .37);
        if (x === 0) ctx.moveTo(x, y + offset);
        else ctx.lineTo(x, y + offset);
      }
      ctx.lineWidth = y % 3 > 1.5 ? .7 : 1.2;
      ctx.strokeStyle = y % 4 > 1.8 ? '#ffe0ad49' : '#44211663';
      ctx.stroke();
    }
  });
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.repeat.set(.68, .8);

  const wood = material(0xe2b189, .69);
  wood.map = grain;
  const darkWood = material(0x673b29, .77);
  const gold = material(0xc69b55, .37, .46);
  const brass = material(0x8a6239, .49, .36);
  const jade = material(0x386764, .48);
  const red = material(0x9d4e38, .51);
  const ink = material(0x433026, .81);
  const ivory = material(0xe7cca0, .89);
  const pageEdge = material(0xba925b, .82);

  function place(parent, mesh, x, y, z) {
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function block(parent, w, h, d, x, y, z, finish, radius = .022) {
    const b = Math.min(radius, w * .18, h * .3, d * .18);
    const shape = new THREE.Shape();
    const u = w / 2 - b;
    const v = d / 2 - b;
    shape.moveTo(-u, -v);
    shape.lineTo(u, -v);
    shape.lineTo(u, v);
    shape.lineTo(-u, v);
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: h - b * 2, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 1,
    });
    geometry.rotateX(-Math.PI / 2);
    geometry.center();
    return place(parent, new THREE.Mesh(geometry, finish), x, y, z);
  }

  function cylinder(parent, radius, height, x, y, z, finish, segments = 14) {
    return place(parent, new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, segments), finish), x, y, z);
  }

  function beam(parent, a, b, thickness, finish) {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    const middle = start.clone().lerp(end, .5);
    const part = block(parent, thickness, start.distanceTo(end), thickness,
      middle.x, middle.y, middle.z, finish);
    part.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.sub(start).normalize());
  }

  function face(parent, w, d, x, y, z, map) {
    const finish = new THREE.MeshStandardMaterial({ map, roughness: .88 });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), finish);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function diagramPage(draw) {
    return canvasMap(256, 352, (ctx, w, h) => {
      const paper = ctx.createLinearGradient(0, 0, w, h);
      paper.addColorStop(0, '#f7e5be');
      paper.addColorStop(1, '#e8cca0');
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#9773495c';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(16, 16, w - 32, h - 32);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      draw(ctx);
    });
  }

  function dialoguePage(ctx) {
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#956951';
    ctx.fillStyle = '#e8c89a';
    ctx.beginPath();
    ctx.moveTo(129, 168);
    ctx.bezierCurveTo(211, 139, 227, 225, 174, 233);
    ctx.lineTo(178, 253);
    ctx.lineTo(152, 236);
    ctx.bezierCurveTo(93, 240, 84, 181, 129, 168);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#49685d';
    ctx.fillStyle = '#eadbb5';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(105, 97);
    ctx.bezierCurveTo(180, 90, 208, 159, 145, 181);
    ctx.bezierCurveTo(121, 190, 104, 187, 90, 183);
    ctx.lineTo(60, 202);
    ctx.lineTo(67, 174);
    ctx.bezierCurveTo(23, 149, 54, 99, 105, 97);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#49685d';
    for (const x of [86, 109, 132]) {
      ctx.beginPath();
      ctx.arc(x, 143, 4.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function optionsPage(ctx) {
    ctx.strokeStyle = '#86674c';
    ctx.lineWidth = 4.8;
    ctx.beginPath();
    ctx.moveTo(128, 124);
    ctx.lineTo(128, 160);
    ctx.moveTo(69, 194);
    ctx.lineTo(69, 160);
    ctx.lineTo(187, 160);
    ctx.lineTo(187, 194);
    ctx.moveTo(128, 160);
    ctx.lineTo(128, 194);
    ctx.stroke();

    ctx.fillStyle = '#49685d';
    ctx.beginPath();
    ctx.roundRect(96, 91, 64, 36, 9);
    ctx.fill();
    for (const x of [69, 128, 187]) {
      const chosen = x === 128;
      ctx.strokeStyle = chosen ? '#49685d' : '#86674c';
      ctx.fillStyle = chosen ? '#49685d' : '#eadbb5';
      ctx.beginPath();
      ctx.arc(x, 214, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.lineWidth = 5.5;
    ctx.strokeStyle = '#f7e5be';
    ctx.beginPath();
    ctx.moveTo(117, 214);
    ctx.lineTo(125, 222);
    ctx.lineTo(140, 205);
    ctx.stroke();
  }

  const artMaps = artwork.map(image => {
    if (!image) return null;
    const map = new THREE.Texture(image);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    map.needsUpdate = true;
    return map;
  });

  function commerce() {
    const group = new THREE.Group();
    block(group, 1.60, .095, 1.24, 0, .057, -.04, darkWood);
    block(group, 1.49, .045, 1.13, 0, .118, -.04, ink);
    for (const side of [-1, 1]) {
      block(group, 1.60, .15, .12, 0, .153, -.04 + .56 * side, wood, .027);
      block(group, .11, .15, 1.12, side * .74, .153, -.04, wood, .027);
      for (const end of [-1, 1]) {
        cylinder(group, .029, .009, side * .738, .233, -.04 + end * .56, gold);
      }
    }
    block(group, 1.44, .11, .091, 0, .175, -.22, wood);
    block(group, 1.44, .014, .018, 0, .234, -.22, gold, .001);

    const beadShape = new THREE.LatheGeometry([
      [0, -.048], [.047, -.048], [.074, -.026], [.079, -.013],
      [.079, .013], [.074, .026], [.047, .048], [0, .048],
    ].map(([r, y]) => new THREE.Vector2(r, y)), 16);
    beadShape.rotateX(Math.PI / 2);
    const shiftingBeads = [];
    for (let i = 0; i < 8; i++) {
      const rodX = (i - 3.5) * .174;
      cylinder(group, .011, 1.065, rodX, .174, -.04, brass, 8).rotation.x = Math.PI / 2;
      [-.49, -.37, -.045, .075, .195, .315].forEach((z, j) => {
        const finish = j < 2 ? red : i % 3 === 1 ? jade : ivory;
        const bead = place(group, new THREE.Mesh(beadShape, finish), rodX, .187, z);
        if (j >= 4 && i >= 3 && i <= 5) shiftingBeads.push({ bead, z, shift: .086 + i * .014 });
      });
    }

    return {
      id: 'commerce', group, width: 1.60, yaw: -.11,
      pose: progress => shiftingBeads.forEach(({ bead, z, shift }) => { bead.position.z = z - shift * progress; }),
    };
  }

  function education() {
    const group = new THREE.Group();
    block(group, 1.54, .09, .81, 0, .046, .08, darkWood);
    block(group, 1.24, .05, .60, 0, .111, .095, wood);
    for (const side of [-1, 1]) {
      const x = side * .60;
      beam(group, [x, .08, -.31], [x, .67, -.30], .102, wood);
      beam(group, [x, .08, .40], [x, .64, -.30], .083, darkWood);
    }

    const stand = new THREE.Group();
    group.add(stand);
    stand.position.set(0, .44, .026);
    stand.rotation.x = .48;
    block(stand, 1.68, .081, 1.07, 0, -.035, 0, wood, .027);
    block(stand, 1.78, .095, .09, 0, .001, .517, darkWood);
    block(stand, 1.60, .068, .99, 0, .05, .003, jade, .018);

    for (const side of [-1, 1]) {
      const x = side * .381;
      block(stand, .746, .071, .903, x, .103, -.006, pageEdge, .016);
      for (let i = 0; i < 3; i++) {
        block(stand, .739, .007, .905, x, .084 + i * .018, -.007, ivory, .001);
      }
      block(stand, .727, .034, .892, x, .146, -.012, ivory, .011);
      face(stand, .694, .858, x, .165, -.012,
        diagramPage(side < 0 ? dialoguePage : optionsPage));
    }

    const spine = cylinder(stand, .014, .91, 0, .165, -.006, pageEdge, 12);
    spine.rotation.x = Math.PI / 2;
    block(stand, .095, .013, .19, .48, .18, .423, red, .003);
    block(stand, .094, .012, .12, .48, .151, .549, red, .003).rotation.x = -.51;
    for (const x of [-.69, .69]) cylinder(stand, .024, .013, x, .054, .523, brass);

    return { id: 'education-agent', group, width: 1.78, yaw: .055,
      pose: progress => { stand.rotation.x = .48 + progress * .08; } };
  }

  function creative() {
    const group = new THREE.Group();
    block(group, 2.10, .15, 1.30, 0, .098, 0, darkWood, .035);
    block(group, 2.03, .055, 1.23, 0, .194, 0, wood, .024);
    for (const x of [-.87, .87]) {
      block(group, .18, .065, .86, x, .03, .01, darkWood);
      cylinder(group, .026, .008, x, .227, .54, gold);
    }
    block(group, 2.03, .022, .022, 0, .172, .652, brass, .004);

    const board = new THREE.Group();
    group.add(board);
    board.position.set(.27, .47, -.204);
    board.rotation.x = .34;
    beam(group, [-.14, .19, -.49], [-.14, .54, -.51], .084, wood);
    beam(group, [.65, .19, -.49], [.65, .54, -.51], .084, wood);
    block(board, 1.43, .094, .82, 0, 0, 0, wood, .026);
    block(board, 1.29, .030, .679, 0, .052, 0, ivory, .006);
    if (artMaps[0]) face(board, 1.217, .604, 0, .069, 0, artMaps[0]);
    for (const x of [-.662, .662]) {
      for (const z of [-.351, .351]) cylinder(board, .022, .009, x, .05, z, gold);
    }

    const rack = new THREE.Group();
    group.add(rack);
    rack.position.set(-.733, .238, -.19);
    block(rack, .44, .067, .66, 0, .0, 0, jade);
    block(rack, .044, .40, .638, -.213, .166, 0, wood);
    block(rack, .045, .39, .637, .213, .164, 0, wood);
    const images = [];
    for (let i = 0; i < 3; i++) {
      const card = new THREE.Group();
      rack.add(card);
      card.position.set(.009, .30 + (2 - i) * .09, (i - 1) * .172);
      card.rotation.x = 1.20 - i * .06;
      block(card, .353, .028, .45, 0, 0, 0, ivory, .005);
      if (artMaps[i]) face(card, .301, .367, 0, .015, -.013, artMaps[i]);
      images.push({ card, y: card.position.y, z: card.position.z });
    }

    const tileXs = [-.684, -.227, .229, .684];
    for (const x of tileXs) {
      block(group, .372, .027, .326, x, .223, .411, ink, .007);
    }
    block(group, .28, .026, .23, tileXs[0], .248, .414, ivory, .004);
    if (artMaps[1]) face(group, .238, .189, tileXs[0], .262, .414, artMaps[1]);
    for (let i = 0; i < 3; i++) {
      block(group, .245, .012, .21, tileXs[1] - (.012 * i), .24 + i * .013, .415, i ? ivory : jade, .003);
    }
    block(group, .147, .005, .028, tileXs[1] - .012, .276, .36, red, .001);
    block(group, .105, .005, .014, tileXs[1] - .036, .276, .417, brass, .001);
    cylinder(group, .112, .034, tileXs[2], .254, .414, brass).castShadow = false;
    cylinder(group, .086, .005, tileXs[2], .273, .414, ink);
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * 2 / 5;
      cylinder(group, .017, .008, tileXs[2] + .058 * Math.cos(angle), .277,
        .414 + .058 * Math.sin(angle), gold, 9);
    }
    block(group, .278, .026, .23, tileXs[3], .245, .414, pageEdge);
    const panelColors = [jade, red, ivory, gold];
    for (let i = 0; i < 4; i++) {
      block(group, .117, .009, .087, tileXs[3] + (i % 2 - .5) * .125,
        .263, .414 + (Math.floor(i / 2) - .5) * .097, panelColors[i], .002);
    }

    return {
      id: 'creative-tools', group, width: 2.10, yaw: .115, focusX: .645,
      pose: progress => {
        images.forEach(({ card, y, z }, index) => {
          card.position.y = y + progress * (.065 + index * .018);
          card.position.z = z - progress * index * .019;
        });
      },
    };
  }

  return [commerce(), education(), creative()];
}

function createWorkshop3D() {
  const illustratedAssets = ['taoyuan-map.webp', 'island-day.webp', 'village.webp'];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
  let assetsPromise;
  let THREE;
  let room;
  let image;
  let labels;
  let onFocus;
  let canvas;
  let renderer;
  let scene;
  let camera;
  let key;
  let sky;
  let raycaster;
  let desk;
  let cursor;
  let items;
  let selection;
  let frame = 0;
  let animation;
  let width = 0;
  let height = 0;
  let current = { zoom: 1, x: 0, y: 0 };

  function preload() {
    if (!assetsPromise) {
      const references = illustratedAssets.map(src => {
        const asset = new Image();
        asset.src = 'assets/' + src;
        return asset.decode().then(() => asset, () => null);
      });
      assetsPromise = Promise.all([loadThree(), ...references]);
    }
    return assetsPromise;
  }

  function addLighting() {
    sky = new THREE.HemisphereLight(0xfff0d2, 0xc09064, 2.05);
    scene.add(sky);
    key = new THREE.DirectionalLight(0xffe1ae, 2.75);
    key.position.set(-3.1, 6.8, 3.5);
    key.target.position.set(0, 0, 2.5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = key.shadow.camera.bottom = -6;
    key.shadow.camera.right = key.shadow.camera.top = 6;
    key.shadow.camera.far = 20;
    key.shadow.normalBias = .017;
    key.shadow.bias = -.00028;
    key.shadow.radius = 3;
    scene.add(key, key.target);
    const rim = new THREE.DirectionalLight(0xa1d5d4, .92);
    rim.position.set(4.5, 3, -4.1);
    scene.add(rim);

    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(34, 34),
      new THREE.ShadowMaterial({ color: 0x231008, opacity: .47, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -.014;
    shadow.receiveShadow = true;
    scene.add(shadow);
  }

  function applyTheme() {
    const isDay = document.documentElement.dataset.islandLight === 'day';
    sky.color.setHex(isDay ? 0xfff1d4 : 0xb6d0cc);
    sky.groundColor.setHex(isDay ? 0xbc865c : 0x9c613c);
    sky.intensity = isDay ? 2.32 : 1.86;
    key.color.setHex(isDay ? 0xffe7bc : 0xffcd89);
    key.intensity = isDay ? 2.30 : 2.95;
  }

  function build(artwork) {
    canvas = document.createElement('canvas');
    canvas.className = 'island-work-canvas';
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setClearColor(0, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(40, 1, .1, 50);
    camera.position.set(0, 7.1, 8.6);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    raycaster = new THREE.Raycaster();
    desk = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    cursor = new THREE.Vector2();
    addLighting();
    items = makeWorkshopModels(THREE, artwork);
    items.forEach(item => {
      item.group.rotation.y = item.yaw;
      item.group.userData.workItem = item;
      scene.add(item.group);
    });

    let hoveredItem = null;
    let hoverRaf = 0;
    function stepHover() {
      hoverRaf = 0;
      if (!room || selection || animation) return;
      let moving = false;
      for (const item of items) {
        const goal = item === hoveredItem && !reduced.matches ? 1 : 0;
        const next = THREE.MathUtils.lerp(item.hoverAmount || 0, goal, .14);
        item.hoverAmount = Math.abs(goal - next) < .004 ? goal : next;
        if (item.hoverAmount !== goal) moving = true;
        item.group.position.y = item.hoverAmount * .05;
        item.group.rotation.y = item.yaw + item.hoverAmount * .09;
        item.pose(item.hoverAmount * .34);
      }
      draw();
      if (moving) hoverRaf = requestAnimationFrame(stepHover);
    }
    function setHover(hit) {
      if (hoveredItem === hit) return;
      hoveredItem = hit;
      for (const item of items) labels?.get(item.id)?.classList.toggle('is-hovered', item === hit);
      if (!hoverRaf && !selection && !animation) hoverRaf = requestAnimationFrame(stepHover);
    }

    canvas.addEventListener('pointermove', event => {
      const hit = selection ? null : itemAt(event);
      canvas.style.cursor = hit ? 'pointer' : '';
      setHover(hit);
    });
    canvas.addEventListener('pointerleave', () => {
      setHover(null);
    });
    canvas.addEventListener('click', event => {
      if (!selection) {
        const item = itemAt(event);
        if (item) select(item.id);
      }
    });
  }

  function itemAt(event) {
    const bounds = canvas.getBoundingClientRect();
    cursor.set((event.clientX - bounds.left) / bounds.width * 2 - 1,
      1 - (event.clientY - bounds.top) / bounds.height * 2);
    raycaster.setFromCamera(cursor, camera);
    const hit = raycaster.intersectObjects(items.map(item => item.group), true)[0];
    if (!hit) return null;
    let node = hit.object;
    while (!node.userData.workItem) node = node.parent;
    return node.userData.workItem;
  }

  function pointOnDesk(x, y) {
    cursor.set(x / width * 2 - 1, 1 - y / height * 2);
    raycaster.setFromCamera(cursor, camera);
    return raycaster.ray.intersectPlane(desk, new THREE.Vector3());
  }

  function focusView(item) {
    if (!item) return { zoom: 1, x: 0, y: 0 };
    const compact = width <= 760;
    const zoom = compact ? 2.02 : 2.16;
    const focalX = compact ? .50 : item.focusX ?? .362;
    return {
      zoom,
      x: clamp(width * focalX - item.anchorX * zoom, width * (1 - zoom), 0),
      y: clamp(height * (compact ? .354 : .57) - item.anchorY * zoom, height * (1 - zoom), 0),
    };
  }

  function draw() {
    camera.setViewOffset(width, height,
      -current.x / current.zoom, -current.y / current.zoom, width / current.zoom, height / current.zoom);
    const view = `translate3d(${current.x}px,${current.y}px,0) scale(${current.zoom})`;
    image.style.transform = view;
    room.style.setProperty('--ambient-view', view);
    renderer.render(scene, camera);
  }

  function resize() {
    if (!room) return;
    const nextWidth = room.clientWidth || window.innerWidth;
    const nextHeight = room.clientHeight || window.innerHeight;
    if (width === nextWidth && height === nextHeight) return;
    width = nextWidth;
    height = nextHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.clearViewOffset();

    const aspect = image.naturalWidth / image.naturalHeight || 16 / 9;
    const paintedHeight = Math.max(height, width / aspect);
    const artY = fraction => height / 2 + (fraction - .5) * paintedHeight;
    const small = width <= 760;
    const tabletop = clamp(artY(.735), height * .63, height - 90);
    const itemSize = small ? Math.min(width * .247, height * .168) :
      Math.min(width * .192, height * .295, 265);
    items.forEach((item, index) => {
      const spacing = small ? .288 : .244;
      const x = width * (.5 + (index - 1) * spacing);
      const anchor = pointOnDesk(x, tabletop);
      const pixelScale = anchor.distanceTo(pointOnDesk(x + 1, tabletop));
      item.group.position.copy(anchor);
      item.group.scale.setScalar(itemSize * pixelScale / item.width);
      item.anchorX = x;
      item.anchorY = tabletop - itemSize * (item.id === 'education-agent' ? .20 : .13);
      const marker = labels.get(item.id);
      if (marker) {
        marker.style.left = `${x}px`;
        marker.style.top = `${Math.min(height - 26, tabletop + itemSize * (small ? .53 : .26))}px`;
      }
    });
    if (animation) {
      // Retarget a flight if viewport dimensions change before it lands.
      animation = { from: { ...current }, to: focusView(selection), start: performance.now() };
    } else {
      current = focusView(selection);
    }
    draw();
  }

  function flight(now) {
    frame = 0;
    const progress = clamp((now - animation.start) / 610, 0, 1);
    const eased = progress * progress * (3 - 2 * progress);
    for (const key of ['zoom', 'x', 'y']) {
      current[key] = THREE.MathUtils.lerp(animation.from[key], animation.to[key], eased);
    }
    for (const item of items) item.pose(eased * (item === selection ? 1 : 0));
    draw();
    if (progress < 1) {
      frame = requestAnimationFrame(flight);
    } else {
      animation = null;
      onFocus(selection?.id ?? null, true);
    }
  }

  function select(id) {
    if (!room || !items) return;
    const item = items.find(entry => entry.id === id) || null;
    if (item === selection) return;
    const last = selection;
    selection = item;
    canvas.style.cursor = '';
    for (const entry of items) {
      entry.hoverAmount = 0;
      entry.group.position.y = 0;
      entry.group.rotation.y = entry.yaw;
    }
    if (last) last.pose(0);
    cancelAnimationFrame(frame);
    onFocus(selection?.id ?? null, false);
    if (reduced.matches) {
      animation = null;
      current = focusView(selection);
      selection?.pose(1);
      draw();
      onFocus(selection?.id ?? null, true);
      return;
    }
    animation = { from: { ...current }, to: focusView(selection), start: performance.now() };
    frame = requestAnimationFrame(flight);
  }

  return {
    preload,
    async mount(container, { background, markers, focus }) {
      const [engine, ...artwork] = await preload();
      THREE = engine;
      if (!renderer) build(artwork);
      room = container;
      image = background;
      labels = new Map(markers.map(marker => [marker.dataset.workLabel, marker]));
      onFocus = focus;
      selection = null;
      animation = null;
      width = height = 0;
      applyTheme();
      items.forEach(item => item.pose(0));
      room.replaceChildren(image, canvas);
      resize();
      return true;
    },
    resize,
    select,
    unmount() {
      cancelAnimationFrame(frame);
      frame = 0;
      animation = null;
      image?.style.removeProperty('transform');
      room?.style.removeProperty('--ambient-view');
      room = image = labels = onFocus = null;
      selection = null;
    },
  };
}

window.islandWork3D = createWorkshop3D();
