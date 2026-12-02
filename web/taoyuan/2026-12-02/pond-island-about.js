(() => {
  if (!islandPond) return;

  const dialog = document.querySelector('#island-about');
  const paper = dialog.querySelector('.island-about-paper');
  const front = dialog.querySelector('.island-about-paper-front');
  const flap = dialog.querySelector('.island-about-flap');
  const print = dialog.querySelector('.island-about-print');
  const scroller = dialog.querySelector('.island-about-scroll');
  const fold = document.querySelector('#island-about-folded-paper').getContext('2d');
  const closeButton = document.querySelector('#island-about-close');
  const shade = dialog.querySelector('.island-about-shade');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const mix = (start, end, amount) => start + (end - start) * amount;
  const easeOutCubic = value => {
    const t = clamp(value, 0, 1);
    return 1 - (1 - t) ** 3;
  };
  const easeInOutCubic = value => {
    const t = clamp(value, 0, 1);
    return t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  };

  let opener;
  let departure;
  let progress = 0;
  let destination = 0;
  let previousTime = 0;
  let frame = 0;
  let waitingForPaper = false;

  function draw(amount, anchor) {
    const vw = dialog.clientWidth;
    const vh = dialog.clientHeight;
    const W = paper.offsetWidth || 1;
    const H = paper.offsetHeight || 1;

    // 1. Lift & grow uniformly from the folded newspaper size, then hinge open the right flap.
    const lift = easeOutCubic(amount / .66);
    const unfold = easeInOutCubic((amount - .16) / .74);

    // Uniform scale so the folded half-sheet starts just large enough to enclose the face cutout.
    const minFoldScale = Math.max(anchor.width / (W * .5), anchor.height / H) * 1.18;
    const scale = mix(minFoldScale, 1, lift);

    // Right flap swings around the center spine from -180deg (folded over left half) to 0deg (flat open).
    const flapDeg = -180 * (1 - unfold);
    const flapRad = flapDeg * Math.PI / 180;
    const openRightRatio = Math.max(0, Math.cos(flapRad));

    // Visible opaque spread in local coordinates: [-W/2, openRightRatio * W/2].
    const localLeft = -W / 2;
    const localRight = (W / 2) * openRightRatio;
    const localCenterX = (localLeft + localRight) / 2;
    const visHalfW = ((localRight - localLeft) / 2) * scale;
    const visHalfH = (H / 2) * scale;

    // Desired visible center travels from the sleeper's face to the viewport center.
    const liveAnchor = islandBoatAbout.anchor() || anchor;
    let visCx = mix(liveAnchor.x, vw / 2, lift);
    let visCy = mix(liveAnchor.y, vh / 2, lift) - Math.sin(Math.PI * lift) * Math.min(34, vh * .045);

    // Hard guarantee: at every frame, the opaque newspaper encloses the boat's face cutout.
    const padX = liveAnchor.width * .56 + 6;
    const padY = liveAnchor.height * .56 + 6;
    if (visHalfW > padX) {
      visCx = clamp(visCx, liveAnchor.x + padX - visHalfW, liveAnchor.x - padX + visHalfW);
    } else {
      visCx = liveAnchor.x;
    }
    if (visHalfH > padY) {
      visCy = clamp(visCy, liveAnchor.y + padY - visHalfH, liveAnchor.y - padY + visHalfH);
    } else {
      visCy = liveAnchor.y;
    }

    const tx = visCx - vw / 2 - localCenterX * scale;
    const ty = visCy - vh / 2;
    const roll = liveAnchor.angle * (1 - lift);
    const pitch = Math.sin(Math.PI * unfold) * 5;

    if (amount === 1 && Math.abs(tx) < .5 && Math.abs(ty) < .5) {
      paper.style.transform = 'none';
    } else {
      paper.style.transform =
        `translate3d(${tx}px, ${ty}px, 0) rotateZ(${roll}deg) rotateX(${pitch}deg) scale(${scale})`;
    }

    // Clip the underlying full spread to match the opening right flap.
    const rightClip = (1 - openRightRatio) * 50;
    front.style.clipPath = unfold >= .999 ? 'none' : `inset(0 ${rightClip.toFixed(3)}% 0 0)`;

    // Animate the 3D folded flap; fade it out cleanly right as it lands flat on the right half.
    const flapOpacity = unfold >= .999 ? 0 : 1 - easeOutCubic((unfold - .86) / .14);
    flap.style.transform = `rotateY(${flapDeg}deg)`;
    flap.style.opacity = String(flapOpacity);
    flap.style.visibility = flapOpacity <= .005 ? 'hidden' : 'visible';

    // Blend pixel-art folded newspaper into crisp editorial newsprint as it lifts.
    paper.style.setProperty('--fold-pixel', String(1 - easeOutCubic((amount - .04) / .32)));
    paper.style.setProperty('--paper-crease', String(.14 + Math.sin(Math.PI * unfold) * .48));
    paper.style.setProperty('--about-ink', String(easeOutCubic((amount - .46) / .34)));
    shade.style.opacity = String(.56 * easeOutCubic(amount / .82));

    dialog.classList.toggle('is-revealed', amount >= .62);

    // Remove the static newspaper from the boat the moment the animated paper takes over,
    // and restore it only when the folded paper lands back on the face (amount === 0).
    islandBoatAbout.setUnfolded(amount > 0);
  }

  function settle() {
    if (destination === 1) {
      print.inert = false;
      closeButton.focus({ preventScroll: true });
      return;
    }
    islandBoatAbout.setUnfolded(false);
    islandBoatAbout.setHold(false);
    islandBoatAbout.nudge(-.55);
    dialog.classList.remove('is-revealed');
    dialog.close();
    opener?.focus({ preventScroll: true });
    opener = null;
  }

  function animate(now) {
    frame = 0;
    const duration = destination === 1 ? 740 : 520;
    const step = (now - previousTime) / duration;
    previousTime = now;
    progress = destination === 1 ? Math.min(1, progress + step) : Math.max(0, progress - step);

    draw(progress, departure);
    if (destination === 1 && progress >= .78 && print.inert) {
      print.inert = false;
    }
    if (progress === destination) settle();
    else frame = requestAnimationFrame(animate);
  }

  function flyTo(target) {
    cancelAnimationFrame(frame);
    frame = 0;
    destination = target;
    previousTime = performance.now();
    if (reducedMotion.matches) {
      progress = destination;
      draw(progress, islandBoatAbout.anchor() || departure);
      settle();
    } else {
      frame = requestAnimationFrame(animate);
    }
  }

  async function openAbout(event) {
    if (waitingForPaper || dialog.open) return;
    const trigger = event.currentTarget;
    waitingForPaper = true;
    await islandBoatAbout.ready;
    waitingForPaper = false;
    departure = islandBoatAbout.anchor();
    if (!departure) return;

    opener = trigger;
    progress = 0;
    if (fold) islandBoatAbout.drawFold(fold);
    islandBoatAbout.setHold(true);
    islandBoatAbout.nudge(1);
    print.inert = true;
    dialog.classList.remove('is-revealed');
    dialog.showModal();
    scroller.scrollTop = 0;
    if (!reducedMotion.matches) draw(.001, departure);
    flyTo(1);
  }

  function closeAbout() {
    if (!dialog.open || destination === 0) return;
    print.inert = true;
    flyTo(0);
  }

  for (const control of document.querySelectorAll('[data-open-island-about]')) {
    control.addEventListener('click', openAbout);
  }
  closeButton.addEventListener('click', closeAbout);
  shade.addEventListener('click', closeAbout);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeAbout();
  });
  window.addEventListener('resize', () => {
    if (dialog.open && departure) draw(progress, islandBoatAbout.anchor() || departure);
  });
})();
