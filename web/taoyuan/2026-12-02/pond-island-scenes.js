(() => {
  if (!islandPond) return;

  const home = document.querySelector('#pond-home');
  const pond = document.querySelector('#pond-canvas');
  const dialog = document.querySelector('#island-scene');
  const camera = dialog.querySelector('.island-scene-camera');
  const exterior = dialog.querySelector('.island-scene-exterior');
  const water = dialog.querySelector('.island-scene-water');
  const waterContext = water.getContext('2d');
  const light = dialog.querySelector('.island-scene-light');
  const portalGlow = dialog.querySelector('.island-scene-portal-glow');
  const room = dialog.querySelector('.island-scene-room');
  const shade = dialog.querySelector('.island-scene-shade');
  const ui = dialog.querySelector('.island-scene-ui');
  const content = ui.querySelector('.island-scene-content');
  const title = document.querySelector('#island-scene-title');
  const label = content.querySelector('.island-scene-label');
  const entries = document.querySelector('#island-scene-entries');
  const closeButton = document.querySelector('#island-scene-close');
  const controls = [...document.querySelectorAll('[data-open-island-scene]')];
  const entrances = [...home.querySelectorAll('.island-scene-entrance')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const stagePuppets = createIslandStagePuppets(reducedMotion);
  const portraitStage = matchMedia('(max-width: 900px) and (max-aspect-ratio: 3/4)');
  const workshop = window.islandWork3D;
  const ambient = createIslandSceneAmbient(dialog, room);

  const workOrder = ['commerce', 'education-agent', 'creative-tools'];
  function getI18n() {
    return window.islandI18n?.t || null;
  }
  function getStageActInfo(key) {
    const base = stageActs[key];
    const loc = getI18n()?.stage?.[key];
    return loc ? { ...base, ...loc } : base;
  }
  function getPavilionItemCopy(item) {
    const loc = getI18n()?.pavilion?.items?.[item.id];
    if (!loc) return item;
    return {
      ...item,
      name: loc.name ?? item.name,
      kicker: loc.kicker ?? item.kicker,
      summary: loc.summary ?? item.summary,
      artifact: loc.artifact !== undefined ? loc.artifact : item.artifact,
      media: item.media ? { ...item.media, caption: loc.caption ?? item.media.caption } : item.media,
    };
  }
  function buildWorkMarkup() {
    const workCopy = getI18n()?.work;
    return `<div class="island-work-desk">${workOrder.map(id => {
      const project = projectById[id];
      const loc = workCopy?.[id];
      const labelText = loc?.label || project.title;
      const metaText = loc?.meta || [project.organization, project.role, project.date].filter(Boolean).join(' · ');
      const titleText = loc?.title || project.title;
      const subText = loc?.subtitle || project.subtitle;
      const steps = loc?.steps || project.steps;
      const delivery = loc?.delivery || project.delivery;
      const method = loc?.method || project.method;
      const outcome = loc?.outcome || project.outcome;
      const tags = loc?.tags || project.tags;
      return `
    <article class="island-work-folio" data-work-folio="${project.id}">
      <button type="button" class="island-work-folio-head" data-work-label="${project.id}" aria-expanded="false" aria-controls="work-sheet-${project.id}">
        <strong>${labelText}</strong>
      </button>
      <section class="island-work-folio-sheet" id="work-sheet-${project.id}" aria-labelledby="work-sheet-title-${project.id}" hidden>
        <div class="island-work-sheet-heading">
          <div>
            <p class="island-work-folio-meta">${metaText}</p>
            <h3 id="work-sheet-title-${project.id}">${titleText}</h3>
            ${subText ? `<p class="island-work-folio-sub">${subText}</p>` : ''}
          </div>
          <button type="button" class="island-work-folio-close" aria-label="Close"><span aria-hidden="true">×</span></button>
        </div>
        <div class="island-work-folio-sheet-inner">
          ${steps?.length ? `<ol class="island-work-steps">${steps.map(step => `<li>${step}</li>`).join('')}</ol>` : ''}
          <p>${delivery}</p>
          <p>${method}</p>
          <p>${outcome}</p>
          ${tags?.length ? `<div class="island-work-tags">${tags.map(tag => `<span>${tag}</span>`).join('')}</div>` : ''}
        </div>
      </section>
    </article>`;
    }).join('')}</div>`;
  }
  const workContent = document.createElement('template');
  workContent.innerHTML = buildWorkMarkup();

  function localizeActiveEntries(key) {
    const t = getI18n();
    if (!t) return;
    if (key && t.sceneLabels?.[key]) {
      label.textContent = t.sceneLabels[key];
    }
    if (key === 'pavilion') {
      for (const pin of entries.querySelectorAll('[data-pavilion-label]')) {
        const id = pin.dataset.pavilionLabel;
        const span = pin.querySelector('span');
        if (span && t.pavilion?.items?.[id]?.pin) span.textContent = t.pavilion.items[id].pin;
      }
      const filmNext = entries.querySelector('[data-pavilion-film-next]');
      if (filmNext && t.pavilion?.filmNext) filmNext.textContent = t.pavilion.filmNext;
    } else if (key === 'stage') {
      for (const plaque of entries.querySelectorAll('[data-stage-act]')) {
        const id = plaque.dataset.stageAct;
        const strong = plaque.querySelector('strong');
        if (strong && t.stage?.[id]?.plaque) strong.textContent = t.stage[id].plaque;
      }
      const activePlaque = entries.querySelector('[data-stage-act][aria-pressed="true"]');
      const activeId = activePlaque?.dataset.stageAct || 'tennis';
      const info = getStageActInfo(activeId);
      if (info) {
        const name = entries.querySelector('#island-stage-act-name');
        const line = entries.querySelector('#island-stage-act-line');
        if (name) name.textContent = info.name;
        if (line) line.textContent = info.line;
      }
    }
  }

  const stageActs = {
    tennis: {
      name: '网球',
      line: '在佛罗里达开始打网球，两年多了，依然没到 3.0。',
      photo: null,
    },
    chess: {
      name: '象棋',
      line: '天天象棋业 6-1 的水平，不过很久没下了。',
      photo: null,
    },
    snooker: {
      name: '斯诺克',
      line: '非常钟爱斯诺克，但实在太难了，平时只能打打中八。',
      photo: null,
    },
    pingpong: {
      name: '乒乓球',
      line: '一直以来都会打一点，但只会反手，不会正手。',
      photo: null,
    },
  };

  // Bounds, focus point and tailored motion profiles measured on the original backplate.
  const mapWidth = 1536;
  const mapHeight = 864;
  const scenes = {
    work: {
      title: 'Work', label: '造纸作坊', content: workContent,
      assets: { day: 'assets/island-workshop-entry-day.webp', night: 'assets/island-workshop-entry-night.webp' },
      fallback: 'assets/island-workshop-interior.webp',
      propBounds: [.18, .64, .82, .805],
      bounds: [65, 249, 456, 475],
      center: [310, 386], approachOffset: -10,
      maxZoom: 5.2, openMs: 1080, closeMs: 720,
      reveal: [.56, .75],
      mode: 'doorway',
    },
    pavilion: {
      title: 'Side Projects', label: '湖心亭', content: document.querySelector('#island-pavilion-content'),
      assets: { day: 'assets/island-pavilion-bench-wide-day.webp', night: 'assets/island-pavilion-bench-wide-night.webp' },
      bounds: [687, 87, 893, 292],
      center: [795, 207], approachOffset: 38,
      maxZoom: 4.5, openMs: 1050, closeMs: 700,
      reveal: [.54, .8],
      mode: 'pavilion',
      use3D: true,
    },
    stage: {
      title: 'Hobby', label: '皮影戏台 · 点戏木牌', content: document.querySelector('#island-stage-content'),
      assets: { day: 'assets/island-stage-entry-day.webp', night: 'assets/island-stage-entry-night.webp' },
      fallback: 'assets/island-stage-front.webp',
      propBounds: [.289, .301, .709, .657],
      portrait: {
        assets: { day: 'assets/island-stage-portrait-day.webp', night: 'assets/island-stage-portrait-night.webp' },
        propBounds: [.224, .378, .77, .562],
      },
      fallbackPropBounds: [.49, .24, .86, .62],
      bounds: [1129, 315, 1393, 522],
      center: [1301, 445], approachOffset: 36,
      maxZoom: 3.3, openMs: 1020, closeMs: 680,
      reveal: [.45, .76],
      mode: 'stage',
    },
  };
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const mix = (start, end, fraction) => start + (end - start) * fraction;
  const easeOutCubic = (value, start = 0, end = 1) => {
    const t = clamp((value - start) / (end - start), 0, 1);
    return 1 - (1 - t) ** 3;
  };
  const easeInOutCubic = (value, start = 0, end = 1) => {
    const t = clamp((value - start) / (end - start), 0, 1);
    return t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  };

  let layout;
  let scene;
  let roomImage;
  let work3DActive = false;
  let workSelection = null;
  let workReturnLabel = null;
  let pavilion3DActive = false;
  let pavilionSelection = null;
  let pavilionReturnLabel = null;
  let initialWorkCase = null;
  let opener;
  let waiting = false;
  let frame = 0;
  let progress = 0;
  let destination = 0;
  let startingProgress = 0;
  let startedAt = 0;
  let duration = 0;
  let waterCopiedAt = -Infinity;

  const artwork = new Map();
  function loadRoom(candidate) {
    const theme = document.documentElement.dataset.islandLight === 'day' ? 'day' : 'night';
    const portrait = portraitStage.matches && candidate.portrait;
    const src = (portrait || candidate).assets[theme];
    if (!artwork.has(src)) {
      const image = new Image();
      image.alt = '';
      if (portrait) image.dataset.portrait = '';
      image.src = src;
      const ready = image.decode().catch(() => {
        if (!candidate.fallback) return;
        image.dataset.fallback = '';
        image.src = candidate.fallback;
        return image.decode().catch(() => {});
      });
      artwork.set(src, { image, ready });
    }
    return artwork.get(src);
  }
  loadRoom(scenes.work);

  function alignSceneProps(width, height) {
    if (!scene.propBounds) return;
    const fallback = roomImage.hasAttribute('data-fallback');
    dialog.classList.toggle('has-fallback-art', fallback);
    const composition = roomImage.hasAttribute('data-portrait') ? scene.portrait : scene;
    const propBounds = fallback ? scene.fallbackPropBounds || scene.propBounds : composition.propBounds;
    const [left, top, right, bottom] = propBounds;
    const aspect = roomImage.naturalWidth / roomImage.naturalHeight || 16 / 9;
    const artWidth = Math.max(width, height * aspect);
    const artHeight = artWidth / aspect;
    const x = point => width / 2 + (point - .5) * artWidth;
    const y = point => height / 2 + (point - .5) * artHeight;
    const propLeft = clamp(x(left), 12, width - 80);
    const propRight = clamp(x(right), propLeft + 56, width - 12);
    content.style.setProperty('--prop-left', `${propLeft}px`);
    content.style.setProperty('--prop-width', `${propRight - propLeft}px`);
    content.style.setProperty('--prop-top', `${y(top)}px`);
    content.style.setProperty('--prop-bottom', `${y(bottom)}px`);
  }

  function resize() {
    const { clientWidth: homeWidth, clientHeight: homeHeight } = home;
    if (!homeWidth || !homeHeight) return;

    const width = dialog.open ? dialog.clientWidth : homeWidth;
    const height = dialog.open ? dialog.clientHeight : window.innerHeight;
    const scale = Math.max(homeWidth / mapWidth, homeHeight / mapHeight);
    const imageWidth = mapWidth * scale;
    const imageHeight = mapHeight * scale;
    const left = (homeWidth - imageWidth) / 2;
    const top = (homeHeight - imageHeight) / 2;
    layout = { width, height, scale, imageWidth, imageHeight, left, top };

    Object.assign(exterior.style, { width: `${imageWidth}px`, height: `${imageHeight}px` });
    Object.assign(water.style, {
      left: `${-left}px`, top: `${-top}px`, width: `${homeWidth}px`, height: `${homeHeight}px`,
    });
    for (const entrance of entrances) {
      const [startX, startY, endX, endY] = scenes[entrance.dataset.openIslandScene].bounds;
      const x = left + startX * scale;
      const y = top + startY * scale;
      const right = left + endX * scale;
      const bottom = top + endY * scale;
      entrance.hidden = right <= 0 || x >= homeWidth || bottom <= 0 || y >= homeHeight;
      Object.assign(entrance.style, {
        left: `${x}px`, top: `${y}px`, width: `${right - x}px`, height: `${bottom - y}px`,
      });
    }
    if (dialog.open) {
      alignSceneProps(width, height);
      draw(progress);
      if (work3DActive) workshop.resize();
      if (pavilion3DActive) window.islandPavilion3D?.resize();
      ambient.resize();
    }
  }

  function copyWater() {
    if (!waterContext || !pond.width || !pond.height) return;
    const now = performance.now();
    if (now - waterCopiedAt < 30 && water.width === pond.width && water.height === pond.height) return;
    waterCopiedAt = now;
    if (water.width !== pond.width) water.width = pond.width;
    if (water.height !== pond.height) water.height = pond.height;
    waterContext.clearRect(0, 0, water.width, water.height);
    waterContext.drawImage(pond, 0, 0);
  }

  function draw(amount) {
    const { width, height, scale, imageWidth, imageHeight, left, top } = layout;
    const { center, approachOffset, maxZoom, mode, reveal } = scene;

    const approach = easeInOutCubic(amount, 0, .78);
    const steering = easeInOutCubic(amount, 0, .64);
    const zoom = maxZoom ** approach;

    const focusX = mix((width / 2 - left) / scale, center[0], steering);
    const approachY = mix((height / 2 - top) / scale, center[1] + approachOffset, steering);
    const focusY = mix(approachY, center[1], easeInOutCubic(amount, .22, .68));
    const x = clamp(width / 2 - focusX * scale * zoom, width - imageWidth * zoom, 0);
    const y = clamp(height / 2 - focusY * scale * zoom, height - imageHeight * zoom, 0);

    // Pure GPU transform + opacity transition (no per-frame filter blur or mask-image repaint)
    exterior.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${zoom})`;
    exterior.style.filter = 'none';
    camera.style.opacity = String(easeOutCubic(amount, 0, .06));
    light.style.opacity = String(1 - steering * .84);

    const portalX = clamp(x + center[0] * scale * zoom, 0, width);
    const portalY = clamp(y + center[1] * scale * zoom, 0, height);
    const glowCurve = Math.sin(Math.PI * clamp((amount - .18) / .56, 0, 1));
    portalGlow.style.setProperty('--portal-x', `${(portalX / width * 100).toFixed(1)}%`);
    portalGlow.style.setProperty('--portal-y', `${(portalY / height * 100).toFixed(1)}%`);
    portalGlow.style.opacity = String(glowCurve * (mode === 'doorway' ? .56 : .48));

    room.style.clipPath = 'none';
    room.style.maskImage = room.style.webkitMaskImage = 'none';
    room.style.opacity = String(easeInOutCubic(amount, ...reveal));
    room.style.transform = 'none';

    if (mode === 'doorway') {
      const crossJamb = easeInOutCubic(amount, .49, .78);
      camera.style.setProperty('--jamb-x', `${mix(69, 120, crossJamb)}vw`);
      camera.style.setProperty('--jamb-opacity', String(Math.sin(Math.PI * crossJamb) * .9));
    }

    const showContent = easeOutCubic(amount, .7, .95);
    shade.style.opacity = String(showContent);
    ui.style.opacity = String(showContent);
    const entered = mode === 'pavilion' ? amount >= reveal[1] && destination === 1 : amount >= .74;
    dialog.classList.toggle('is-entered', entered);
  }

  function finish() {
    const caseId = initialWorkCase;
    initialWorkCase = null;
    if (destination === 1) {
      if (scene === scenes.stage) {
        stagePuppets.show(entries.querySelector('[data-puppet]:not([hidden])'));
        entries.querySelector('#island-stage-story').classList.replace('is-waiting', 'is-act-in');
      }
      ui.inert = false;
      if (caseId) {
        if (work3DActive) workshop.select(caseId);
        else setFolioOpen(entries.querySelector(`[data-work-folio="${caseId}"]`), true);
        return;
      }
      closeButton.focus({ preventScroll: true });
      return;
    }
    if (pavilion3DActive) {
      window.islandPavilion3D?.unmount();
      pavilion3DActive = false;
      dialog.classList.remove('has-pavilion-focus');
    }
    if (work3DActive) {
      workshop.unmount();
      work3DActive = false;
    }
    ambient.detach();
    dialog.classList.remove('is-entered');
    dialog.close();
    const returnTo = opener?.getClientRects().length ? opener : widePond.matches
      ? controls.find(control => scenes[control.dataset.openIslandScene] === scene && control.getClientRects().length)
      : pondMenu;
    returnTo?.focus({ preventScroll: true });
    opener = null;
  }

  function animate(now) {
    const elapsed = clamp((now - startedAt) / duration, 0, 1);
    progress = mix(startingProgress, destination, elapsed);
    draw(progress);
    if (scene !== scenes.stage && !initialWorkCase && destination === 1 && progress >= .78 && ui.inert) {
      ui.inert = false;
    }
    if (elapsed === 1) {
      frame = 0;
      finish();
    } else {
      frame = requestAnimationFrame(animate);
    }
  }

  function travelTo(target) {
    cancelAnimationFrame(frame);
    frame = 0;
    destination = target;
    if (reducedMotion.matches || progress === target) {
      progress = target;
      draw(progress);
      finish();
    } else {
      startingProgress = progress;
      startedAt = performance.now();
      const fullDuration = target === 1 ? scene.openMs : scene.closeMs;
      duration = Math.max(120, Math.abs(target - progress) * fullDuration);
      frame = requestAnimationFrame(animate);
    }
  }

  const pavilionVideos = new Map();

  function getPavilionVideo(media) {
    if (pavilionVideos.has(media.video)) return pavilionVideos.get(media.video);
    const video = document.createElement('video');
    video.className = 'island-pavilion-video';
    video.controls = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.poster = media.poster;
    video.src = media.video;
    pavilionVideos.set(media.video, video);
    return video;
  }

  // Let the initial page finish loading before the videos compete for bandwidth.
  window.addEventListener('load', () => {
    for (const { media } of window.islandPavilion3D?.items ?? []) {
      if (media?.video) getPavilionVideo(media);
    }
  }, { once: true });

  function renderPavilionMedia(extra, item) {
    const { media } = item;
    const figure = document.createElement('figure');
    figure.className = 'island-pavilion-media';
    const caption = document.createElement('figcaption');
    if (media.video) {
      const video = getPavilionVideo(media);
      if (video.error) video.load();
      video.setAttribute('aria-label', item.name + '视频');
      caption.textContent = media.caption ?? '';
      figure.append(video);
    } else {
      const link = document.createElement('a');
      link.href = media.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      const screenshot = document.createElement('img');
      screenshot.src = media.image;
      screenshot.alt = media.alt;
      screenshot.width = 1440;
      screenshot.height = 900;
      link.textContent = media.caption + ' ↗';
      caption.append(link);
      figure.append(screenshot);
    }
    if (media.caption) figure.append(caption);
    extra.append(figure);
  }

  function pausePavilionVideo() {
    const video = entries.querySelector('.island-pavilion-video');
    if (!video) return;
    video.pause();
    if (video.currentTime > 0) video.currentTime = 0;
  }

  function syncPavilionDrawer(selectedId, settled = true) {
    const drawer = entries.querySelector('#island-pavilion-drawer');
    pavilionSelection = selectedId;
    dialog.classList.toggle('has-pavilion-focus', Boolean(selectedId) || !settled);
    if (selectedId) dialog.dataset.pavilionProject = selectedId;
    else delete dialog.dataset.pavilionProject;

    for (const pill of entries.querySelectorAll('[data-pavilion-pick]')) {
      pill.setAttribute('aria-pressed', String(pill.dataset.pavilionPick === selectedId));
    }
    if (!drawer) return;
    const extra = drawer.querySelector('#island-pavilion-extra');
    pausePavilionVideo();
    extra.replaceChildren();
    if (selectedId && !settled) {
      pavilionReturnLabel = entries.querySelector(`[data-pavilion-label="${selectedId}"]`);
    }
    if (!selectedId || !settled) {
      drawer.hidden = true;
      drawer.classList.remove('is-drawer-in');
      if (!selectedId && settled && destination === 1) pavilionReturnLabel?.focus({ preventScroll: true });
      return;
    }
    const rawItem = window.islandPavilion3D?.items?.find(entry => entry.id === selectedId);
    if (!rawItem) return;
    const item = getPavilionItemCopy(rawItem);

    const kicker = entries.querySelector('#island-pavilion-kicker');
    const name = entries.querySelector('#island-pavilion-name');
    const summary = entries.querySelector('#island-pavilion-summary');
    const artifact = entries.querySelector('#island-pavilion-artifact');
    const filmNext = entries.querySelector('[data-pavilion-film-next]');
    if (kicker) kicker.textContent = item.kicker;
    if (name) name.textContent = item.name;
    if (summary) summary.textContent = item.summary;
    renderPavilionMedia(extra, item);
    artifact.textContent = item.artifact ?? '';
    artifact.hidden = !item.artifact;
    if (filmNext) {
      if (getI18n()?.pavilion?.filmNext) filmNext.textContent = getI18n().pavilion.filmNext;
      filmNext.hidden = selectedId !== 'film' || !window.islandPavilion3D.hasFilmFrames();
    }

    drawer.hidden = false;
    drawer.scrollTop = 0;
    if (destination === 1) drawer.querySelector('#island-pavilion-back')?.focus({ preventScroll: true });
    drawer.classList.remove('is-drawer-in');
    if (!reducedMotion.matches) {
      void drawer.offsetWidth;
      drawer.classList.add('is-drawer-in');
    }
  }

  function syncWorkFocus(id, settled) {
    workSelection = id;
    dialog.classList.toggle('has-work-focus', Boolean(id) || !settled);

    for (const folio of entries.querySelectorAll('[data-work-folio]')) {
      const selected = folio.dataset.workFolio === id;
      const head = folio.querySelector('.island-work-folio-head');
      const sheet = folio.querySelector('.island-work-folio-sheet');
      folio.classList.toggle('is-open', selected);
      head.setAttribute('aria-expanded', String(selected));
      sheet.hidden = !(settled && selected);
      sheet.inert = sheet.hidden;
      if (!selected) continue;
      workReturnLabel = head;
      if (settled) {
        sheet.scrollTop = 0;
        if (destination === 1) sheet.querySelector('.island-work-folio-close').focus({ preventScroll: true });
      }
    }
    if (!id && settled && destination === 1) workReturnLabel?.focus({ preventScroll: true });
  }

  for (const control of controls) {
    const key = control.dataset.openIslandScene;
    const candidate = scenes[key];
    const preload = () => {
      loadRoom(candidate);
      if (candidate.use3D) window.islandPavilion3D?.preload();
      if (candidate === scenes.work) workshop?.preload().catch(() => null);
    };
    control.addEventListener('pointerenter', preload, { once: true });
    control.addEventListener('focus', preload, { once: true });
    control.addEventListener('click', event => openScene(event.currentTarget));
  }

  async function openScene(trigger, key = trigger.dataset.openIslandScene) {
    const candidate = scenes[key];
    if (!candidate || waiting || document.querySelector('dialog[open]')) return;
    waiting = true;
    let art = loadRoom(candidate);
    await art.ready;
    const currentArt = loadRoom(candidate);
    if (art !== currentArt) {
      art = currentArt;
      await art.ready;
    }
    if (candidate.use3D) await window.islandPavilion3D?.preload();
    if (home.hidden || document.querySelector('dialog[open]')) {
      waiting = false;
      return;
    }

    const fromMobileMenu = !widePond.matches && pondNav.contains(trigger);
    if (fromMobileMenu) setMenu(false);
    opener = fromMobileMenu ? pondMenu : trigger;
    scene = candidate;
    const caseId = trigger.dataset.workCase;
    initialWorkCase = candidate === scenes.work && workOrder.includes(caseId) ? caseId : null;
    dialog.dataset.scene = key;
    dialog.classList.remove('is-entered', 'has-pavilion-focus', 'has-pavilion-3d',
      'has-fallback-art', 'has-work-3d', 'has-work-focus');
    workSelection = workReturnLabel = null;
    pavilionSelection = pavilionReturnLabel = null;
    delete dialog.dataset.pavilionProject;
    if (candidate === scenes.work) {
      workContent.innerHTML = buildWorkMarkup();
    }
    title.textContent = scene.title;
    label.textContent = getI18n()?.sceneLabels?.[key] || scene.label;
    entries.replaceChildren(scene.content.content.cloneNode(true));
    localizeActiveEntries(key);
    if (candidate === scenes.stage) {
      // Reveal an already-painted still, then start moving when the camera lands.
      stagePuppets.show(entries.querySelector('[data-puppet]:not([hidden])'), false);
    }
    roomImage = art.image;
    pavilion3DActive = false;

    progress = 0;
    waterCopiedAt = -Infinity;
    copyWater();
    ui.inert = true;

    if (candidate.use3D && window.islandPavilion3D) {
      const labels = [...entries.querySelectorAll('[data-pavilion-label]')];
      const ok = await window.islandPavilion3D.mount(room, {
        labels,
        onSelect: syncPavilionDrawer,
        onBackdrop: (image, backdrop) => ambient.attach('pavilion', image, backdrop),
      }).catch(error => {
        console.warn('Pavilion 3D is unavailable:', error);
        return false;
      });
      if (home.hidden || document.querySelector('dialog[open]')) {
        if (ok) window.islandPavilion3D.unmount();
        ambient.detach();
        waiting = false;
        return;
      }
      pavilion3DActive = Boolean(ok);
      dialog.classList.toggle('has-pavilion-3d', pavilion3DActive);
      if (pavilion3DActive) {
        syncPavilionDrawer(null);
      } else {
        room.replaceChildren(roomImage);
      }
    } else if (candidate === scenes.work && workshop && !roomImage.hasAttribute('data-fallback')) {
      work3DActive = await workshop.mount(room, {
        background: roomImage,
        markers: [...entries.querySelectorAll('[data-work-label]')],
        focus: syncWorkFocus,
      }).catch(error => {
        console.warn('Workshop 3D is unavailable:', error);
        return false;
      });
      if (home.hidden || document.querySelector('dialog[open]')) {
        workshop.unmount();
        work3DActive = false;
        waiting = false;
        return;
      }
      dialog.classList.toggle('has-work-3d', work3DActive);
      if (!work3DActive) {
        workshop.unmount();
        room.replaceChildren(roomImage);
      }
    } else {
      room.replaceChildren(roomImage);
    }

    if (!pavilion3DActive) {
      ambient.attach(key, roomImage, room, room.querySelector('.island-work-canvas'));
    }
    waiting = false;
    dialog.showModal();
    content.scrollTop = 0;
    resize();
    travelTo(1);
  }

  // Interactive handlers for all three bespoke scene layouts
  const sheetAnims = new WeakMap();
  function setFolioOpen(folio, open) {
    const head = folio.querySelector('.island-work-folio-head');
    const sheet = folio.querySelector('.island-work-folio-sheet');
    sheetAnims.get(folio)?.cancel();

    folio.classList.toggle('is-open', open);
    head.setAttribute('aria-expanded', String(open));
    if (open) {
      sheet.hidden = false;
      sheet.inert = false;
      sheet.scrollTop = 0;
      sheet.querySelector('.island-work-folio-close').focus({ preventScroll: true });
    } else {
      if (sheet.contains(document.activeElement)) head.focus({ preventScroll: true });
      sheet.inert = true;
    }
    if (reducedMotion.matches) {
      sheet.hidden = !open;
      return;
    }
    const coverRect = head.getBoundingClientRect();
    const sheetRect = sheet.getBoundingClientRect();
    const dx = coverRect.left + coverRect.width / 2 - sheetRect.left - sheetRect.width / 2;
    const dy = coverRect.top + coverRect.height / 2 - sheetRect.top - sheetRect.height / 2;
    const folded = {
      transform: `translate(${dx}px, ${dy}px) scale(${coverRect.width / sheetRect.width}, ${coverRect.height / sheetRect.height})`,
      opacity: 0,
    };
    const unfolded = { transform: 'none', opacity: 1 };
    const animation = sheet.animate(open ? [folded, unfolded] : [unfolded, folded], {
      duration: open ? 360 : 220,
      easing: 'cubic-bezier(.2, .75, .23, 1)',
    });
    sheetAnims.set(folio, animation);
    animation.onfinish = () => { sheet.hidden = !open; };
  }

  entries.addEventListener('click', event => {
    // 1. Work folio expand/collapse
    const folioHead = event.target.closest('.island-work-folio-head');
    const folioClose = event.target.closest('.island-work-folio-close');
    if (folioHead || folioClose) {
      if (work3DActive) {
        workshop.select(folioHead?.dataset.workLabel ?? null);
        return;
      }
      const targetFolio = (folioHead || folioClose).closest('.island-work-folio');
      const desk = targetFolio.closest('.island-work-desk');
      const willOpen = !folioClose && !targetFolio.classList.contains('is-open');
      for (const other of desk.querySelectorAll('.island-work-folio.is-open')) {
        if (other !== targetFolio) setFolioOpen(other, false);
      }
      setFolioOpen(targetFolio, willOpen);
      return;
    }

    // 2. Pavilion artifact controls
    const pavilionLabel = event.target.closest('[data-pavilion-label]');
    if (pavilionLabel && pavilion3DActive) {
      window.islandPavilion3D?.select(pavilionLabel.dataset.pavilionLabel);
      return;
    }
    const pavilionPick = event.target.closest('[data-pavilion-pick]');
    if (pavilionPick) {
      const id = pavilionPick.dataset.pavilionPick;
      const next = pavilionSelection === id ? null : id;
      if (pavilion3DActive) window.islandPavilion3D?.select(next);
      else syncPavilionDrawer(next);
      return;
    }
    if (event.target.closest('#island-pavilion-back')) {
      if (pavilion3DActive) window.islandPavilion3D?.select(null);
      else syncPavilionDrawer(null);
      return;
    }
    if (event.target.closest('[data-pavilion-film-next]')) {
      if (pavilion3DActive) window.islandPavilion3D?.nextFilmFrame();
      return;
    }

    // 3. Stage 3D wooden plaque selection & photo/shadow projection
    const plaque = event.target.closest('[data-stage-act]');
    if (plaque) {
      const key = plaque.dataset.stageAct;
      const info = getStageActInfo(key);
      const hasPhoto = Boolean(info?.photo);
      for (const option of entries.querySelectorAll('[data-stage-act]')) {
        option.setAttribute('aria-pressed', String(option === plaque));
      }
      const projection = entries.querySelector('#island-stage-projection');
      const photoEl = entries.querySelector('#island-stage-photo');
      const projTitle = entries.querySelector('#island-stage-proj-title');
      const projLine = entries.querySelector('#island-stage-proj-line');
      if (projection) {
        projection.hidden = !hasPhoto;
        projection.classList.remove('is-act-in');
        if (hasPhoto && photoEl) {
          photoEl.src = info.photo;
          photoEl.alt = info.name;
          if (projTitle) projTitle.textContent = info.name;
          if (projLine) projLine.textContent = info.line;
          if (!reducedMotion.matches) {
            void projection.offsetWidth;
            projection.classList.add('is-act-in');
          }
        }
      }
      const actLayout = entries.querySelector('#island-stage-act-layout');
      if (actLayout) actLayout.hidden = hasPhoto;
      for (const puppet of entries.querySelectorAll('[data-puppet]')) {
        const match = !hasPhoto && puppet.dataset.puppet === key;
        puppet.hidden = !match;
        puppet.classList.remove('is-act-in');
        if (match && !reducedMotion.matches) {
          void puppet.offsetWidth;
          puppet.classList.add('is-act-in');
        }
      }
      stagePuppets.show(entries.querySelector('[data-puppet]:not([hidden])'));
      if (!reducedMotion.matches) {
        const lamp = entries.querySelector('.island-stage-lamp');
        lamp.getAnimations().forEach(animation => animation.cancel());
        lamp.animate([{ opacity: 0 }, { opacity: .28, offset: .26 }, { opacity: 0 }], {
          duration: 440, easing: 'ease-in-out',
        });
      }
      if (info) {
        const story = entries.querySelector('#island-stage-story');
        const name = entries.querySelector('#island-stage-act-name');
        const line = entries.querySelector('#island-stage-act-line');
        if (name) name.textContent = info.name;
        if (line) line.textContent = info.line;
        if (story && !reducedMotion.matches) {
          story.classList.remove('is-act-in');
          void story.offsetWidth;
          story.classList.add('is-act-in');
        }
      }
    }
  });

  function closeScene() {
    if (!dialog.open || destination === 0) return;
    pausePavilionVideo();
    stagePuppets.show(null);
    ui.inert = true;
    dialog.classList.remove('is-entered', 'has-pavilion-focus');
    copyWater();
    travelTo(0);
  }

  function closeWorkFolio() {
    if (!dialog.open || scene !== scenes.work || destination !== 1) return false;
    const openFolio = entries.querySelector('.island-work-folio.is-open');
    if (!openFolio) return false;
    if (work3DActive && workSelection) workshop.select(null);
    else setFolioOpen(openFolio, false);
    return true;
  }

  dialog.addEventListener('click', event => {
    if (event.target.closest('.island-work-folio-sheet, .island-work-folio-head, #island-scene-close')) return;
    // Consume the dismissal before the same click can pick a model on the canvas.
    if (closeWorkFolio()) event.stopPropagation();
  }, { capture: true });

  closeButton.addEventListener('click', closeScene);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    if (closeWorkFolio()) return;
    if (scene?.use3D && pavilionSelection) {
      if (pavilion3DActive) window.islandPavilion3D.select(null);
      else syncPavilionDrawer(null);
      return;
    }
    closeScene();
  });
  window.addEventListener('hashchange', () => {
    if (!dialog.open || !home.hidden) return;
    pausePavilionVideo();
    stagePuppets.show(null);
    cancelAnimationFrame(frame);
    frame = 0;
    if (pavilion3DActive) {
      window.islandPavilion3D?.unmount();
      pavilion3DActive = false;
    }
    if (work3DActive) {
      workshop.unmount();
      work3DActive = false;
    }
    ambient.detach();
    ui.inert = true;
    dialog.classList.remove('is-entered', 'has-pavilion-focus');
    dialog.close();
    initialWorkCase = null;
    opener = null;
  });
  portraitStage.addEventListener('change', async () => {
    if (!dialog.open || scene !== scenes.stage) return;
    const art = loadRoom(scene);
    await art.ready;
    if (!dialog.open || scene !== scenes.stage || art !== loadRoom(scene)) return;
    roomImage = art.image;
    room.replaceChildren(roomImage);
    ambient.attach('stage', roomImage, room);
    resize();
  });
  home.addEventListener('click', event => {
    const inlineBtn = event.target.closest('.pond-inline-link[data-work-case]');
    if (inlineBtn) openScene(inlineBtn, 'work');
  });
  window.islandI18n?.onChange(() => {
    workContent.innerHTML = buildWorkMarkup();
    if (!dialog.open) return;
    const key = dialog.dataset.scene;
    if (key === 'pavilion') {
      localizeActiveEntries('pavilion');
      if (pavilionSelection) syncPavilionDrawer(pavilionSelection, true);
    } else if (key === 'stage') {
      localizeActiveEntries('stage');
    } else if (key === 'work') {
      label.textContent = getI18n()?.sceneLabels?.work || scene.label;
    }
  });
  new ResizeObserver(resize).observe(home);
  window.addEventListener('resize', resize);
  resize();
})();
