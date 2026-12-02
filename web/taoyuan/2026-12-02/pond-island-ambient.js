/* Coordinates follow the matching day/night illustrations, in reference-image pixels. */
const ISLAND_AMBIENT_ART = {
  work: {
    wide: {
      size: [950, 534],
      water: [[[460,216],[535,215],[591,219],[599,224],[574,237],[565,252],[392,252],[418,244],[439,232]]],
      petals: [
        [327,127,442,230,8.6,.16,4.9],
        [467,119,565,236,10.6,.59,5.7],
        [563,137,634,247,9.4,.88,4.4],
      ],
      paper: [406,322],
    },
  },
  pavilion: {
    wide: {
      size: [950, 534],
      water: [
        [[472,169],[522,159],[597,154],[666,155],[708,160],[751,165],[746,189],[677,186],[551,183],[471,177]],
        [[192,166],[248,164],[248,188],[198,197]],
      ],
      petals: [
        [376,80,533,198,11.2,.35,5.5],
        [554,94,666,217,12.1,.07,4.7],
        [796,99,896,236,10.9,.72,5.1],
      ],
      steam: [589,238,45],
    },
    portrait: {
      size: [534, 950],
      water: [[[167,422],[228,411],[272,401],[317,406],[384,413],[418,422],[423,452],[164,451]]],
      petals: [
        [113,334,181,479,10.8,.16,5.7],
        [263,294,330,461,11.7,.62,5.2],
        [383,318,452,484,12.4,.35,4.6],
      ],
      steam: [112,507,54],
    },
  },
  stage: {
    wide: {
      size: [950, 534],
      water: [
        [[96,281],[137,282],[131,309],[105,314],[88,300]],
        [[826,283],[853,281],[858,307],[853,322],[832,315],[827,303]],
      ],
      petals: [
        [66,91,168,443,10.3,.08,6.1],
        [192,163,225,466,11.2,.51,5.1],
        [851,103,789,453,9.8,.74,5.7],
        [926,157,873,461,11.6,.28,6.8],
        [184,363,342,490,9.6,.65,6.8],
        [791,389,684,498,10.8,.42,6.4],
      ],
    },
    portrait: {
      size: [534, 950],
      water: [
        [[1,399],[31,403],[30,423],[17,428],[1,426]],
        [[511,404],[532,400],[532,429],[510,426]],
      ],
      petals: [
        [76,161,103,758,11.5,.18,7.8],
        [101,274,88,804,12.1,.46,6.9],
        [451,157,457,750,11.3,.75,7.2],
        [495,283,428,797,12.6,.31,7.5],
        [70,643,182,859,9.2,.64,8.1],
        [456,643,359,864,10.7,.51,8.0],
      ],
    },
  },
};

function createIslandSceneAmbient(dialog, room) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let canvas, ctx, image, profile, sceneKey, regions, host, placement;
  let frame = 0;
  let started = 0;
  let previous = 0;

  const fraction = n => n - Math.floor(n);
  const bound = n => Math.max(0, Math.min(n, 1));

  function waterRegion(points) {
    const mask = new Path2D();
    mask.moveTo(...points[0]);
    for (const point of points.slice(1)) mask.lineTo(...point);
    mask.closePath();
    return {
      mask,
      x0: Math.min(...points.map(([x]) => x)),
      x1: Math.max(...points.map(([x]) => x)),
      y0: Math.min(...points.map(([, y]) => y)),
      y1: Math.max(...points.map(([, y]) => y)),
    };
  }

  function paintWater(time, day) {
    const [width, height] = profile.size;
    const sourceX = image.naturalWidth / width;
    const sourceY = image.naturalHeight / height;
    for (const { mask, x0, x1, y0, y1 } of regions) {
      ctx.save();
      ctx.clip(mask);
      // Refract the existing reflections within the inset shoreline mask.
      ctx.globalAlpha = day ? .50 : .55;
      const left = Math.max(0, x0 - 4);
      const stripWidth = x1 - left + 4;
      for (let y = y0; y < y1; y += 5) {
        const shift = Math.sin(y * .24 - time * 2.15) * 1.25 + Math.sin(y * .51 + time * 1.37) * .63;
        ctx.drawImage(image, left * sourceX, y * sourceY, stripWidth * sourceX, 5 * sourceY,
          left + shift, y, stripWidth, 5);
      }
      ctx.fillStyle = day ? '#fff1b8' : '#d2f4e6';
      for (let j = 0; j < 6; j++) {
        const drift = fraction(j * .387 + time * (.044 + j * .003));
        const x = x0 + drift * (x1 - x0);
        const y = y0 + (.27 + fraction(j * .567) * .66) * (y1 - y0);
        const w = Math.min(19, (x1 - x0) * .15) * (.63 + fraction(j * .414));
        ctx.globalAlpha = (day ? .23 : .19) * Math.sin(drift * Math.PI) *
          (.54 + Math.sin(time * 1.7 + j * 2.1) * .46);
        ctx.fillRect(x, y, w, .75 + j % 2 * .3);
      }
      ctx.restore();
    }
  }

  function paintPetals(time, day) {
    profile.petals.forEach(([x0,y0,x1,y1,duration,phase,size], i) => {
      const p = fraction(time / duration + phase);
      const sway = Math.sin(time * 1.18 + i * 2.3) * (sceneKey === 'stage' ? 10 : 6);
      const alpha = Math.min(bound(p * 12), bound((1 - p) * 9));
      const x = x0 + (x1 - x0) * p + sway;
      const y = y0 + (y1 - y0) * p;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(i * 1.87 + Math.sin(time * 1.1 + i) * .89 + p * 2.7);
      ctx.scale(.44 + .56 * Math.abs(Math.sin(time * 1.72 + i)), 1);
      ctx.globalAlpha = alpha * (day ? .80 : .73);
      ctx.fillStyle = day ? '#ffd4da' : '#f6a8bc';
      ctx.beginPath();
      ctx.moveTo(0, size * .64);
      ctx.quadraticCurveTo(-size * .65, -size * .12, -size * .41, -size * .46);
      ctx.quadraticCurveTo(-size * .14, -size * .72, size * .05, -size * .35);
      ctx.quadraticCurveTo(size * .48, -size * .61, size * .45, -size * .19);
      ctx.quadraticCurveTo(size * .34, size * .29, 0, size * .64);
      ctx.fill();
      ctx.fillStyle = day ? '#ec8fa9' : '#af567d';
      ctx.beginPath();
      ctx.moveTo(0, size * .61);
      ctx.quadraticCurveTo(size * .19, size * .25, size * .38, -size * .18);
      ctx.quadraticCurveTo(size * .26, size * .39, 0, size * .61);
      ctx.fill();
      ctx.restore();
    });
  }

  function paintPaper(time, day) {
    const [x, y] = profile.paper;
    const breeze = fraction((time + 7.25) / 9.8) * 9.8;
    const lift = breeze < 1.27 ? Math.sin(breeze / 1.27 * Math.PI) * 8.3 : 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-.115);
    ctx.fillStyle = day ? '#5430174d' : '#1d100c71';
    ctx.beginPath();
    ctx.ellipse(1, 4.7, 37, 10 + lift * .11, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-37,-8);
    ctx.lineTo(21,-10);
    ctx.lineTo(20,-5);
    ctx.lineTo(20,9);
    ctx.lineTo(-28,14);
    ctx.closePath();
    ctx.fillStyle = day ? '#dfbb83' : '#c99a62';
    ctx.fill();
    const paperTone = ctx.createLinearGradient(0,-9,0,14);
    paperTone.addColorStop(0, day ? '#f3dbac' : '#e3bc84');
    paperTone.addColorStop(1, day ? '#e7c78d' : '#c99b63');
    ctx.fillStyle = paperTone;
    ctx.globalAlpha = .66;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = day ? '#8261403e' : '#65452c54';
    ctx.lineWidth = .63;
    for (let row = 0; row < 4; row++) {
      ctx.beginPath();
      ctx.moveTo(-23, -4 + row * 3.9);
      ctx.lineTo(13 - (row % 2) * 7, -6 + row * 3.9);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(20, -5);
    ctx.quadraticCurveTo(29 - lift * .2, -3 - lift * .43, 34 - lift * .72, 5 - lift);
    ctx.quadraticCurveTo(33 - lift * .58, 10 - lift * .43, 20, 9);
    ctx.closePath();
    ctx.fillStyle = day ? '#f3d8a4' : '#eac58a';
    ctx.fill();
    ctx.restore();
  }

  function paintSteam(time, day) {
    const [x, y, rise] = profile.steam;
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const p = fraction(time / (3.7 + i * .3) + i * .296);
      const lift = p * rise;
      const narrow = 5 + p * 3 + i * .6;
      const drift = p * p * 22 + Math.sin(p * 8 + i) * lift * .12;
      const startX = x + drift + (i - 1.5) * 2;
      const startY = y - lift;
      const bend = Math.sin(time * .94 + i * 1.44) * narrow;
      const fade = bound(p * 10) * bound((1 - p) * 3.6);
      const vapor = ctx.createLinearGradient(0, startY + 5, 0, startY - 14 - lift * .13);
      vapor.addColorStop(0, 'rgba(255, 244, 221, 0)');
      vapor.addColorStop(.44, day ? 'rgba(253, 244, 211, .42)' : 'rgba(255, 229, 186, .48)');
      vapor.addColorStop(1, 'rgba(255, 245, 222, 0)');
      ctx.globalAlpha = fade;
      ctx.strokeStyle = vapor;
      ctx.beginPath();
      ctx.moveTo(startX, startY + 5);
      ctx.bezierCurveTo(startX - bend * .63, startY - 1,
        startX + bend, startY - 9, startX + bend + 3, startY - 14 - lift * .13);
      ctx.lineWidth = 1.9 + p * 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw(time) {
    if (!placement) return;
    const { x, y, sx, sy, dpr } = placement;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.setTransform(sx * dpr,0,0,sy * dpr,x * dpr,y * dpr);
    const day = document.documentElement.dataset.islandLight === 'day';
    paintWater(time, day);
    paintPetals(time, day);
    if (profile.paper) paintPaper(time, day);
    if (profile.steam) paintSteam(time, day);
  }

  function resize() {
    if (!canvas || reduced.matches) return;
    const width = host.clientWidth || window.innerWidth;
    const height = host.clientHeight || window.innerHeight;
    const [refWidth, refHeight] = profile.size;
    const aspect = image.naturalWidth / image.naturalHeight;
    const artHeight = Math.max(height, width / aspect);
    const artWidth = sceneKey === 'pavilion' && aspect < 1 ? width : artHeight * aspect;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const pixelsWide = Math.round(width * dpr);
    const pixelsHigh = Math.round(height * dpr);
    if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
      canvas.width = pixelsWide;
      canvas.height = pixelsHigh;
    }
    placement = {
      x: (width - artWidth) / 2, y: (height - artHeight) / 2, sx: artWidth / refWidth, sy: artHeight / refHeight, dpr,
    };
    draw((performance.now() - started) * .001);
  }

  function tick(now) {
    frame = 0;
    if (!canvas?.isConnected || reduced.matches || !dialog.open) return;
    frame = requestAnimationFrame(tick);
    if (room.style.opacity === '0' || document.hidden || now - previous < 30) return;
    previous = now;
    draw((now - started) * .001);
  }

  function detach() {
    cancelAnimationFrame(frame);
    frame = 0;
    canvas?.remove();
    canvas = ctx = image = profile = host = placement = null;
  }

  function attach(key, artwork, element, before = null) {
    detach();
    const layouts = ISLAND_AMBIENT_ART[key];
    if (!layouts || !artwork?.naturalWidth || artwork.hasAttribute('data-fallback')) return;
    const portrait = artwork.naturalHeight > artwork.naturalWidth;
    profile = portrait ? layouts.portrait : layouts.wide;
    if (!profile) return;
    // A wide fallback is safe inside a portrait viewport only when it is the same known plate.
    if (!/\/island-(workshop-entry|pavilion-bench|stage-(entry|portrait))-/u.test(artwork.src)) return;
    sceneKey = key;
    image = artwork;
    host = element;
    regions = profile.water.map(waterRegion);
    canvas = document.createElement('canvas');
    canvas.className = 'island-scene-ambient';
    canvas.setAttribute('aria-hidden','true');
    ctx = canvas.getContext('2d');
    host.insertBefore(canvas, before);
    started = performance.now();
    previous = 0;
    resize();
    if (!reduced.matches) frame = requestAnimationFrame(tick);
  }

  reduced.addEventListener('change', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    if (canvas?.isConnected && !reduced.matches) {
      resize();
      frame = requestAnimationFrame(tick);
    }
  });

  return { attach, detach, resize };
}
