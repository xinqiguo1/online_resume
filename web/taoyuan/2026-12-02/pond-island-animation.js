const islandBoatAbout = {};

(() => {
  if (!islandPond) return;

  const canvas = document.querySelector('#pond-canvas');
  const background = canvas.closest('.pond-home');
  const controls = document.querySelector('.pond-island-controls');
  const rippleButton = document.querySelector('#island-ripple');
  const pauseButton = document.querySelector('#island-pause');
  const aboutButton = document.querySelector('#island-boat-about');
  background.setAttribute('aria-label', '桃花岛溪水与漂浮的小舟');

  const context = canvas.getContext('2d');
  const mask = document.createElement('canvas');
  const shoreline = mask.getContext('2d', { willReadFrequently: true });
  if (!context || !shoreline) return;
  controls.hidden = false;

  // Trace the open water shared by both backplates. The outline is inset
  // from the bridge, island edges and overhanging branches.
  const creek = [
    [[.710,.213],[.741,.211],[.744,.25],[.775,.263],[.802,.278],[.81,.297],
      [.783,.316],[.753,.338],[.709,.354],[.669,.359],[.645,.375],
      [.628,.416],[.614,.462],[.618,.498],[.624,.53],[.617,.563],[.605,.596],
      [.609,.625],[.638,.658],[.68,.682],[.733,.705],[.782,.721],[.825,.731],
      [.843,.752],[.819,.782],[.786,.81],[.761,.83],[.738,.852],[.716,.872],
      [.702,.896],[.671,.926],[.65,.957],[.621,.977],[.452,.98],[.434,.944],
      [.406,.919],[.385,.904],[.365,.891],[.35,.867],[.336,.836],[.312,.809],
      [.301,.782],[.287,.753],[.259,.724],[.221,.718],[.179,.722],[.145,.704],
      [.142,.682],[.183,.675],[.222,.674],[.26,.656],[.293,.635],[.32,.63],
      [.352,.627],[.38,.61],[.39,.573],[.387,.534],[.375,.503],[.372,.467],
      [.378,.429],[.389,.392],[.421,.396],[.463,.407],[.515,.398],[.554,.381],
      [.593,.367],[.627,.356],[.657,.34],[.68,.31],[.687,.259],[.696,.236]],
    [[.353,.473],[.37,.438],[.394,.429],[.42,.441],[.442,.475],[.438,.496],[.414,.509],[.374,.506]],
    [[.542,.558],[.555,.534],[.578,.523],[.588,.497],[.611,.493],[.631,.513],[.639,.554],[.622,.579],[.584,.587],[.554,.579]],
    [[.556,.872],[.577,.847],[.605,.836],[.625,.811],[.656,.809],[.678,.827],[.695,.86],[.71,.89],[.682,.917],[.617,.914],[.575,.899]],
    [[.173,.791],[.2,.748],[.227,.723],[.251,.724],[.277,.745],[.305,.786],[.3,.816],[.256,.84],[.207,.834]],
  ];
  const reflections = [
    { x: .738, y: .224, width: .043, depth: .162, count: 20 },
    { x: .598, y: .358, width: .042, depth: .141, count: 19 },
    { x: .322, y: .602, width: .037, depth: .106, count: 13 },
    { x: .793, y: .705, width: .049, depth: .137, count: 17 },
  ];
  const cycle = value => value - Math.floor(value);
  const petalSample = (index, salt) => cycle(Math.sin((index + 1) * 23.17 + salt * 47.81) * 9817.37);
  const fallingPetals = Array.from({ length: 64 }, (_, index) => ({
    x: cycle(index * .618034 + petalSample(index, 1) * .08),
    phase: cycle(index * .414214 + petalSample(index, 2) * .08),
    size: 2.4 + petalSample(index, 3) * 4,
    trail: (petalSample(index, 4) - .5) * .26,
    turn: petalSample(index, 5) * 6.28,
    period: 12 + petalSample(index, 6) * 13,
  }));
  const floatingPetals = Array.from({ length: 10 }, (_, index) => ({
    across: .13 + petalSample(index, 7) * .72,
    along: .25 + petalSample(index, 8) * .48,
    phase: petalSample(index, 9),
    size: 2.2 + petalSample(index, 10) * 3,
  }));

  const theme = document.documentElement;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const images = new Map();
  const boat = new Image();
  islandBoatAbout.ready = new Promise(resolve => {
    boat.addEventListener('load', resolve, { once: true });
    boat.addEventListener('error', resolve, { once: true });
  });
  // The generated canvas includes transparent padding around the hull.
  const boatFrame = { x: 13, y: 111, width: 1749, height: 687 };
  const paperFrame = { x: 230, y: 115, width: 310, height: 258 };
  const paperOutline = [[231,228],[349,116],[364,116],[426,133],[445,146],[532,297],
    [482,304],[461,300],[443,271],[432,272],[314,370]];
  const paperPath = new Path2D();
  paperPath.moveTo(...paperOutline[0]);
  for (const [x, y] of paperOutline.slice(1)) paperPath.lineTo(x, y);
  paperPath.closePath();
  const waveLifetime = 3.25;
  const waveAspect = .49;
  const boatMotion = {
    x: { offset: 0, speed: 0, impulse: 0, spring: 3.2, drag: 2.7 },
    y: { offset: 0, speed: 0, impulse: 0, spring: 4.2, drag: 2.9 },
    angle: { offset: 0, speed: 0, impulse: 0, spring: 6, drag: 2.8 },
  };
  let scene;
  let width = 0;
  let height = 0;
  let ratio = 1;
  let riverIsVisible = true;
  let paused = reduceMotion.matches;
  let frame = 0;
  let clock = 0;
  let lastDraw = 0;
  let ripples = [];
  let boatWithoutPaper;
  let newspaperUnfolded = false;
  let boatDriftClock = 0;
  let holdBoatDrift = false;

  function buildMask() {
    shoreline.setTransform(ratio, 0, 0, ratio, 0, 0);
    shoreline.clearRect(0, 0, width, height);
    const view = scene.backplate;
    const paths = creek.map(ring => {
      const path = new Path2D();
      ring.forEach(([x, y], index) => {
        const mapX = view.x + x * view.width;
        const mapY = view.y + y * view.height;
        if (index === 0) path.moveTo(mapX, mapY);
        else path.lineTo(mapX, mapY);
      });
      path.closePath();
      return path;
    });
    const [bank, ...islets] = paths;
    shoreline.fill(bank);

    // Feather inward only. Pixels beyond the outline stay fully transparent
    // and the sampling offset cannot pull the shoreline into the current.
    const margin = Math.max(6, Math.min(14, view.width * .006));
    shoreline.save();
    shoreline.globalCompositeOperation = 'destination-out';
    for (const islet of islets) shoreline.fill(islet);
    shoreline.lineJoin = 'round';
    shoreline.lineWidth = margin * 2;
    shoreline.filter = `blur(${margin * .43}px)`;
    for (const path of paths) shoreline.stroke(path);
    shoreline.restore();
  }

  function isWater(x, y) {
    if (x < 0 || x >= width || y < 0 || y >= height) return false;
    return shoreline.getImageData(Math.floor(x * ratio), Math.floor(y * ratio), 1, 1).data[3] > 180;
  }

  function imageForLight() {
    const day = theme.dataset.islandLight === 'day';
    const name = day ? 'island-day.webp' : 'taoyuan-map.webp';
    if (!images.has(name)) {
      const image = new Image();
      images.set(name, image);
      image.addEventListener('load', render);
      image.src = `assets/${name}`;
    }
    return images.get(name);
  }

  function drawCurrent(image, day) {
    if (!image.naturalWidth) return;
    const map = scene.backplate;
    const sourceRatio = image.naturalHeight / map.height;
    const strip = Math.max(3, Math.ceil(height / 154));
    const flow = clock * 1.75;
    const deflection = Math.min(4.6, 3.7 * map.width / 1450);

    context.imageSmoothingEnabled = false;
    for (let y = 0; y < height; y += strip) {
      const sway = Math.sin(y * .043 - flow) + .42 * Math.sin(y * .106 + flow * .8);
      const lift = .55 * Math.sin(y * .021 - flow * .84);
      const sourceY = Math.max(0, (y - map.y + lift) * sourceRatio);
      const sourceHeight = Math.min(strip * sourceRatio, image.naturalHeight - sourceY);
      if (sourceHeight <= 0) continue;
      context.drawImage(image, 0, sourceY, image.naturalWidth, sourceHeight, map.x + sway * deflection, y, map.width, strip + .3);
    }

    // Add small glints on top of the moving reflections already in the painting.
    context.fillStyle = day ? '#fff8bf' : '#ffe1a2';
    for (const light of reflections) {
      for (let index = 0; index < light.count; index += 1) {
        const drift = (index / light.count + clock * .11) % 1;
        const shimmer = Math.sin(index * 8.47 + clock * 4.2);
        const x = map.x + (light.x + Math.sin(index * 7.1) * light.width * (.2 + drift * .65)) * map.width;
        const y = map.y + (light.y + drift * light.depth) * map.height;
        const fade = Math.sin(drift * Math.PI);
        const length = Math.max(2, (3 + (shimmer + 1) * 6) * map.width / 1450);
        const alpha = day ? .38 : .54;
        context.globalAlpha = fade * alpha * (.28 + .72 * Math.abs(shimmer));
        context.fillRect(x, Math.round(y), length, drift > .55 ? 2 : 1);
      }
    }
    context.globalAlpha = 1;
  }

  function waveRadius(age) {
    return 4 + Math.min(width * .15, 100) * (age / waveLifetime) ** .81;
  }

  function drawRipples(day) {
    ripples = ripples.filter(ripple => clock - ripple.start < waveLifetime);
    for (const ripple of ripples) {
      const age = clock - ripple.start;
      for (let index = 0; index < 3; index += 1) {
        const elapsed = age - .19 * index;
        if (elapsed <= 0) continue;
        const radius = waveRadius(elapsed);
        const fade = Math.min(1, elapsed * 7) * (1 - elapsed / waveLifetime);
        context.beginPath();
        context.ellipse(ripple.x * width, ripple.y * height, radius, radius * waveAspect, 0, 0, Math.PI * 2);
        context.lineWidth = 1.5;
        context.strokeStyle = `rgba(${day ? '35,99,93' : '12,55,58'},${fade * .46})`;
        context.stroke();
        context.beginPath();
        context.ellipse(ripple.x * width, ripple.y * height - 1.4, radius, radius * waveAspect, 0, .36, 5.8);
        context.lineWidth = 1.4;
        context.strokeStyle = `rgba(${day ? '239,255,207' : '192,248,225'},${fade * .67})`;
        context.stroke();
      }
    }
  }

  function drawPetal(x, y, size, angle, fold, opacity, day) {
    context.save();
    context.translate(x, y);
    context.rotate(angle);
    context.scale(size, size * fold);
    context.globalAlpha = opacity;
    context.fillStyle = day ? '#dc8199' : '#dfa1b2';
    context.beginPath();
    context.moveTo(-1, .12);
    context.lineTo(-.43, -.49);
    context.lineTo(.32, -.62);
    context.lineTo(.81, -.34);
    context.lineTo(.91, -.04);
    context.lineTo(.65, .03);
    context.lineTo(.87, .3);
    context.lineTo(.46, .57);
    context.lineTo(-.21, .51);
    context.closePath();
    context.fill();
    context.fillStyle = day ? '#ffe2e8' : '#ffe1d8';
    context.fillRect(-.24, -.39, .53, .15);
    context.restore();
  }

  function drawFallingPetals(day) {
    const count = width < 600 ? 37 : width < 1000 ? 50 : fallingPetals.length;
    const scale = width < 600 ? .8 : 1;
    for (let index = 0; index < count; index += 1) {
      const petal = fallingPetals[index];
      const fall = cycle(clock / petal.period + petal.phase);
      const breeze = .026 * Math.sin(clock * .81 + petal.turn) + .013 * Math.sin(clock * .32 + index);
      const x = cycle(petal.x + (fall - .5) * petal.trail + breeze) * (width + 40) - 20;
      const y = fall * (height + 40) - 20;
      const angle = petal.turn + clock * (index % 2 ? .72 : -.54) + .4 * Math.sin(clock + index);
      const fold = .46 + .54 * Math.abs(Math.sin(clock * 1.18 + petal.turn));
      drawPetal(x, y, petal.size * scale, angle, fold, .5 + petal.phase * .39, day);
    }
  }

  function drawFloatingPetals(day) {
    const count = width < 600 ? 6 : floatingPetals.length;
    for (let index = 0; index < count; index += 1) {
      const petal = floatingPetals[index];
      const drift = cycle(clock / 18 + petal.phase);
      const point = scene.place(petal.across + Math.sin(drift * 4) * .045, petal.along + drift * .16);
      const fade = Math.min(1, drift * 5, (1 - drift) * 3.5);
      drawPetal(point.x * width, point.y * height, petal.size, petal.phase * 6 + drift * .6, .47, .68 * fade, day);
    }
  }

  function boatPose() {
    const boatTime = clock * .72;
    const phase = boatDriftClock * .72 * .145;
    const point = scene.place(.51 + .25 * Math.sin(phase) + .052 * Math.sin(phase * 2), .55 + .20 * Math.sin(phase - .51));
    const boatWidth = Math.min(192, Math.max(105, width * .133));
    const boatHeight = boatWidth * boatFrame.height / boatFrame.width;
    const scale = boatWidth / 192;
    const x = point.x * width + 26 * scale * Math.tanh(boatMotion.x.offset / 26);
    const y = point.y * height + boatHeight * .24 + 15 * scale * Math.tanh(boatMotion.y.offset / 15);
    const bob = Math.sin(boatTime * 1.74) * 1.75 + Math.sin(boatTime * .96) * .64;
    const tilt = Math.sin(boatTime * 1.4) * .021 + Math.sin(phase * 2) * .12
      + .28 * Math.tanh(boatMotion.angle.offset / .28);
    return { boatTime, boatWidth, boatHeight, x, y, bob, tilt };
  }

  islandBoatAbout.anchor = () => {
    if (!scene || !boat.naturalWidth || background.hidden) return null;
    const { boatWidth, boatHeight, x, y, bob, tilt } = boatPose();
    const rect = canvas.getBoundingClientRect();
    const scale = boatWidth / boatFrame.width;
    const dx = -boatWidth / 2 + (paperFrame.x + paperFrame.width / 2 - boatFrame.x) * scale;
    const dy = -boatHeight + (paperFrame.y + paperFrame.height / 2 - boatFrame.y) * scale;
    return {
      x: rect.left + x + dx * Math.cos(tilt) - dy * Math.sin(tilt),
      y: rect.top + y + bob + dx * Math.sin(tilt) + dy * Math.cos(tilt),
      width: paperFrame.width * scale,
      height: paperFrame.height * scale,
      angle: tilt * 180 / Math.PI,
    };
  };
  islandBoatAbout.drawFold = fold => {
    fold.clearRect(0, 0, paperFrame.width, paperFrame.height);
    fold.save();
    fold.translate(-paperFrame.x, -paperFrame.y);
    fold.clip(paperPath);
    fold.drawImage(boat, 0, 0);
    fold.restore();
  };

  islandBoatAbout.setUnfolded = unfolded => {
    if (newspaperUnfolded === unfolded) return;
    if (unfolded && !boatWithoutPaper) {
      // The unfolded newspaper covers this cutout. Only the pixels of the newspaper are removed.
      boatWithoutPaper = document.createElement('canvas');
      boatWithoutPaper.width = boat.naturalWidth;
      boatWithoutPaper.height = boat.naturalHeight;
      const cutout = boatWithoutPaper.getContext('2d');
      cutout.drawImage(boat, 0, 0);
      cutout.globalCompositeOperation = 'destination-out';
      cutout.fill(paperPath);
      cutout.lineWidth = 5;
      cutout.stroke(paperPath);
    }
    newspaperUnfolded = unfolded;
    render();
  };

  islandBoatAbout.setHold = hold => {
    holdBoatDrift = Boolean(hold);
  };

  islandBoatAbout.nudge = (strength = 1) => {
    boatMotion.y.impulse += 7 * strength;
    boatMotion.angle.impulse += .14 * strength;
  };

  function pushBoatWithWaves(pose) {
    const { x, y, boatWidth, tilt } = pose;
    const reach = boatWidth * .35;
    const axisX = Math.cos(tilt + .12);
    const axisY = Math.sin(tilt + .12);
    const stretchedY = axisY / waveAspect;
    for (const ripple of ripples) {
      const age = clock - ripple.start;
      if (ripple.reachedBoat || age <= 0 || age >= waveLifetime) continue;

      // Match the drawn wave's ellipse and find its closest point along the hull.
      const sourceX = ripple.x * width - x;
      const sourceY = ripple.y * height - (y - boatWidth * .025);
      const projection = (sourceX * axisX + sourceY / waveAspect * stretchedY)
        / (axisX ** 2 + stretchedY ** 2);
      const contact = Math.max(-reach, Math.min(reach, projection));
      const dx = contact * axisX - sourceX;
      const dy = contact * axisY - sourceY;
      const gap = Math.hypot(dx, dy / waveAspect) - boatWidth * .042;
      if (gap > waveRadius(age)) continue;
      ripple.reachedBoat = true;

      const length = Math.hypot(dx, dy);
      if (length < 1) continue;
      const nx = dx / length;
      const ny = dy / length;
      const force = 1 - .68 * Math.max(0, gap) / waveRadius(waveLifetime);
      const lever = Math.min(1, contact / reach + .08);
      const torque = lever * (axisX * ny - axisY * nx);
      boatMotion.x.impulse += nx * 35 * force;
      boatMotion.y.impulse += ny * 23 * force;
      boatMotion.angle.impulse += torque * 1.58 * force;
    }
  }

  function advanceBoat(delta) {
    pushBoatWithWaves(boatPose());
    const transfer = 1 - Math.exp(-delta * 12);
    // Transfer impact over several frames and keep existing momentum between taps.
    for (const axis of Object.values(boatMotion)) {
      axis.speed += axis.impulse * transfer;
      axis.impulse *= 1 - transfer;
      axis.speed -= (axis.spring * axis.offset + axis.drag * axis.speed) * delta;
      axis.offset += axis.speed * delta;
    }
  }

  function drawBoat(day) {
    if (!boat.naturalWidth) return;
    const { boatTime, boatWidth, boatHeight, x, y, bob, tilt } = boatPose();
    const sprite = newspaperUnfolded ? boatWithoutPaper : boat;
    const hitHeight = Math.max(44, boatHeight);
    if (aboutButton.hidden) aboutButton.hidden = false;
    aboutButton.style.width = `${boatWidth}px`;
    aboutButton.style.height = `${hitHeight}px`;
    aboutButton.style.transform = `translate3d(${x}px, ${y + bob}px, 0) rotate(${tilt}rad) translate(-50%, -${(hitHeight + boatHeight) / 2}px)`;

    context.save();
    context.translate(x, y - 5);
    context.rotate(tilt * .6);
    context.scale(1, .17);
    const shadowRadius = boatWidth * .44;
    const shadow = context.createRadialGradient(0, 0, 0, 0, 0, shadowRadius);
    shadow.addColorStop(0, day ? '#235c4569' : '#14374291');
    shadow.addColorStop(1, '#14374200');
    context.fillStyle = shadow;
    context.fillRect(-shadowRadius, -shadowRadius, shadowRadius * 2, shadowRadius * 2);
    context.restore();

    context.save();
    context.translate(x, y + 2);
    context.rotate(tilt);
    context.scale(1, -.4);
    context.imageSmoothingEnabled = true;
    const slices = 9;
    const row = boatFrame.height / slices;
    for (let index = 0; index < slices; index += 1) {
      const nextRow = boatFrame.y + index * row;
      const sway = Math.sin(index * 1.6 - boatTime * 3.2) * 1.7;
      context.globalAlpha = (.035 + index / slices * .2) * (day ? .82 : 1);
      context.drawImage(sprite, boatFrame.x, nextRow, boatFrame.width, row,
        -boatWidth / 2 + sway, -boatHeight + boatHeight * index / slices, boatWidth, boatHeight / slices + .3);
    }
    context.restore();

    context.save();
    context.translate(x, y + bob);
    context.rotate(tilt);
    context.imageSmoothingEnabled = true;
    if (!day) context.filter = 'brightness(.82) saturate(.86)';
    context.drawImage(sprite, boatFrame.x, boatFrame.y, boatFrame.width, boatFrame.height,
      -boatWidth / 2, -boatHeight, boatWidth, boatHeight);
    context.restore();

    context.save();
    context.lineWidth = 1;
    context.translate(x, y - boatWidth * .025);
    for (let index = 0; index < 2; index += 1) {
      const spread = (boatTime * .63 + index * .46) % 1;
      context.strokeStyle = `rgba(186,241,218,${.2 * (1 - spread)})`;
      context.beginPath();
      context.ellipse(0, 0, boatWidth * (.39 + spread * .12), boatWidth * (.085 + spread * .04), tilt * .56, .12, 2.95);
      context.stroke();
    }
    context.restore();
  }

  function render() {
    // Keep the cutout and the viewport-sized paper aligned during rotation or resize.
    if (newspaperUnfolded) sizeCanvas(canvas.getBoundingClientRect());
    if (!scene || !width || !height) return;
    const day = theme.dataset.islandLight === 'day';
    context.clearRect(0, 0, width, height);
    drawCurrent(imageForLight(), day);
    drawRipples(day);
    drawFloatingPetals(day);
    context.save();
    context.globalCompositeOperation = 'destination-in';
    context.drawImage(mask, 0, 0, width, height);
    context.restore();
    drawFallingPetals(day);
    drawBoat(day);
  }

  function tick(now) {
    if (lastDraw === 0) lastDraw = now - 30;
    const elapsed = now - lastDraw;
    if (elapsed >= 24) {
      const delta = Math.min(elapsed, 55) / 1000;
      clock += delta;
      if (!holdBoatDrift) boatDriftClock += delta;
      lastDraw = now;
      if (scene) advanceBoat(delta);
      render();
    }
    frame = requestAnimationFrame(tick);
  }

  function schedule() {
    cancelAnimationFrame(frame);
    lastDraw = 0;
    if (!riverIsVisible || document.hidden) return;
    render();
    if (!paused) frame = requestAnimationFrame(tick);
  }

  function sizeCanvas(rect) {
    if (!rect.width || !rect.height || (width === rect.width && height === rect.height)) return false;
    width = rect.width;
    height = rect.height;
    ratio = Math.min(window.devicePixelRatio || 1, 1.45, Math.sqrt(1_500_000 / (width * height)));
    canvas.width = mask.width = Math.round(width * ratio);
    canvas.height = mask.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    scene = createIslandWater(width, height);
    buildMask();
    return true;
  }

  function resize() {
    if (sizeCanvas(canvas.getBoundingClientRect())) render();
  }

  function addRipple(x, y) {
    if (!scene || !isWater(x, y)) return;
    ripples = ripples.slice(-17);
    ripples.push({ x: x / width, y: y / height, start: clock - (paused ? .58 : .04), reachedBoat: false });
    render();
  }

  function setPaused(value) {
    paused = value;
    pauseButton.textContent = value ? '继续动效' : '暂停动效';
    pauseButton.setAttribute('aria-pressed', String(value));
    schedule();
  }

  canvas.addEventListener('pointerdown', event => {
    const rect = canvas.getBoundingClientRect();
    addRipple(event.clientX - rect.left, event.clientY - rect.top);
  });
  rippleButton.addEventListener('click', () => {
    if (!scene) return;
    const point = scene.place(.34, .55);
    addRipple(point.x * width, point.y * height);
  });
  pauseButton.addEventListener('click', () => setPaused(!paused));
  reduceMotion.addEventListener('change', event => setPaused(event.matches));
  document.addEventListener('visibilitychange', schedule);
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    riverIsVisible = entry.isIntersecting;
    schedule();
  }).observe(canvas);
  new MutationObserver(render).observe(theme, { attributes: true, attributeFilter: ['data-island-light'] });
  boat.addEventListener('load', render);
  boat.src = 'assets/island-sleeper-boat.png';

  resize();
  setPaused(paused);
})();
