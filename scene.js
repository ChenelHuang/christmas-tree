'use strict';

const canvas = document.querySelector('#scene');
const forest = document.querySelector('#forest');
const snowButton = document.querySelector('#snow-toggle');
const modeButton = document.querySelector('#mode-toggle');
const pureButton = document.querySelector('#pure-toggle');
const resetButton = document.querySelector('#reset-view');
const replayButton = document.querySelector('#replay-opening');
const paletteBar = document.querySelector('#palette-bar');
const paletteDots = paletteBar ? [...paletteBar.querySelectorAll('.palette-dot')] : [];
const whisperScrim = document.querySelector('#whisper-scrim');
const whisperBox = document.querySelector('#gift-whisper');
const whisperText = document.querySelector('#gift-whisper-text');
const whisperMeta = document.querySelector('#gift-whisper-meta');
const whisperSheen = whisperBox ? whisperBox.querySelector('.whisper-sheen') : null;
const whisperStars = whisperBox ? [...whisperBox.querySelectorAll('#whisper-stars i')] : [];
const giftAction = document.querySelector('#gift-action');
const starAction = document.querySelector('#star-action');
const giftDialog = document.querySelector('#gift-card');
const tapHint = document.querySelector('#tap-hint');
const greeting = document.querySelector('.greeting');
const recipient = greeting.querySelector('h1 em');
const headline = greeting.querySelector('.greeting-script');
const card = canvas.parentElement;
const sceneTools = document.querySelector('.scene-tools');
const TAU = 2 * Math.PI;

function seededRandom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function drawForest(width, height, density, centerX) {
  forest.width = Math.round(width * density);
  forest.height = Math.round(height * density);
  const ctx = forest.getContext('2d');
  ctx.scale(density, density);
  const random = seededRandom(33191);
  const lightX = width * centerX;
  const horizon = height * .72;

  const sky = ctx.createLinearGradient(0, 0, width * .46, height);
  sky.addColorStop(0, '#080f26');
  sky.addColorStop(.48, '#182743');
  sky.addColorStop(1, '#29182f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  function haze(x, y, radius, colors, scaleX = 1, scaleY = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scaleX, scaleY);
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
    colors.forEach(([stop, color]) => gradient.addColorStop(stop, color));
    ctx.fillStyle = gradient;
    ctx.fillRect(-radius, -radius, 2 * radius, 2 * radius);
    ctx.restore();
  }

  const lightRadius = Math.max(width * .37, height * .52);
  haze(lightX, height * .29, lightRadius, [[0, '#6a669abc'], [.43, '#595b926a'], [1, '#55537500']], 1.15, .90);
  haze(lightX + width * .13, height * .52, lightRadius, [[0, '#9f71907b'], [.53, '#69629039'], [1, '#52547300']], 1, .86);
  haze(lightX - width * .13, horizon, lightRadius, [[0, '#7c576477'], [.56, '#6e4e6633'], [1, '#6e4e6600']], 1, .43);

  // Faint, low bands of mist separate the distant tree lines.
  for (let i = 0; i < 4; i++) {
    haze(width * (.20 + .22 * i), height * (.43 + .065 * i), lightRadius,
      [[0, '#98a7d13a'], [.53, '#8297c91d'], [1, '#8297c900']], 1.08, .10 + .027 * i);
  }
  for (let i = 0; i < 160; i++) {
    const x = random() * width;
    const y = random() * horizon;
    ctx.fillStyle = `rgba(239, 214, 220, ${.05 + random() * .28})`;
    ctx.beginPath();
    ctx.arc(x, y, .22 + random() * .62, 0, TAU);
    ctx.fill();
  }

  function pine(x, foot, tall, spread) {
    ctx.beginPath();
    ctx.moveTo(x, foot - tall);
    for (const sign of [-1, 1]) {
      if (sign === 1) ctx.moveTo(x, foot - tall);
      for (let i = 1; i <= 10; i++) {
        const f = i / 10;
        const branch = spread * Math.pow(f, .98) * (.73 + random() * .29);
        ctx.lineTo(x + sign * branch, foot - tall * (1 - f));
        ctx.lineTo(x + sign * branch * .54, foot - tall * (1 - f + .022));
      }
      ctx.lineTo(x + sign * spread * .13, foot + 3);
      ctx.lineTo(x, foot + 3);
      ctx.closePath();
    }
    ctx.fill();
  }

  const rows = [
    {foot: .72, low: .12, high: .31, spacing: 10, color: 'rgba(47,57,93,.37)'},
    {foot: .8, low: .19, high: .47, spacing: 26, color: 'rgba(25,36,66,.56)'},
    {foot: .87, low: .23, high: .60, spacing: 58, color: 'rgba(12,19,39,.79)'},
  ];
  for (const row of rows) {
    for (let x = -60; x < width + 100; x += row.spacing * (.58 + random() * 1.24)) {
      const distance = Math.abs(x - lightX) / (width * .5);
      if (row.spacing === 58 && distance < .47 && random() < .83) continue;
      const tall = height * (row.low + random() * (row.high - row.low)) * (.5 + .51 * Math.min(1, distance));
      ctx.fillStyle = row.color;
      pine(x, height * row.foot + (random() - .5) * height * .04, tall, tall * (.13 + random() * .09));
    }
  }

  const lowerFog = ctx.createLinearGradient(0, horizon, 0, height);
  lowerFog.addColorStop(0, '#2c233000');
  lowerFog.addColorStop(.46, '#352735c9');
  lowerFog.addColorStop(1, '#100f1a');
  ctx.fillStyle = lowerFog;
  ctx.fillRect(0, horizon, width, height - horizon);
  haze(lightX, height * .81, lightRadius, [[0, '#9a78807d'], [.53, '#64495f45'], [1, '#3b374800']], 1, .24);
  haze(lightX, height * .72, lightRadius, [[0, '#a090ac50'], [.5, '#7c6f9b29'], [1, '#776f9b00']], 1.32, .16);

  const vignette = ctx.createLinearGradient(0, 0, width, 0);
  vignette.addColorStop(0, centerX === .5 ? '#080d1765' : '#080c17af');
  vignette.addColorStop(.41, '#080b1460');
  vignette.addColorStop(centerX + .10, '#090a1400');
  vignette.addColorStop(1, '#0b0c1751');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);

  const grain = ctx.createImageData(128, 128);
  for (let i = 0; i < grain.data.length; i += 4) {
    grain.data[i] = grain.data[i + 1] = grain.data[i + 2] = random() > .52 ? 255 : 0;
    grain.data[i + 3] = random() * 14;
  }
  const tile = document.createElement('canvas');
  tile.width = tile.height = 128;
  tile.getContext('2d').putImageData(grain, 0, 0);
  ctx.globalAlpha = .42;
  ctx.fillStyle = ctx.createPattern(tile, 'repeat');
  ctx.fillRect(0, 0, width, height);
}

function createLettering(element, width, height, strokes) {
  const artwork = document.createElement('canvas');
  artwork.className = 'ink';
  artwork.setAttribute('aria-hidden', 'true');
  const ctx = artwork.getContext('2d');
  element.append(artwork);
  element.classList.add('ink-ready');

  let total = 0;
  const paths = strokes.map(([shape, offset, thickness]) => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', shape);
    const length = path.getTotalLength();
    const steps = Math.max(1, Math.ceil(length / 1.2));
    const points = Array.from({length: steps + 1}, (_, index) => {
      const {x, y} = path.getPointAtLength(length * index / steps);
      return [x + offset + 6, y + 6];
    });
    const starts = total;
    total += length + 1.7;
    return {length, points, starts, thickness};
  });

  let progress = -1;
  function draw(fraction, force = false) {
    if (!force && fraction === progress) return;
    progress = fraction;
    ctx.setTransform(artwork.width / width, 0, 0, artwork.height / height, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (fraction <= 0) return;

    const distance = total * fraction;
    const ink = ctx.createLinearGradient(0, 9, 0, height);
    ink.addColorStop(0, '#fff1c9');
    ink.addColorStop(.52, '#ffe4ad');
    ink.addColorStop(1, '#efbd80');
    ctx.strokeStyle = ink;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = '#e9a35770';
    ctx.shadowBlur = 5;
    let tip;
    for (const {length, points, starts, thickness} of paths) {
      if (distance <= starts) break;
      const amount = Math.min(1, (distance - starts) / length) * (points.length - 1);
      const last = Math.floor(amount);
      ctx.lineWidth = thickness;
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (let i = 1; i <= last; i++) ctx.lineTo(...points[i]);
      tip = points[last];
      if (last < points.length - 1) {
        const [x, y] = tip;
        const [nextX, nextY] = points[last + 1];
        tip = [x + (nextX - x) * (amount - last), y + (nextY - y) * (amount - last)];
        ctx.lineTo(...tip);
      }
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
    if (fraction < 1 && tip) {
      const [x, y] = tip;
      const halo = ctx.createRadialGradient(x, y, 0, x, y, 10);
      halo.addColorStop(0, '#fff8d8e8');
      halo.addColorStop(.24, '#ffdc97ae');
      halo.addColorStop(1, '#ffba7700');
      ctx.fillStyle = halo;
      ctx.fillRect(x - 10, y - 10, 20, 20);
      for (let i = 0; i < 3; i++) {
        const phase = fraction * 60 + i * 2.4;
        ctx.fillStyle = i ? '#ffca7788' : '#fff5ceeb';
        ctx.beginPath();
        ctx.arc(x + Math.cos(phase) * (4 + i * 2), y - Math.sin(phase) * (4 + i * 1.9), 1.04 - .16 * i, 0, TAU);
        ctx.fill();
      }
    }
  }
  function resize() {
    const available = element.clientWidth;
    const shownHeight = available * height / width;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    artwork.width = Math.max(1, Math.ceil(available * scale));
    artwork.height = Math.max(1, Math.ceil(shownHeight * scale));
    artwork.style.height = shownHeight + 'px';
    draw(progress, true);
  }
  return {draw, resize};
}

function createGreetingInk() {
  // The joining strokes share a baseline so the phrase is drawn as a single hand.
  const script = {
    M: [59, 'M2 54 C10 55 12 36 25 15 Q34 3 37 10 C40 19 23 52 19 60 C30 50 42 17 52 12 C63 5 56 29 50 46 Q45 60 51 60 Q56 60 63 48'],
    e: [25, 'M1 51 Q15 51 20 40 Q24 31 17 35 Q7 41 6 53 Q6 65 16 59 Q23 55 30 47'],
    r: [23, 'M2 52 Q9 42 14 34 Q10 44 7 57 Q13 44 18 38 Q20 40 23 40 Q26 40 29 36'],
    y: [32, 'M2 45 Q10 33 13 36 C13 43 5 54 8 59 C14 65 27 44 30 35 C25 55 20 78 7 82 C-1 85 2 72 12 66 Q26 56 39 48'],
    C: [53, 'M51 20 C62 0 39 3 24 13 C9 23 1 40 6 53 C13 73 43 59 57 46'],
    h: [30, 'M0 50 C18 36 31 14 27 9 C20 3 8 33 5 57 Q15 44 20 41 Q31 33 25 49 Q18 67 28 59 L36 50'],
    i: [17, 'M1 49 Q11 37 14 38 C14 44 7 53 9 58 Q12 64 23 52', 'M17 30 l1 -2'],
    s: [24, 'M1 50 Q10 42 17 34 C14 42 23 48 21 54 Q17 64 7 61 Q3 58 9 55 Q18 62 29 49'],
    t: [23, 'M0 50 Q10 38 21 19 C19 28 7 52 9 58 Q12 65 28 49', 'M7 37 Q16 33 26 34'],
    m: [41, 'M0 51 Q8 39 13 37 L8 58 Q20 36 24 38 Q28 42 22 57 C27 50 37 34 41 40 Q43 43 36 55 Q32 67 46 52'],
    a: [27, 'M22 43 Q21 33 13 39 Q2 48 5 57 Q10 66 22 50 L28 37 Q21 54 23 59 Q29 62 34 51'],
  };
  const scriptStrokes = [];
  let width = 0;
  for (const letter of 'Merry Christmas') {
    if (letter === ' ') {
      width += 19;
      continue;
    }
    const [advance, ...strokes] = script[letter];
    for (const stroke of strokes) scriptStrokes.push([stroke, width, letter === letter.toUpperCase() ? 3.1 : 2.54]);
    width += advance;
  }

  const chen = [
    'M12 17 Q23 15 34 14 Q27 27 23 34 C33 39 40 52 30 57 Q26 58 21 53',
    'M12 17 Q13 53 11 86',
    'M41 22 Q65 19 94 18',
    'M45 35 Q46 50 45 63',
    'M46 35 Q63 33 87 33 Q86 46 84 60',
    'M46 47 Q64 45 85 45',
    'M46 61 Q63 59 84 59',
    'M66 11 Q65 50 65 87',
    'M64 61 Q56 74 33 86',
    'M66 62 Q78 76 96 84',
  ];
  const fruit = [
    'M7 22 Q51 17 94 19', 'M31 9 Q32 19 34 29', 'M68 8 Q66 18 63 29',
    'M26 35 Q27 44 27 60', 'M28 35 Q50 32 76 34 Q77 39 74 58',
    'M29 45 Q48 44 73 44', 'M28 58 Q49 56 74 57', 'M51 34 Q51 61 50 88',
    'M14 68 Q49 65 88 66', 'M47 69 Q32 81 10 86', 'M55 70 Q73 81 94 85',
  ];
  const nameStrokes = [...chen.map(stroke => [stroke, 0, 3.52]), ...fruit.map(stroke => [stroke, 108, 3.62])];
  return {
    english: createLettering(headline, width + 19, 94, scriptStrokes),
    name: createLettering(recipient, 221, 101, nameStrokes),
  };
}

// The same traveling edge fades the light points out as the original needles appear.
const branchReveal = {start: .31, baseHeight: .48, secondsPerUnit: .46, overlap: .45, duration: .87};
const winterReveal = `
  float arrivalAt(float height) {
    return ${branchReveal.start} + max(0.0, height - ${branchReveal.baseHeight}) * ${branchReveal.secondsPerUnit};
  }
  float evergreenAt(vec3 point, float now) {
    float irregularity = .11 * sin(point.x * 5.7 + point.z * 4.3 + point.y * 1.2);
    float arrives = arrivalAt(point.y) + ${branchReveal.overlap} + irregularity;
    return smoothstep(arrives, arrives + ${branchReveal.duration}, now);
  }
`;

// Synchronized charge wave, top-down disassembly, and bottom-up reassembly when clicking the tree star.
const treeDissolveChunk = `
  float treeDissolveIrregularity(vec3 point) {
    return .10 * sin(point.x * 5.7 + point.z * 4.3 + point.y * 1.4);
  }
  float treeChargeGlow(vec3 point, float exploreAge) {
    if (exploreAge < 0.0 || exploreAge > .90) return 0.0;
    float fromTop = clamp((7.45 - point.y) / 7.35, 0.0, 1.0);
    float waveAt = fromTop * .28;
    return smoothstep(waveAt - .05, waveAt + .05, exploreAge)
      * (1.0 - smoothstep(waveAt + .06, waveAt + .30, exploreAge));
  }
  float treeDetachAt(vec3 point) {
    float fromTop = clamp((7.45 - point.y) / 7.35, 0.0, 1.0);
    return max(0.0, .26 + fromTop * .56 + treeDissolveIrregularity(point));
  }
  float treeReformAt(vec3 point) {
    float fromBottom = clamp((point.y - .10) / 7.35, 0.0, 1.0);
    return 1.05 + fromBottom * .55 + treeDissolveIrregularity(point) * .7;
  }
  float treePresence(vec3 point, float exploreAge, float reformAge) {
    if (exploreAge < 0.0) return 1.0;
    float detachAt = treeDetachAt(point);
    float gone = smoothstep(detachAt - .02, detachAt + .20, exploreAge);
    float back = 0.0;
    if (reformAge >= 0.0) {
      float reformAt = treeReformAt(point);
      back = smoothstep(reformAt, reformAt + .30, reformAge);
    }
    return clamp(1.0 - gone + back, 0.0, 1.0);
  }
  float treeDissolveRim(vec3 point, float exploreAge, float reformAge) {
    if (exploreAge < 0.0) return 0.0;
    float detachAt = treeDetachAt(point);
    float gone = smoothstep(detachAt - .02, detachAt + .20, exploreAge);
    float back = 0.0;
    if (reformAge >= 0.0) {
      float reformAt = treeReformAt(point);
      back = smoothstep(reformAt, reformAt + .30, reformAge);
    }
    return 4.0 * gone * (1.0 - gone) + 3.2 * back * (1.0 - back);
  }
`;

function addEvergreen(THREE, scene, openingUniform, dissolveUniforms, clockUniform, warmthUniform, positionAlong, crownRadius) {
  // Reuse the previous tree's seed and needle geometry.
  const random = seededRandom(214032);
  function fadingMaterial(material, swayAmount = 0) {
    material.alphaHash = true;
    material.onBeforeCompile = shader => {
      shader.uniforms.evergreenTime = openingUniform;
      shader.uniforms.exploreAge = dissolveUniforms.explore;
      shader.uniforms.reformAge = dissolveUniforms.reform;
      shader.uniforms.evergreenClock = clockUniform;
      shader.uniforms.evergreenWarmth = warmthUniform;
      shader.uniforms.swayAmount = {value: swayAmount};
      shader.vertexShader = 'uniform float evergreenClock, swayAmount;\nvarying vec3 vEvergreenPoint;\n' + shader.vertexShader
        .replace('#include <begin_vertex>', `
          #include <begin_vertex>
          if (swayAmount > 0.0) {
            float tipSway = smoothstep(.35, 2.55, length(transformed.xz)) * smoothstep(.55, 6.9, transformed.y) * swayAmount;
            float swayPhase = evergreenClock * 1.12 + transformed.y * .85 + transformed.x * .55 + transformed.z * .65;
            transformed.x += sin(swayPhase) * .022 * tipSway;
            transformed.z += cos(swayPhase * .86) * .018 * tipSway;
          }
        `)
        .replace('#include <project_vertex>', `
          #include <project_vertex>
          vEvergreenPoint = (modelMatrix * vec4(transformed, 1.0)).xyz;
        `);
      shader.fragmentShader = winterReveal + treeDissolveChunk
        + '\nuniform float evergreenTime, exploreAge, reformAge, evergreenWarmth; varying vec3 vEvergreenPoint;\n'
        + shader.fragmentShader
          .replace('#include <emissivemap_fragment>', `
            #include <emissivemap_fragment>
            // Moonlit silver-blue frost rim around outer boughs + warm honey subsurface glow from interior fairy lights.
            vec3 crownN = normalize(vec3(vEvergreenPoint.x, .16 * (vEvergreenPoint.y - 2.6), vEvergreenPoint.z) + vec3(.0001));
            vec3 crownEye = normalize(cameraPosition - vEvergreenPoint);
            float moonRim = pow(1.0 - max(dot(crownN, crownEye), 0.0), 2.8) * smoothstep(.55, 7.1, vEvergreenPoint.y);
            float crownShell = max(.25, .055 + 2.72 * pow(max(0.0, (7.05 - vEvergreenPoint.y) / 6.42), .87));
            float innerDepth = exp(-2.1 * clamp(length(vEvergreenPoint.xz) / crownShell, 0.0, 1.0));
            totalEmissiveRadiance += vec3(.070, .108, .168) * moonRim * (.35 + .65 * evergreenWarmth)
              + vec3(.125, .072, .028) * innerDepth * evergreenWarmth * smoothstep(.45, 1.35, vEvergreenPoint.y)
              + vec3(.88, .66, .28) * treeChargeGlow(vEvergreenPoint, exploreAge)
              + vec3(.62, .46, .22) * treeDissolveRim(vEvergreenPoint, exploreAge, reformAge);
          `)
          .replace('#include <alphahash_fragment>', `
            diffuseColor.a *= evergreenAt(vEvergreenPoint, evergreenTime) * treePresence(vEvergreenPoint, exploreAge, reformAge);
            #include <alphahash_fragment>
          `);
    };
    return material;
  }

  // Needle sprays grow from real branches, with pale tips on their upper faces.
  const needles = [], hooks = [];
  const needleColors = [];
  const pineColors = [0x19372f, 0x2d5949, 0x1d443b, 0x385e51, 0x4d7262, 0x2b4c45].map(hex => new THREE.Color(hex));
  const frostColors = [0x759589, 0x98ac9f, 0xabbdbd].map(hex => new THREE.Color(hex));
  const rootTone = new THREE.Color(0x203830);
  const bladeBase = new THREE.Vector3();
  const bladeTip = new THREE.Vector3();
  const bladeSide = new THREE.Vector3();
  const bladeDirection = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const shootGreen = new THREE.Color(0x598474);
  const snowBlue = new THREE.Color(0x88a1aa);
  const snowWhite = new THREE.Color(0xd6dfd7);
  function branchTip(base, twig, direction, scale, snowy) {
    const bud = base.clone().add(twig);
    // Small paired fans break up the silhouette at the ends of the boughs.
    for (const side of [-1, 1]) {
      for (let n = 0; n < 4; n++) {
        const angle = direction + side * (.22 + n * .22);
        const end = positionAlong(angle, scale * (.23 - n * .027), scale * (.12 - n * .023)).add(bud);
        needle(bud, end, scale * .011, snowy && n < 2 ? snowWhite : shootGreen);
      }
    }
    if (snowy) {
      // A narrow ridge of snow follows the twig, tapering away at either end.
      const root = base.clone().addScaledVector(twig, .18);
      const middle = base.clone().addScaledVector(twig, .64);
      const offset = positionAlong(direction + Math.PI / 2, scale * .068, 0);
      const left = middle.clone().add(offset);
      const right = middle.clone().sub(offset);
      const ridge = middle.clone();
      ridge.y += scale * .058;
      root.y += scale * .018;
      for (const edge of [left, right]) {
        needles.push(...root, ...edge, ...ridge, ...ridge, ...edge, ...bud);
        for (const color of [snowBlue, snowBlue, snowWhite, snowWhite, snowBlue, snowWhite]) {
          needleColors.push(color.r, color.g, color.b);
        }
      }
    }
  }

  function needle(base, end, width, color) {
    bladeDirection.subVectors(end, base);
    bladeSide.crossVectors(bladeDirection, up).normalize().multiplyScalar(width);
    bladeBase.copy(base).add(bladeSide);
    bladeTip.copy(base).sub(bladeSide);
    needles.push(...bladeBase, ...bladeTip, ...end);
    needleColors.push(rootTone.r, rootTone.g, rootTone.b, color.r * .61, color.g * .61, color.b * .61, color.r, color.g, color.b);
  }

  const trunkProfile = [
    new THREE.Vector2(.37, -.18),
    new THREE.Vector2(.34, -.09),
    new THREE.Vector2(.29, -.01),
    new THREE.Vector2(.245, .13),
    new THREE.Vector2(.225, .36),
    new THREE.Vector2(.195, 1.25),
    new THREE.Vector2(.135, 3.50),
    new THREE.Vector2(.045, 6.98),
  ];
  const trunkSegments = 16;
  const barkGeometry = new THREE.LatheGeometry(trunkProfile, trunkSegments);
  const barkPos = barkGeometry.attributes.position;
  for (let i = 0; i < barkPos.count; i++) {
    const vx = barkPos.getX(i), vy = barkPos.getY(i), vz = barkPos.getZ(i);
    const flare = THREE.MathUtils.clamp((.36 - vy) / .54, 0, 1);
    if (flare > 0) {
      const angle = Math.atan2(vz, vx);
      const buttress = 1 + (.085 * Math.cos(angle * 5 + .6) + .05 * Math.sin(angle * 3 - .4)) * flare * flare;
      barkPos.setX(i, vx * buttress);
      barkPos.setZ(i, vz * buttress);
    }
  }
  barkGeometry.computeVertexNormals();
  const barkNormals = barkGeometry.attributes.normal;
  for (let j = 0; j < trunkProfile.length; j++) {
    const seamA = j, seamB = trunkSegments * trunkProfile.length + j;
    const nx = barkNormals.getX(seamA) + barkNormals.getX(seamB);
    const ny = barkNormals.getY(seamA) + barkNormals.getY(seamB);
    const nz = barkNormals.getZ(seamA) + barkNormals.getZ(seamB);
    const len = Math.hypot(nx, ny, nz) || 1;
    barkNormals.setXYZ(seamA, nx / len, ny / len, nz / len);
    barkNormals.setXYZ(seamB, nx / len, ny / len, nz / len);
  }
  const bark = new THREE.Mesh(
    barkGeometry,
    fadingMaterial(new THREE.MeshStandardMaterial({color: 0x433127, roughness: 1}))
  );
  scene.add(bark);

  for (let layer = 0; layer <= 26; layer++) {
    const centerY = .79 + layer * .235;
    const spread = crownRadius(centerY);
    const spokes = Math.round(6 + spread * 3.5);
    for (let branch = 0; branch < spokes; branch++) {
      const angle = layer * 2.4 + branch * TAU / spokes + (random() - .5) * .32;
      const reach = spread * (.77 + random() * .37);
      const y = centerY + (random() - .5) * .28;
      const sweep = (random() - .5) * .41;
      const frosted = random() > .70;
      const tiny = Math.min(.94, .39 + spread * .35);
      const lengthSteps = Math.round(8 + reach * 5);
      for (let step = 0; step <= lengthSteps; step++) {
        const t = step / lengthSteps;
        const branchY = y - reach * (.09 * Math.sin(Math.PI * t) + .035 * t);
        const base = positionAlong(angle + sweep * t, .04 + reach * t, branchY);
        const direction = angle + (step % 2 ? 1 : -1) * (.63 + random() * .64);
        const twigLength = tiny * (.2 + random() * .32) * (1 - .57 * t);
        const twig = positionAlong(direction, twigLength, tiny * (.05 + random() * .19));
        if (t > .65 && step % 2 === 0) hooks.push(base.clone().addScaledVector(twig, .72));
        if (t > .58 && step % 3 === 0) branchTip(base, twig, direction, tiny, frosted);
        const twigSteps = 7;
        for (let n = 0; n <= twigSteps; n++) {
          const f = n / twigSteps;
          const stem = base.clone().addScaledVector(twig, f);
          for (let j = 0; j < 5; j++) {
            const needleAngle = direction + (j - 2) * .87 + (random() - .5) * .63;
            const bladeLength = tiny * (.09 + random() * .16) * (1 - .33 * f);
            const bladeRise = tiny * ((j < 2 ? -.10 : .04) + random() * .22);
            const end = positionAlong(needleAngle, bladeLength, bladeRise).add(stem);
            const palette = frosted && j > 2 && random() > .37 ? frostColors : pineColors;
            const color = palette[Math.floor(random() * palette.length)];
            needle(stem, end, tiny * (.009 + random() * .006), color);
          }
        }
      }
    }
  }
  const foliage = new THREE.BufferGeometry();
  foliage.setAttribute('position', new THREE.Float32BufferAttribute(needles, 3));
  foliage.setAttribute('color', new THREE.Float32BufferAttribute(needleColors, 3));
  const foliageMesh = new THREE.Mesh(foliage, fadingMaterial(new THREE.MeshLambertMaterial({vertexColors: true, side: THREE.DoubleSide}), 1.0));
  scene.add(foliageMesh);
  return {hooks, foliage, foliageMesh, bark};
}

const globeSwing = .16;
function clearNeedlesAroundLights(THREE, foliage, lights) {
  const levels = new Map();
  const levelsPerUnit = 4;
  for (const {ornament, hook} of lights) {
    const {position, scale} = ornament.children[0];
    // Leave room for both the center's swing and the rotating glass shell.
    const excursion = 2 * position.distanceTo(hook) * Math.sin(globeSwing / 2);
    const radius = scale.y + excursion + Math.min(.014, .006 + scale.x * .04);
    const height = radius;
    const lower = Math.floor((position.y - height) * levelsPerUnit);
    const upper = Math.floor((position.y + height) * levelsPerUnit);
    for (let level = lower; level <= upper; level++) {
      if (!levels.has(level)) levels.set(level, []);
      levels.get(level).push({position, radius, height});
    }
  }

  const positions = foliage.getAttribute('position').array;
  const colors = foliage.getAttribute('color').array;
  const triangle = new THREE.Triangle();
  const origin = new THREE.Vector3();
  const nearest = new THREE.Vector3();
  let write = 0;
  for (let i = 0; i < positions.length; i += 9) {
    const minY = Math.min(positions[i + 1], positions[i + 4], positions[i + 7]);
    const maxY = Math.max(positions[i + 1], positions[i + 4], positions[i + 7]);
    const lower = Math.floor(minY * levelsPerUnit);
    const upper = Math.floor(maxY * levelsPerUnit);
    const minX = Math.min(positions[i], positions[i + 3], positions[i + 6]);
    const maxX = Math.max(positions[i], positions[i + 3], positions[i + 6]);
    const minZ = Math.min(positions[i + 2], positions[i + 5], positions[i + 8]);
    const maxZ = Math.max(positions[i + 2], positions[i + 5], positions[i + 8]);

    let overlaps = false;
    check: for (let level = lower; level <= upper; level++) {
      const nearby = levels.get(level);
      if (!nearby) continue;
      for (const {position, radius, height} of nearby) {
        if (minX > position.x + radius || maxX < position.x - radius
          || minY > position.y + height || maxY < position.y - height
          || minZ > position.z + radius || maxZ < position.z - radius) continue;

        // Normalize the glass to a unit sphere to check the entire blade, including its edges.
        triangle.a.set((positions[i] - position.x) / radius, (positions[i + 1] - position.y) / height,
          (positions[i + 2] - position.z) / radius);
        triangle.b.set((positions[i + 3] - position.x) / radius, (positions[i + 4] - position.y) / height,
          (positions[i + 5] - position.z) / radius);
        triangle.c.set((positions[i + 6] - position.x) / radius, (positions[i + 7] - position.y) / height,
          (positions[i + 8] - position.z) / radius);
        if (triangle.closestPointToPoint(origin, nearest).lengthSq() < 1) {
          overlaps = true;
          break check;
        }
      }
    }
    if (overlaps) continue;
    if (write !== i) {
      positions.copyWithin(write, i, i + 9);
      colors.copyWithin(write, i, i + 9);
    }
    write += 9;
  }
  foliage.setAttribute('position', new THREE.BufferAttribute(positions.subarray(0, write), 3));
  foliage.setAttribute('color', new THREE.BufferAttribute(colors.subarray(0, write), 3));
  foliage.computeVertexNormals();
}

function createParticleFlight(THREE, focalPixels, crownRadius) {
  const leadIn = 2.56;
  const touchdown = .14;
  const crestTime = 4.26;
  const afterglow = 1.10;
  const footAngle = 1.46;
  const footHeight = .70;
  const footRadius = crownRadius(footHeight) + .15;
  const {clamp, lerp, smoothstep} = THREE.MathUtils;
  // Two open loops descend into a low sweep across the front of the clearing.
  const approach = new THREE.CatmullRomCurve3([
    [-3.35, 4.65, 1.00], [-1.95, 6.29, 1.60], [.30, 6.54, 1.15], [2.39, 5.45, .70],
    [1.81, 3.97, 1.43], [-.43, 4.07, 2.49], [-1.71, 5.05, 2.12], [-.28, 6.01, 1.45],
    [1.42, 5.88, .81], [2.44, 4.54, 1.44], [1.99, 3.06, 2.27], [1.03, 1.28, 2.99],
    [Math.cos(footAngle) * footRadius, footHeight, Math.sin(footAngle) * footRadius],
  ].map(point => new THREE.Vector3(...point)));
  const firstTime = -leadIn;
  const sampleCount = 380;
  const route = Array.from({length: sampleCount + 1}, (_, index) => {
    const moment = lerp(firstTime, crestTime, index / sampleCount);
    if (moment <= touchdown) {
      const progress = (moment - firstTime) / (touchdown - firstTime);
      const eased = progress - .098 * Math.sin(progress * TAU);
      return approach.getPointAt(clamp(eased, 0, 1));
    }
    const climb = (moment - touchdown) / (crestTime - touchdown);
    const along = climb - .059 * Math.sin(climb * TAU);
    const angle = footAngle + TAU * 2.88 * along + .10 * Math.sin(TAU * 2 * along);
    const bend = Math.sin(Math.PI * along);
    const y = lerp(footHeight, 7.02, along) + .21 * Math.sin(angle * 1.3) * bend;
    const radius = crownRadius(y) + .15 + .14 * Math.sin(angle * 1.7) * bend;
    return new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
  });

  const random = seededRandom(43051);
  const motes = Array.from({length: 710}, () => ({
    delay: afterglow * Math.pow(random(), 1.55),
    phase: random() * TAU,
    scale: .044 + .138 * Math.pow(random(), 3.55),
    life: .48 + .52 * random(),
  }));
  const geometry = new THREE.BufferGeometry();
  const position = new THREE.BufferAttribute(new Float32Array(motes.length * 3), 3);
  const strength = new THREE.BufferAttribute(new Float32Array(motes.length), 1);
  position.setUsage(THREE.DynamicDrawUsage);
  strength.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', position);
  geometry.setAttribute('wing', new THREE.Float32BufferAttribute(motes.map(({scale}) => scale), 1));
  geometry.setAttribute('strength', strength);
  const stream = new THREE.Points(geometry, new THREE.ShaderMaterial({
    uniforms: {focalPixels}, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float focalPixels;
      attribute float wing, strength;
      varying float light, tint;
      void main() {
        vec4 eye = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = clamp(focalPixels * wing / max(1.0, -eye.z), 1.45, 13.0);
        gl_Position = projectionMatrix * eye;
        light = strength;
        tint = smoothstep(.07, .15, wing);
      }
    `,
    fragmentShader: `
      varying float light, tint;
      void main() {
        float r = length(gl_PointCoord - .5) * 2.0;
        vec3 ice = mix(vec3(.51, .69, 1.0), vec3(.91, .95, 1.0), tint);
        float falloff = exp(-3.9 * r * r) * (1.0 - smoothstep(.59, 1.0, r));
        gl_FragColor = vec4(ice, light * falloff);
      }
    `,
  }));
  stream.name = 'Opening particle trail';
  stream.frustumCulled = false;
  stream.renderOrder = 2;
  function update(time) {
    stream.visible = time > firstTime && time < crestTime + afterglow;
    if (!stream.visible) return;
    motes.forEach(({delay, phase, life}, index) => {
      const moment = time - delay;
      const progress = clamp((moment - firstTime) / (crestTime - firstTime), 0, 1);
      const sample = progress * sampleCount;
      const previous = route[Math.floor(sample)];
      const next = route[Math.min(sampleCount, Math.floor(sample) + 1)];
      const between = sample % 1;
      const drift = .043 + delay * .56;
      position.setXYZ(index, lerp(previous.x, next.x, between) + drift * Math.cos(phase + .9 * time),
        lerp(previous.y, next.y, between) + drift * Math.sin(phase * 1.93 + 1.2 * time),
        lerp(previous.z, next.z, between) + drift * Math.sin(phase - .84 * time));
      const birth = smoothstep(moment, firstTime, firstTime + .18);
      const fade = 1 - smoothstep(moment, crestTime - .49, crestTime);
      strength.setX(index, birth * fade * life * (1.02 - .66 * delay / afterglow));
    });
    position.needsUpdate = true;
    strength.needsUpdate = true;
  }
  return {stream, leadIn, touchdown, footAngle, midClimbTime: (touchdown + crestTime) / 2, update};
}

const winterSkyColor = `
  vec3 winterSky(float elevation, float light) {
    vec3 horizon = vec3(.020, .025, .054);
    vec3 zenith = vec3(.003, .006, .020);
    vec3 night = mix(horizon, zenith, smoothstep(-.04, .40, elevation));
    return mix(vec3(.0018, .0024, .0065), night, light);
  }
  float forestMist(vec2 location) {
    float distanceFromTree = length(location);
    float forestRange = smoothstep(44.0, 73.0, distanceFromTree)
      * (1.0 - smoothstep(107.0, 155.0, distanceFromTree));
    float wisps = .53 + .27 * sin(dot(location, vec2(.082, .061)) + .80 * sin(location.y * .087))
      + .14 * cos(dot(location, vec2(-.043, .131)));
    return forestRange * wisps;
  }
`;

const auroraHandoff = -1.73;
const auroraPath = `
  vec3 curtainPath(float azimuth, float time, float later, float phase) {
    float drift = time * mix(.23, -.16, later);
    float bend = .049 * sin(3.0 * azimuth - drift + phase)
      + .022 * sin(7.0 * azimuth + .73 * drift);
    float along = azimuth + bend;
    float curve = .112 + .058 * sin(2.0 * along + .8 + phase)
      + .030 * sin(5.0 * along - .55 - .88 * drift)
      + .015 * sin(11.0 * along + 1.8 * sin(3.0 * along + drift) + phase);
    curve += .018 * sin(4.0 * azimuth + 1.37 * drift + phase);
    return vec3(along, curve, drift);
  }
`;

function addAuroraTrail(THREE, scene, uniforms) {
  const random = seededRandom(54897);
  const samples = [];
  // Keep the central ribbon continuous and scatter the loose sparks behind it.
  const ribbonSamples = 144;
  for (let i = 0; i < ribbonSamples + 78; i++) {
    const ribbon = i < ribbonSamples;
    const scatter = ribbon ? .09 : 1;
    const lag = ribbon ? i / (ribbonSamples - 1) * .42 : .045 + .41 * random();
    samples.push(lag, (random() - .5) * .023 * scatter, (random() - .5) * .025 * scatter,
      ribbon ? 5.1 + random() * 3.2 : 1.5 + 2.7 * random());
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(samples.length / 4 * 3), 3));
  geometry.setAttribute('trailSeed', new THREE.Float32BufferAttribute(samples, 4));
  const trail = new THREE.Points(geometry, new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float time, density, auroraTrace;
      attribute vec4 trailSeed;
      varying float intensity, tint;
      ${auroraPath}

      void main() {
        float lag = trailSeed.x;
        float lifetime = auroraTrace - lag;
        float progress = clamp(lifetime, 0.0, 1.0);
        float loop = 12.56637 * (progress - .024 * sin(6.283185 * progress)) + 1.45;
        float orbit = smoothstep(0.0, .16, progress) * (1.0 - smoothstep(.80, 1.0, progress));
        float azimuth = mix(-1.82, ${auroraHandoff}, progress) + .091 * orbit * cos(loop);
        float elevation = mix(.078, .112, progress) + .036 * orbit * sin(loop);
        float endHeight = curtainPath(${auroraHandoff}, time, 0.0, 0.0).y;
        elevation = mix(elevation, endHeight + .007, smoothstep(.79, 1.0, progress));
        azimuth += trailSeed.y * (.4 + lag);
        elevation += trailSeed.z * (.4 + lag);

        // Recede into the same sky directions that the curtain shader uses.
        float latitude = sqrt(1.0 - elevation * elevation);
        vec3 ray = vec3(cos(azimuth) * latitude, elevation, sin(azimuth) * latitude);
        vec3 world = cameraPosition + ray * 250.0;
        gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
        gl_PointSize = density * trailSeed.w * (1.10 - .55 * smoothstep(.06, .44, lag));
        float fade = smoothstep(0.0, .09, lifetime) * (1.0 - smoothstep(1.0, 1.15, lifetime));
        intensity = fade * (.23 + .13 * sin(4.0 * time + 44.0 * lag))
          * (1.0 - smoothstep(.045, .45, lag));
        tint = smoothstep(.02, .42, lag);
      }
    `,
    fragmentShader: `
      varying float intensity, tint;
      void main() {
        float radius = 2.0 * length(gl_PointCoord - .5);
        float glow = (exp(-3.8 * radius * radius) + .28 * exp(-1.5 * radius * radius))
          * (1.0 - smoothstep(.68, 1.0, radius));
        vec3 color = mix(vec3(.57, 1.0, .91), vec3(.68, .50, 1.0), tint);
        gl_FragColor = vec4(color, intensity * glow);
      }
    `,
  }));
  trail.name = 'Aurora opening trail';
  trail.visible = false;
  trail.frustumCulled = false;
  trail.renderOrder = -4.5;
  scene.add(trail);
  return trail;
}

function addWinterBackdrop(THREE, scene, nightLight) {
  const random = seededRandom(42783);
  const skyUniforms = {
    nightLight, time: {value: 0}, density: {value: 1}, aurora: {value: 0}, auroraTrace: {value: 0},
    auroraTintA: {value: new THREE.Color().setRGB(.024, .184, .177)},
    auroraTintB: {value: new THREE.Color().setRGB(.111, .055, .239)},
  };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(285, 40, 24), new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 world;
      void main() {
        world = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float nightLight, time, aurora;
      uniform vec3 auroraTintA, auroraTintB;
      varying vec3 world;
      ${winterSkyColor}
      ${auroraPath}

      vec3 auroraCurtain(float azimuth, float elevation, float later, float phase) {
        vec3 path = curtainPath(azimuth, time, later, phase);
        float along = path.x;
        float height = elevation - path.y;
        float drift = path.z;

        // Each fold changes its height and fades at its own pace.
        float ripple = sin(8.0 * along + .65 * drift + phase);
        float folds = pow(.5 + .5 * sin(37.0 * along + 2.4 * ripple + .7 * drift), 2.2);
        float filament = .25 + .58 * folds + .13 * sin(63.0 * along - .85 * drift);
        float softness = mix(.009, .020, .5 + .5 * ripple);
        float veil = smoothstep(-softness, .009, height) * exp(-mix(25.0, 10.0, folds) * max(0.0, height));
        float trailingLight = exp(-55.0 * abs(height + .003));
        float sweep = .5 + .5 * sin(3.0 * azimuth + phase + .7 + .48 * sin(4.0 * azimuth - drift));
        float variation = .5 + .5 * cos(7.0 * along + 2.1 + .49 * drift);
        float spread = .13 + .87 * smoothstep(.16, .82, .72 * sweep + .28 * variation);
        float angularDistance = acos(clamp(cos(azimuth - ${auroraHandoff}), -1.0, 1.0));
        float arrival = .16 * later + .50 * smoothstep(.0, 2.4, angularDistance);
        float reveal = smoothstep(arrival, 1.0, aurora);
        float violet = max(.48 * later, smoothstep(.009, .083, height + .011 * ripple));
        vec3 light = mix(auroraTintA, auroraTintB, violet);
        float mist = .12 * exp(-12.0 * abs(height - .025)) * (1.0 - reveal);
        return light * (veil * filament + .21 * trailingLight + mist) * spread * reveal;
      }

      void main() {
        vec3 direction = normalize(world - cameraPosition);
        vec3 skyColor = winterSky(direction.y, nightLight);
        if (aurora > .001) {
          float azimuth = atan(direction.z, direction.x);
          vec3 curtains = auroraCurtain(azimuth, direction.y, 0.0, 0.0)
            + .52 * auroraCurtain(azimuth, direction.y - .070, 1.0, 1.34);
          skyColor += curtains * smoothstep(-.015, .045, direction.y);
        }
        gl_FragColor = vec4(skyColor, 1.0);
        #include <colorspace_fragment>
      }
    `,
  }));
  sky.name = 'Winter sky dome';
  sky.renderOrder = -10;
  scene.add(sky);

  // World-space layers make nearby stars shift a little faster as the camera orbits.
  const positions = [], grains = [], sizes = [];
  function addStar(azimuth, height, radius, grain, diameter) {
    const horizontal = radius * Math.sqrt(1 - height * height);
    positions.push(Math.cos(azimuth) * horizontal, height * radius, Math.sin(azimuth) * horizontal);
    grains.push(grain);
    sizes.push(diameter);
  }
  for (let i = 0; i < 2300; i++) {
    const azimuth = random() * TAU;
    const height = .030 + .97 * Math.pow(random(), 1.45);
    const radius = i < 520 ? 120 + 22 * random() : 180 + 58 * random();
    addStar(azimuth, height, radius, random(), 1.54 + 4.55 * Math.pow(random(), 9));
  }

  // Fine stars gather in broad, irregular groups across the sky.
  const clusterRandom = seededRandom(80472);
  for (let group = 0; group < 10; group++) {
    const azimuth = (group + .18 + .62 * clusterRandom()) / 10 * TAU;
    const elevation = .12 + .095 * clusterRandom();
    const breadth = .29 + .26 * clusterRandom();
    const thickness = .058 + .038 * clusterRandom();
    const count = 245 + Math.floor(220 * clusterRandom());
    for (let i = 0; i < count; i++) {
      const offset = breadth * (clusterRandom() + clusterRandom() - 1);
      const height = elevation + .036 * Math.sin(4 * offset)
        + thickness * (clusterRandom() + clusterRandom() - 1);
      const radius = 166 + 66 * clusterRandom();
      addStar(azimuth + offset, height, radius, clusterRandom(), 1.32 + 2.32 * Math.pow(clusterRandom(), 4.2));
    }
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  starGeometry.setAttribute('grain', new THREE.Float32BufferAttribute(grains, 1));
  starGeometry.setAttribute('diameter', new THREE.Float32BufferAttribute(sizes, 1));
  const stars = new THREE.Points(starGeometry, new THREE.ShaderMaterial({
    uniforms: skyUniforms, transparent: true, depthWrite: false,
    vertexShader: `
      uniform float density, time, nightLight;
      attribute float grain, diameter;
      varying float strength, tint, flare;
      void main() {
        float twinkle = .88 + .12 * sin(time * (.48 + .8 * grain) + grain * 37.0);
        flare = smoothstep(3.6, 5.2, diameter);
        float brightness = .35 + .34 * smoothstep(1.24, 1.58, diameter) + .31 * flare;
        strength = brightness * twinkle * nightLight * smoothstep(.008, .105, position.y / length(position));
        tint = grain;
        gl_PointSize = 1.24 * density * diameter;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying float strength, tint, flare;
      void main() {
        vec2 p = abs(gl_PointCoord * 2.0 - 1.0);
        float r = length(p);
        float core = exp(-3.7 * r * r) * (1.0 - smoothstep(.66, 1.0, r));
        float rays = exp(-16.0 * min(p.x, p.y)) * (1.0 - smoothstep(.25, .98, r));
        vec3 color = mix(vec3(.75, .85, 1.0), vec3(1.0, .94, .82), tint * tint * .62);
        gl_FragColor = vec4(color, min(1.0, core + .39 * flare * rays) * strength);
      }
    `,
  }));
  stars.name = 'Distant starlight';
  stars.renderOrder = -5;
  scene.add(stars);

  const fir = new THREE.Shape();
  fir.moveTo(0, 1);
  for (const side of [1, -1]) {
    const profile = [];
    for (let tier = 1; tier <= 16; tier++) {
      const progress = tier / 16;
      const spread = .25 * Math.pow(progress, 1.10) * (.70 + .49 * random());
      const height = .97 - .90 * progress + (random() - .5) * .017;
      profile.push([side * spread * .38, height + .037], [side * spread * .82, height + .015],
        [side * spread, height + .005], [side * spread * .73, height - .007]);
    }
    if (side === -1) profile.reverse();
    for (const [x, y] of profile) fir.lineTo(x, y);
    if (side === 1) {
      fir.lineTo(.018, 0);
      fir.lineTo(-.018, 0);
    }
  }
  fir.closePath();
  const pines = new THREE.InstancedMesh(new THREE.ShapeGeometry(fir), new THREE.ShaderMaterial({
    uniforms: {nightLight, time: skyUniforms.time}, side: THREE.DoubleSide, transparent: true, depthWrite: false,
    vertexShader: `
      varying vec3 world;
      varying float height;
      void main() {
        height = position.y;
        vec2 root = instanceMatrix[3].xz;
        float seed = fract(sin(dot(root, vec2(45.2, 77.1))) * 37121.7);
        float phase = 6.283185 * seed;
        vec3 profile = position;
        profile.x *= .91 + .28 * sin(5.1 * height + phase) + .13 * sin(16.2 * height - phase);
        profile.x += .03 * sin(8.2 * height + phase) * height;
        profile.y += .027 * sin(11.0 * height + phase) * sin(3.14159 * height);
        world = (modelMatrix * instanceMatrix * vec4(profile, 1.0)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
      }
    `,
    fragmentShader: `
      uniform float nightLight, time;
      varying vec3 world;
      varying float height;
      ${winterSkyColor}
      void main() {
        vec3 ray = world - cameraPosition;
        float haze = mix(.12, .86, smoothstep(49.0, 151.0, length(ray)));
        haze = mix(haze, .91, .63 * (1.0 - smoothstep(0.0, .44, height)));
        vec3 sky = winterSky(normalize(ray).y, nightLight);
        // Slow drifting low-lying winter mist sliding softly across the distant pine roots.
        vec2 driftPos = world.xz + vec2(time * .62, -time * .24);
        float mist = forestMist(driftPos) * (1.0 - smoothstep(.25, 3.65, world.y));
        float lowVeil = smoothstep(.42, 0.0, height)
          * (.52 + .48 * sin(world.x * .055 - time * .16 + world.z * .045));
        vec3 color = mix(sky * .33, sky, haze);
        color += vec3(.009, .014, .024) * (mist + .55 * lowVeil) * nightLight;
        gl_FragColor = vec4(color, smoothstep(.02, .39, height) * (1.0 - .36 * mist));
        #include <colorspace_fragment>
      }
    `,
  }), 384);
  pines.name = 'Distant pine forest';
  pines.renderOrder = -4;
  const tree = new THREE.Object3D();
  let instance = 0;
  for (const [radius, count, tall] of [[119, 80, 16], [89, 64, 13], [68, 48, 10]]) {
    for (let i = 0; i < count; i++) {
      const angle = (i + 1.55 * random()) / count * TAU;
      const distance = radius + (random() - .5) * 14;
      const height = tall * (.54 + .84 * random());
      tree.position.set(Math.sin(angle) * distance, -.14, Math.cos(angle) * distance);
      tree.scale.set(height * (.73 + .34 * random()), height, height);
      tree.rotation.y = random() * TAU;
      for (let face = 0; face < 2; face++) {
        tree.updateMatrix();
        pines.setMatrixAt(instance++, tree.matrix);
        tree.rotation.y += Math.PI / 2;
      }
    }
  }
  scene.add(pines);
  return skyUniforms;
}

const PARTICLE_PALETTES = [
  { // 0: Emerald & Gold (翡翠暖金)
    coreA: 0x1c7563, coreB: 0x47c99e,
    tipA: 0xadedd9, tipB: 0xfaefd1,
    garlandA: 0xffa347, garlandB: 0xfff2bd,
    starA: 0xffa838, starB: 0xffeb9e,
    floorA: 0xffbd6b, floorB: 0xffedc2,
    baubleTint: 0xffdbbd, baubleMix: .18,
    light: 0xffcf8a, lowLight: 0xffb86c, halo: 0xffc26e,
    auroraA: [.024, .184, .177], auroraB: [.111, .055, .239], snowTint: [1.0, .89, .70], groundTint: [.345, .250, .231],
  },
  { // 1: Champagne Rose Gold (香槟玫瑰金)
    coreA: 0x943b55, coreB: 0xd97d92,
    tipA: 0xf7c6cc, tipB: 0xfff0df,
    garlandA: 0xffb88c, garlandB: 0xfff3db,
    starA: 0xffbe88, starB: 0xfff2d2,
    floorA: 0xf5b0a8, floorB: 0xffe9d6,
    baubleTint: 0xffd1d9, baubleMix: .42,
    light: 0xffc2b0, lowLight: 0xe8948e, halo: 0xffbfa8,
    auroraA: [.215, .072, .128], auroraB: [.155, .058, .210], snowTint: [1.0, .84, .87], groundTint: [.355, .215, .250],
  },
  { // 2: Nordic Glacier Blue (北欧冰蓝)
    coreA: 0x1c5287, coreB: 0x5aa6db,
    tipA: 0xbae4ff, tipB: 0xf2faff,
    garlandA: 0x8fd4ff, garlandB: 0xf4fbff,
    starA: 0xffe4a8, starB: 0xfff8e6,
    floorA: 0x99d6ff, floorB: 0xeaf6ff,
    baubleTint: 0xc4e6ff, baubleMix: .48,
    light: 0xa6d8ff, lowLight: 0x7ab4e8, halo: 0xcce8ff,
    auroraA: [.026, .148, .265], auroraB: [.058, .085, .275], snowTint: [.82, .94, 1.0], groundTint: [.185, .265, .365],
  },
  { // 3: Candlelight Pure Gold (烛光纯金)
    coreA: 0x8f5b1d, coreB: 0xdba144,
    tipA: 0xffe094, tipB: 0xfff8de,
    garlandA: 0xffb647, garlandB: 0xfff7d4,
    starA: 0xffc34d, starB: 0xfff6c7,
    floorA: 0xffc96b, floorB: 0xfff0c2,
    baubleTint: 0xffe0a3, baubleMix: .52,
    light: 0xffd17a, lowLight: 0xebb054, halo: 0xffd27a,
    auroraA: [.205, .125, .042], auroraB: [.142, .062, .165], snowTint: [1.0, .91, .64], groundTint: [.380, .285, .178],
  },
];

function addStarTreeShow(THREE, scene, focalPixels, topper, gift, treeSource) {
  const random = seededRandom(36819);
  const points = [], homes = [], homeColors = [], burstDirs = [], looks = [];
  // Build normalized particle-tree coordinates (x,z in [-1,1] scaled by treeRadius, y in [0,1] scaled by treeHeight)
  // so the particles reform directly into a ~4/5-screen tree with zero camera zoom.
  function normalizedRadius(height) {
    return Math.pow(Math.max(0, 1 - .94 * height), .89);
  }
  function particle(nx, ny, nz, hx, hy, hz, bx, by, bz, r, g, b, diameter, kind) {
    points.push(nx, ny, nz);
    homes.push(hx, hy, hz);
    burstDirs.push(bx, by, bz);
    homeColors.push(r, g, b);
    looks.push(diameter, random(), kind, 0);
  }

  // Sample particles directly from the actual 3D tree geometry (needles, trunk, lights, baubles, star).
  const foliagePos = treeSource.foliage.getAttribute('position').array;
  const foliageCol = treeSource.foliage.getAttribute('color').array;
  const triangleCount = Math.floor(foliagePos.length / 9);
  const foliageSamples = 5200;
  const outerTips = [];
  for (let i = 0; i < foliageSamples; i++) {
    const tri = Math.floor(((i + random() * .92) / foliageSamples) * triangleCount) % triangleCount;
    const base = tri * 9;
    const u = random() * .45;
    const v = random() * (1 - u);
    const w = 1 - u - v;
    const hx = foliagePos[base] * u + foliagePos[base + 3] * v + foliagePos[base + 6] * w;
    const hy = foliagePos[base + 1] * u + foliagePos[base + 4] * v + foliagePos[base + 7] * w;
    const hz = foliagePos[base + 2] * u + foliagePos[base + 5] * v + foliagePos[base + 8] * w;
    const cr = foliageCol[base] * u + foliageCol[base + 3] * v + foliageCol[base + 6] * w;
    const cg = foliageCol[base + 1] * u + foliageCol[base + 4] * v + foliageCol[base + 7] * w;
    const cb = foliageCol[base + 2] * u + foliageCol[base + 5] * v + foliageCol[base + 8] * w;
    const r = Math.min(1, cr * 1.45 + .14);
    const g = Math.min(1, cg * 1.65 + .22);
    const b = Math.min(1, cb * 1.45 + .16);
    if (i % 35 === 0) outerTips.push([hx, hy, hz, r, g, b]);

    const radialLen = Math.hypot(hx, hz) || 1;
    const bScale = .16 + .24 * random();
    const bx = (hx / radialLen) * bScale;
    const by = (.08 + .22 * random()) * bScale;
    const bz = (hz / radialLen) * bScale;

    const height = THREE.MathUtils.clamp((hy - .55) / 6.45, 0, 1);
    const turn = Math.atan2(hz, hx) + (random() - .5) * .55;
    const tier = height * 9 - Math.floor(height * 9);
    const radius = normalizedRadius(height) * (.42 + .58 * Math.sqrt(random())) * (1 - .16 * tier);
    const ny = .03 + .86 * height + .016 * Math.sin(turn * 3 + tier * 2) * (1 - height);
    particle(Math.cos(turn) * radius, ny, Math.sin(turn) * radius,
      hx, hy, hz, bx, by, bz, r, g, b, .048 + .064 * Math.pow(random(), 2), 0);
  }

  // Trunk / bark particles directly along the real wooden trunk.
  for (let i = 0; i < 400; i++) {
    const height = random();
    const hy = -.09 + height * 7.05;
    const trunkR = THREE.MathUtils.lerp(.28, .045, height) * (.65 + .35 * random());
    const angle = random() * TAU;
    const hx = Math.cos(angle) * trunkR;
    const hz = Math.sin(angle) * trunkR;
    const radius = THREE.MathUtils.lerp(.09, .02, height) * (.45 + .55 * random());
    const ny = .005 + .88 * height;
    particle(Math.cos(angle) * radius, ny, Math.sin(angle) * radius,
      hx, hy, hz, Math.cos(angle) * .22, .12 * random(), Math.sin(angle) * .22,
      .62 + .18 * random(), .46 + .16 * random(), .30 + .12 * random(),
      .045 + .048 * random(), 0);
  }

  // Fairy lights & spiral garland sampled directly from the real bulbs along the tree.
  const glowsList = treeSource.glows;
  const garlandCount = glowsList.length * 4;
  for (let i = 0; i < garlandCount; i++) {
    const bulb = glowsList[i % glowsList.length];
    const hx = bulb.position.x + (random() - .5) * .06;
    const hy = bulb.position.y + (random() - .5) * .06;
    const hz = bulb.position.z + (random() - .5) * .06;
    const radialLen = Math.hypot(hx, hz) || 1;
    const bx = (hx / radialLen) * (.22 + .24 * random());
    const by = .10 + .22 * random();
    const bz = (hz / radialLen) * (.22 + .24 * random());
    const height = THREE.MathUtils.clamp((hy - .70) / 6.1, 0, 1);
    const turn = height * TAU * 8.7 + (random() - .5) * .16;
    const radius = normalizedRadius(height) * (1.03 + .05 * Math.sin(turn * 3));
    particle(radius * Math.cos(turn), .04 + .84 * height, radius * Math.sin(turn),
      hx, hy, hz, bx, by, bz,
      Math.min(1, bulb.tint.r * 1.1), Math.min(1, bulb.tint.g * 1.05), Math.min(1, bulb.tint.b * .95),
      .050 + .054 * random(), 1);
  }

  // Bauble ornament particles: 20 per ornament with local starbursts, reforming inside the 4/5 crown.
  for (let i = 0; i < treeSource.ornaments.length; i++) {
    const entry = treeSource.ornaments[i];
    const sphere = entry.ornament.children[0];
    const center = sphere.position;
    const rSphere = sphere.scale.x;
    const mat = entry.material;
    const cr = Math.min(1, mat.color.r * .38 + mat.emissive.r * .86);
    const cg = Math.min(1, mat.color.g * .38 + mat.emissive.g * .86);
    const cb = Math.min(1, mat.color.b * .38 + mat.emissive.b * .86);
    const nxCenter = center.x / 2.76;
    const nyCenter = .03 + THREE.MathUtils.clamp((center.y - .62) / 6.45, 0, 1) * .86;
    const nzCenter = center.z / 2.76;
    for (let k = 0; k < 20; k++) {
      const phi = Math.acos(1 - 2 * ((k + .5) / 20));
      const theta = k * 2.39996 + i * 1.13 + (random() - .5) * .28;
      const dx = Math.sin(phi) * Math.cos(theta);
      const dy = Math.cos(phi);
      const dz = Math.sin(phi) * Math.sin(theta);
      const rad = rSphere * (.42 + .58 * random());
      const hx = center.x + dx * rad;
      const hy = center.y + dy * rad;
      const hz = center.z + dz * rad;
      const burstSpeed = .58 + .54 * random();
      const orbR = rSphere * (.84 + .36 * random());
      particle(nxCenter + dx * (orbR / 2.76), nyCenter + dy * (orbR / 8.0), nzCenter + dz * (orbR / 2.76),
        hx, hy, hz, dx * burstSpeed, dy * burstSpeed + .08, dz * burstSpeed,
        cr, cg, cb, .054 + .058 * random(), 2);
    }
  }

  // Topper star particles sampled directly on the actual 3D bevelled star geometry (crisp 5-pointed silhouette).
  const starCos = Math.cos(topper.rotation.y);
  const starSin = Math.sin(topper.rotation.y);
  const starBorder = treeSource.starBorder;
  for (let i = 0; i < 420; i++) {
    const index = i % starBorder.length;
    const amount = random();
    // Place ~55% of particles right on the crisp 5-pointed outer edge and ~45% delicately inside the facets.
    const onEdge = i % 9 < 5;
    const rayFill = onEdge ? 1 : (.24 + .72 * Math.sqrt(random()));
    const a = starBorder[index], b = starBorder[(index + 1) % starBorder.length];
    const lx = (a.x + (b.x - a.x) * amount) * rayFill;
    const ly = (a.y + (b.y - a.y) * amount) * rayFill;
    const lz = (random() - .5) * .20 * (1 - .55 * rayFill);
    const hx = topper.position.x + lx * starCos + lz * starSin;
    const hy = topper.position.y + ly;
    const hz = topper.position.z - lx * starSin + lz * starCos;
    const len = Math.hypot(lx, ly, lz) || 1;
    const starPop = .45 + .55 * random();
    const bx = ((lx * starCos + lz * starSin) / len) * starPop;
    const by = (ly / len) * starPop + .16;
    const bz = ((-lx * starSin + lz * starCos) / len) * starPop;
    // Place normalized star cleanly at the top [0.87..1.00] of the reformed tree.
    const rx = (lx * starCos + lz * starSin) * .43;
    const rz = (-lx * starSin + lz * starCos) * .43;
    const ny = .936 + ly * .118;
    const starSize = onEdge ? .023 + .024 * random() : .026 + .022 * random();
    const rTint = 1.0;
    const gTint = onEdge ? .84 + .12 * random() : .70 + .14 * random();
    const bTint = onEdge ? .46 + .20 * random() : .28 + .16 * random();
    particle(rx, ny, rz, hx, hy, hz, bx, by, bz, rTint, gTint, bTint, starSize, 3);
  }

  // Soft outer bokeh orbs orbit softly around the rotating particle tree.
  for (let i = 0; i < 128; i++) {
    const sourceTip = outerTips[i % outerTips.length];
    const turn = random() * TAU;
    const radius = 1.08 + random() * .48;
    const radialLen = Math.hypot(sourceTip[0], sourceTip[2]) || 1;
    particle(radius * Math.cos(turn), .06 + random() * .86, radius * Math.sin(turn),
      sourceTip[0], sourceTip[1], sourceTip[2],
      (sourceTip[0] / radialLen) * .35, .18, (sourceTip[2] / radialLen) * .35,
      Math.min(1, sourceTip[3] * .5 + .5), Math.min(1, sourceTip[4] * .6 + .35), Math.min(1, sourceTip[5] * .5 + .3),
      .105 + .19 * random(), 4);
  }

  // Luminous golden stardust ring gently swirling across the snow clearing at the tree's foot.
  const lowTips = outerTips.filter(t => t[1] < 2.4);
  const floorSources = lowTips.length ? lowTips : outerTips;
  for (let i = 0; i < 220; i++) {
    const src = floorSources[i % floorSources.length];
    const turn = (i / 220) * TAU + (random() - .5) * .32;
    const ringR = .72 + .68 * Math.pow(random(), .75);
    const radialLen = Math.hypot(src[0], src[2]) || 1;
    particle(Math.cos(turn) * ringR, .003 + random() * .022, Math.sin(turn) * ringR,
      src[0], src[1], src[2],
      (src[0] / radialLen) * .28, .08, (src[2] / radialLen) * .28,
      1.0, .82 + .12 * random(), .50 + .22 * random(),
      .038 + .046 * random(), 5);
  }

  // Delicate ascending star-mist motes gently drifting upward off the luminous particle tree crown.
  for (let i = 0; i < 160; i++) {
    const src = outerTips[i % outerTips.length];
    const turn = random() * TAU;
    const h = random();
    const r = normalizedRadius(h) * (.82 + .42 * random());
    const radialLen = Math.hypot(src[0], src[2]) || 1;
    particle(Math.cos(turn) * r, .04 + h * .88, Math.sin(turn) * r,
      src[0], src[1], src[2],
      (src[0] / radialLen) * .30, .26, (src[2] / radialLen) * .30,
      1.0, .90, .74,
      .026 + .034 * random(), 6);
  }

  const scatter = new THREE.BufferAttribute(new Float32Array(points.length), 3);
  scatter.setUsage(THREE.DynamicDrawUsage);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setAttribute('homePosition', new THREE.Float32BufferAttribute(homes, 3));
  geometry.setAttribute('homeColor', new THREE.Float32BufferAttribute(homeColors, 3));
  geometry.setAttribute('burstDir', new THREE.Float32BufferAttribute(burstDirs, 3));
  geometry.setAttribute('appearance', new THREE.Float32BufferAttribute(looks, 4));
  geometry.setAttribute('scatterPosition', scatter);

  const initialPal = PARTICLE_PALETTES[0];
  let targetPalette = initialPal;
  const paletteTargets = {
    coreA: new THREE.Color(initialPal.coreA),
    coreB: new THREE.Color(initialPal.coreB),
    tipA: new THREE.Color(initialPal.tipA),
    tipB: new THREE.Color(initialPal.tipB),
    garlandA: new THREE.Color(initialPal.garlandA),
    garlandB: new THREE.Color(initialPal.garlandB),
    starA: new THREE.Color(initialPal.starA),
    starB: new THREE.Color(initialPal.starB),
    floorA: new THREE.Color(initialPal.floorA),
    floorB: new THREE.Color(initialPal.floorB),
    baubleTint: new THREE.Color(initialPal.baubleTint),
    light: new THREE.Color(initialPal.light),
    lowLight: new THREE.Color(initialPal.lowLight),
    halo: new THREE.Color(initialPal.halo),
    auroraA: new THREE.Color().setRGB(...initialPal.auroraA),
    auroraB: new THREE.Color().setRGB(...initialPal.auroraB),
    snowTint: new THREE.Color().setRGB(...initialPal.snowTint),
    groundTint: new THREE.Color().setRGB(...initialPal.groundTint),
  };
  const paletteCurrent = {
    light: new THREE.Color(initialPal.light),
    lowLight: new THREE.Color(initialPal.lowLight),
    halo: new THREE.Color(initialPal.halo),
    auroraA: new THREE.Color().setRGB(...initialPal.auroraA),
    auroraB: new THREE.Color().setRGB(...initialPal.auroraB),
    snowTint: new THREE.Color().setRGB(...initialPal.snowTint),
    groundTint: new THREE.Color().setRGB(...initialPal.groundTint),
  };
  const uniforms = {
    focalPixels, exploreAge: {value: -1}, reformAge: {value: -1}, returnAge: {value: -1}, spinAngle: {value: 0},
    treeBaseY: {value: .15}, treeHeight: {value: 9.0}, treeRadius: {value: 3.2}, sizeScale: {value: 1},
    cursorRayOrigin: {value: new THREE.Vector3()},
    cursorRayDir: {value: new THREE.Vector3(0, 0, -1)},
    cursorStrength: {value: 0},
    palCoreA: {value: new THREE.Color(initialPal.coreA)},
    palCoreB: {value: new THREE.Color(initialPal.coreB)},
    palTipA: {value: new THREE.Color(initialPal.tipA)},
    palTipB: {value: new THREE.Color(initialPal.tipB)},
    palGarlandA: {value: new THREE.Color(initialPal.garlandA)},
    palGarlandB: {value: new THREE.Color(initialPal.garlandB)},
    palStarA: {value: new THREE.Color(initialPal.starA)},
    palStarB: {value: new THREE.Color(initialPal.starB)},
    palFloorA: {value: new THREE.Color(initialPal.floorA)},
    palFloorB: {value: new THREE.Color(initialPal.floorB)},
    palBaubleTint: {value: new THREE.Color(initialPal.baubleTint)},
    palBaubleMix: {value: initialPal.baubleMix},
    finaleAge: {value: -1},
  };
  const particles = new THREE.Points(geometry, new THREE.ShaderMaterial({
    uniforms, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float focalPixels, exploreAge, reformAge, returnAge, finaleAge, spinAngle, treeBaseY, treeHeight, treeRadius, sizeScale, cursorStrength, palBaubleMix;
      uniform vec3 cursorRayOrigin, cursorRayDir;
      uniform vec3 palCoreA, palCoreB, palTipA, palTipB, palGarlandA, palGarlandB, palStarA, palStarB, palFloorA, palFloorB, palBaubleTint;
      attribute vec3 homePosition, homeColor, burstDir, scatterPosition;
      attribute vec4 appearance;
      varying vec3 tint;
      varying float strength, sparkle, bokeh, sharpness;
      ${treeDissolveChunk}
      void main() {
        float seed = appearance.y;
        float kind = appearance.z;
        float isGarland = step(.5, kind) * (1.0 - step(1.5, kind));
        float isBauble = step(1.5, kind) * (1.0 - step(2.5, kind));
        float isTopper = step(2.5, kind) * (1.0 - step(3.5, kind));
        bokeh = step(3.5, kind) * (1.0 - step(4.5, kind));
        float isFloor = step(4.5, kind) * (1.0 - step(5.5, kind));
        float isRise = step(5.5, kind);

        float detachAt = treeDetachAt(homePosition);

        // Particle awakens right on the solid tree as the charge wave gives way to disassembly.
        float born = smoothstep(detachAt - .07, detachAt + .05, exploreAge);

        // Stage 1: crisp local flower pop (especially vivid for baubles & star) before drifting outward.
        float popDuration = mix(.34, .44, isBauble);
        float pop = smoothstep(detachAt, detachAt + popDuration, exploreAge);
        float popEase = 1.0 - pow(1.0 - pop, 3.0);
        float popFlash = sin(3.14159 * pop);
        vec3 poppedHome = homePosition + burstDir * popEase;

        // Stage 2: outward swirling expansion from the disassembled tree.
        float driftStart = detachAt + mix(.02, .16, isBauble);
        float burst = smoothstep(driftStart, driftStart + 1.08 + seed * .26, exploreAge);
        float burstEase = 1.0 - pow(1.0 - burst, 2.3);

        vec3 radial = normalize(vec3(homePosition.x, 0.0, homePosition.z) + vec3(.0001, 0.0, .0001));
        vec3 tangent = vec3(-radial.z, 0.0, radial.x);
        float liftArc = sin(3.14159 * burst);
        vec3 swirlOffset = (radial * (.24 + .32 * seed)
          + tangent * (.46 + .52 * seed)
          + vec3(0.0, .20 + .40 * seed, 0.0)) * liftArc;

        float seaElapsed = max(0.0, exploreAge - driftStart);
        float seaSpin = seaElapsed * (.048 + .035 * seed);
        mat2 seaTurn = mat2(cos(seaSpin), -sin(seaSpin), sin(seaSpin), cos(seaSpin));
        vec3 rotatedScatter = scatterPosition;
        rotatedScatter.xz = seaTurn * rotatedScatter.xz;
        float driftPhase = seed * 62.83 + exploreAge * (.36 + .42 * seed);
        vec3 floatWave = vec3(
          sin(driftPhase) * .26,
          cos(driftPhase * .81 + homePosition.x) * .22,
          sin(driftPhase * .69 + homePosition.z) * .26
        ) * burstEase;

        vec3 seaPoint = mix(poppedHome, rotatedScatter, burstEase) + swirlOffset + floatWave;

        // Stage 3: seamlessly gather directly into the rotating particle Christmas tree.
        float gather = reformAge < 0.0 ? 0.0 : smoothstep(.02 + .20 * seed, 1.24 + .16 * seed, reformAge);

        // Gentle cursor/touch wake during the outward swirl.
        vec3 toParticle = seaPoint - cursorRayOrigin;
        float alongRay = max(0.0, dot(toParticle, cursorRayDir));
        vec3 closestOnRay = cursorRayOrigin + cursorRayDir * alongRay;
        vec3 away = seaPoint - closestOnRay;
        float rayDist = length(away);
        float wake = cursorStrength * burstEase * (1.0 - gather)
          * exp(-rayDist * rayDist * .36) * smoothstep(.5, 3.2, alongRay);
        vec3 pushDir = normalize(away + vec3(.0001));
        vec3 wakeSwirl = normalize(cross(cursorRayDir, pushDir) + vec3(.0001));
        seaPoint += (pushDir * 1.15 + wakeSwirl * .58) * wake;

        // Exact Y-axis rotation locked to the floating gift carousel, scaled directly to viewport height.
        mat2 turn = mat2(cos(spinAngle), -sin(spinAngle), sin(spinAngle), cos(spinAngle));
        float riseLife = fract(position.y + exploreAge * (.048 + .036 * seed));
        float riseFade = smoothstep(0.0, .18, riseLife) * (1.0 - smoothstep(.62, 1.0, riseLife));
        vec3 basePos = position;
        if (isRise > .5) {
          float riseR = pow(max(0.0, 1.0 - .92 * riseLife), .89) * (.92 + .36 * seed) + .08 * riseLife;
          float riseAng = atan(position.z, position.x) + riseLife * 1.45;
          basePos = vec3(cos(riseAng) * riseR, .04 + .92 * riseLife, sin(riseAng) * riseR);
        }
        vec3 treePoint = vec3(
          basePos.x * treeRadius,
          treeBaseY + basePos.y * treeHeight,
          basePos.z * treeRadius
        );
        treePoint.xz = turn * treePoint.xz;
        treePoint.y += .028 * sin(exploreAge * 1.15 + seed * 37.0) * gather;

        vec3 point = mix(seaPoint, treePoint, gather);
        float curl = sin(3.14159 * gather);
        point.xz += .48 * curl * vec2(cos(21.0 * seed + exploreAge * 3.0), sin(21.0 * seed + exploreAge * 3.0));

        // Stage 4: graceful reverse flight back onto the solid evergreen tree when toggling back.
        float backFlight = 0.0;
        float backFade = 1.0;
        if (returnAge >= 0.0) {
          float fromBottom = clamp((homePosition.y - .10) / 7.35, 0.0, 1.0);
          backFlight = smoothstep(.04 + .18 * seed, 1.16 + .40 * fromBottom, returnAge);
          float backEase = backFlight * backFlight * (3.0 - 2.0 * backFlight);
          float backArc = sin(3.14159 * backEase);
          vec3 backSwirl = (radial * (.30 + .28 * seed) - tangent * (.52 + .42 * seed) + vec3(0.0, .16 * seed, 0.0)) * backArc;
          point = mix(point, homePosition, backEase) + backSwirl;
          float reformAt = treeReformAt(homePosition);
          backFade = 1.0 - smoothstep(reformAt + .02, reformAt + .26, returnAge);
          backFade *= 1.0 - max(max(bokeh, isFloor), isRise) * smoothstep(.15, .88, returnAge);
        }

        // Subtle fingertip/cursor stardust breeze across the formed rotating particle tree.
        vec3 toTreeP = point - cursorRayOrigin;
        float tAlong = max(0.0, dot(toTreeP, cursorRayDir));
        vec3 tAway = point - (cursorRayOrigin + cursorRayDir * tAlong);
        float tDist = length(tAway);
        float treeWake = cursorStrength * gather * (1.0 - backFlight)
          * exp(-tDist * tDist * 1.15) * smoothstep(.5, 3.2, tAlong);
        vec3 tPush = normalize(tAway + vec3(.0001));
        vec3 tSwirl = normalize(cross(cursorRayDir, tPush) + vec3(.0001));
        point += (tPush * .22 + tSwirl * .14) * treeWake;

        // Golden aurora shimmer wave + lingering crown/floor stardust afterglow when all 7 gifts are discovered.
        float crownH = clamp((position.y - .03) / .86, 0.0, 1.0);
        float finaleWave = 0.0;
        float finaleAfterglow = 0.0;
        if (finaleAge >= 0.0) {
          float w1 = exp(-26.0 * pow(crownH - (finaleAge * .68 - .10), 2.0));
          float w2 = exp(-18.0 * pow(crownH - (finaleAge * .58 - .52), 2.0)) * .75;
          finaleWave = clamp(w1 + w2, 0.0, 1.0) * gather * (1.0 - backFlight) * (1.0 - smoothstep(2.4, 3.4, finaleAge));
          float tailEnv = smoothstep(.65, 1.85, finaleAge) * (1.0 - smoothstep(4.8, 7.2, finaleAge));
          float tailShimmer = .68 + .32 * sin(finaleAge * 3.8 + seed * 31.0);
          finaleAfterglow = tailEnv * tailShimmer * gather * (1.0 - backFlight)
            * (.16 + .84 * isTopper + .78 * isFloor + .36 * isGarland);
          point.xz *= 1.0 + .042 * finaleWave;
        }

        vec4 eye = viewMatrix * vec4(point, 1.0);
        float detachPulse = (sin(3.14159 * burst) + .85 * isBauble * popFlash) * (1.0 - gather);
        float scaleFactor = mix(1.0, sizeScale, gather * (1.0 - backFlight));
        float size = focalPixels * appearance.x * scaleFactor / max(.6, -eye.z);
        gl_PointSize = clamp(
          size * mix(.92, 1.24, (1.0 - gather) + .26 * detachPulse)
            * (1.0 + .28 * wake + .22 * treeWake + .34 * finaleWave + .22 * finaleAfterglow),
          1.35, mix(18.0, 42.0, bokeh)
        );

        float twinkle = .80 + .20 * sin(43.0 * seed + exploreAge * (2.2 + 1.8 * seed));
        float depthGlow = mix(.66, 1.0, smoothstep(-treeRadius * .85, treeRadius * .80, treePoint.z));
        float embedded = mix(.86, depthGlow, gather * (1.0 - backFlight));
        float climbWave = isGarland * pow(.5 + .5 * sin(position.y * 18.0 - exploreAge * 2.5 + seed * 3.0), 4.0) * gather * (1.0 - backFlight);
        strength = born * backFade * embedded * twinkle * mix(.76, 1.0, step(.5, kind)) * mix(1.0, 1.18, gather);
        strength *= (1.0 + .38 * detachPulse + .55 * wake + .72 * treeWake + .45 * climbWave + .85 * finaleWave + .58 * finaleAfterglow);
        float closeCrisp = smoothstep(14.5, 6.2, -eye.z);
        sharpness = (1.0 - bokeh) * clamp(.35 + .45 * closeCrisp + .35 * isTopper + .25 * isRise, 0.0, 1.0);
        strength *= mix(1.0, .54, isTopper * gather * (1.0 - backFlight));
        strength *= mix(1.0, .34 * (1.0 - .30 * gather), bokeh);
        strength *= mix(1.0, .62 * (.65 + .35 * sin(exploreAge * 1.4 + seed * 19.0)), isFloor);
        strength *= mix(1.0, .74 * riseFade * gather, isRise);
        sparkle = clamp(step(.83, seed) * (1.0 - bokeh) * mix(.58, 1.0, step(.5, kind))
          + isBauble * popFlash * .95 + wake * .65 + treeWake * .88 + climbWave * .60
          + isTopper * .22 * gather + finaleWave * .92 + finaleAfterglow * .78, 0.0, 1.0);

        // Volumetric palette smoothly crossfaded across 4 curated luxury color themes.
        float shellR = max(.10, pow(max(0.0, 1.0 - .94 * crownH), .89));
        float radialEdge = clamp(length(position.xz) / shellR, 0.0, 1.0);
        vec3 deepPine = mix(palCoreA, palCoreB, seed);
        vec3 frostedTip = mix(palTipA, palTipB, seed * seed);
        vec3 pine = mix(deepPine, frostedTip, smoothstep(.42, 1.02, radialEdge));
        vec3 gold = mix(palGarlandA, palGarlandB, seed);
        gold = mix(gold, vec3(1.0, .98, .92), climbWave * .65);
        vec3 starGold = mix(palStarA, palStarB, seed);
        vec3 floorGold = mix(palFloorA, palFloorB, seed);
        vec3 formed = mix(pine, gold, step(.5, kind));
        formed = mix(formed, mix(homeColor, palBaubleTint, palBaubleMix), isBauble);
        formed = mix(formed, starGold, isTopper);
        formed = mix(formed, floorGold, isFloor);
        formed = mix(formed, mix(frostedTip, starGold, .55), isRise);

        vec3 seaTint = mix(homeColor, mix(homeColor, gold, mix(.34, .12, isBauble)), burst * (1.0 - gather));
        seaTint = mix(seaTint, vec3(1.0, .93, .76), wake * .55 + isBauble * popFlash * .25);
        tint = mix(seaTint, formed, gather);
        tint = mix(tint, vec3(1.0, .96, .84), treeWake * .42);
        tint = mix(tint, vec3(1.0, .94, .74), clamp(finaleWave * .70 + finaleAfterglow * .45, 0.0, 1.0));
        tint = mix(tint, homeColor, backFlight * .82);
        gl_Position = projectionMatrix * eye;
      }
    `,
    fragmentShader: `
      varying vec3 tint;
      varying float strength, sparkle, bokeh, sharpness;
      void main() {
        vec2 p = abs(gl_PointCoord * 2.0 - 1.0);
        float radius = length(p);
        float coreFalloff = mix(mix(4.3, 6.4, sharpness), 2.2, bokeh);
        float core = exp(-coreFalloff * radius * radius) * (1.0 - smoothstep(.65, 1.0, radius));
        float diamond = exp(-12.5 * radius) * .35 * sharpness;
        float rays = exp(-mix(14.0, 19.0, sharpness) * min(p.x, p.y)) * (1.0 - smoothstep(.14, 1.0, radius));
        gl_FragColor = vec4(tint, strength * min(1.0, core + diamond + .52 * sparkle * rays));
      }
    `,
  }));
  particles.name = 'Rotating particle Christmas tree';
  particles.renderOrder = 12;
  particles.frustumCulled = false;
  particles.visible = false;
  scene.add(particles);

  const veilUniforms = {opacity: {value: 0}, flash: {value: 0}, focus: {value: new THREE.Vector2()}, aspect: {value: 1}};
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: veilUniforms, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: `
      varying vec2 screen;
      void main() {
        screen = position.xy;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      uniform float opacity, flash, aspect;
      uniform vec2 focus;
      varying vec2 screen;
      void main() {
        vec2 distanceFromStar = (screen - focus) * vec2(aspect, 1.0);
        float warmLight = flash * exp(-5.4 * dot(distanceFromStar, distanceFromStar));
        vec3 night = vec3(.019, .027, .052);
        gl_FragColor = vec4(mix(night, vec3(1.0, .71, .39), warmLight), max(opacity, warmLight * .53));
      }
    `,
  }));
  veil.name = 'Particle tree backdrop';
  veil.renderOrder = 10;
  veil.frustumCulled = false;
  veil.visible = false;
  scene.add(veil);

  const focus = new THREE.Vector3();
  const cursorTargetDir = new THREE.Vector3(0, 0, -1);

  function launch(camera, distance, dims) {
    const spread = seededRandom(55018);
    uniforms.treeBaseY.value = dims.baseY;
    uniforms.treeHeight.value = dims.height;
    uniforms.treeRadius.value = dims.radius;
    uniforms.sizeScale.value = THREE.MathUtils.clamp(dims.height / 7.8, 1.0, 1.65);
    focus.copy(topper.position).project(camera);
    veilUniforms.focus.value.set(focus.x, focus.y);
    veilUniforms.aspect.value = camera.aspect;
    uniforms.cursorStrength.value = 0;

    // Explode each particle radially outward from its real position on the tree in 3D world space.
    const scale = THREE.MathUtils.clamp(distance / 15.5, .78, 1.55);
    for (let i = 0; i < scatter.count; i++) {
      const hx = homes[i * 3];
      const hy = homes[i * 3 + 1];
      const hz = homes[i * 3 + 2];
      const kind = looks[i * 4 + 2];
      const radialLen = Math.hypot(hx, hz);
      const baseAngle = radialLen > .08 ? Math.atan2(hz, hx) : spread() * TAU;
      const theta = baseAngle + (spread() - .5) * 1.15;
      if (kind === 3) {
        const outR = (1.5 + spread() * 3.9) * scale;
        const outY = Math.max(1.4, hy + (spread() - .22) * 3.8 * scale);
        scatter.setXYZ(i, hx + Math.cos(theta) * outR, outY, hz + Math.sin(theta) * outR);
      } else if (kind === 4) {
        const outR = (3.6 + spread() * 5.6) * scale;
        const outY = Math.max(.45, hy + (spread() - .25) * 4.2 * scale);
        scatter.setXYZ(i, hx + Math.cos(theta) * outR, outY, hz + Math.sin(theta) * outR);
      } else {
        const lowerBoost = 1.0 + .42 * (1.0 - THREE.MathUtils.clamp(hy / 7.2, 0, 1));
        const outR = (2.2 + spread() * 4.9) * lowerBoost * scale;
        const outY = Math.max(.32, hy + (spread() - .28) * 3.6 * scale);
        scatter.setXYZ(i, hx + Math.cos(theta) * outR, outY, hz + Math.sin(theta) * outR);
      }
    }
    scatter.needsUpdate = true;
  }

  function updateCursor(camera, ndcX, ndcY, active, delta) {
    uniforms.cursorRayOrigin.value.copy(camera.position);
    if (active) {
      cursorTargetDir.set(ndcX, ndcY, .5).unproject(camera).sub(camera.position).normalize();
      if (uniforms.cursorStrength.value < .02) {
        uniforms.cursorRayDir.value.copy(cursorTargetDir);
      } else {
        const follow = 1 - Math.exp(-14 * delta);
        uniforms.cursorRayDir.value.lerp(cursorTargetDir, follow).normalize();
      }
    }
    const targetStrength = active ? 1 : 0;
    const rate = active ? 10 : 3.5;
    uniforms.cursorStrength.value = THREE.MathUtils.lerp(
      uniforms.cursorStrength.value, targetStrength, 1 - Math.exp(-rate * delta)
    );
  }

  function setPalette(index, immediate = false) {
    targetPalette = PARTICLE_PALETTES[index] || PARTICLE_PALETTES[0];
    paletteTargets.coreA.setHex(targetPalette.coreA);
    paletteTargets.coreB.setHex(targetPalette.coreB);
    paletteTargets.tipA.setHex(targetPalette.tipA);
    paletteTargets.tipB.setHex(targetPalette.tipB);
    paletteTargets.garlandA.setHex(targetPalette.garlandA);
    paletteTargets.garlandB.setHex(targetPalette.garlandB);
    paletteTargets.starA.setHex(targetPalette.starA);
    paletteTargets.starB.setHex(targetPalette.starB);
    paletteTargets.floorA.setHex(targetPalette.floorA);
    paletteTargets.floorB.setHex(targetPalette.floorB);
    paletteTargets.baubleTint.setHex(targetPalette.baubleTint);
    paletteTargets.light.setHex(targetPalette.light);
    paletteTargets.lowLight.setHex(targetPalette.lowLight);
    paletteTargets.halo.setHex(targetPalette.halo);
    paletteTargets.auroraA.setRGB(...targetPalette.auroraA);
    paletteTargets.auroraB.setRGB(...targetPalette.auroraB);
    paletteTargets.snowTint.setRGB(...targetPalette.snowTint);
    paletteTargets.groundTint.setRGB(...targetPalette.groundTint);
    if (immediate) updatePalette(10);
  }

  function updatePalette(delta) {
    const rate = delta >= 9 ? 1 : 1 - Math.exp(-5.5 * delta);
    uniforms.palCoreA.value.lerp(paletteTargets.coreA, rate);
    uniforms.palCoreB.value.lerp(paletteTargets.coreB, rate);
    uniforms.palTipA.value.lerp(paletteTargets.tipA, rate);
    uniforms.palTipB.value.lerp(paletteTargets.tipB, rate);
    uniforms.palGarlandA.value.lerp(paletteTargets.garlandA, rate);
    uniforms.palGarlandB.value.lerp(paletteTargets.garlandB, rate);
    uniforms.palStarA.value.lerp(paletteTargets.starA, rate);
    uniforms.palStarB.value.lerp(paletteTargets.starB, rate);
    uniforms.palFloorA.value.lerp(paletteTargets.floorA, rate);
    uniforms.palFloorB.value.lerp(paletteTargets.floorB, rate);
    uniforms.palBaubleTint.value.lerp(paletteTargets.baubleTint, rate);
    uniforms.palBaubleMix.value = THREE.MathUtils.lerp(uniforms.palBaubleMix.value, targetPalette.baubleMix, rate);
    paletteCurrent.light.lerp(paletteTargets.light, rate);
    paletteCurrent.lowLight.lerp(paletteTargets.lowLight, rate);
    paletteCurrent.halo.lerp(paletteTargets.halo, rate);
    paletteCurrent.auroraA.lerp(paletteTargets.auroraA, rate);
    paletteCurrent.auroraB.lerp(paletteTargets.auroraB, rate);
    paletteCurrent.snowTint.lerp(paletteTargets.snowTint, rate);
    paletteCurrent.groundTint.lerp(paletteTargets.groundTint, rate);
    return paletteCurrent;
  }

  function display(exploreAge, reformAge, spinAngle, returnAge = -1, finaleAge = -1) {
    const active = exploreAge >= 0;
    particles.visible = active;
    if (!active) {
      particles.material.depthTest = false;
      veil.visible = false;
      return 0;
    }
    // Enable true 3D depth occlusion once the solid tree has dissolved so foreground gifts glide cleanly in front of particles.
    particles.material.depthTest = exploreAge > 1.18 && (returnAge < 0 || returnAge < .88);
    uniforms.exploreAge.value = exploreAge;
    uniforms.reformAge.value = reformAge;
    uniforms.returnAge.value = returnAge;
    uniforms.finaleAge.value = finaleAge;
    uniforms.spinAngle.value = spinAngle;

    // Brief warm flash at the star and a light atmospheric dip during burst; clear once particle tree forms.
    const burstShade = .18 * THREE.MathUtils.smoothstep(exploreAge, .45, 1.30)
      * (reformAge < 0 ? 1 : 1 - THREE.MathUtils.smoothstep(reformAge, .20, 1.25));
    const flash = .68 * THREE.MathUtils.smoothstep(exploreAge, 0, .10)
      * (1 - THREE.MathUtils.smoothstep(exploreAge, .14, .48));
    veil.visible = burstShade > .001 || flash > .001;
    veilUniforms.opacity.value = burstShade;
    veilUniforms.flash.value = flash;

    // Fade greeting out during particle tree mode, and smoothly restore it when returning to the solid tree.
    const hideGreeting = THREE.MathUtils.smoothstep(exploreAge, .22, 1.02);
    const restoreGreeting = returnAge < 0 ? 0 : THREE.MathUtils.smoothstep(returnAge, 1.05, 1.95);
    return hideGreeting * (1 - restoreGreeting);
  }
  return {launch, updateCursor, setPalette, updatePalette, display};
}

function createWinterScene(THREE, renderer) {
  const random = seededRandom(214032);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(39, 1, .1, 380);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const target = new THREE.Vector3(0, 3.67, 0);
  const home = {azimuth: .20, polar: 1.40, zoom: 1};
  const view = {...home};
  const goal = {...home};
  const pointers = new Map();
  let baseDistance = 15;
  let paused = motion.matches;
  let viewportHeight = 0;
  let viewportWidth = 0;
  let pixelRatio = 1;
  let needsRender = true;

  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const hemisphere = new THREE.HemisphereLight(0xc4d9f1, 0x513236, 2.0);
  const moon = new THREE.DirectionalLight(0xc4ceff, 2.1);
  moon.position.set(3, 8, -6);
  const lamplight = new THREE.DirectionalLight(0xffd0aa, 2.3);
  lamplight.position.set(-4, 7, 6);
  scene.add(hemisphere, moon, lamplight);

  function positionAlong(angle, radius, y) {
    return new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
  }

  function gradientTexture(size, stops) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = size;
    const ctx = tile.getContext('2d');
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    stops.forEach(([stop, color]) => gradient.addColorStop(stop, color));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(tile);
  }

  function crownRadius(height) {
    return 2.72 * Math.pow(Math.max(0, (7.05 - height) / 6.42), .87) + .055;
  }

  // Build individual sprays around a tapering trunk, all as world-space points.
  const particlePositions = [], particleSeeds = [];
  function branchParticle(point, seed = random()) {
    particlePositions.push(point.x, point.y, point.z);
    particleSeeds.push(seed);
  }
  for (let i = 0; i < 1100; i++) {
    const y = random() * 6.96;
    branchParticle(positionAlong(random() * TAU, (.035 + .14 * (1 - y / 7)) * Math.sqrt(random()), y), random() * .64);
  }
  for (let layer = 0; layer <= 27; layer++) {
    const y = .79 + layer * .225;
    const spread = crownRadius(y);
    const spokes = Math.round(7 + spread * 3);
    for (let branch = 0; branch < spokes; branch++) {
      const angle = layer * 2.4 + branch * TAU / spokes + (random() - .5) * .29;
      const reach = spread * (.78 + random() * .36);
      const lean = (random() - .5) * .24;
      const twigCount = Math.round(10 + reach * 5);
      const branchY = y + (random() - .5) * .20;
      for (let step = 0; step <= twigCount; step++) {
        const fraction = step / twigCount;
        const direction = angle + lean * fraction;
        const radial = reach * fraction + .025;
        const sag = reach * (.08 * Math.sin(Math.PI * fraction) + .050 * fraction);
        const root = positionAlong(direction, radial, branchY - sag);
        branchParticle(root);
        const bearing = direction + (step % 2 ? 1 : -1) * (.54 + .76 * random());
        const length = (.13 + random() * .26) * (.53 + .16 * reach) * (1 - .56 * fraction);
        const fan = positionAlong(bearing, length, .07 + random() * .14);
        for (let dot = 0; dot < 5; dot++) {
          const f = (dot + random()) / 5;
          const stem = root.clone().addScaledVector(fan, f);
          if (dot % 2 === 0) branchParticle(stem, random() * .78);
          for (const side of [-1, 1]) {
            const needleLength = (.024 + .09 * random()) * (1 - .38 * f);
            const needle = positionAlong(bearing + side * (.52 + random() * .65), needleLength, .01 + .08 * random());
            branchParticle(stem.clone().add(needle));
          }
        }
      }
    }
  }

  const crownGeometry = new THREE.BufferGeometry();
  crownGeometry.setAttribute('position', new THREE.Float32BufferAttribute(particlePositions, 3));
  crownGeometry.setAttribute('grain', new THREE.Float32BufferAttribute(particleSeeds, 1));
  const crownUniforms = {clock: {value: 0}, opening: {value: 0}, lightHeight: {value: 0}, focalPixels: {value: 1}};
  const wind = createParticleFlight(THREE, crownUniforms.focalPixels, crownRadius);
  scene.add(wind.stream);
  const branches = new THREE.Points(crownGeometry, new THREE.ShaderMaterial({
    uniforms: crownUniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float clock, opening, lightHeight, focalPixels;
      ${winterReveal}
      attribute float grain;
      varying float light, heat, gleam;
      void main() {
        float height = max(0.0, position.y - .55);
        float arrival = arrivalAt(position.y) + grain * .32;
        float age = opening - arrivalAt(position.y);
        float crest = smoothstep(.06, .34, age) * (1.0 - smoothstep(.56, 1.0, age));
        float crownEdge = .055 + 2.72 * pow(max(0.0, (7.05 - position.y) / 6.42), .87);
        float edgeGlow = smoothstep(.48, .98, length(position.xz) / crownEdge);
        float gathered = smoothstep(arrival, arrival + .64, opening);
        float settle = 1.0 - gathered;
        float phase = grain * 121.0 + position.y * 1.3;
        float spin = settle * (.52 + grain * 1.65);
        vec3 p = position;
        p.xz = mat2(cos(spin), -sin(spin), sin(spin), cos(spin)) * p.xz;
        p.xz += settle * (vec2(cos(phase), sin(phase)) * (1.30 + grain * 1.45));
        p.y = mix(position.y, .24 + height * .31 + .40 * grain, settle);
        p.y += .015 * sin(clock * .88 + phase);
        p.xz += normalize(position.xz + vec2(.0001)) * (.12 * crest * edgeGlow);
        p.y += .16 * crest * edgeGlow;
        vec4 view = modelViewMatrix * vec4(p, 1.0);
        float depth = clamp((length(cameraPosition) + 2.9 - length(cameraPosition - p)) / 5.8, .20, 1.0);
        gleam = pow(grain, 8.0);
        float twinkle = .86 + .14 * sin(clock * (1.0 + grain * 2.8) + phase);
        float nearEdge = max(smoothstep(.30, 2.2, length(position.xz)), .68 * smoothstep(4.3, 6.85, position.y));
        float body = (.075 + .19 * grain * grain + .41 * pow(grain, 22.0))
          * mix(.33, 1.0, depth) * mix(.51, 1.0, nearEdge);
        float flock = smoothstep(0.0, .43, opening) * smoothstep(arrival - .52, arrival + .18, opening);
        float revealed = evergreenAt(position, opening);
        light = twinkle * body * mix(.38, 1.0, gathered) * flock
          * (1.0 - revealed) * (1.0 + 1.75 * crest * edgeGlow)
          + .36 * crest * edgeGlow * grain * grain;
        heat = smoothstep(-.15, 1.1, lightHeight - position.y);
        float sparkleSize = .023 + .018 * grain + .064 * pow(grain, 16.0) + .039 * crest * edgeGlow * grain;
        gl_PointSize = clamp(focalPixels * sparkleSize / max(.9, -view.z), 1.15, 9.5);
        gl_Position = projectionMatrix * view;
      }
    `,
    fragmentShader: `
      varying float light, heat, gleam;
      void main() {
        float radius = length(gl_PointCoord - .5) * 2.0;
        float core = exp(-4.3 * radius * radius);
        float falloff = 1.0 - smoothstep(.62, 1.0, radius);
        vec3 silver = mix(vec3(.31, .56, .91), vec3(.83, .93, 1.0), gleam * .75 + core * .24);
        vec3 tint = mix(silver, vec3(1.0, .80, .54), heat * (.17 + .31 * gleam));
        gl_FragColor = vec4(tint, light * core * falloff);
      }
    `,
  }));
  branches.frustumCulled = false;
  branches.renderOrder = 1;
  scene.add(branches);

  // A loose ring of brighter flecks follows the edge where the branches emerge.
  const crestGeometry = new THREE.BufferGeometry();
  const crestSeeds = Array.from({length: 420}, (_, i) => [
    i / 420, random(), random(),
  ]).flat();
  crestGeometry.setAttribute('position', new THREE.Float32BufferAttribute(crestSeeds, 3));
  const crestDust = new THREE.Points(crestGeometry, new THREE.ShaderMaterial({
    uniforms: crownUniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float opening, focalPixels;
      varying float light;
      void main() {
        float angle = position.x * 6.2831853 + opening * 1.14;
        float centerY = .48 + (opening - .75) / .46;
        float y = centerY + .85 * (position.y - .5) + .24 * sin(angle * 2.0 + position.z * 4.0);
        float radius = .055 + 2.72 * pow(max(0.0, (7.05 - y) / 6.42), .87);
        radius *= .81 + .42 * position.z;
        float gust = .09 + .41 * position.y;
        vec3 point = vec3(cos(angle) * (radius + gust), y, sin(angle) * (radius + gust));
        vec4 view = modelViewMatrix * vec4(point, 1.0);
        float sweep = .33 + .67 * pow(.5 + .5 * sin(angle * 3.0 - opening * 1.5), 2.0);
        light = smoothstep(.53, 1.04, opening) * (1.0 - smoothstep(3.65, 4.31, opening))
          * sweep * (.34 + .76 * position.z);
        gl_PointSize = clamp(focalPixels * (.045 + .095 * pow(position.y, 4.0)) / max(.8, -view.z), 1.4, 10.0);
        gl_Position = projectionMatrix * view;
      }
    `,
    fragmentShader: `
      varying float light;
      void main() {
        float radius = length(gl_PointCoord - .5) * 2.0;
        float center = exp(-4.2 * radius * radius);
        gl_FragColor = vec4(.71, .84, 1.0, light * center * (1.0 - smoothstep(.63, 1.0, radius)));
      }
    `,
  }));
  crestDust.frustumCulled = false;
  crestDust.renderOrder = 2;
  scene.add(crestDust);
  const treeDissolve = {explore: {value: -1}, reform: {value: -1}};
  const groundLight = {value: 0};
  const {hooks: branchHooks, foliage, foliageMesh, bark} = addEvergreen(THREE, scene, crownUniforms.opening, treeDissolve, crownUniforms.clock, groundLight, positionAlong, crownRadius);

  const glows = [];
  const thread = [];
  let wireLength = 0;
  const strands = 9;
  for (let i = 0; i <= 810; i++) {
    const t = i / 810;
    const y = .74 + 5.98 * t + .065 * Math.sin(t * 13 * TAU);
    const angle = 1.04 + t * strands * TAU;
    const radius = crownRadius(y) * (.92 + .045 * Math.cos(angle * 4 + 2.6)) + .068;
    const spot = positionAlong(angle, radius, y);
    if (thread.length) wireLength += spot.distanceTo(thread[thread.length - 1]);
    thread.push(spot);
    if (i % 3 === 0) {
      const bulb = spot.clone().add(positionAlong(angle, .025, .02));
      const tint = i % 12 === 0 ? 0xffba82 : 0xffdc9c;
      glows.push({position: bulb, tint: new THREE.Color(tint), size: .18 + random() * .14,
        phase: random() * TAU, distance: wireLength});
    }
  }

  const wireGeometry = new THREE.BufferGeometry().setFromPoints(thread);
  const wireMaterial = new THREE.LineBasicMaterial({color: 0x6c5264, transparent: true, opacity: 0});
  const wireLine = new THREE.Line(wireGeometry, wireMaterial);
  scene.add(wireLine);
  const ribbonPositions = [], ribbonTangents = [], ribbonSides = [], ribbonDistances = [], ribbonFaces = [];
  let ribbonDistance = 0;
  for (let i = 0; i < thread.length; i++) {
    const center = thread[i];
    const previous = thread[Math.max(0, i - 1)];
    const following = thread[Math.min(thread.length - 1, i + 1)];
    const tangent = following.clone().sub(previous).normalize();
    ribbonDistance += center.distanceTo(previous);
    for (const side of [-1, 1]) {
      ribbonPositions.push(...center);
      ribbonTangents.push(...tangent);
      ribbonSides.push(side);
      ribbonDistances.push(ribbonDistance / wireLength);
    }
    if (i) {
      const edge = i * 2;
      ribbonFaces.push(edge - 2, edge - 1, edge, edge - 1, edge + 1, edge);
    }
  }
  const ribbonGeometry = new THREE.BufferGeometry();
  ribbonGeometry.setAttribute('position', new THREE.Float32BufferAttribute(ribbonPositions, 3));
  ribbonGeometry.setAttribute('tangentAlong', new THREE.Float32BufferAttribute(ribbonTangents, 3));
  ribbonGeometry.setAttribute('sideAcross', new THREE.Float32BufferAttribute(ribbonSides, 1));
  ribbonGeometry.setAttribute('wireDistance', new THREE.Float32BufferAttribute(ribbonDistances, 1));
  ribbonGeometry.setIndex(ribbonFaces);
  const ribbonUniforms = {front: {value: 0}, tail: {value: 0}, exploreAge: treeDissolve.explore, reformAge: treeDissolve.reform, viewport: {value: new THREE.Vector2(1, 1)}};
  const neonRibbon = new THREE.Mesh(ribbonGeometry, new THREE.ShaderMaterial({
    uniforms: ribbonUniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending, toneMapped: false,
    vertexShader: `
      uniform vec2 viewport;
      attribute vec3 tangentAlong;
      attribute float sideAcross, wireDistance;
      varying float crossSection, along;
      void main() {
        vec4 center = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        vec4 next = projectionMatrix * modelViewMatrix * vec4(position + tangentAlong * .04, 1.0);
        vec2 direction = normalize((next.xy / next.w - center.xy / center.w) * viewport + vec2(1e-5));
        vec2 normal = vec2(-direction.y, direction.x);
        float width = clamp(222.0 / center.w, 8.0, 18.0);
        center.xy += center.w * normal * sideAcross * width / viewport;
        gl_Position = center;
        crossSection = sideAcross;
        along = wireDistance;
      }
    `,
    fragmentShader: `
      uniform float front, tail, exploreAge, reformAge;
      varying float crossSection, along;
      void main() {
        float behind = front - along;
        float arrival = smoothstep(0.0, .012, behind);
        float tip = exp(-21.0 * max(0.0, behind));
        float width = abs(crossSection);
        float haze = exp(-4.4 * width * width) * (1.0 - smoothstep(.66, 1.0, width));
        float core = exp(-89.0 * width * width);
        vec3 color = mix(vec3(.88, .39, .68), vec3(1.0, .89, .65), core);
        float presence = 1.0;
        float surge = 1.0;
        if (exploreAge >= 0.0) {
          float yApprox = .74 + 5.98 * along;
          float fromTop = clamp((7.45 - yApprox) / 7.35, 0.0, 1.0);
          float waveAt = fromTop * .28;
          float charge = smoothstep(waveAt - .05, waveAt + .05, exploreAge)
            * (1.0 - smoothstep(waveAt + .06, waveAt + .30, exploreAge));
          surge = 1.0 + 1.4 * charge;
          float detachAt = .26 + fromTop * .56;
          float gone = smoothstep(detachAt - .02, detachAt + .20, exploreAge);
          float back = 0.0;
          if (reformAge >= 0.0) {
            float reformAt = 1.05 + (1.0 - fromTop) * .55;
            back = smoothstep(reformAt, reformAt + .30, reformAge);
          }
          presence = clamp(1.0 - gone + back, 0.0, 1.0);
        }
        float alpha = arrival * ((.14 + .55 * tip) * haze + (.22 + .63 * tip) * core) * tail * presence * surge;
        gl_FragColor = vec4(color, alpha);
      }
    `,
  }));
  neonRibbon.frustumCulled = false;
  neonRibbon.renderOrder = 2;
  scene.add(neonRibbon);
  const bulbGeometry = new THREE.SphereGeometry(.028, 7, 5);
  const bulbs = new THREE.InstancedMesh(bulbGeometry, new THREE.MeshBasicMaterial({toneMapped: false}), glows.length);
  const bulbMatrix = new THREE.Matrix4();
  glows.forEach(({position}, i) => bulbs.setMatrixAt(i, bulbMatrix.makeTranslation(position.x, position.y, position.z)));
  scene.add(bulbs);
  // A few short-range lights give nearby needles and ornaments a warm reflection.
  const reflectedLights = [12, 86, 158, 223].map(index => {
    const light = new THREE.PointLight(0xffc27f, 0, 1.35);
    light.position.copy(glows[index].position);
    scene.add(light);
    return {light, index};
  });
  const travellingReflection = new THREE.PointLight(0xffc78c, 0, 1.22);
  scene.add(travellingReflection);

  // A tiny hand-painted environment gives the baubles soft window reflections.
  const reflections = document.createElement('canvas');
  reflections.width = 512;
  reflections.height = 256;
  const reflectionBrush = reflections.getContext('2d');
  const reflectedSky = reflectionBrush.createLinearGradient(0, 0, 0, 256);
  reflectedSky.addColorStop(0, '#d3cfef');
  reflectedSky.addColorStop(.48, '#4d334a');
  reflectedSky.addColorStop(1, '#44372d');
  reflectionBrush.fillStyle = reflectedSky;
  reflectionBrush.fillRect(0, 0, 512, 256);
  reflectionBrush.fillStyle = '#fff1ce';
  reflectionBrush.fillRect(58, 30, 29, 72);
  reflectionBrush.fillRect(101, 17, 8, 67);
  reflectionBrush.fillStyle = '#a9c3ff';
  reflectionBrush.fillRect(321, 28, 37, 46);
  const reflectionTexture = new THREE.CanvasTexture(reflections);
  reflectionTexture.colorSpace = THREE.SRGBColorSpace;
  reflectionTexture.mapping = THREE.EquirectangularReflectionMapping;
  const baubleMaterials = [
    [0x5f1424, 0xff5438, .31, 1.19], [0x8f263c, 0xff6551, .34, 1.16], [0xeab296, 0xffb180, .43, 1.02],
    [0xe6ae62, 0xffc470, .36, 1.08], [0xefe0be, 0xffecd1, .50, .79], [0x6e2038, 0xff563f, .34, 1.18],
  ].map(([color, emissive, roughness, glow]) => ({glow, material: new THREE.MeshStandardMaterial({
    color, emissive, emissiveIntensity: 0, roughness, metalness: .16,
    envMap: reflectionTexture, envMapIntensity: .55,
  })}));
  const gold = new THREE.MeshStandardMaterial({color: 0xf0bc75, roughness: .33, metalness: .61, envMap: reflectionTexture});
  const ornamentGeometry = new THREE.SphereGeometry(1, 21, 14);
  const capGeometry = new THREE.CylinderGeometry(.038, .046, .049, 12);
  const bandGeometry = new THREE.TorusGeometry(1, .019, 5, 34);
  const ornaments = [];

  const ornamentCount = 45;
  const glowCenters = [], glowRadii = [], glowTints = [];
  const glowLevels = new THREE.BufferAttribute(new Float32Array(ornamentCount), 1);
  glowLevels.setUsage(THREE.DynamicDrawUsage);
  for (let i = 0; i < ornamentCount; i++) {
    const t = (i + .55) / ornamentCount;
    const y = .88 + 5.59 * t;
    const angle = i * 2.39996 + (random() - .5) * .20;
    const radius = crownRadius(y) * (.92 + random() * .09) + .058;
    const size = (.109 + random() * .121) * (1 - .37 * t);
    const intendedHook = positionAlong(angle, radius, y + size * 1.08 + .12);
    const hook = branchHooks.reduce((nearest, tip) =>
      tip.distanceToSquared(intendedHook) < nearest.distanceToSquared(intendedHook) ? tip : nearest);
    const position = hook.clone();
    position.y -= size * 1.08 + .12;
    position.add(positionAlong(angle, size * .30, 0));
    const finish = baubleMaterials[i % baubleMaterials.length];
    const material = finish.material.clone();
    material.alphaHash = true;
    material.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', `
        #include <emissivemap_fragment>
        vec3 glassEye = normalize(vViewPosition);
        vec3 brightSide = normalize(glassEye + vec3(-.35, .43, 0.0));
        float facing = max(dot(normal, glassEye), 0.0);
        float glowFacing = max(dot(normal, brightSide), 0.0);
        float centerGlow = pow(glowFacing, 3.5);
        float glazedRim = pow(1.0 - facing, 3.4) * smoothstep(.01, .22, facing);
        float rimLight = .45 + .55 * max(dot(normal, normalize(vec3(-.36, .82, .42))), 0.0);
        float glassSpec = pow(max(dot(normal, normalize(glassEye + vec3(-.28, .62, .45))), 0.0), 34.0);
        totalEmissiveRadiance *= .20 + .53 * centerGlow + .25 * pow(glowFacing, 1.35) + .36 * glazedRim * rimLight;
        totalEmissiveRadiance += vec3(1.0, .95, .86) * (.22 * glassSpec + .14 * glazedRim * rimLight);
      `);
    };
    const capGold = gold.clone();
    capGold.alphaHash = true;
    const sphere = new THREE.Mesh(ornamentGeometry, material);
    sphere.position.copy(position);
    sphere.scale.set(size, size * 1.045, size);
    glowCenters.push(...position);
    glowRadii.push(size);
    glowTints.push(material.emissive.r, material.emissive.g, material.emissive.b);
    const closestBulb = glows.reduce((closest, bulb) =>
      bulb.position.distanceToSquared(position) < closest.position.distanceToSquared(position) ? bulb : closest);
    const cap = new THREE.Mesh(capGeometry, capGold);
    cap.position.copy(position);
    cap.position.y += size * 1.08;
    const cord = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([cap.position, hook]),
      new THREE.LineBasicMaterial({color: 0xc9aa7b, transparent: true, opacity: .59})
    );
    const ornament = new THREE.Group();
    ornament.add(sphere, cap, cord);
    scene.add(ornament);
    const {start, baseHeight, secondsPerUnit, overlap} = branchReveal;
    const twigArrival = start + Math.max(0, hook.y - baseHeight) * secondsPerUnit + overlap
      + .11 * Math.sin(hook.x * 5.7 + hook.z * 4.3 + hook.y * 1.2);
    const swingAxis = new THREE.Vector3(position.x, 0, position.z).normalize();
    ornaments.push({index: i, ornament, material, capGold, cord, hook, swingAxis, twigArrival,
      distance: closestBulb.distance, glow: finish.glow});
    if (i % 5 === 0 || i % 7 === 0) {
      const band = new THREE.Mesh(bandGeometry, capGold);
      band.position.copy(position);
      band.rotation.x = Math.PI / 2 + (random() - .5) * .88;
      band.rotation.y = (random() - .5) * .86;
      band.scale.setScalar(size * 1.006);
      ornament.add(band);
    }
  }

  clearNeedlesAroundLights(THREE, foliage, ornaments);

  // The halo is drawn on the front of the globe and is still occluded by closer branches.
  const globeHalos = new THREE.BufferGeometry();
  globeHalos.setAttribute('position', new THREE.Float32BufferAttribute(glowCenters, 3));
  globeHalos.setAttribute('glassRadius', new THREE.Float32BufferAttribute(glowRadii, 1));
  globeHalos.setAttribute('glassTint', new THREE.Float32BufferAttribute(glowTints, 3));
  globeHalos.setAttribute('lampHeat', glowLevels);
  const haloCloud = new THREE.Points(globeHalos, new THREE.ShaderMaterial({
    uniforms: {focalPixels: crownUniforms.focalPixels}, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float focalPixels;
      attribute float glassRadius, lampHeat;
      attribute vec3 glassTint;
      varying float brightness, glassEdge;
      varying vec3 hue;
      void main() {
        vec4 eye = modelViewMatrix * vec4(position, 1.0);
        eye.z += glassRadius * 1.032;
        float projectedRadius = focalPixels * glassRadius / max(1.0, -eye.z);
        gl_PointSize = clamp(projectedRadius * 6.3, 3.0, 72.0);
        glassEdge = 2.0 * projectedRadius / gl_PointSize;
        gl_Position = projectionMatrix * eye;
        hue = glassTint;
        brightness = lampHeat;
      }
    `,
    fragmentShader: `
      varying float brightness, glassEdge;
      varying vec3 hue;
      void main() {
        float r = length(gl_PointCoord - .5) * 2.0;
        float blur = exp(-4.4 * r * r) * (1.0 - smoothstep(.59, 1.0, r));
        float outsideGlass = smoothstep(.51 * glassEdge, 1.04 * glassEdge, r);
        gl_FragColor = vec4(hue, brightness * blur * mix(.035, .28, outsideGlass));
        #include <colorspace_fragment>
      }
    `,
  }));
  haloCloud.renderOrder = 3;
  scene.add(haloCloud);
  // The topper is a bevelled, double-sided star that also turns with the tree.
  const star = new THREE.Group();
  star.position.set(0, 7.23, 0);
  star.rotation.y = .22;
  const facets = [];
  const starColors = [];
  const border = [];
  for (let i = 0; i < 10; i++) {
    const angle = Math.PI / 2 + i * TAU / 10;
    const radius = i % 2 ? .224 : .567;
    border.push(new THREE.Vector3(radius * Math.cos(angle), radius * Math.sin(angle), 0));
  }
  const facetTints = [0xffe2a3, 0xd2a05d, 0xffedc1, 0xad6940].map(hex => new THREE.Color(hex));
  for (const side of [1, -1]) {
    for (let i = 0; i < 10; i++) {
      const a = border[i];
      const b = border[(i + 1) % 10];
      facets.push(0, .026, side * .19, ...(side > 0 ? a : b), ...(side > 0 ? b : a));
      const tint = facetTints[(i + (side > 0 ? 0 : 2)) % facetTints.length];
      for (let v = 0; v < 3; v++) starColors.push(tint.r, tint.g, tint.b);
    }
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(facets, 3));
  starGeometry.setAttribute('color', new THREE.Float32BufferAttribute(starColors, 3));
  starGeometry.computeVertexNormals();
  const brass = new THREE.Color(0x997548);
  const litGold = new THREE.Color(0xffdda1);
  const starMaterial = new THREE.MeshStandardMaterial({
    color: brass, vertexColors: true, emissive: 0xffb95e, emissiveIntensity: 0, roughness: .35, metalness: .48,
    transparent: true, opacity: 0,
  });
  star.add(new THREE.Mesh(starGeometry, starMaterial));
  const starEdge = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(border), new THREE.LineBasicMaterial({color: 0xffe4b2, transparent: true, opacity: .08}));
  star.add(starEdge);
  scene.add(star);
  const starDots = [], starSeeds = [];
  for (let edge = 0; edge < border.length; edge++) {
    const a = border[edge], b = border[(edge + 1) % border.length];
    for (let j = 0; j < 65; j++) {
      const dust = a.clone().lerp(b, random()).multiplyScalar(j % 3 ? 1 : Math.sqrt(random()));
      starDots.push(dust.x, dust.y, (random() - .5) * .19);
      starSeeds.push(random());
    }
  }
  const starDust = new THREE.BufferGeometry();
  starDust.setAttribute('position', new THREE.Float32BufferAttribute(starDots, 3));
  starDust.setAttribute('grain', new THREE.Float32BufferAttribute(starSeeds, 1));
  const starUniforms = {heat: {value: 0}, focalPixels: crownUniforms.focalPixels};
  const starParticles = new THREE.Points(starDust, new THREE.ShaderMaterial({
    uniforms: starUniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float heat, focalPixels;
      attribute float grain;
      varying float light;
      void main() {
        float phase = grain * 134.0;
        float gather = smoothstep(.06, .78, heat);
        vec3 drift = vec3(cos(phase) * 1.13, -.62 + sin(phase * 2.2) * .36, sin(phase) * .59);
        vec3 particle = position + (1.0 - gather) * drift;
        vec4 eye = modelViewMatrix * vec4(particle, 1.0);
        gl_PointSize = clamp(focalPixels * (.038 + .053 * grain) / max(.8, -eye.z), 1.6, 11.0);
        light = smoothstep(0.0, .31, heat) * (1.0 - .96 * smoothstep(.51, 1.0, heat));
        gl_Position = projectionMatrix * eye;
      }
    `,
    fragmentShader: `
      varying float light;
      void main() {
        float r = length(gl_PointCoord - .5) * 2.0;
        gl_FragColor = vec4(1.0, .78, .40, light * exp(-4.4 * r * r) * (1.0 - smoothstep(.64, 1.0, r)));
      }
    `,
  }));
  starParticles.frustumCulled = false;
  star.add(starParticles);
  const starHalo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: gradientTexture(128, [[0, '#fff1cdeb'], [.12, '#ffda9994'], [.38, '#ffbc6a36'], [.70, '#ffac6110'], [1, '#ffac6100']]),
    depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0,
  }));
  starHalo.position.copy(star.position);
  const starLight = new THREE.PointLight(0xffcf94, 0, 2.25);
  starLight.position.copy(star.position);
  starLight.position.y += .18;
  const particleCoreLight = new THREE.PointLight(0xffcf8a, 0, 15);
  particleCoreLight.position.set(0, 4.2, 0);
  const particleLowLight = new THREE.PointLight(0xffb86c, 0, 11);
  particleLowLight.position.set(0, 1.8, 0);
  scene.add(starHalo, starLight, particleCoreLight, particleLowLight);
  const ribbonTip = new THREE.Sprite(new THREE.SpriteMaterial({
    map: starHalo.material.map, color: 0xffdbb0, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0,
  }));
  ribbonTip.scale.setScalar(.73);
  ribbonTip.renderOrder = 3;
  scene.add(ribbonTip);

  const lightGeometry = new THREE.BufferGeometry().setFromPoints(glows.map(glow => glow.position));
  lightGeometry.setAttribute('tint', new THREE.Float32BufferAttribute(glows.flatMap(({tint}) => [tint.r, tint.g, tint.b]), 3));
  lightGeometry.setAttribute('diameter', new THREE.Float32BufferAttribute(glows.map(glow => glow.size), 1));
  lightGeometry.setAttribute('phase', new THREE.Float32BufferAttribute(glows.map(glow => glow.phase), 1));
  lightGeometry.setAttribute('wireDistance', new THREE.Float32BufferAttribute(glows.map(glow => glow.distance / wireLength), 1));
  const filament = new THREE.Float32BufferAttribute(new Float32Array(glows.length), 1);
  filament.setUsage(THREE.DynamicDrawUsage);
  lightGeometry.setAttribute('filament', filament);
  const glowUniforms = {time: {value: 0}, focalPixels: {value: 1}};
  const straySparks = new THREE.Points(lightGeometry, new THREE.ShaderMaterial({
    uniforms: {...glowUniforms, front: ribbonUniforms.front, tail: ribbonUniforms.tail},
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float time, focalPixels, front, tail;
      attribute float wireDistance, phase;
      varying float light;
      void main() {
        float age = front - wireDistance;
        float trail = clamp(age * 7.5, 0.0, 1.0);
        vec3 p = position;
        p.xz += vec2(cos(phase), sin(phase)) * (.02 + trail * .43);
        p.y += trail * (.10 + .30 * sin(phase * 3.0)) + trail * .05 * sin(phase + time * .85);
        vec4 eye = modelViewMatrix * vec4(p, 1.0);
        light = smoothstep(0.0, .014, age) * (1.0 - smoothstep(.036, .13, age)) * tail;
        light *= (.58 + .42 * sin(phase * 16.0 + time * 2.0));
        gl_PointSize = clamp(focalPixels * .071 / max(.8, -eye.z), 1.7, 11.0);
        gl_Position = projectionMatrix * eye;
      }
    `,
    fragmentShader: `
      varying float light;
      void main() {
        float r = length(gl_PointCoord - .5) * 2.0;
        gl_FragColor = vec4(1.0, .75, .41, light * exp(-4.4 * r * r) * (1.0 - smoothstep(.64, 1.0, r)));
      }
    `,
  }));
  straySparks.renderOrder = 3;
  scene.add(straySparks);
  const glowMaterial = new THREE.ShaderMaterial({
    uniforms: glowUniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float time, focalPixels;
      attribute vec3 tint;
      attribute float diameter, phase, filament;
      varying vec3 vTint;
      varying float strength, flare;
      void main() {
        vec4 eye = modelViewMatrix * vec4(position, 1.0);
        strength = filament * (.96 + .04 * sin(time * .75 + phase));
        flare = smoothstep(.29, .32, diameter);
        gl_PointSize = clamp(focalPixels * diameter / -eye.z, 2.0, 54.0);
        gl_Position = projectionMatrix * eye;
        vTint = tint;
      }
    `,
    fragmentShader: `
      varying vec3 vTint;
      varying float strength, flare;
      void main() {
        vec2 p = abs(gl_PointCoord - .5) * 2.0;
        float d = length(p);
        float falloff = (exp(-4.8 * d) + .4 * exp(-21.0 * d)) * (1.0 - smoothstep(.68, 1.0, d));
        float rays = exp(-32.0 * min(p.x, p.y)) * pow(max(0.0, 1.0 - d), 2.0);
        gl_FragColor = vec4(vTint, (falloff + .24 * flare * rays) * strength * 1.23);
        #include <colorspace_fragment>
      }
    `,
  });
  const lightPoints = new THREE.Points(lightGeometry, glowMaterial);
  scene.add(lightPoints);

  const nightLight = {value: 0};
  const skyUniforms = addWinterBackdrop(THREE, scene, nightLight);
  const auroraTrail = addAuroraTrail(THREE, scene, skyUniforms);

  // Subtle occasional shooting star streaking quietly across the upper aurora sky.
  const meteorCount = 24;
  const meteorGeo = new THREE.BufferGeometry();
  meteorGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(meteorCount * 3), 3));
  meteorGeo.setAttribute('tail', new THREE.Float32BufferAttribute(
    Array.from({length: meteorCount}, (_, i) => i / (meteorCount - 1)), 1
  ));
  const meteorUniforms = {time: {value: 0}, density: skyUniforms.density, enabled: {value: 0}};
  const shootingStar = new THREE.Points(meteorGeo, new THREE.ShaderMaterial({
    uniforms: meteorUniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float time, density, enabled;
      attribute float tail;
      varying float alpha, head;
      void main() {
        float period = 11.5;
        float cycle = floor(time / period);
        float local = mod(time, period);
        float duration = .92;
        float progress = clamp((local - 3.4) / duration, -1.0, 2.0);
        float t = progress - tail * .13;
        float visible = enabled * smoothstep(0.0, .06, t) * (1.0 - smoothstep(.84, 1.0, t));
        float seed = fract(sin(cycle * 91.7 + 13.3) * 43758.5453);
        float dir = seed > .5 ? 1.0 : -1.0;
        float azStart = -2.25 + (seed - .5) * 1.15 - dir * .32;
        float az = azStart + dir * .62 * t;
        float el = (.33 + .11 * fract(seed * 7.3)) - .16 * t - .03 * t * t;
        float cosEl = cos(el);
        vec3 ray = vec3(cos(az) * cosEl, sin(el), sin(az) * cosEl);
        vec3 world = cameraPosition + ray * 215.0;
        gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
        head = pow(1.0 - tail, 2.4);
        gl_PointSize = density * mix(1.3, 4.4, head);
        alpha = visible * pow(1.0 - tail, 1.7) * .78;
      }
    `,
    fragmentShader: `
      varying float alpha, head;
      void main() {
        float r = length(gl_PointCoord - .5) * 2.0;
        float core = exp(-4.2 * r * r) * (1.0 - smoothstep(.65, 1.0, r));
        vec3 color = mix(vec3(.78, .88, 1.0), vec3(1.0, .95, .82), head);
        gl_FragColor = vec4(color, alpha * core);
      }
    `,
  }));
  shootingStar.name = 'Shooting star';
  shootingStar.frustumCulled = false;
  shootingStar.renderOrder = -4;
  scene.add(shootingStar);

  // Multi-meteor pool (7 slots) powering both double-tap wishing stars and the 7/7 collector meteor shower.
  const wishSlots = 7;
  const wishDots = 84;
  const wishTotal = wishSlots * wishDots;
  const wishTailArr = new Float32Array(wishTotal);
  const wishStartArr = new Float32Array(wishTotal * 3);
  const wishDirArr = new Float32Array(wishTotal * 3);
  const wishBornArr = new Float32Array(wishTotal);
  for (let s = 0; s < wishSlots; s++) {
    for (let i = 0; i < wishDots; i++) {
      const idx = s * wishDots + i;
      wishTailArr[idx] = i / (wishDots - 1);
      wishStartArr[idx * 3 + 1] = 60;
      wishStartArr[idx * 3 + 2] = -180;
      wishDirArr[idx * 3] = 1;
      wishBornArr[idx] = -999;
    }
  }
  const wishStartAttr = new THREE.BufferAttribute(wishStartArr, 3);
  const wishDirAttr = new THREE.BufferAttribute(wishDirArr, 3);
  const wishBornAttr = new THREE.BufferAttribute(wishBornArr, 1);
  wishStartAttr.setUsage(THREE.DynamicDrawUsage);
  wishDirAttr.setUsage(THREE.DynamicDrawUsage);
  wishBornAttr.setUsage(THREE.DynamicDrawUsage);
  const wishGeo = new THREE.BufferGeometry();
  wishGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(wishTotal * 3), 3));
  wishGeo.setAttribute('tail', new THREE.BufferAttribute(wishTailArr, 1));
  wishGeo.setAttribute('mStart', wishStartAttr);
  wishGeo.setAttribute('mDir', wishDirAttr);
  wishGeo.setAttribute('mBorn', wishBornAttr);
  const wishMeteorUniforms = {
    wishClock: {value: 0},
    density: skyUniforms.density,
  };
  let nextWishSlot = 0;
  function launchWishSlot(slot, startVec, dirVec, bornAt) {
    const base = slot * wishDots;
    for (let i = 0; i < wishDots; i++) {
      const idx = base + i;
      wishStartArr[idx * 3] = startVec.x;
      wishStartArr[idx * 3 + 1] = startVec.y;
      wishStartArr[idx * 3 + 2] = startVec.z;
      wishDirArr[idx * 3] = dirVec.x;
      wishDirArr[idx * 3 + 1] = dirVec.y;
      wishDirArr[idx * 3 + 2] = dirVec.z;
      wishBornArr[idx] = bornAt;
    }
    wishStartAttr.needsUpdate = wishDirAttr.needsUpdate = wishBornAttr.needsUpdate = true;
  }
  const wishMeteor = new THREE.Points(wishGeo, new THREE.ShaderMaterial({
    uniforms: wishMeteorUniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float wishClock, density;
      attribute float tail, mBorn;
      attribute vec3 mStart, mDir;
      varying float alpha, head;
      void main() {
        float age = wishClock - mBorn;
        float duration = 1.08;
        float progress = age / duration;
        float t = progress - tail * .15;
        float vis = step(0.0, age) * (1.0 - step(1.45, age))
          * smoothstep(0.0, .06, t) * (1.0 - smoothstep(.78, 1.0, t));
        vec3 dir = normalize(mStart + mDir * (t * 98.0) - vec3(0.0, 11.5 * t * t, 0.0));
        vec3 world = cameraPosition + dir * 210.0;
        gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
        head = pow(1.0 - tail, 2.4);
        gl_PointSize = density * mix(1.5, 5.8, head);
        alpha = vis * pow(1.0 - tail, 1.75) * .68;
      }
    `,
    fragmentShader: `
      varying float alpha, head;
      void main() {
        vec2 p = abs(gl_PointCoord * 2.0 - 1.0);
        float r = length(p);
        float core = exp(-4.0 * r * r) * (1.0 - smoothstep(.65, 1.0, r));
        float flare = exp(-14.0 * min(p.x, p.y)) * (1.0 - smoothstep(.18, .95, r)) * head * .55;
        vec3 color = mix(vec3(.82, .91, 1.0), vec3(1.0, .94, .76), head);
        gl_FragColor = vec4(color, alpha * min(1.0, core + flare));
      }
    `,
  }));
  wishMeteor.name = 'Wishing shooting stars';
  wishMeteor.frustumCulled = false;
  wishMeteor.renderOrder = -3.8;
  scene.add(wishMeteor);

  // Hidden Gemini (双子座) true astronomical constellation in the upper aurora sky (illuminates on 7/7 gift collection).
  const constellationGroup = new THREE.Group();
  constellationGroup.name = 'Hidden Gemini constellation';
  // Real Right Ascension (hours), Declination (deg), visual weight, and warmth (0: blue-white Castor, 1: warm gold Pollux).
  const geminiStars = [
    [7.76, 28.0, 1.00, 1.00], //  0: Pollux (β Gem, brightest, warm golden)
    [7.58, 31.9,  .94,  .18], //  1: Castor (α Gem, bright diamond blue-white)
    [7.74, 24.4,  .56,  .70], //  2: κ Gem (Pollux outer arm)
    [7.60, 27.0,  .48,  .72], //  3: υ Gem (Pollux chest)
    [7.43, 27.8,  .52,  .68], //  4: ι Gem (joined hands / bridge)
    [7.18, 30.2,  .48,  .62], //  5: τ Gem (Castor shoulder)
    [6.88, 34.0,  .56,  .28], //  6: θ Gem (Castor raised arm)
    [7.34, 22.0,  .60,  .52], //  7: δ Gem (Wasat, Pollux waist)
    [7.07, 20.6,  .56,  .75], //  8: ζ Gem (Mekbuda, Pollux knee)
    [6.63, 16.4,  .84,  .24], //  9: γ Gem (Alhena, Pollux bright foot)
    [7.30, 16.5,  .54,  .36], // 10: λ Gem (Pollux inner leg)
    [6.75, 12.9,  .58,  .56], // 11: ξ Gem (Alzirr, Pollux lower foot)
    [6.73, 25.1,  .68,  .84], // 12: ε Gem (Mebsuta, Castor waist)
    [6.38, 22.5,  .70,  .88], // 13: μ Gem (Tejat, Castor foot)
    [6.25, 22.5,  .60,  .84], // 14: η Gem (Propus, Castor toe)
    [6.48, 20.2,  .48,  .30], // 15: ν Gem (Castor inner foot)
  ];
  const geminiTilt = -16 * Math.PI / 180;
  const gtCos = Math.cos(geminiTilt);
  const gtSin = Math.sin(geminiTilt);
  const crownPoints = geminiStars.map(([ra, dec]) => {
    const dx = -(ra - 7.05) * 13.7;
    const dy = dec - 23.5;
    const rx = dx * gtCos - dy * gtSin;
    const ry = dx * gtSin + dy * gtCos;
    const yaw = rx * .0045 - .006;
    const elev = .150 + ry * .0042;
    const r = 205;
    const ce = Math.cos(elev);
    return new THREE.Vector3(Math.sin(yaw) * ce * r, Math.sin(elev) * r, -Math.cos(yaw) * ce * r);
  });
  // Classic Gemini stick figure: Castor twin -> joined hands -> Pollux twin.
  const crownEdges = [
    [6, 5], [5, 1], [5, 12], [12, 13], [13, 14], [12, 15],
    [1, 0], [5, 4], [4, 3],
    [0, 3], [3, 2], [3, 7], [7, 8], [8, 9], [7, 10], [10, 11],
  ];
  const edgePositions = [];
  const edgeProgress = [];
  crownEdges.forEach(([a, b], idx) => {
    const pa = crownPoints[a];
    const pb = crownPoints[b];
    const p0 = idx / crownEdges.length;
    const p1 = (idx + 1) / crownEdges.length;
    edgePositions.push(pa.x, pa.y, pa.z, pb.x, pb.y, pb.z);
    edgeProgress.push(p0, p1);
  });
  const constellationUniforms = {
    reveal: {value: 0},
    draw: {value: 0},
    time: skyUniforms.time,
    density: skyUniforms.density,
  };
  const crownLineGeo = new THREE.BufferGeometry();
  crownLineGeo.setAttribute('position', new THREE.Float32BufferAttribute(edgePositions, 3));
  crownLineGeo.setAttribute('progress', new THREE.Float32BufferAttribute(edgeProgress, 1));
  const crownLines = new THREE.LineSegments(crownLineGeo, new THREE.ShaderMaterial({
    uniforms: constellationUniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute float progress;
      varying float vProg;
      void main() {
        vProg = progress;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float reveal, draw, time;
      varying float vProg;
      void main() {
        float traced = 1.0 - smoothstep(draw - .06, draw + .02, vProg);
        float shimmer = .78 + .22 * sin(time * 2.6 + vProg * 14.0);
        vec3 color = mix(vec3(.82, .91, 1.0), vec3(1.0, .92, .72), .68);
        gl_FragColor = vec4(color, reveal * traced * shimmer * .70);
      }
    `,
  }));
  crownLines.frustumCulled = false;
  crownLines.renderOrder = -4.2;

  const crownStarGeo = new THREE.BufferGeometry().setFromPoints(crownPoints);
  crownStarGeo.setAttribute('starSeed', new THREE.Float32BufferAttribute(
    crownPoints.map((_, i) => i / (crownPoints.length - 1)), 1
  ));
  crownStarGeo.setAttribute('starWeight', new THREE.Float32BufferAttribute(
    geminiStars.map(s => s[2]), 1
  ));
  crownStarGeo.setAttribute('starWarm', new THREE.Float32BufferAttribute(
    geminiStars.map(s => s[3]), 1
  ));
  const crownStars = new THREE.Points(crownStarGeo, new THREE.ShaderMaterial({
    uniforms: constellationUniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float reveal, time, density;
      attribute float starSeed, starWeight, starWarm;
      varying float vAlpha, vBright, vWarm, vWeight;
      void main() {
        float pulse = .84 + .16 * sin(time * 2.2 + starSeed * 19.0);
        vBright = reveal;
        vWarm = starWarm;
        vWeight = starWeight;
        float baseSz = mix(2.2, 4.2, starWeight);
        float litSz = mix(7.2, 16.5, starWeight);
        gl_PointSize = density * mix(baseSz, litSz, reveal) * pulse;
        vAlpha = mix(.22 + .18 * starWeight, .78 + .22 * starWeight, reveal) * pulse;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying float vAlpha, vBright, vWarm, vWeight;
      void main() {
        vec2 p = abs(gl_PointCoord * 2.0 - 1.0);
        float r = length(p);
        float core = exp(-5.0 * r * r) * (1.0 - smoothstep(.60, 1.0, r));
        float rays = exp(-15.0 * min(p.x, p.y)) * (1.0 - smoothstep(.12, 1.0, r)) * (.24 + .76 * vBright) * (.55 + .45 * vWeight);
        vec3 coolStar = vec3(.84, .93, 1.0);
        vec3 warmStar = vec3(1.0, .89, .64);
        vec3 color = mix(coolStar, warmStar, vWarm);
        gl_FragColor = vec4(color, min(1.0, core + .76 * rays) * vAlpha);
      }
    `,
  }));
  crownStars.frustumCulled = false;
  crownStars.renderOrder = -4.1;
  constellationGroup.add(crownLines, crownStars);
  constellationGroup.rotation.y = home.azimuth;
  scene.add(constellationGroup);
  const gifts = [];
  const giftShadows = [];
  const giftGroup = new THREE.Group();
  giftGroup.name = 'Gift carousel';
  scene.add(giftGroup);
  const groundUniforms = {
    giftShadows: {value: giftShadows},
    nightLight,
    groundLight,
    time: skyUniforms.time,
    groundTint: {value: new THREE.Color().setRGB(.345, .250, .231)},
  };
  const ground = new THREE.Mesh(new THREE.CircleGeometry(228, 96), new THREE.ShaderMaterial({
    uniforms: groundUniforms,
    vertexShader: `
      varying vec2 terrain;
      void main() {
        terrain = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec4 giftShadows[7];
      uniform float nightLight, groundLight, time;
      uniform vec3 groundTint;
      varying vec2 terrain;
      ${winterSkyColor}
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      vec3 snowSurface(vec2 p) {
        vec2 cell = floor(p);
        vec2 fraction = fract(p);
        vec2 blend = smoothstep(0.0, 1.0, fraction);
        vec2 slope = 6.0 * fraction * (1.0 - fraction);
        float a = hash(cell);
        float b = hash(cell + vec2(1.0, 0.0));
        float c = hash(cell + vec2(0.0, 1.0));
        float d = hash(cell + vec2(1.0));
        float value = mix(mix(a, b, blend.x), mix(c, d, blend.x), blend.y);
        return vec3(value, slope * vec2(mix(b - a, d - c, blend.y), mix(c - a, d - b, blend.x)));
      }
      void main() {
        vec3 ray = vec3(terrain.x, -.09, -terrain.y) - cameraPosition;
        float viewDistance = length(ray);
        vec3 viewDir = ray / max(viewDistance, .001);
        float radius = length(terrain);
        vec2 toTree = vec2(-.65, -1.42) - terrain;
        float warmth = exp(-.39 * length(toTree * vec2(.79, .9)));
        float shadow = .59 * exp(-.44 * radius * radius) + .16 * exp(-2.2 * radius * radius) + .16 * exp(-7.5 * radius * radius);
        for (int i = 0; i < 7; i++) {
          vec2 offset = (terrain - giftShadows[i].xy) / giftShadows[i].z;
          float distanceSquared = dot(offset, offset);
          float giftShadow = .39 * exp(-.94 * distanceSquared)
            + .30 * exp(-3.2 * distanceSquared)
            + .22 * exp(-8.5 * distanceSquared);
          shadow = max(shadow, giftShadows[i].w * giftShadow);
        }
        shadow = min(shadow, .86);

        float drifts = snowSurface(terrain * .18).x - .5;
        vec3 coolSnow = vec3(.051, .060, .098) + drifts * .014;
        vec3 darkSnow = (vec3(.0050, .0085, .017) + drifts * vec3(.004, .006, .009)) * (1.0 - .4 * shadow);
        float bouncedLight = smoothstep(.05 + .13 * (1.0 - warmth), .94, groundLight);
        float lamplight = smoothstep(0.0, .90, groundLight) * warmth;

        // Fade the fine relief as it becomes smaller than a pixel in the distance.
        float footprint = max(length(dFdx(terrain)), length(dFdy(terrain)));
        vec3 powder = snowSurface(terrain * 8.6);
        float fineDetail = 1.0 - smoothstep(.28, .90, footprint * 8.6);
        vec2 lightDirection = toTree / max(length(toTree), .20);
        float windPacked = snowSurface(terrain * 2.6 + vec2(17.4, 13.2)).x - .5;
        float grainShade = .088 * windPacked * (1.0 - smoothstep(.10, .33, footprint))
          + .068 * (powder.x - .5) * fineDetail
          + .102 * dot(powder.yz, lightDirection) * fineDetail * lamplight;

        // View-dependent diamond powder-snow micro-sparkle (twinkles delicately as the camera orbits or breathes).
        vec2 crystalCell = terrain * 22.0;
        float crystal = hash(floor(crystalCell));
        float glintPhase = hash(floor(crystalCell) + vec2(3.1, 7.7)) * 6.283185;
        float viewSparkle = pow(.5 + .5 * sin(glintPhase + dot(viewDir.xz, vec2(26.0, 19.0)) + time * .48), 5.0);
        float grainGlint = smoothstep(.980, 1.0, crystal)
          * (1.0 - smoothstep(.05, .32, length(fract(crystalCell) - .5)))
          * (1.0 - smoothstep(.28, .80, footprint * 22.0));
        vec2 microCell = terrain * 42.0;
        float micro = hash(floor(microCell));
        float microAngle = pow(.5 + .5 * sin(micro * 47.0 + dot(viewDir.xz, vec2(38.0, -29.0)) - time * .38), 7.0);
        float microGlint = smoothstep(.968, 1.0, micro)
          * (1.0 - smoothstep(.04, .34, length(fract(microCell) - .5)))
          * (1.0 - smoothstep(.24, .78, footprint * 42.0)) * microAngle;

        vec3 snow = mix(darkSnow, coolSnow * (1.0 - shadow), bouncedLight)
          + (groundTint - coolSnow) * lamplight * (1.0 - shadow);
        snow = snow * (1.0 + grainShade)
          + vec3(.125, .112, .096) * grainGlint * (.45 + .95 * viewSparkle) * lamplight
          + vec3(.155, .165, .195) * microGlint * (.28 + .85 * lamplight) * bouncedLight;
        vec3 haze = winterSky(viewDir.y, nightLight);
        float distanceHaze = smoothstep(23.0, 139.0, viewDistance);
        float mist = .32 * forestMist(vec2(terrain.x + time * .45, -terrain.y - time * .18)) * nightLight;
        vec3 color = mix(snow, haze, distanceHaze);
        color = mix(color, haze + vec3(.015, .021, .035), mist);
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }
    `,
  }));
  ground.name = 'Snow-covered clearing';
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -.09;
  scene.add(ground);

  // Crisp miniature gold-foil gift tags ("For 陳菓" and star seal) painted on offscreen canvases.
  function makeGiftTagTexture(withName) {
    const c = document.createElement('canvas');
    c.width = 192;
    c.height = 112;
    const ctx = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    function draw() {
      const grad = ctx.createLinearGradient(0, 0, 192, 112);
      grad.addColorStop(0, '#fff7e8');
      grad.addColorStop(1, '#ecd6b4');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 192, 112);
      ctx.strokeStyle = '#c59750';
      ctx.lineWidth = 4;
      ctx.strokeRect(10, 10, 172, 92);
      // Tiny brass eyelet on the left end of the tag.
      ctx.fillStyle = '#c59750';
      ctx.beginPath();
      ctx.arc(26, 56, 6, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#5c3c31';
      ctx.beginPath();
      ctx.arc(26, 56, 3, 0, TAU);
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (withName) {
        ctx.fillStyle = '#b48340';
        ctx.font = '600 18px "Helvetica Neue", Arial, sans-serif';
        ctx.fillText('✧  FOR  ✧', 106, 36);
        ctx.fillStyle = '#5a362c';
        ctx.font = '400 38px "Kaiti TC", "Kaiti SC", "Songti SC", serif';
        ctx.fillText('陳菓', 106, 73);
      } else {
        ctx.fillStyle = '#b48340';
        ctx.font = '400 42px Georgia, serif';
        ctx.fillText('✧', 106, 58);
      }
      tex.needsUpdate = true;
    }
    draw();
    document.fonts.ready.then(draw);
    return tex;
  }
  const namedTagMap = makeGiftTagTexture(true);
  const starTagMap = makeGiftTagTexture(false);

  const giftStyles = [
    // [wrapColor, ribbonColor, pattern (0:velvet, 1:gold pinstripe, 2:gold micro-stars, 3:holiday tartan), tag ('none'|'name'|'star')]
    [0x8b1d33, 0xf2c57c, 1, 'none'], // 0: Velvet Burgundy + Gold Pinstripes
    [0xf0e2ce, 0x8e1b32, 2, 'name'], // 1: Cream Pearl Ivory + Gold Stars + "For 陳菓" Tag
    [0x174539, 0xe8b86b, 3, 'star'], // 2: Deep Forest Emerald + Holiday Tartan + Star Tag
    [0xc99c68, 0x7c1a30, 0, 'none'], // 3: Warm Champagne Satin + Deep Ruby Ribbon
    [0x192b4c, 0xf0cc8e, 2, 'none'], // 4: Midnight Royal Navy + Gold Micro-Stars
    [0x7d1c30, 0xebc078, 3, 'none'], // 5: Crimson Velvet + Holiday Tartan
    [0xdfcbb8, 0x1b4d3e, 1, 'none'], // 6: Pearl Blush Champagne + Gold Pinstripes + Emerald Ribbon
  ];
  const giftInnerGlowMap = gradientTexture(64, [[0, '#fff8e0'], [.36, '#ffd688d8'], [.76, '#ffad4c44'], [1, '#ff9c3800']]);
  let surprise;
  function present(x, z, width, height, depth, rotation, opens = false) {
    const giftIndex = gifts.length;
    const [color, ribbonColor, pattern, tagKind] = giftStyles[giftIndex % giftStyles.length];
    const shadow = new THREE.Vector4(x, -z, Math.max(width, depth) * .74, 0);
    giftShadows.push(shadow);
    const gift = new THREE.Group();
    gift.name = 'Gift box';
    gift.position.set(x, -.065, z);
    gift.rotation.y = rotation;
    const wrapping = new THREE.MeshStandardMaterial({
      color,
      roughness: pattern === 0 ? .60 : .70,
      metalness: pattern === 0 ? .12 : .06,
      envMap: reflectionTexture,
      envMapIntensity: .42,
      alphaHash: true,
    });
    wrapping.onBeforeCompile = shader => {
      shader.vertexShader = 'varying vec3 paperPoint;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\npaperPoint = position;');
      shader.fragmentShader = `varying vec3 paperPoint;\n` + shader.fragmentShader.replace('#include <color_fragment>', `
        #include <color_fragment>
        vec3 fibers = paperPoint * vec3(43.0, 92.0, 47.0);
        float footprint = max(length(dFdx(fibers)), length(dFdy(fibers)));
        float detail = 1.0 - smoothstep(.68, 1.95, footprint);
        float grain = fract(sin(dot(floor(fibers), vec3(12.9898, 44.41, 83.3))) * 43758.5453) - .5;
        diffuseColor.rgb *= 1.0 + .10 * grain * detail;

        // Haute-couture procedural gift-wrap pattern (seamless across all faces & bevels).
        vec2 patCoord = vec2(paperPoint.x + paperPoint.z, paperPoint.y);
        vec3 foilGold = vec3(.95, .78, .44);
        if (${pattern} == 1) {
          // Fine gold-foil pinstripes.
          float stripe = abs(fract((paperPoint.x + paperPoint.z) * 10.5) - .5);
          float fw = max(fwidth((paperPoint.x + paperPoint.z) * 10.5), .015);
          float line = 1.0 - smoothstep(.045 - fw, .045 + fw, stripe);
          diffuseColor.rgb = mix(diffuseColor.rgb, foilGold, line * .52);
        } else if (${pattern} == 2) {
          // Delicate staggered gold-foil micro-stars / polka dots.
          vec2 cellUV = patCoord * 9.2;
          float row = floor(cellUV.y);
          cellUV.x += mod(row, 2.0) * .5;
          vec2 p = abs(fract(cellUV) - .5);
          float starDot = (1.0 - smoothstep(.05, .13, length(p)))
            + .65 * (1.0 - smoothstep(.018, .048, min(p.x, p.y))) * (1.0 - smoothstep(.08, .20, length(p)));
          diffuseColor.rgb = mix(diffuseColor.rgb, foilGold, clamp(starDot, 0.0, 1.0) * .62);
        } else if (${pattern} == 3) {
          // Subtle festive tartan weave with hairline gold cross-threads.
          float gx = abs(fract(patCoord.x * 5.2) - .5);
          float gy = abs(fract(patCoord.y * 5.2) - .5);
          float band = max(1.0 - smoothstep(.14, .18, gx), 1.0 - smoothstep(.14, .18, gy));
          diffuseColor.rgb *= mix(1.0, .74, band * .55);
          float hairX = 1.0 - smoothstep(.018, .038, abs(gx - .26));
          float hairY = 1.0 - smoothstep(.018, .038, abs(gy - .26));
          diffuseColor.rgb = mix(diffuseColor.rgb, foilGold, max(hairX, hairY) * .36);
        }
      `);
    };
    const ribbon = new THREE.MeshStandardMaterial({
      color: ribbonColor, roughness: .28, metalness: .42, envMap: reflectionTexture, envMapIntensity: .95,
      emissive: 0xffd7a3, emissiveIntensity: 0, side: THREE.DoubleSide, alphaHash: true,
    });
    ribbon.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', `
        #include <emissivemap_fragment>
        vec3 silkEye = normalize(vViewPosition);
        float silkRim = pow(1.0 - max(abs(dot(normal, silkEye)), 0.0), 2.3);
        float silkBand = pow(max(0.0, 1.0 - abs(dot(normal, normalize(silkEye + vec3(.24, .54, .20))))), 3.4);
        totalEmissiveRadiance += diffuseColor.rgb * (.13 * silkRim + .11 * silkBand);
      `);
    };
    function box(w, h, d, y, bevel, material) {
      const x = w / 2 - bevel;
      const z = d / 2 - bevel;
      const thickness = h - 2 * bevel;
      const outline = new THREE.Shape();
      outline.moveTo(-x, -z);
      outline.lineTo(x, -z);
      outline.lineTo(x, z);
      outline.lineTo(-x, z);
      outline.closePath();
      const geometry = new THREE.ExtrudeGeometry(outline, {
        depth: thickness, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3,
      });
      geometry.rotateX(-Math.PI / 2);
      geometry.translate(0, -thickness / 2, 0);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.y = y;
      gift.add(mesh);
      return mesh;
    }
    const lidHeight = height * .133;
    const lidBevel = Math.min(.014, lidHeight * .21);
    const lidY = height * .94;
    const lowerHeight = lidY - lidHeight / 2;
    const inset = Math.min(.023, height * .055);
    if (opens) {
      // The bottom stays hollow when the gift lid lifts.
      const paperWall = .024;
      const wallHeight = lowerHeight;
      const tray = box(width, .044, depth, .022, .007, wrapping);
      for (const side of [-1, 1]) {
        const front = box(width, wallHeight, paperWall, wallHeight / 2, .005, wrapping);
        front.position.z = side * (depth - paperWall) / 2;
        const flank = box(paperWall, wallHeight, depth - 2 * paperWall, wallHeight / 2, .005, wrapping);
        flank.position.x = side * (width - paperWall) / 2;
      }
      tray.name = 'Gift tray';
    } else {
      box(width, lowerHeight, depth, lowerHeight / 2, inset, wrapping);
    }
    const lid = box(width * 1.031, lidHeight, depth * 1.031, lidY, lidBevel, wrapping);
    const strapY = lowerHeight / 2;
    box(width * .14, lowerHeight, depth * 1.044, strapY, .006, ribbon);
    box(width * 1.044, lowerHeight, depth * .16, strapY, .006, ribbon);
    const lidParts = [
      lid,
      box(width * .14, lidHeight * 1.07, depth * 1.044, lidY, .004, ribbon),
      box(width * 1.044, lidHeight * 1.07, depth * .16, lidY, .004, ribbon),
    ];

    // Warm golden inner glow & upward starlight aura revealed whenever this gift box opens.
    const innerGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(width * .88, depth * .88),
      new THREE.MeshBasicMaterial({
        map: giftInnerGlowMap, transparent: true, opacity: 0,
        depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
      })
    );
    innerGlow.rotation.x = -Math.PI / 2;
    innerGlow.position.y = lowerHeight + .004;
    innerGlow.visible = false;
    gift.add(innerGlow);
    const openBeam = new THREE.Sprite(new THREE.SpriteMaterial({
      map: giftInnerGlowMap, transparent: true, opacity: 0,
      depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    }));
    openBeam.position.set(0, lowerHeight + height * .36, 0);
    openBeam.scale.set(width * 1.25, height * 1.55, 1);
    openBeam.visible = false;
    gift.add(openBeam);

    // Helper to sweep a silky ribbon strip along any 3D Bezier curve.
    function makeRibbonStrip(curve, widthScale, twistAmount, yaw = 0) {
      const positions = [], indices = [];
      const segmentCount = 24;
      const center = new THREE.Vector3();
      const tangent = new THREE.Vector3();
      const across = new THREE.Vector3();
      for (let step = 0; step <= segmentCount; step++) {
        const t = step / segmentCount;
        curve.getPoint(t, center);
        curve.getTangent(t, tangent);
        across.set(0, 0, 1).addScaledVector(tangent, -tangent.z);
        if (across.lengthSq() < 1e-4) across.set(1, 0, 0);
        across.normalize();
        const twist = twistAmount * (.46 * Math.cos(Math.PI * t) + .22 * Math.sin(TAU * t));
        const halfWidth = width * widthScale * (.38 + .82 * Math.sin(Math.PI * t));
        across.applyAxisAngle(tangent, twist).multiplyScalar(halfWidth);
        positions.push(center.x - across.x, center.y - across.y, center.z - across.z,
          center.x + across.x, center.y + across.y, center.z + across.z);
        if (step > 0) {
          const i = step * 2;
          indices.push(i - 2, i - 1, i, i - 1, i + 1, i);
        }
      }
      const geom = new THREE.BufferGeometry();
      geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geom.setIndex(indices);
      geom.computeVertexNormals();
      const mesh = new THREE.Mesh(geom, ribbon);
      mesh.rotation.y = yaw;
      gift.add(mesh);
      return mesh;
    }

    // Sculptural 4-loop silk boutique bow + 2 gently curling ribbon tails.
    const bowLoops = [];
    const knotY = height * 1.037;
    const span = Math.min(width, depth);
    // Primary pair of wide silk loops.
    for (const side of [-1, 1]) {
      const mainLoop = new THREE.CubicBezierCurve3(
        new THREE.Vector3(side * span * .02, knotY, -.012),
        new THREE.Vector3(side * span * .54, height + span * .34, -.045),
        new THREE.Vector3(side * span * .44, height + span * .02, .068),
        new THREE.Vector3(side * span * .025, knotY - .007, .024)
      );
      const fold = makeRibbonStrip(mainLoop, .042, side, 0);
      bowLoops.push(fold);
      lidParts.push(fold);
    }
    // Secondary diagonal pair of lofted silk loops for full 4-petal bouquet volume.
    for (const side of [-1, 1]) {
      const innerLoop = new THREE.CubicBezierCurve3(
        new THREE.Vector3(side * span * .018, knotY + .004, -.010),
        new THREE.Vector3(side * span * .40, height + span * .38, -.035),
        new THREE.Vector3(side * span * .34, height + span * .06, .052),
        new THREE.Vector3(side * span * .02, knotY - .004, .020)
      );
      const fold = makeRibbonStrip(innerLoop, .034, -side * .85, side * .64);
      lidParts.push(fold);
    }
    // Two gracefully draped curling ribbon tails flowing across the lid.
    for (const side of [-1, 1]) {
      const tailCurve = new THREE.CubicBezierCurve3(
        new THREE.Vector3(side * span * .02, knotY - .004, .016),
        new THREE.Vector3(side * span * .18, knotY + span * .045, depth * .20),
        new THREE.Vector3(side * span * .28, lidY + lidHeight * .54, depth * .36),
        new THREE.Vector3(side * span * .35, lidY + lidHeight * .52, depth * .46)
      );
      const tailMesh = makeRibbonStrip(tailCurve, .028, side * .45, side * .18);
      lidParts.push(tailMesh);
    }

    const knot = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), ribbon);
    knot.scale.set(span * .068, span * .038, span * .054);
    knot.position.set(0, knotY + .004, .004);
    knot.rotation.z = rotation * .65;
    gift.add(knot);

    // Optional miniature cream & gold-foil gift tag ("For 陳菓" / star seal) tied to the bow.
    let tagMaterial = null;
    if (tagKind !== 'none') {
      const tagMap = tagKind === 'name' ? namedTagMap : starTagMap;
      tagMaterial = new THREE.MeshStandardMaterial({
        map: tagMap, roughness: .58, metalness: .08, side: THREE.DoubleSide, alphaHash: true,
      });
      const tagW = Math.max(.17, span * .34);
      const tagH = tagW * (112 / 192);
      const tagMesh = new THREE.Mesh(new THREE.PlaneGeometry(tagW, tagH), tagMaterial);
      const tagY = lidY + lidHeight * .5 + .009;
      tagMesh.position.set(width * .18, tagY, depth * .24);
      tagMesh.rotation.set(-Math.PI / 2 + .06, -.36, .08);
      gift.add(tagMesh);
      lidParts.push(tagMesh);
      // Tiny gold string tying the tag to the center bow knot.
      const stringGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, knotY, .01),
        new THREE.Vector3(width * .11, tagY + .005, depth * .21),
      ]);
      const tagString = new THREE.Line(stringGeo, new THREE.LineBasicMaterial({color: 0xd9b066}));
      gift.add(tagString);
      lidParts.push(tagString);
    }

    const corners = [];
    const lidTop = lidY + lidHeight / 2 + .002;
    for (const side of [-1, 1]) {
      for (const end of [-1, 1]) {
        const cornerX = side * (width * .5155 - lidBevel);
        const cornerZ = end * (depth * .5155 - lidBevel);
        corners.push(cornerX, lidTop, cornerZ, cornerX * .73, lidTop, cornerZ,
          cornerX, lidTop, cornerZ, cornerX, lidTop, cornerZ * .70);
      }
    }
    const cornerGeometry = new THREE.BufferGeometry();
    cornerGeometry.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3));
    const glint = new THREE.LineSegments(cornerGeometry, new THREE.LineBasicMaterial({
      color: 0xffe2b2, transparent: true, opacity: 0, depthWrite: false, toneMapped: false,
    }));
    gift.add(glint);

    // Give every gift box a hinged lid so tapping any floating present physically opens it to release its whisper note.
    const hinge = new THREE.Group();
    hinge.name = opens ? 'Surprise gift lid' : 'Gift lid';
    hinge.position.set(0, lidY, -depth * .51);
    gift.add(hinge);
    for (const piece of [...lidParts, knot, glint]) {
      piece.position.sub(hinge.position);
      hinge.add(piece);
    }
    if (opens) {
      surprise = {gift, hinge, bowLoops, height};
      gift.name = 'Surprise gift';
    }
    const orbitSpecs = [
      {angle: 2.45, hFrac: .17, pad: .48, tiltX: .20, tiltZ: -.22, spin: .24},
      {angle: 1.55, hFrac: .52, pad: .46, tiltX: -.22, tiltZ: .18, spin: -.30},
      {angle: .68,  hFrac: .11, pad: .52, tiltX: .17, tiltZ: .20, spin: .19},
      {angle: -.22, hFrac: .41, pad: .48, tiltX: -.19, tiltZ: -.23, spin: .28},
      {angle: -2.05, hFrac: .25, pad: .50, tiltX: .23, tiltZ: -.17, spin: -.22},
      {angle: -2.96, hFrac: .33, pad: .48, tiltX: -.18, tiltZ: .22, spin: .26},
      {angle: -1.12, hFrac: .63, pad: .44, tiltX: .24, tiltZ: .19, spin: -.34},
    ];
    const spec = orbitSpecs[giftIndex] || orbitSpecs[0];
    gifts.push({
      gift, hinge, bowLoops, innerGlow, openBeam, wrapping, ribbon, tagMaterial, glint, shadow,
      baseX: x, baseY: -.065, baseZ: z, baseRotY: rotation, baseShadowR: shadow.z,
      orbitAngle: spec.angle, hFrac: spec.hFrac, orbitPad: spec.pad,
      floatX: x, floatY: 1.5, floatZ: z,
      tiltX: spec.tiltX, tiltZ: spec.tiltZ, spinSpeed: spec.spin,
      spinAngle: 0, popAge: -1, hoverGlow: 0,
      bobPhase: giftIndex * 1.73,
      width, height, depth,
      dropHeight: 1.35 + .38 * (giftIndex % 3),
      arrival: 1.55 + giftIndex * .26,
    });
    giftGroup.add(gift);
  }
  present(-1.26, 1.19, .83, .51, .60, -.23);
  present(-.65, 1.84, .51, .32, .48, .29, true);
  present(.89, 1.58, .98, .63, .72, .22);
  present(1.58, .93, .51, .36, .48, -.42);
  present(.07, .77, .71, .50, .61, -.31);
  present(-1.87, .44, .61, .42, .54, .11);
  present(1.72, .21, .49, .29, .44, .57);

  // Snow occupies a volume around the tree. A six-armed crystal is drawn once.
  const snowTexture = document.createElement('canvas');
  snowTexture.width = snowTexture.height = 96;
  const snowBrush = snowTexture.getContext('2d');
  snowBrush.translate(48, 48);
  snowBrush.strokeStyle = '#f3f4ff';
  snowBrush.lineWidth = 2.65;
  snowBrush.lineCap = 'round';
  snowBrush.shadowBlur = 5;
  snowBrush.shadowColor = '#dfdcfb';
  for (let arm = 0; arm < 6; arm++) {
    snowBrush.rotate(TAU / 6);
    snowBrush.beginPath();
    snowBrush.moveTo(0, 0);
    snowBrush.lineTo(0, -39);
    for (const distance of [18, 29]) {
      snowBrush.moveTo(-8, -distance - 7);
      snowBrush.lineTo(0, -distance);
      snowBrush.lineTo(8, -distance - 7);
    }
    snowBrush.stroke();
  }

  const snowCount = 1075;
  const snowPositions = new Float32Array(snowCount * 3);
  const snowSizes = new Float32Array(snowCount);
  const snowPhases = new Float32Array(snowCount);
  const snowSpeeds = new Float32Array(snowCount);
  const snowCrystals = new Float32Array(snowCount);
  for (let i = 0; i < snowCount; i++) {
    snowPositions.set([(random() - .5) * 30, random() * 14 - .16, (random() - .5) * 27], i * 3);
    const crystal = random() < .028;
    const size = random();
    snowSizes[i] = crystal ? .104 + .13 * size : .023 + .077 * Math.pow(size, 1.28);
    snowCrystals[i] = Number(crystal);
    snowPhases[i] = random() * TAU;
    snowSpeeds[i] = .115 + random() * .24;
  }
  const snowGeometry = new THREE.BufferGeometry();
  snowGeometry.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
  snowGeometry.setAttribute('diameter', new THREE.BufferAttribute(snowSizes, 1));
  snowGeometry.setAttribute('phase', new THREE.BufferAttribute(snowPhases, 1));
  snowGeometry.setAttribute('speed', new THREE.BufferAttribute(snowSpeeds, 1));
  snowGeometry.setAttribute('crystalDetail', new THREE.BufferAttribute(snowCrystals, 1));
  const snowUniforms = {time: {value: 0}, focalPixels: {value: 1}, crystal: {value: new THREE.CanvasTexture(snowTexture)},
    brightness: {value: 0}, focusDistance: {value: 15}, treeWarmth: {value: 0},
    flurry: {value: 0}, flurrySpin: {value: 0},
    warmTint: {value: new THREE.Color().setRGB(1.0, .89, .70)}};
  const snowMaterial = new THREE.ShaderMaterial({
    uniforms: snowUniforms, transparent: true, depthWrite: false,
    vertexShader: `
      uniform float time, focalPixels, brightness, focusDistance, treeWarmth, flurry, flurrySpin;
      attribute float diameter, phase, speed, crystalDetail;
      varying float spin, strength, softness, crystalShape, warmGlow;
      void main() {
        vec3 point = position;
        float fallRate = speed + flurry * .28;
        point.y = mod(point.y + .16 - time * speed - flurrySpin * .35, 14.0) - .16;
        float breeze = .38 * sin(time * .25 + point.y * .21);
        point.x += breeze + sin(time * .37 + phase + point.y * .39) * (.16 + speed * .42);
        point.z += .17 * cos(time * .28 + phase + point.y * .24);
        // Crystal snow-globe golden vortex swirl when triggered via Space / triple-tap snow / phone shake.
        float vortex = flurrySpin * (.55 + .45 * speed);
        mat2 swirlM = mat2(cos(vortex), -sin(vortex), sin(vortex), cos(vortex));
        point.xz = swirlM * point.xz;
        point.x += flurry * .95 * sin(time * 2.4 + phase + point.y * .65);
        point.z += flurry * .95 * cos(time * 2.1 + phase * 1.3 + point.y * .55);
        point.y += flurry * .42 * sin(time * 2.8 + phase);
        vec4 eye = modelViewMatrix * vec4(point, 1.0);
        float size = clamp(focalPixels * diameter * (1.0 + .22 * flurry) / max(.5, -eye.z), 1.05, 36.0);
        gl_PointSize = size;
        spin = phase + time * (.065 + speed * .16) + flurrySpin * 1.4;
        crystalShape = crystalDetail * smoothstep(6.5, 12.0, size);
        float depthRatio = -eye.z / focusDistance;
        softness = max(1.0 - smoothstep(.36, .83, depthRatio), .82 * smoothstep(1.12, 1.82, depthRatio));
        // Snowflakes drifting close to the luminous Christmas tree (or caught in snow-globe flurry) catch warm champagne glow.
        vec3 toTree = vec3(point.x, (point.y - 4.1) * .54, point.z);
        warmGlow = clamp(exp(-dot(toTree, toTree) * .058) * treeWarmth + flurry * .88, 0.0, 1.0);
        strength = (.35 + .29 * sin(phase * 3.0)) * smoothstep(.55, 1.7, -eye.z)
          * (1.0 - smoothstep(1.48, 2.1, depthRatio)) * brightness * (1.0 + .24 * warmGlow + .48 * flurry);
        strength *= smoothstep(-.16, .28, point.y) * (1.0 - smoothstep(13.2, 13.84, point.y));
        gl_Position = projectionMatrix * eye;
      }
    `,
    fragmentShader: `
      uniform sampler2D crystal;
      uniform vec3 warmTint;
      varying float spin, strength, softness, crystalShape, warmGlow;
      void main() {
        vec2 p = gl_PointCoord - .5;
        float radius = length(p) * 2.0;
        vec2 q = mat2(cos(spin), -sin(spin), sin(spin), cos(spin)) * p + .5;
        float shape = texture2D(crystal, q).a;
        float dotAlpha = exp(-2.2 * radius * radius) * (1.0 - smoothstep(.44, 1.0, radius));
        float bokeh = exp(-2.9 * radius * radius) * (1.0 - smoothstep(.62, 1.0, radius)) * .50;
        float flake = mix(dotAlpha, .83 * shape, crystalShape);
        vec3 snowTint = mix(vec3(.86, .89, 1.0), warmTint, warmGlow * .82);
        gl_FragColor = vec4(snowTint, strength * mix(flake, bokeh, softness));
      }
    `,
  });
  const snowfall = new THREE.Points(snowGeometry, snowMaterial);
  snowfall.frustumCulled = false;
  snowfall.renderOrder = 5;
  scene.add(snowfall);

  const treeSettled = 4.9;
  const climbLightsAt = wind.midClimbTime;
  const travelTime = 3.66;
  const warmup = .22;
  const strandEnd = climbLightsAt + travelTime + warmup;
  const starSettled = strandEnd + .63;
  const englishStart = starSettled + .19;
  const nameStart = englishStart + 1.49;
  const openingDuration = nameStart + 1.22;
  const auroraFlightDuration = 1.56;
  const auroraUnfoldsAt = starSettled + auroraFlightDuration;
  const {clamp, lerp, smoothstep} = THREE.MathUtils;
  const lettering = createGreetingInk();
  const unlitGlass = new THREE.Color(0x100b16);
  const ember = new THREE.Color(0xff8a36);
  const bulbColor = new THREE.Color();
  let openingTime = motion.matches ? openingDuration : -wind.leadIn;
  function lightTree() {
    const moonlight = .68 * smoothstep(openingTime, .65, treeSettled);
    const strandLight = .32 * smoothstep(openingTime, climbLightsAt, starSettled + .19);
    const room = moonlight + strandLight;
    renderer.toneMappingExposure = lerp(.018, 1.04, room);
    nightLight.value = room;
    snowUniforms.brightness.value = lerp(.014, .96, room);
    card.style.setProperty('--frame-light', String(smoothstep(openingTime, 3.0, 5.73)));
    card.style.setProperty('--greeting-light', String(smoothstep(openingTime, starSettled - .16, englishStart + .42)));
    card.style.setProperty('--note-light', String(smoothstep(openingTime, nameStart - .43, nameStart + .46)));
    crownUniforms.opening.value = openingTime;
    branches.visible = openingTime < treeSettled;
    crestDust.visible = openingTime > .53 && openingTime < 4.31;

    // Gifts glide gently inward from the snowy winter air (clear of the branches) and nest softly into the powder snow.
    let anySnowPuff = false;
    for (let i = 0; i < gifts.length; i++) {
      const entry = gifts[i];
      const {gift, bowLoops, wrapping, ribbon, tagMaterial, glint, shadow, arrival} = entry;
      const since = openingTime - arrival;
      const t = clamp(since / 1.55, 0, 1);
      const afterLand = openingTime - (arrival + 1.55);
      const appear = smoothstep(t, 0, .28);
      gift.visible = t > 0;
      if (t <= 0) {
        shadow.w = 0;
        bowLoops[0].rotation.z = bowLoops[1].rotation.z = 0;
        if (starShowPhase === 'idle') {
          for (let k = 0; k < snowPuffsPerGift; k++) puffAlphas.setX(i * snowPuffsPerGift + k, 0);
        }
        continue;
      }
      // Smooth wind-borne float into a gentle cushioned settle (no sudden start or crane-like stall).
      const sCurve = t * t * (3 - 2 * t);
      const ease = sCurve * .58 + (1 - Math.pow(1 - t, 2.1)) * .42;
      const air = 1 - ease;
      const cushion = (afterLand > 0 && afterLand < .48)
        ? -Math.sin(clamp(afterLand / .46, 0, 1) * Math.PI) * Math.exp(-3.8 * afterLand) * .014
        : 0;
      const bowFlutter = (afterLand > 0 && afterLand < .70)
        ? Math.sin(afterLand * 17) * Math.exp(-6.2 * afterLand) * .065
        : 0;
      bowLoops[0].rotation.z = bowFlutter;
      bowLoops[1].rotation.z = -bowFlutter;

      const sway = .14 * air * Math.sin(t * 3.4 + entry.bobPhase);
      const outDrift = 1 + .30 * air;
      const gx = entry.baseX * outDrift + sway;
      const gy = entry.baseY + entry.dropHeight * air + cushion;
      const gz = entry.baseZ * outDrift + .08 * air * Math.cos(t * 3.0 + entry.bobPhase);
      gift.position.set(gx, gy, gz);
      gift.rotation.set(
        entry.tiltX * .85 * air,
        entry.baseRotY + (entry.spinSpeed > 0 ? -.42 : .42) * air,
        entry.tiltZ * .85 * air
      );
      shadow.x = gx;
      shadow.y = -gz;
      shadow.z = entry.baseShadowR * (1 + .65 * air);
      shadow.w = appear * (.14 + .86 * ease);

      glint.visible = false;
      glint.material.opacity = 0;
      ribbon.emissiveIntensity = 0;

      // Smooth alphaHash dissolve matches the evergreen tree with zero depth-write pop in mid-air.
      wrapping.opacity = ribbon.opacity = appear;
      if (tagMaterial) tagMaterial.opacity = appear;

      // Ultra-soft wispy powder-snow mist brushing gently off the snow surface as each gift box settles.
      if (starShowPhase === 'idle' && afterLand >= -.08 && afterLand < .68) {
        anySnowPuff = true;
        const p = clamp((afterLand + .08) / .76, 0, 1);
        const pEase = 1 - Math.pow(1 - p, 2.0);
        const pFade = smoothstep(p, 0, .20) * (1 - smoothstep(p, .32, 1));
        const halfW = entry.width * .46;
        const halfD = entry.depth * .46;
        const cosR = Math.cos(entry.baseRotY);
        const sinR = Math.sin(entry.baseRotY);
        for (let k = 0; k < snowPuffsPerGift; k++) {
          const idx = i * snowPuffsPerGift + k;
          const s1 = ((k * 37 + i * 19 + 7) % 29) / 29;
          const s2 = ((k * 53 + i * 11 + 3) % 31) / 31;
          const ang = s1 * TAU + entry.bobPhase + k * .42;
          const ca = Math.cos(ang);
          const sa = Math.sin(ang);
          const edgeX = ca * halfW * (.75 + .45 * s2);
          const edgeZ = sa * halfD * (.75 + .45 * s2);
          const spread = (.10 + .34 * s2) * pEase;
          const lx = edgeX + ca * spread;
          const lz = edgeZ + sa * spread;
          const wx = entry.baseX + lx * cosR + lz * sinR;
          const wz = entry.baseZ - lx * sinR + lz * cosR;
          const wy = -.055 + (.03 + .09 * s1) * Math.sin(p * Math.PI * .85);
          puffPositions.setXYZ(idx, wx, wy, wz);
          puffAlphas.setX(idx, pFade * (.065 + .075 * s2));
          puffSizes.setX(idx, (.26 + .24 * s1) * (.70 + .65 * pEase));
        }
      } else if (starShowPhase === 'idle') {
        for (let k = 0; k < snowPuffsPerGift; k++) puffAlphas.setX(i * snowPuffsPerGift + k, 0);
      }
    }
    if (starShowPhase === 'idle') {
      giftFloatDust.visible = false;
      landingSnow.visible = anySnowPuff;
      if (anySnowPuff) {
        puffPositions.needsUpdate = puffAlphas.needsUpdate = puffSizes.needsUpdate = true;
      }
    }

    const wireTime = Math.max(0, openingTime - climbLightsAt);
    const pathProgress = clamp(wireTime / travelTime, 0, 1);
    groundLight.value = pathProgress;
    snowUniforms.treeWarmth.value = .72 * pathProgress;
    ribbonUniforms.front.value = pathProgress * 1.012;
    ribbonUniforms.tail.value = smoothstep(openingTime, climbLightsAt, climbLightsAt + .17)
      * (1 - .68 * smoothstep(openingTime, strandEnd + .19, starSettled + .67));
    wireMaterial.opacity = .075 * room;

    let nextBulb = 0;
    glows.forEach(({distance, tint, position}, i) => {
      const arrival = travelTime * distance / wireLength;
      const heat = smoothstep(wireTime, arrival, arrival + warmup);
      filament.setX(i, heat);
      if (distance <= pathProgress * wireLength) nextBulb = i;
      bulbColor.lerpColors(unlitGlass, ember, heat).lerp(tint, heat * heat);
      bulbs.setColorAt(i, bulbColor);
      const bulbScale = Math.max(.001, heat);
      bulbs.setMatrixAt(i, bulbMatrix.makeScale(bulbScale, bulbScale, bulbScale).setPosition(position));
    });
    bulbs.instanceColor.needsUpdate = true;
    bulbs.instanceMatrix.needsUpdate = true;
    filament.needsUpdate = true;
    for (const {light, index} of reflectedLights) light.intensity = .22 * filament.getX(index);

    const lead = glows[nextBulb];
    const following = glows[Math.min(nextBulb + 1, glows.length - 1)];
    const between = following.distance === lead.distance ? 0
      : clamp((pathProgress * wireLength - lead.distance) / (following.distance - lead.distance), 0, 1);
    travellingReflection.position.copy(lead.position).lerp(following.position, between);
    const head = smoothstep(openingTime, climbLightsAt, climbLightsAt + .22)
      * (1 - smoothstep(openingTime, strandEnd - .06, strandEnd + .28));
    travellingReflection.intensity = .55 * head;
    crownUniforms.lightHeight.value = travellingReflection.position.y;
    ribbonTip.position.copy(travellingReflection.position);
    ribbonTip.material.opacity = .87 * head;

    // The hook follows the foliage reveal; the globe lights from within after the wire reaches it.
    for (const {index, ornament, material, capGold, cord, twigArrival, distance, glow} of ornaments) {
      const revealed = smoothstep(openingTime, twigArrival + .24, twigArrival + branchReveal.duration + .08);
      ornament.visible = revealed > 0;
      material.opacity = revealed;
      capGold.opacity = revealed;
      cord.material.opacity = .59 * revealed;

      const wireArrival = climbLightsAt + travelTime * distance / wireLength;
      const arrival = Math.max(wireArrival, twigArrival + .58);
      const lit = smoothstep(openingTime, arrival, arrival + .58);
      material.envMapIntensity = .30 + .31 * room;
      material.emissiveIntensity = glow * lit;
      glowLevels.setX(index, revealed * lit);
    }
    glowLevels.needsUpdate = true;

    const starHeat = smoothstep(openingTime, strandEnd - .10, starSettled);
    const trace = (openingTime - starSettled) / auroraFlightDuration;
    skyUniforms.auroraTrace.value = trace;
    auroraTrail.visible = trace > 0 && trace < 1.61;
    skyUniforms.aurora.value = clamp((openingTime - auroraUnfoldsAt) / (openingDuration - auroraUnfoldsAt), 0, 1);
    const goldSurface = smoothstep(starHeat, .43, .94);
    starUniforms.heat.value = starHeat;
    starMaterial.opacity = goldSurface;
    starMaterial.color.lerpColors(brass, litGold, starHeat);
    starMaterial.emissiveIntensity = 1.14 * starHeat;
    starEdge.material.opacity = .72 * goldSurface;
    starHalo.material.opacity = .93 * smoothstep(starHeat, .26, 1);
    starHalo.scale.setScalar(2.18 + 1.10 * starHeat);
    starLight.intensity = .55 * starHeat;

    lettering.english.draw(clamp((openingTime - englishStart) / (nameStart - englishStart), 0, 1));
    lettering.name.draw(clamp((openingTime - nameStart) / (openingDuration - nameStart), 0, 1));
  }

  const inkDust = document.createElement('canvas');
  inkDust.className = 'ink-dust';
  inkDust.setAttribute('aria-hidden', 'true');
  card.insertBefore(inkDust, greeting);
  const inkCtx = inkDust.getContext('2d');
  // Pre-rendered radial glow orb eliminates expensive per-particle CPU shadowBlur during flight & flip.
  const dustOrb = document.createElement('canvas');
  dustOrb.width = dustOrb.height = 32;
  const orbCtx = dustOrb.getContext('2d');
  const orbGrad = orbCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
  orbGrad.addColorStop(0, 'rgba(255, 245, 212, 1)');
  orbGrad.addColorStop(.28, 'rgba(255, 214, 138, .82)');
  orbGrad.addColorStop(.62, 'rgba(255, 186, 98, .26)');
  orbGrad.addColorStop(1, 'rgba(255, 180, 90, 0)');
  orbCtx.fillStyle = orbGrad;
  orbCtx.fillRect(0, 0, 32, 32);
  const starScreen = new THREE.Vector3();
  const giftOriginVec = new THREE.Vector3();
  const wishBursts = [];
  const ornamentSparks = [];
  let whisperTrail = null;
  let dustDrawn = false;
  function drawStarDust(delta = 0) {
    const flight = (openingTime - (starSettled - .27)) / .85;
    const hasOpeningDust = flight > 0 && flight < 1.3;
    if (whisperTrail) {
      if (!paused) whisperTrail.age += delta;
      if (whisperTrail.age >= 1.25) whisperTrail = null;
    }
    for (let i = wishBursts.length - 1; i >= 0; i--) {
      if (!paused) wishBursts[i].age += delta;
      if (wishBursts[i].age >= .46) wishBursts.splice(i, 1);
    }
    for (let i = ornamentSparks.length - 1; i >= 0; i--) {
      const s = ornamentSparks[i];
      if (!paused) {
        s.age += delta;
        s.x += s.vx * delta;
        s.y += s.vy * delta;
        s.vx *= Math.exp(-2.4 * delta);
        s.vy = s.vy * Math.exp(-2.0 * delta) - 10 * delta;
      }
      if (s.age >= s.life) ornamentSparks.splice(i, 1);
    }
    const hasWhisperDust = Boolean(whisperTrail && whisperTrail.age >= .10);
    const hasWishBursts = wishBursts.length > 0;
    const hasOrnamentSparks = ornamentSparks.length > 0;
    if (!hasOpeningDust && !hasWhisperDust && !hasWishBursts && !hasOrnamentSparks) {
      if (dustDrawn) inkCtx.clearRect(0, 0, viewportWidth, viewportHeight);
      dustDrawn = false;
      return;
    }
    inkCtx.clearRect(0, 0, viewportWidth, viewportHeight);
    dustDrawn = true;
    if (hasOpeningDust) {
      starScreen.copy(star.position).project(camera);
      const fromX = (starScreen.x * .5 + .5) * viewportWidth;
      const fromY = (.5 - starScreen.y * .5) * viewportHeight;
      const label = headline.getBoundingClientRect();
      const bounds = card.getBoundingClientRect();
      const toX = label.left - bounds.left + label.width * .05;
      const toY = label.top - bounds.top + label.height * .67;
      for (let dot = 0; dot < 29; dot++) {
        const t = clamp(flight - dot * .011, 0, 1);
        const fade = smoothstep(t, 0, .13) * (1 - smoothstep(t, .82, 1));
        if (fade <= .005) continue;
        const bend = Math.sin(Math.PI * t);
        const x = lerp(fromX, toX, t) + bend * Math.cos(dot * 1.98) * (5 + dot * .32);
        const y = lerp(fromY, toY, t) - bend * (34 + dot * 1.2) + bend * Math.sin(dot * 2.33) * 12;
        const r = (2.45 - dot * .052) * 3.4;
        inkCtx.globalAlpha = fade * (.48 + .46 * (1 - dot / 29));
        inkCtx.drawImage(dustOrb, x - r, y - r, 2 * r, 2 * r);
      }
    }
    if (hasWhisperDust) {
      const progress = (whisperTrail.age - .10) / .86;
      const {fromX, fromY, toX, toY} = whisperTrail;
      for (let dot = 0; dot < 26; dot++) {
        const t = clamp(progress - dot * .012, 0, 1);
        if (t <= 0 || t >= 1) continue;
        const fade = smoothstep(t, 0, .14) * (1 - smoothstep(t, .78, 1));
        if (fade <= .005) continue;
        const arc = Math.sin(Math.PI * t);
        const x = lerp(fromX, toX, t) + arc * Math.cos(dot * 2.17) * (8 + dot * .42);
        const y = lerp(fromY, toY, t) - arc * (26 + dot * .85) + arc * Math.sin(dot * 1.83) * 10;
        const r = (2.55 - dot * .060) * 3.4;
        inkCtx.globalAlpha = fade * (.50 + .46 * (1 - dot / 26));
        inkCtx.drawImage(dustOrb, x - r, y - r, 2 * r, 2 * r);
      }
    }
    if (hasWishBursts) {
      // Delicate 4-point golden cross-star blooming right where the user double-tapped to launch a wishing meteor.
      for (const burst of wishBursts) {
        const p = clamp(burst.age / .44, 0, 1);
        const fade = smoothstep(p, 0, .16) * (1 - smoothstep(p, .34, 1));
        if (fade <= .005) continue;
        const ease = 1 - Math.pow(1 - p, 2.5);
        const arm = 6 + 22 * ease;
        const orbR = 9 + 11 * ease;
        inkCtx.save();
        inkCtx.translate(burst.x, burst.y);
        inkCtx.globalAlpha = fade * .92;
        inkCtx.drawImage(dustOrb, -orbR, -orbR, 2 * orbR, 2 * orbR);
        inkCtx.strokeStyle = 'rgba(255, 244, 214, .95)';
        inkCtx.lineCap = 'round';
        inkCtx.lineWidth = 1.35 * (1 - .35 * p);
        inkCtx.globalAlpha = fade * .88;
        inkCtx.beginPath();
        inkCtx.moveTo(-arm, 0);
        inkCtx.lineTo(arm, 0);
        inkCtx.moveTo(0, -arm);
        inkCtx.lineTo(0, arm);
        inkCtx.stroke();
        const diag = arm * .46;
        inkCtx.lineWidth = .9;
        inkCtx.globalAlpha = fade * .48;
        inkCtx.beginPath();
        inkCtx.moveTo(-diag, -diag);
        inkCtx.lineTo(diag, diag);
        inkCtx.moveTo(-diag, diag);
        inkCtx.lineTo(diag, -diag);
        inkCtx.stroke();
        inkCtx.restore();
      }
    }
    if (hasOrnamentSparks) {
      for (const s of ornamentSparks) {
        const p = clamp(s.age / s.life, 0, 1);
        const fade = smoothstep(p, 0, .14) * (1 - smoothstep(p, .45, 1));
        if (fade <= .005) continue;
        const twinkle = .72 + .28 * Math.sin(s.age * 16 + s.phase);
        const r = s.size * (1 - .32 * p);
        inkCtx.globalAlpha = fade * twinkle * .92;
        inkCtx.drawImage(dustOrb, s.x - r, s.y - r, 2 * r, 2 * r);
      }
    }
    inkCtx.globalAlpha = 1;
  }

  const raycaster = new THREE.Raycaster();
  const screenPoint = new THREE.Vector2();
  const projected = new THREE.Vector3();
  const worldPoint = new THREE.Vector3();
  const pivot = new THREE.Vector3();
  const glowPositions = globeHalos.getAttribute('position');
  const sockets = new Map(ornaments.map(entry => [entry.ornament.children[0], entry]));
  const giftTargets = new Set(gifts.map(entry => entry.gift));
  const tapTargets = [...sockets.keys(), ...giftTargets];
  const activeLights = new Set();
  const touchLight = new THREE.PointLight(0xffc38c, 0, 1.30);
  scene.add(touchLight);
  let latestLight;

  const paper = document.createElement('canvas');
  paper.width = 300;
  paper.height = 384;
  const paperContext = paper.getContext('2d');
  const paperMap = new THREE.CanvasTexture(paper);
  paperMap.colorSpace = THREE.SRGBColorSpace;
  function paintLetter() {
    const tint = paperContext.createLinearGradient(0, 0, 300, 384);
    tint.addColorStop(0, '#fff2dc');
    tint.addColorStop(1, '#e8ca9c');
    paperContext.fillStyle = tint;
    paperContext.fillRect(0, 0, 300, 384);
    paperContext.strokeStyle = '#ae7c49';
    paperContext.lineWidth = 2;
    paperContext.strokeRect(15, 15, 270, 354);
    paperContext.textAlign = 'center';
    paperContext.fillStyle = '#633f34';
    paperContext.font = '52px Explora, cursive';
    paperContext.fillText('Merry', 150, 134);
    paperContext.fillText('Christmas', 150, 183);
    paperContext.font = '32px "Kaiti TC", serif';
    paperContext.fillText('陳菓', 150, 251);
    paperContext.beginPath();
    paperContext.moveTo(118, 290);
    paperContext.lineTo(182, 290);
    paperContext.stroke();
    paperMap.needsUpdate = true;
  }
  paintLetter();
  document.fonts.ready.then(paintLetter);
  const letterMesh = new THREE.Mesh(new THREE.PlaneGeometry(.77, .98), new THREE.MeshBasicMaterial({
    map: paperMap, transparent: true, depthWrite: false, toneMapped: false,
  }));
  letterMesh.name = 'Floating Christmas card';
  letterMesh.renderOrder = 6;
  letterMesh.visible = false;
  scene.add(letterMesh);

  const giftSparkMap = gradientTexture(32, [[0, '#fff9dd'], [.22, '#ffdda3bb'], [1, '#ffcb7800']]);
  const giftMarker = new THREE.Sprite(new THREE.SpriteMaterial({
    map: giftSparkMap, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    color: 0xffd89e, opacity: 0, toneMapped: false,
  }));
  giftMarker.name = 'Gift ribbon glint';
  giftMarker.position.copy(surprise.gift.position);
  giftMarker.position.y += surprise.height + .045;
  giftMarker.position.z += .19;
  giftMarker.scale.setScalar(.23);
  giftMarker.visible = false;
  scene.add(giftMarker);

  const dustPositions = new THREE.BufferAttribute(new Float32Array(19 * 3), 3);
  dustPositions.setUsage(THREE.DynamicDrawUsage);
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute('position', dustPositions);
  const letterDust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({
    size: .056, map: giftSparkMap, color: 0xffdfa7, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, opacity: 0, toneMapped: false,
  }));
  letterDust.name = 'Gift stardust';
  letterDust.frustumCulled = false;
  letterDust.visible = false;
  scene.add(letterDust);

  // Delicate golden stardust cushions drifting beneath each levitating gift box.
  const dustPerGift = 16;
  const floatDustPositions = new THREE.BufferAttribute(new Float32Array(gifts.length * dustPerGift * 3), 3);
  floatDustPositions.setUsage(THREE.DynamicDrawUsage);
  const floatDustGeometry = new THREE.BufferGeometry();
  floatDustGeometry.setAttribute('position', floatDustPositions);
  const giftFloatDust = new THREE.Points(floatDustGeometry, new THREE.PointsMaterial({
    size: .12, map: giftSparkMap, color: 0xffe2aa, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, opacity: 0, toneMapped: false,
  }));
  giftFloatDust.name = 'Floating gift stardust';
  giftFloatDust.frustumCulled = false;
  giftFloatDust.renderOrder = 11;
  giftFloatDust.visible = false;
  giftGroup.add(giftFloatDust);

  // Ultra-soft wispy powder-snow mist curling gently off the snow around each gift box as it lands.
  const snowPuffsPerGift = 22;
  const puffTotal = gifts.length * snowPuffsPerGift;
  const puffPositions = new THREE.BufferAttribute(new Float32Array(puffTotal * 3), 3);
  const puffAlphas = new THREE.BufferAttribute(new Float32Array(puffTotal), 1);
  const puffSizes = new THREE.BufferAttribute(new Float32Array(puffTotal), 1);
  puffPositions.setUsage(THREE.DynamicDrawUsage);
  puffAlphas.setUsage(THREE.DynamicDrawUsage);
  puffSizes.setUsage(THREE.DynamicDrawUsage);
  const puffGeo = new THREE.BufferGeometry();
  puffGeo.setAttribute('position', puffPositions);
  puffGeo.setAttribute('puffAlpha', puffAlphas);
  puffGeo.setAttribute('puffSize', puffSizes);
  const landingSnow = new THREE.Points(puffGeo, new THREE.ShaderMaterial({
    uniforms: {focalPixels: crownUniforms.focalPixels, groundLight},
    transparent: true, depthWrite: false,
    vertexShader: `
      uniform float focalPixels;
      attribute float puffAlpha, puffSize;
      varying float vAlpha;
      void main() {
        vec4 eye = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = clamp(focalPixels * puffSize / max(.6, -eye.z), 4.0, 64.0);
        vAlpha = puffAlpha;
        gl_Position = projectionMatrix * eye;
      }
    `,
    fragmentShader: `
      uniform float groundLight;
      varying float vAlpha;
      void main() {
        if (vAlpha <= .003) discard;
        float r = length(gl_PointCoord - .5) * 2.0;
        float soft = exp(-2.0 * r * r) * (1.0 - smoothstep(.35, 1.0, r));
        vec3 powder = mix(vec3(.76, .82, .93), vec3(.93, .89, .84), groundLight * .45);
        gl_FragColor = vec4(powder, vAlpha * soft);
      }
    `,
  }));
  landingSnow.name = 'Gift landing powder snow';
  landingSnow.frustumCulled = false;
  landingSnow.renderOrder = 4;
  landingSnow.visible = false;
  scene.add(landingSnow);
  const footDirection = new THREE.Vector3(surprise.gift.position.x, 0, surprise.gift.position.z).normalize();
  const towardViewer = new THREE.Vector3();
  const cardTurn = new THREE.Quaternion();
  const cardAxis = new THREE.Vector3(0, 1, 0);
  const starShow = addStarTreeShow(THREE, scene, crownUniforms.focalPixels, star, surprise.gift, {
    foliage, glows, ornaments, starBorder: border,
  });
  const charms = new THREE.Group();
  charms.name = 'Floating star charms';
  charms.visible = false;
  const charmMaterial = new THREE.MeshBasicMaterial({
    color: 0xffd083, vertexColors: true, side: THREE.DoubleSide,
    transparent: true, depthWrite: false, toneMapped: false,
  });
  const charmGeometry = star.children[0].geometry;
  for (const size of [.16, .125, .093]) {
    const charm = new THREE.Mesh(charmGeometry, charmMaterial);
    charm.renderOrder = 7;
    charm.scale.setScalar(size);
    charms.add(charm);
  }
  scene.add(charms);

  const autoReformAt = 1.45;
  const particleSpinSpeed = .52;
  const returnDuration = 2.15;
  const giftWhispers = [
    '愿天天开心',
    '高考加油！',
    '万事顺遂',
    '愿你岁岁平安',
    '愿这个冬夜的星光都偏向你',
    '你是最棒的！',
    '如果雪花会许愿，\n大概每一片都写着你的名字',
  ];
  const discoveredGifts = new Set();
  let finaleTriggered = false;
  let finalePending = -1;
  let finaleAge = -1;
  let starShowPhase = 'idle'; // 'idle' | 'exploring' | 'reforming' | 'returning'
  let exploreTime = -1;
  let reformTime = -1;
  let returnTime = -1;
  let returnStartAngle = 0;
  let returnTargetAngle = 0;
  let carouselAngle = 0;
  let screenCenterY = .477;
  let activeTreeDims = {baseY: -.07, height: 9.0, radius: 3.2};
  let activePalette = 0;
  let whisperStage = 'idle'; // 'idle' | 'flying' | 'center' | 'top'
  let whisperElapsed = 0;
  let whisperDockAt = 3.55;
  let whisperHideAt = 7.45;
  let pureView = false;
  let hoveredGiftIndex = -1;
  let cameraIdleTime = 0;
  let driftBlend = 0;
  let flurryAge = -1;
  let flurrySpin = 0;
  let lastShakeAt = 0;
  let nightNotePending = -1;
  const isLateNight = (() => {
    const h = new Date().getHours();
    return h >= 23 || h < 3 || new URLSearchParams(window.location.search).get('night') === '1';
  })();
  const lastSkyTap = {time: 0, x: 0, y: 0};
  const snowTap = {count: 0, time: 0, x: 0, y: 0};
  const wishCamRight = new THREE.Vector3();
  const wishCamUp = new THREE.Vector3();
  const wishStartVec = new THREE.Vector3();
  const wishDirVec = new THREE.Vector3();
  const cursorState = {ndcX: 0, ndcY: 0, idleTime: 99, over: false};
  let starFocus = canvas;
  let sceneReady = false;
  let hintTime = 0;
  let giftOpen = false;
  let reading = false;
  let letterPresented = false;
  let giftRise = 0;
  let readProgress = 0;
  let returnFocus = canvas;

  function setHint(message, duration) {
    tapHint.textContent = message;
    tapHint.hidden = !message;
    hintTime = duration;
  }

  function renderWhisperChars(message) {
    whisperText.textContent = '';
    const fragment = document.createDocumentFragment();
    let charIndex = 0;
    const lines = message.split('\n');
    lines.forEach((line, lineIdx) => {
      for (const ch of [...line]) {
        const span = document.createElement('span');
        span.className = 'w-char';
        span.style.setProperty('--i', String(charIndex++));
        span.textContent = ch;
        fragment.append(span);
      }
      if (lineIdx < lines.length - 1) {
        fragment.append(document.createElement('br'));
      }
    });
    whisperText.append(fragment);
  }

  function showWhisper(message, {index = 0, finale = false, originWorld = null} = {}) {
    if (!whisperBox || !whisperText || pureView) return;
    if (whisperMeta) {
      whisperMeta.textContent = finale
        ? '7 / 7 · SECRET FOR 陳菓'
        : `NO.0${index + 1} / 07 · FOR 陳菓`;
    }
    whisperStars.forEach((pip, i) => {
      pip.classList.toggle('lit', finale || discoveredGifts.has(i));
      pip.classList.toggle('current', !finale && i === index);
    });
    whisperBox.classList.toggle('is-finale', finale);
    renderWhisperChars(message);

    // Project the 3D opened gift box mouth and compute both center-spotlight and top-dock offsets.
    const cardBounds = card.getBoundingClientRect();
    const dockTop = Math.max(21.6, cardBounds.height * .034);
    const cardHalfH = (whisperBox.offsetHeight || 116) * .5;
    const dockCenterX = cardBounds.width * .5;
    const dockCenterY = dockTop + cardHalfH;
    const midY = cardBounds.height * .46 - dockCenterY;
    let originX = dockCenterX;
    let originY = cardBounds.height * .58;
    if (originWorld) {
      starScreen.copy(originWorld).project(camera);
      if (Math.abs(starScreen.z) < 1) {
        originX = (starScreen.x * .5 + .5) * cardBounds.width;
        originY = (.5 - starScreen.y * .5) * cardBounds.height;
      }
    }
    whisperBox.style.setProperty('--from-x', `${(originX - dockCenterX).toFixed(1)}px`);
    whisperBox.style.setProperty('--from-y', `${(originY - dockCenterY).toFixed(1)}px`);
    whisperBox.style.setProperty('--mid-y', `${midY.toFixed(1)}px`);

    whisperBox.classList.remove('visible', 'phase-center', 'phase-top', 'flying');
    if (whisperSheen) {
      whisperSheen.style.animation = 'none';
      void whisperSheen.offsetWidth;
      whisperSheen.style.animation = '';
    } else {
      void whisperBox.offsetWidth;
    }
    whisperBox.classList.add('visible', 'phase-center');
    if (!motion.matches) whisperBox.classList.add('flying');
    whisperBox.setAttribute('aria-hidden', 'false');
    if (whisperScrim) whisperScrim.classList.add('dimmed');

    whisperTrail = motion.matches ? null : {
      age: 0, fromX: originX, fromY: originY, toX: dockCenterX, toY: dockCenterY + midY,
    };
    whisperStage = motion.matches ? 'center' : 'flying';
    whisperElapsed = 0;
    whisperDockAt = finale ? 5.05 : 3.75;
    whisperHideAt = finale ? 9.80 : 7.65;
    needsRender = true;
  }

  function dockWhisperToTop() {
    if (whisperStage !== 'flying' && whisperStage !== 'center') return;
    whisperStage = 'top';
    // Lock exact center transform with zero transition before smoothly gliding to the top dock.
    whisperBox.classList.remove('flying');
    void whisperBox.offsetWidth;
    whisperBox.classList.remove('phase-center');
    whisperBox.classList.add('phase-top');
    if (whisperScrim) whisperScrim.classList.remove('dimmed');
    needsRender = true;
  }

  function hideWhisper() {
    if (!whisperBox) return;
    // Keep current dock class while fading out so transform never snaps on exit.
    whisperBox.classList.remove('visible', 'flying');
    whisperBox.setAttribute('aria-hidden', 'true');
    if (whisperScrim) whisperScrim.classList.remove('dimmed');
    whisperStage = 'idle';
    whisperElapsed = 0;
    whisperTrail = null;
  }

  if (whisperBox) {
    whisperBox.addEventListener('click', () => {
      if (whisperStage === 'center' || (whisperStage === 'flying' && whisperElapsed > .65)) {
        whisperHideAt = whisperElapsed + 3.4;
        dockWhisperToTop();
      } else if (whisperStage === 'top') {
        hideWhisper();
      }
    });
  }
  if (whisperScrim) {
    whisperScrim.addEventListener('click', () => {
      if (whisperStage === 'center' || (whisperStage === 'flying' && whisperElapsed > .55)) {
        whisperHideAt = whisperElapsed + 3.4;
        dockWhisperToTop();
      }
    });
  }

  function setPureView(on) {
    pureView = Boolean(on);
    card.classList.toggle('pure-view', pureView);
    if (pureButton) {
      pureButton.setAttribute('aria-pressed', String(pureView));
      pureButton.setAttribute('aria-label', pureView ? 'Exit pure view' : 'Pure view');
      pureButton.title = pureView ? '退出纯享模式' : '纯享壁纸模式';
    }
    if (pureView) hideWhisper();
    needsRender = true;
  }

  const defaultAuroraA = new THREE.Color().setRGB(.024, .184, .177);
  const defaultAuroraB = new THREE.Color().setRGB(.111, .055, .239);
  const defaultSnowTint = new THREE.Color().setRGB(1.0, .89, .70);
  const defaultGroundTint = new THREE.Color().setRGB(.345, .250, .231);
  let particleHintShown = false;

  function selectPalette(index, immediate = false) {
    activePalette = index;
    card.dataset.palette = String(index);
    starShow.setPalette(index, immediate);
    for (const dot of paletteDots) {
      dot.setAttribute('aria-checked', String(Number(dot.dataset.palette) === index));
    }
    needsRender = true;
  }
  card.dataset.palette = '0';

  function syncModeButton() {
    if (!modeButton) return;
    modeButton.hidden = !sceneReady;
    const inParticle = starShowPhase === 'exploring' || starShowPhase === 'reforming';
    modeButton.setAttribute('aria-pressed', String(inParticle));
    modeButton.disabled = starShowPhase === 'exploring'
      || starShowPhase === 'returning'
      || (starShowPhase === 'reforming' && reformTime < 1.0);
    modeButton.setAttribute('aria-label', inParticle ? 'Return to evergreen tree' : 'Transform into particle tree');
    modeButton.title = inParticle ? '变回实体圣诞树' : '变身旋转粒子圣诞树';
    if (paletteBar) {
      const showPal = starShowPhase === 'reforming' && reformTime >= .90;
      paletteBar.classList.toggle('ready', showPal);
      paletteBar.setAttribute('aria-hidden', String(!showPal));
    }
  }

  function triggerWishMeteor(ndcX, ndcY, delay = 0, forcedSide = 0) {
    raycaster.setFromCamera(screenPoint.set(ndcX, ndcY), camera);
    wishStartVec.copy(raycaster.ray.direction).multiplyScalar(210);
    wishCamRight.setFromMatrixColumn(camera.matrixWorld, 0).normalize();
    wishCamUp.setFromMatrixColumn(camera.matrixWorld, 1).normalize();
    const side = forcedSide || (ndcX > .15 ? -1 : 1);
    wishDirVec
      .copy(wishCamRight).multiplyScalar(side)
      .addScaledVector(wishCamUp, -.34)
      .normalize();
    launchWishSlot(nextWishSlot, wishStartVec, wishDirVec, time + delay);
    nextWishSlot = (nextWishSlot + 1) % wishSlots;
    needsRender = true;
  }

  function triggerWishShower() {
    const arcs = [
      [-.82, .74, 0.00,  1],
      [ .74, .80, 0.22, -1],
      [-.52, .84, 0.44,  1],
      [ .46, .66, 0.68, -1],
      [-.74, .46, 0.94,  1],
      [ .80, .52, 1.22, -1],
      [-.22, .82, 1.50,  1],
    ];
    for (const [nx, ny, delay, side] of arcs) {
      triggerWishMeteor(nx, ny, delay, side);
    }
  }

  function triggerSnowFlurry() {
    flurryAge = 0;
    needsRender = true;
  }

  function triggerCollectorFinale() {
    finalePending = -1;
    finaleAge = 0;
    constellationGroup.rotation.y = view.azimuth;
    triggerWishShower();
    needsRender = true;
  }

  function poseGlobe(entry, angle, pulse) {
    const {ornament, hook, swingAxis, material, glow, index} = entry;
    // Rotate about the fixed branch hook, including the hanger and glass.
    ornament.quaternion.setFromAxisAngle(swingAxis, angle);
    ornament.position.copy(hook).sub(pivot.copy(hook).applyQuaternion(ornament.quaternion));
    material.emissiveIntensity = glow * (1 + .59 * pulse);
    ornament.children[0].getWorldPosition(worldPoint);
    glowPositions.setXYZ(index, worldPoint.x, worldPoint.y, worldPoint.z);
    glowLevels.setX(index, 1 + .44 * pulse);
    glowLevels.needsUpdate = glowPositions.needsUpdate = true;
  }

  function ringLight(entry) {
    entry.tapAge = 0;
    latestLight = entry;
    activeLights.add(entry);
    if (!motion.matches && viewportWidth && viewportHeight) {
      entry.ornament.children[0].getWorldPosition(worldPoint);
      starScreen.copy(worldPoint).project(camera);
      if (Math.abs(starScreen.z) < 1) {
        const sx = (starScreen.x * .5 + .5) * viewportWidth;
        const sy = (.5 - starScreen.y * .5) * viewportHeight;
        for (let k = 0; k < 7; k++) {
          const ang = (k / 7) * TAU + (Math.random() - .5) * .65;
          const speed = 24 + Math.random() * 44;
          ornamentSparks.push({
            x: sx + Math.cos(ang) * 4,
            y: sy + Math.sin(ang) * 4,
            vx: Math.cos(ang) * speed,
            vy: Math.sin(ang) * speed - 18,
            age: 0,
            life: .64 + Math.random() * .34,
            size: 5.5 + Math.random() * 5.0,
            phase: Math.random() * TAU,
          });
        }
      }
    }
    needsRender = true;
  }

  function startGift(source) {
    returnFocus = source;
    giftOpen = true;
    reading = false;
    giftAction.textContent = 'Read the floating card';
    setHint('轻点悬浮贺卡阅读', 0);
    needsRender = true;
  }

  function takeLetter(source) {
    returnFocus = source;
    reading = true;
    letterPresented = false;
    setHint('', 0);
    needsRender = true;
  }

  function returnLetter() {
    giftOpen = reading = false;
    giftAction.textContent = 'Open the gift';
    setHint('', 0);
    needsRender = true;
  }

  function updateFloatingGifts(angle, exploreAge, returnAge = -1, step = 0, reset = false) {
    carouselAngle = angle;
    giftGroup.rotation.y = angle;
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    let maxFloat = 0;
    let dustIndex = 0;

    for (let i = 0; i < gifts.length; i++) {
      const entry = gifts[i];
      const {gift, hinge, bowLoops, innerGlow, openBeam, ribbon, glint, shadow} = entry;
      if (reset || exploreAge < 0) {
        entry.spinAngle = 0;
        entry.popAge = -1;
        gift.position.set(entry.baseX, entry.baseY, entry.baseZ);
        gift.rotation.set(0, entry.baseRotY, 0);
        hinge.rotation.x = 0;
        bowLoops[0].position.x = 0;
        bowLoops[1].position.x = 0;
        innerGlow.visible = openBeam.visible = false;
        innerGlow.material.opacity = openBeam.material.opacity = 0;
        shadow.x = entry.baseX;
        shadow.y = -entry.baseZ;
        shadow.z = entry.baseShadowR;
        shadow.w = sceneReady ? 1 : shadow.w;
        ribbon.emissiveIntensity = 0;
        glint.material.opacity = 0;
        glint.visible = false;
        continue;
      }

      // Staggered organic lift-off into orbit, and smooth gentle touchdown when returning to the solid tree.
      const liftStart = .88 + i * .09;
      const lift = smoothstep(exploreAge, liftStart, liftStart + 1.65);
      let liftEase = lift * lift * (3 - 2 * lift);
      let landEase = 0;
      if (returnAge >= 0) {
        const landStart = .08 + i * .07;
        const land = smoothstep(returnAge, landStart, landStart + 1.38);
        landEase = land * land * (3 - 2 * land);
        liftEase *= (1 - landEase);
      }
      if (liftEase > maxFloat) maxFloat = liftEase;

      // Physically open the gift box lid + illuminate golden interior glow so the whisper note visibly emerges from inside!
      let hop = 0;
      let openAmt = 0;
      let popGlow = 0;
      if (entry.popAge >= 0) {
        entry.popAge += step;
        const openIn = smoothstep(entry.popAge, 0, .32);
        const closeOut = smoothstep(entry.popAge, 1.82, 2.45);
        openAmt = openIn * (1 - closeOut) * liftEase;
        hop = .24 * Math.sin(clamp(entry.popAge / .85, 0, 1) * Math.PI) * liftEase + .08 * openAmt;
        popGlow = (smoothstep(entry.popAge, .06, .34) * (1 - smoothstep(entry.popAge, .95, 1.95))) * liftEase;
        if (entry.popAge >= 2.48) entry.popAge = -1;
      }
      hinge.rotation.x = -1.78 * openAmt;
      const bowPart = .055 * openAmt;
      bowLoops[0].position.x = -bowPart;
      bowLoops[1].position.x = bowPart;
      innerGlow.visible = openBeam.visible = openAmt > .02;
      if (innerGlow.visible) {
        innerGlow.material.opacity = .92 * openAmt;
        const beamWave = .75 + .25 * Math.sin(exploreAge * 4.2 + entry.bobPhase);
        openBeam.material.opacity = (.52 * openAmt + .42 * popGlow) * beamWave;
        openBeam.scale.set(
          entry.width * (1.15 + .45 * popGlow),
          entry.height * (1.45 + 1.15 * popGlow),
          1
        );
      }

      if (returnAge < 0) {
        // Gently steady the box while its lid is open so the opening animation is clearly visible.
        const spinDamp = 1 - .72 * openAmt;
        entry.spinAngle += entry.spinSpeed * liftEase * spinDamp * step;
        if (entry.spinAngle > Math.PI) entry.spinAngle -= TAU;
        if (entry.spinAngle < -Math.PI) entry.spinAngle += TAU;
      }
      const spinNow = returnAge >= 0 ? entry.spinAngle * (1 - landEase) : entry.spinAngle;

      const bob = .18 * Math.sin(exploreAge * 1.25 + entry.bobPhase) * liftEase;
      const lx = lerp(entry.baseX, entry.floatX, liftEase);
      const ly = lerp(entry.baseY, entry.floatY, liftEase) + bob + hop;
      const lz = lerp(entry.baseZ, entry.floatZ, liftEase);
      gift.position.set(lx, ly, lz);

      // Dreamy zero-gravity tilt (leveling slightly when opened so the glowing interior is easy to see).
      const tiltScale = liftEase * (1 - .45 * openAmt);
      gift.rotation.set(
        entry.tiltX * tiltScale * (.55 + .45 * Math.sin(exploreAge * .92 + entry.bobPhase)) + .16 * openAmt,
        entry.baseRotY + spinNow,
        entry.tiltZ * tiltScale * (.55 + .45 * Math.cos(exploreAge * .84 + entry.bobPhase * 1.3))
      );

      // Soften and widen ground shadow proportionally as each box rises off the snow.
      const wx = lx * c + lz * s;
      const wz = -lx * s + lz * c;
      shadow.x = wx;
      shadow.y = -wz;
      shadow.z = entry.baseShadowR * (1 + .75 * liftEase);
      shadow.w = 1 - .74 * liftEase;

      // Subtle starlight glint on ribbons and box edges while levitating (undiscovered gifts breathe gently; hovered gift warms softly).
      const invitePulse = (!discoveredGifts.has(i) && returnAge < 0)
        ? .13 * (.5 + .5 * Math.sin(exploreAge * 2.2 + entry.bobPhase)) * liftEase
        : 0;
      const hoverTarget = (i === hoveredGiftIndex && returnAge < 0) ? 1 : 0;
      entry.hoverGlow = lerp(entry.hoverGlow, hoverTarget, 1 - Math.exp(-10 * Math.max(step, .016)));
      ribbon.emissiveIntensity = .26 * liftEase + invitePulse + .46 * entry.hoverGlow * liftEase + 1.55 * popGlow;
      glint.visible = liftEase > .02;
      glint.material.opacity = Math.min(1, .20 * liftEase + invitePulse * 1.1 + .30 * entry.hoverGlow * liftEase + .62 * popGlow);

      // Update golden buoyancy stardust (rising upward out of the open box mouth when opened!).
      const ringBase = Math.max(entry.width, entry.depth) * .62 * (1 + .58 * popGlow);
      for (let k = 0; k < dustPerGift; k++) {
        const phase = k * 2.39996 + entry.bobPhase + exploreAge * (.95 + .25 * (k % 3));
        const frac = (k + ((exploreAge * .45 + k * .19) % 1)) / dustPerGift;
        const r = ringBase * (.35 + .95 * (1 - frac * .55));
        const dy = lerp(-.10 - frac * .62, entry.height * .75 + frac * 1.35, openAmt) + .16 * Math.sin(phase * 1.4);
        floatDustPositions.setXYZ(
          dustIndex++,
          lx + Math.cos(phase) * r,
          ly + dy,
          lz + Math.sin(phase) * r
        );
      }
    }

    giftFloatDust.visible = !reset && maxFloat > .02;
    if (giftFloatDust.visible) {
      giftFloatDust.material.opacity = .56 * maxFloat;
      floatDustPositions.needsUpdate = true;
    }
  }

  function treeChargeAt(y, exploreAge) {
    if (exploreAge < 0 || exploreAge > .90) return 0;
    const fromTop = clamp((7.45 - y) / 7.35, 0, 1);
    const waveAt = fromTop * .28;
    return smoothstep(exploreAge, waveAt - .05, waveAt + .05)
      * (1 - smoothstep(exploreAge, waveAt + .06, waveAt + .30));
  }

  function treePresenceAt(x, y, z, exploreAge, returnAge = -1) {
    if (exploreAge < 0) return 1;
    const irregularity = .10 * Math.sin(x * 5.7 + z * 4.3 + y * 1.4);
    const fromTop = clamp((7.45 - y) / 7.35, 0, 1);
    const detachAt = Math.max(0, .26 + fromTop * .56 + irregularity);
    const gone = smoothstep(exploreAge, detachAt - .02, detachAt + .20);
    let back = 0;
    if (returnAge >= 0) {
      const fromBottom = clamp((y - .10) / 7.35, 0, 1);
      const reformAt = 1.05 + fromBottom * .55 + irregularity * .7;
      back = smoothstep(returnAge, reformAt, reformAt + .30);
    }
    return clamp(1 - gone + back, 0, 1);
  }

  function applyTreeDissolve(exploreAge, reformAge, returnAge = -1, palColors = null) {
    treeDissolve.explore.value = exploreAge;
    treeDissolve.reform.value = returnAge;
    const solidVisible = exploreAge <= 1.18 || (returnAge >= 0 && returnAge >= .82);
    foliageMesh.visible = bark.visible = solidVisible;

    const goneAvg = exploreAge < 0 ? 0 : smoothstep(exploreAge, .28, 1.05);
    const backAvg = returnAge < 0 ? 0 : smoothstep(returnAge, 1.05, 1.90);
    const avgPresence = clamp(1 - goneAvg + backAvg, 0, 1);
    wireMaterial.opacity = .075 * avgPresence;
    wireLine.visible = avgPresence > .001;
    // Deepen night backdrop behind particles, and smoothly restore warmth when returning to solid tree.
    const returnEase = returnAge < 0 ? 0 : smoothstep(returnAge, .15, 1.85);
    const nightDim = (exploreAge < 0 ? 0 : smoothstep(exploreAge, .35, 1.95)) * (1 - returnEase);
    const treeGlow = (reformAge < 0 ? 0 : smoothstep(reformAge, .20, 1.45))
      * (1 - (returnAge < 0 ? 0 : smoothstep(returnAge, .08, 1.15)));
    nightLight.value = lerp(1, .42, nightDim);
    groundLight.value = lerp(1, .34, nightDim);
    snowUniforms.brightness.value = lerp(.96, .62, nightDim);
    snowUniforms.treeWarmth.value = lerp(.72, 1.0, treeGlow);

    let anyBulb = false;
    glows.forEach(({position}, i) => {
      const p = treePresenceAt(position.x, position.y, position.z, exploreAge, returnAge);
      const charge = treeChargeAt(position.y, exploreAge);
      if (p > .001) anyBulb = true;
      filament.setX(i, p * (1 + .75 * charge));
      const s = Math.max(.001, p * (1 + .35 * charge));
      bulbs.setMatrixAt(i, bulbMatrix.makeScale(s, s, s).setPosition(position));
    });
    bulbs.visible = lightPoints.visible = anyBulb;
    bulbs.instanceMatrix.needsUpdate = true;
    filament.needsUpdate = true;
    for (const {light, index} of reflectedLights) light.intensity = .22 * filament.getX(index);

    for (const {index, ornament, material, capGold, cord, glow} of ornaments) {
      const pos = ornament.children[0].position;
      const p = treePresenceAt(pos.x, pos.y, pos.z, exploreAge, returnAge);
      const charge = treeChargeAt(pos.y, exploreAge);
      ornament.visible = p > .001;
      material.opacity = p;
      capGold.opacity = p;
      cord.material.opacity = .59 * p;
      material.emissiveIntensity = glow * p * (1 + 1.45 * charge);
      glowLevels.setX(index, p * (1 + .95 * charge));
    }
    haloCloud.visible = solidVisible;
    glowLevels.needsUpdate = true;

    const starGone = exploreAge < 0 ? 0 : smoothstep(exploreAge, .24, .44);
    const starBack = returnAge < 0 ? 0 : smoothstep(returnAge, 1.48, 1.88);
    const starPresence = clamp(1 - starGone + starBack, 0, 1);
    const tapFlash = exploreAge < 0 ? 0 : smoothstep(exploreAge, 0, .08) * (1 - smoothstep(exploreAge, .14, .42));
    const finalePeak = finaleAge >= 0 ? Math.sin(clamp(finaleAge / 3.2, 0, 1) * Math.PI) : 0;
    const finaleTail = finaleAge >= 0
      ? smoothstep(finaleAge, .8, 2.0) * (1 - smoothstep(finaleAge, 4.8, 7.2)) * (.55 + .45 * Math.sin(finaleAge * 3.1))
      : 0;
    const finaleBoost = Math.max(finalePeak, .62 * finaleTail);
    const breath = .5 + .5 * Math.sin(exploreAge * 1.6);
    star.visible = starPresence > .001;
    starMaterial.opacity = starPresence;
    starMaterial.emissiveIntensity = 1.14 * starPresence + 1.8 * tapFlash;
    starEdge.material.opacity = .72 * starPresence;
    if (reformAge >= 0 && (returnAge < 0 || returnAge < 1.25)) {
      starHalo.position.set(0, activeTreeDims.baseY + .936 * activeTreeDims.height, 0);
      if (palColors) starHalo.material.color.copy(palColors.halo);
      else starHalo.material.color.setHex(0xffc26e);
      starHalo.material.opacity = (.28 + .07 * breath + .26 * finaleBoost) * treeGlow;
      starHalo.scale.setScalar((1.85 + .22 * breath + .64 * finaleBoost) * (activeTreeDims.height / 8.5));
    } else {
      starHalo.position.copy(star.position);
      starHalo.material.color.setHex(0xffffff);
      starHalo.material.opacity = .93 * Math.min(1, starPresence + .85 * tapFlash);
      starHalo.scale.setScalar(2.18 + 1.10 * starPresence + 1.75 * tapFlash);
    }
    starLight.intensity = .55 * starPresence + .85 * tapFlash;
    if (palColors) {
      particleCoreLight.color.copy(palColors.light);
      particleLowLight.color.copy(palColors.lowLight);
      skyUniforms.auroraTintA.value.lerpColors(defaultAuroraA, palColors.auroraA, treeGlow);
      skyUniforms.auroraTintB.value.lerpColors(defaultAuroraB, palColors.auroraB, treeGlow);
      snowUniforms.warmTint.value.lerpColors(defaultSnowTint, palColors.snowTint, treeGlow);
      groundUniforms.groundTint.value.lerpColors(defaultGroundTint, palColors.groundTint, treeGlow);
    } else {
      skyUniforms.auroraTintA.value.copy(defaultAuroraA);
      skyUniforms.auroraTintB.value.copy(defaultAuroraB);
      snowUniforms.warmTint.value.copy(defaultSnowTint);
      groundUniforms.groundTint.value.copy(defaultGroundTint);
    }
    particleCoreLight.intensity = (3.4 + .45 * breath + 2.2 * finaleBoost) * treeGlow;
    particleLowLight.intensity = (2.1 + .30 * breath + 1.45 * finaleBoost) * treeGlow;
  }

  function computeParticleTreeDims() {
    const distance = camera.position.distanceTo(target);
    const visibleHeight = 2 * distance * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    const visibleWidth = visibleHeight * camera.aspect;
    // Place base cleanly on the snow clearing and grow the reformed tree to ~2/3 of viewport height with zero camera zoom.
    const baseY = -.07;
    const yTopSafe = target.y + (screenCenterY - .12) * visibleHeight;
    const height = Math.max(7.2, Math.min(yTopSafe - baseY, (2 / 3) * visibleHeight));
    const radius = Math.min(height * .355, visibleWidth * .38);
    return {baseY, height, radius};
  }

  function updateGiftOrbitTargets(dims) {
    for (const entry of gifts) {
      const crownR = dims.radius * Math.pow(Math.max(0, 1 - .94 * entry.hFrac), .89);
      const r = crownR + entry.orbitPad;
      entry.floatX = Math.cos(entry.orbitAngle) * r;
      entry.floatY = dims.baseY + (.03 + .86 * entry.hFrac) * dims.height;
      entry.floatZ = Math.sin(entry.orbitAngle) * r;
    }
  }

  function beginStarShow(source) {
    if (!sceneReady || reading || starShowPhase !== 'idle') return;
    if (paused) {
      paused = false;
      updatePause();
    }
    if (giftOpen) returnLetter();
    for (const entry of activeLights) poseGlobe(entry, 0, 0);
    activeLights.clear();
    touchLight.intensity = 0;
    starFocus = source;
    const dims = computeParticleTreeDims();
    activeTreeDims = dims;
    particleCoreLight.position.set(0, dims.baseY + dims.height * .45, 0);
    particleLowLight.position.set(0, dims.baseY + dims.height * .16, 0);
    updateGiftOrbitTargets(dims);
    starShow.launch(camera, camera.position.distanceTo(target), dims);
    starShowPhase = 'exploring';
    exploreTime = 0;
    reformTime = -1;
    returnTime = -1;
    particleHintShown = false;
    hideWhisper();
    card.classList.add('cinema-mode');
    updateFloatingGifts(0, 0, -1, 0);
    applyTreeDissolve(0, -1, -1);
    starAction.setAttribute('aria-disabled', 'true');
    giftAction.hidden = true;
    syncModeButton();
    setHint('', 0);
    needsRender = true;
  }

  function beginReform(initialOffset = 0) {
    if (starShowPhase !== 'exploring') return;
    starShowPhase = 'reforming';
    reformTime = initialOffset;
    syncModeButton();
    needsRender = true;
  }

  function beginReturnToSolid() {
    if (starShowPhase !== 'reforming' || reformTime < 1.0) return;
    if (paused) {
      paused = false;
      updatePause();
    }
    starShowPhase = 'returning';
    returnTime = 0;
    returnStartAngle = carouselAngle;
    returnTargetAngle = Math.round(carouselAngle / TAU) * TAU;
    finalePending = -1;
    finaleAge = -1;
    constellationUniforms.reveal.value = 0;
    constellationUniforms.draw.value = 0;
    hoveredGiftIndex = -1;
    canvas.style.cursor = '';
    hideWhisper();
    syncModeButton();
    needsRender = true;
  }

  function endStarShow() {
    starShowPhase = 'idle';
    exploreTime = -1;
    reformTime = -1;
    returnTime = -1;
    finalePending = -1;
    finaleAge = -1;
    constellationUniforms.reveal.value = 0;
    constellationUniforms.draw.value = 0;
    hoveredGiftIndex = -1;
    canvas.style.cursor = '';
    hideWhisper();
    card.classList.remove('cinema-mode');
    starHalo.position.copy(star.position);
    starHalo.material.color.setHex(0xffffff);
    particleCoreLight.intensity = 0;
    particleLowLight.intensity = 0;
    updateFloatingGifts(0, -1, -1, 0, true);
    starShow.display(-1, -1, 0, -1);
    applyTreeDissolve(-1, -1, -1);
    if (sceneReady) lightTree();
    card.style.removeProperty('--star-greeting');
    starAction.setAttribute('aria-disabled', 'false');
    giftAction.hidden = !sceneReady;
    syncModeButton();
  }

  starAction.addEventListener('click', () => beginStarShow(starAction));
  if (modeButton) {
    modeButton.addEventListener('click', () => {
      if (starShowPhase === 'idle') beginStarShow(modeButton);
      else if (starShowPhase === 'reforming' && reformTime >= 1.0) beginReturnToSolid();
    });
  }
  if (pureButton) {
    pureButton.addEventListener('click', () => setPureView(!pureView));
  }
  for (const dot of paletteDots) {
    dot.addEventListener('click', () => selectPalette(Number(dot.dataset.palette)));
  }
  giftAction.addEventListener('click', () => {
    if (giftOpen) takeLetter(giftAction);
    else startGift(giftAction);
  });
  giftDialog.addEventListener('close', () => {
    returnLetter();
    returnFocus.focus({preventScroll: true});
  });

  function updateInteractions(delta) {
    const ready = openingTime >= openingDuration;
    let changed = ready !== sceneReady;
    if (changed) {
      sceneReady = ready;
      giftAction.hidden = starAction.hidden = !ready;
      syncModeButton();
      if (ready) {
        setHint('轻点树顶星星，开启惊喜', 5.2);
        if (isLateNight) nightNotePending = 5.6;
      }
    }
    if (!ready) return changed;
    if (nightNotePending >= 0) {
      nightNotePending -= delta;
      if (nightNotePending <= 0) {
        nightNotePending = -1;
        if (!pureView && !reading && whisperStage === 'idle') {
          setHint('夜深了，陳菓早点休息，明天继续加油 ✧', 6.8);
        }
      }
    }
    if (starShowPhase !== 'idle') {
      const step = paused ? 0 : delta;
      exploreTime += step;
      cursorState.idleTime += delta;
      if (starShowPhase === 'exploring') {
        if (exploreTime >= autoReformAt) {
          beginReform(exploreTime - autoReformAt);
        }
      } else if (starShowPhase === 'reforming') {
        const wasReady = reformTime >= 1.0;
        reformTime += step;
        if (!wasReady && reformTime >= .90) syncModeButton();
        if (!particleHintShown && reformTime >= 1.35 && whisperStage === 'idle') {
          particleHintShown = true;
          setHint('轻点悬浮礼盒拆开祝福 · 双击夜空许愿流星', 5.8);
        }
        const spinRamp = motion.matches ? 0 : smoothstep(reformTime, .15, 1.35);
        carouselAngle += particleSpinSpeed * spinRamp * step;
        if (finalePending >= 0) {
          finalePending -= step;
          if (finalePending <= 0) triggerCollectorFinale();
        }
        if (finaleAge >= 0) {
          finaleAge += step;
          constellationUniforms.reveal.value = smoothstep(finaleAge, .22, 1.05) * (1 - smoothstep(finaleAge, 5.5, 7.3));
          constellationUniforms.draw.value = smoothstep(finaleAge, .52, 2.40);
          if (finaleAge > 7.4) {
            finaleAge = -1;
            constellationUniforms.reveal.value = 0;
            constellationUniforms.draw.value = 0;
          }
        }
      } else if (starShowPhase === 'returning') {
        returnTime += step;
        const rEase = smoothstep(returnTime, 0, 1.55);
        carouselAngle = lerp(returnStartAngle, returnTargetAngle, rEase);
        if (returnTime >= returnDuration) {
          endStarShow();
          return true;
        }
      }
      const palColors = starShow.updatePalette(delta);
      updateFloatingGifts(carouselAngle, exploreTime, returnTime, step);
      applyTreeDissolve(exploreTime, reformTime, returnTime, palColors);
      const greetingDip = starShow.display(exploreTime, reformTime, carouselAngle, returnTime, finaleAge);
      card.style.setProperty('--star-greeting', String(Math.max(0, 1 - greetingDip)));
      changed = !paused;
    }
    if (whisperStage !== 'idle') {
      whisperElapsed += delta;
      if (whisperStage === 'flying' && whisperElapsed >= 1.15) {
        // Keep .flying active (animation-fill-mode: both) until docking so zero class/transition jump can occur!
        whisperStage = 'center';
      } else if (whisperStage === 'center' && whisperElapsed >= whisperDockAt) {
        dockWhisperToTop();
      } else if (whisperStage === 'top' && whisperElapsed >= whisperHideAt) {
        hideWhisper();
      }
    }
    if (hintTime > 0) {
      hintTime = Math.max(0, hintTime - delta);
      if (!hintTime) tapHint.hidden = true;
    }

    for (const entry of activeLights) {
      entry.tapAge += delta;
      const age = clamp(entry.tapAge / 1.55, 0, 1);
      const sway = motion.matches ? 0 : globeSwing * Math.sin(4 * Math.PI * age) * (1 - age) ** 2;
      const pulse = smoothstep(age, 0, .09) * (1 - smoothstep(age, .20, 1));
      poseGlobe(entry, sway, pulse);
      if (entry === latestLight) {
        touchLight.position.copy(worldPoint);
        touchLight.intensity = .78 * pulse;
      }
      if (age === 1) activeLights.delete(entry);
      changed = true;
    }

    const oldRise = giftRise;
    const oldRead = readProgress;
    const openingCard = reading && giftRise >= .88;
    giftRise = motion.matches ? Number(giftOpen) : clamp(giftRise + (giftOpen ? delta : -delta) / .82, 0, 1);
    readProgress = motion.matches ? Number(reading) : clamp(readProgress + (openingCard ? delta : -delta) / .37, 0, 1);
    if (reading && readProgress === 1 && !letterPresented) {
      letterPresented = true;
      giftDialog.showModal();
    }
    return changed || oldRise !== giftRise || oldRead !== readProgress;
  }

  function poseGift() {
    const loosen = smoothstep(giftRise, 0, .36);
    const lifted = smoothstep(giftRise, .17, 1);
    const unfolded = smoothstep(readProgress, 0, 1);
    if (starShowPhase === 'idle') {
      surprise.hinge.rotation.x = -1.92 * smoothstep(giftRise, .10, .83);
      surprise.bowLoops[0].position.x = -.07 * loosen;
      surprise.bowLoops[1].position.x = .085 * loosen;
    }
    giftMarker.visible = sceneReady && starShowPhase === 'idle' && giftRise === 0 && !giftOpen;
    giftMarker.material.opacity = .14 + .43 * Math.pow(.5 + .5 * Math.sin(time * 2.2 - 1.2), 7);

    letterMesh.visible = letterDust.visible = charms.visible = lifted > 0;
    if (!letterMesh.visible) return;
    const hover = motion.matches ? 0 : .047 * Math.sin(time * 1.9) * lifted;
    letterMesh.position.copy(surprise.gift.position).addScaledVector(footDirection, 1.28 * lifted);
    letterMesh.position.y += surprise.height + 1.24 * lifted + hover;
    towardViewer.subVectors(camera.position, letterMesh.position).normalize();
    letterMesh.position.addScaledVector(towardViewer, 2.25 * unfolded);
    letterMesh.quaternion.copy(camera.quaternion);
    cardTurn.setFromAxisAngle(cardAxis, .57 * (1 - unfolded));
    letterMesh.quaternion.multiply(cardTurn);
    letterMesh.scale.setScalar(lerp(.48, 1.0, lifted) * (1 + .78 * unfolded));
    letterMesh.material.opacity = smoothstep(lifted, 0, .42) * (1 - smoothstep(unfolded, .80, 1));
    letterDust.material.opacity = .48 * Math.sin(lifted * Math.PI * .78) * (1 - unfolded);
    charmMaterial.opacity = smoothstep(lifted, .14, .68) * (1 - unfolded) * .90;
    charms.position.copy(letterMesh.position);
    charms.quaternion.copy(camera.quaternion);
    for (const [index, charm] of charms.children.entries()) {
      const turn = index * TAU / charms.children.length + .73 * (motion.matches ? 0 : time);
      charm.position.set(.67 * Math.cos(turn) * lifted, .48 * Math.sin(turn) * lifted, .27 * Math.sin(turn));
      charm.rotation.set(.22, turn, -.15 + .27 * Math.sin(turn));
    }
    for (let i = 0; i < dustPositions.count; i++) {
      const angle = i * 2.39996 + time * .68;
      const radius = .13 + .38 * (i % 7) / 6;
      dustPositions.setXYZ(i, letterMesh.position.x + Math.cos(angle) * radius,
        letterMesh.position.y - .47 + .88 * i / dustPositions.count,
        letterMesh.position.z + Math.sin(angle) * radius);
    }
    dustPositions.needsUpdate = true;
  }

  function blockedByNeedles(distance) {
    const needles = raycaster.intersectObject(foliageMesh, false)[0];
    return needles && needles.distance < distance - .012;
  }

  function lightNear(x, y, maxPixels) {
    const candidates = [];
    for (const [mesh, entry] of sockets) {
      mesh.getWorldPosition(projected).project(camera);
      if (Math.abs(projected.x) >= 1 || Math.abs(projected.y) >= 1 || Math.abs(projected.z) >= 1) continue;
      const screenDistance = Math.hypot((projected.x - x) * viewportWidth, (projected.y - y) * viewportHeight) / 2;
      if (screenDistance <= maxPixels) candidates.push({mesh, entry, screenDistance, x: projected.x, y: projected.y});
    }
    candidates.sort((first, second) => first.screenDistance - second.screenDistance);
    for (const target of candidates.slice(0, 5)) {
      raycaster.setFromCamera(screenPoint.set(target.x, target.y), camera);
      const hit = raycaster.intersectObject(target.mesh, false)[0];
      if (hit && !blockedByNeedles(hit.distance)) {
        ringLight(target.entry);
        return true;
      }
    }
    return false;
  }

  function maybeWishSkyTap(clientX, clientY, ndcX, ndcY, bounds) {
    const now = performance.now();
    if (ndcY <= -.25) {
      // Triple-tapping the lower snow clearing shakes the crystal snow globe!
      if (now - snowTap.time < 750 && Math.hypot(clientX - snowTap.x, clientY - snowTap.y) < 60) {
        snowTap.count += 1;
      } else {
        snowTap.count = 1;
      }
      snowTap.time = now;
      snowTap.x = clientX;
      snowTap.y = clientY;
      if (snowTap.count >= 3) {
        snowTap.count = 0;
        triggerSnowFlurry();
      }
      return;
    }
    if (now - lastSkyTap.time < 380 && Math.hypot(clientX - lastSkyTap.x, clientY - lastSkyTap.y) < 36) {
      lastSkyTap.time = 0;
      triggerWishMeteor(ndcX, ndcY);
      if (!motion.matches && bounds) {
        wishBursts.push({x: clientX - bounds.left, y: clientY - bounds.top, age: 0});
      }
    } else {
      lastSkyTap.time = now;
      lastSkyTap.x = clientX;
      lastSkyTap.y = clientY;
    }
  }

  function pickFloatingGift(ndcX, ndcY, bounds, snapPx) {
    const giftHit = raycaster.intersectObjects([...giftTargets], true).find(entry => entry.object.isMesh);
    if (giftHit) {
      let group = giftHit.object;
      while (group && !giftTargets.has(group)) group = group.parent;
      const idx = gifts.findIndex(entry => entry.gift === group);
      if (idx >= 0) return idx;
    }
    if (snapPx <= 0) return -1;
    // Gentle screen-space magnetism so orbiting gifts are effortless to tap on touchscreens.
    let bestIdx = -1;
    let bestScore = Infinity;
    for (let i = 0; i < gifts.length; i++) {
      const entry = gifts[i];
      entry.gift.updateMatrixWorld(true);
      giftOriginVec.set(0, entry.height * .5, 0).applyMatrix4(entry.gift.matrixWorld);
      projected.copy(giftOriginVec).project(camera);
      if (Math.abs(projected.z) >= 1) continue;
      const pxDist = Math.hypot((projected.x - ndcX) * bounds.width, (projected.y - ndcY) * bounds.height) / 2;
      if (pxDist <= snapPx) {
        const camDist = camera.position.distanceTo(giftOriginVec);
        const score = pxDist + camDist * .45;
        if (score < bestScore) {
          bestScore = score;
          bestIdx = i;
        }
      }
    }
    return bestIdx;
  }

  function updateHover(clientX, clientY) {
    if (!sceneReady || reading || pureView || pointers.size > 0 || !viewportWidth || !viewportHeight) {
      hoveredGiftIndex = -1;
      if (canvas.style.cursor) canvas.style.cursor = '';
      return;
    }
    const bounds = canvas.getBoundingClientRect();
    const x = 2 * (clientX - bounds.left) / bounds.width - 1;
    const y = 1 - 2 * (clientY - bounds.top) / bounds.height;
    raycaster.setFromCamera(screenPoint.set(x, y), camera);
    let interactive = false;
    let giftIdx = -1;

    if (starShowPhase === 'reforming' && reformTime >= .75) {
      if (reformTime >= 1.0) {
        projected.set(0, activeTreeDims.baseY + .936 * activeTreeDims.height, 0).project(camera);
        const starDist = Math.hypot((projected.x - x) * bounds.width, (projected.y - y) * bounds.height) / 2;
        if (Math.abs(projected.z) < 1 && starDist < 34) interactive = true;
      }
      if (!interactive) {
        giftIdx = pickFloatingGift(x, y, bounds, 22);
        if (giftIdx >= 0) interactive = true;
      }
    } else if (starShowPhase === 'idle') {
      projected.copy(star.position).project(camera);
      const starDist = Math.hypot((projected.x - x) * bounds.width, (projected.y - y) * bounds.height) / 2;
      if (Math.abs(projected.z) < 1 && starDist < 26) {
        interactive = true;
      } else {
        projected.copy(giftMarker.position).project(camera);
        const giftDist = Math.hypot((projected.x - x) * bounds.width, (projected.y - y) * bounds.height) / 2;
        if (Math.abs(projected.z) < 1 && giftDist < 30) interactive = true;
      }
    }
    hoveredGiftIndex = giftIdx;
    const desired = interactive ? 'pointer' : '';
    if (canvas.style.cursor !== desired) canvas.style.cursor = desired;
  }

  function tapScene(clientX, clientY, touch) {
    if (pureView) {
      setPureView(false);
      return;
    }
    if (!sceneReady || reading) return;
    const bounds = canvas.getBoundingClientRect();
    const x = 2 * (clientX - bounds.left) / bounds.width - 1;
    const y = 1 - 2 * (clientY - bounds.top) / bounds.height;
    raycaster.setFromCamera(screenPoint.set(x, y), camera);

    if (starShowPhase === 'reforming') {
      if (reformTime >= 1.0) {
        projected.set(0, activeTreeDims.baseY + .936 * activeTreeDims.height, 0).project(camera);
        const starDist = Math.hypot((projected.x - x) * bounds.width, (projected.y - y) * bounds.height) / 2;
        if (Math.abs(projected.z) < 1 && starDist < (touch ? 42 : 34)) {
          beginReturnToSolid();
          return;
        }
      }
      if (reformTime >= .75) {
        const idx = pickFloatingGift(x, y, bounds, touch ? 34 : 22);
        if (idx >= 0) {
          const entry = gifts[idx];
          entry.popAge = 0;
          discoveredGifts.add(idx);
          setHint('', 0);
          entry.gift.updateMatrixWorld(true);
          giftOriginVec.set(0, entry.height * 1.05, 0).applyMatrix4(entry.gift.matrixWorld);
          showWhisper(giftWhispers[idx % giftWhispers.length], {index: idx, originWorld: giftOriginVec});
          if (discoveredGifts.size === gifts.length && !finaleTriggered) {
            finaleTriggered = true;
            finalePending = 4.2;
          }
          return;
        }
      }
      maybeWishSkyTap(clientX, clientY, x, y, bounds);
      return;
    }

    if (starShowPhase !== 'idle') return;
    if (giftOpen && giftRise >= .75 && raycaster.intersectObject(letterMesh, false).length) {
      takeLetter(canvas);
      return;
    }
    const topper = raycaster.intersectObject(star, true).find(entry => entry.object.isMesh);
    if (topper) {
      beginStarShow(canvas);
      return;
    }
    if (touch) {
      projected.copy(star.position).project(camera);
      const distance = Math.hypot((projected.x - x) * bounds.width, (projected.y - y) * bounds.height) / 2;
      if (Math.abs(projected.z) < 1 && distance < 18) {
        beginStarShow(canvas);
        return;
      }
    }
    const hit = raycaster.intersectObjects(tapTargets, true).find(entry => entry.object.isMesh);
    if (hit && !blockedByNeedles(hit.distance)) {
      const light = sockets.get(hit.object);
      if (light) {
        ringLight(light);
        return;
      }
      let group = hit.object;
      while (group && !giftTargets.has(group)) group = group.parent;
      if (group === surprise.gift) {
        if (giftOpen) returnLetter();
        else startGift(canvas);
      }
      if (group) return;
    }
    const giftDistance = projected.copy(giftMarker.position).project(camera);
    if (!giftOpen && Math.abs(giftDistance.z) < 1
      && Math.hypot((giftDistance.x - x) * viewportWidth, (giftDistance.y - y) * viewportHeight) < 36) {
      raycaster.setFromCamera(screenPoint.set(giftDistance.x, giftDistance.y), camera);
      if (!blockedByNeedles(camera.position.distanceTo(giftMarker.position))) {
        startGift(canvas);
        return;
      }
    }
    if (!lightNear(x, y, touch ? 17 : 7)) {
      maybeWishSkyTap(clientX, clientY, x, y, bounds);
    }
  }

  lightTree();
  wind.update(openingTime);
  card.classList.add('dream-sequence');
  document.documentElement.classList.remove('scene-pending');

  function updatePause() {
    snowButton.setAttribute('aria-pressed', String(paused));
    snowButton.setAttribute('aria-label', paused ? '继续动画' : '暂停动画');
    snowButton.title = snowButton.getAttribute('aria-label');
  }
  updatePause();
  snowButton.addEventListener('click', () => {
    paused = !paused;
    updatePause();
    needsRender = true;
  });
  motion.addEventListener('change', event => {
    paused = event.matches;
    if (event.matches) {
      openingTime = openingDuration;
      lightTree();
      wind.update(openingTime);
    }
    updatePause();
    needsRender = true;
  });

  function frameCamera() {
    const distance = baseDistance * view.zoom;
    // Ultra-subtle cinema parallax breath (±1.5° azimuth, ±0.57° polar) while idle; smoothly yields on user input.
    const az = view.azimuth + .026 * Math.sin(time * .36) * driftBlend;
    const pol = THREE.MathUtils.clamp(view.polar + .010 * Math.sin(time * .27 + 1.1) * driftBlend, .10, 1.84);
    const horizontal = Math.sin(pol) * distance;
    camera.position.set(
      Math.sin(az) * horizontal,
      Math.max(.21, target.y + Math.cos(pol) * distance),
      Math.cos(az) * horizontal
    );
    camera.lookAt(target);
    constellationGroup.position.copy(camera.position);
    snowUniforms.focusDistance.value = distance;
  }

  function resize() {
    viewportWidth = canvas.clientWidth;
    viewportHeight = canvas.clientHeight;
    if (!viewportWidth || !viewportHeight) return;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.7);
    const portrait = viewportWidth <= 900 && viewportHeight > viewportWidth;
    const centerX = portrait ? .5 : .68;
    const aspect = viewportWidth / viewportHeight;
    let centerY = .477;
    baseDistance = Math.max(14.9, 18.2 / aspect);
    if (portrait) {
      const canvasTop = canvas.getBoundingClientRect().top;
      const top = greeting.getBoundingClientRect().bottom - canvasTop + 12;
      const bottom = sceneTools.getBoundingClientRect().top - canvasTop - 12;
      const freeHeight = Math.max(96, bottom - top);
      centerY = (top + bottom) / (2 * viewportHeight);
      // The camera fits the tree between the greeting and controls on short screens.
      baseDistance = Math.max(9.5 / aspect, 12.4 * viewportHeight / freeHeight);
    }
    screenCenterY = centerY;
    camera.aspect = aspect;
    camera.setViewOffset(viewportWidth, viewportHeight, viewportWidth * (.5 - centerX), viewportHeight * (.5 - centerY), viewportWidth, viewportHeight);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(viewportWidth, viewportHeight, false);
    const focalPixels = pixelRatio * viewportHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
    glowUniforms.focalPixels.value = focalPixels;
    snowUniforms.focalPixels.value = focalPixels;
    crownUniforms.focalPixels.value = focalPixels;
    skyUniforms.density.value = pixelRatio;
    ribbonUniforms.viewport.value.set(canvas.width, canvas.height);
    inkDust.width = Math.round(viewportWidth * pixelRatio);
    inkDust.height = Math.round(viewportHeight * pixelRatio);
    inkCtx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    lettering.english.resize();
    lettering.name.resize();
    needsRender = true;
  }

  function orbit(deltaX, deltaY) {
    cameraIdleTime = 0;
    goal.azimuth -= deltaX * .008;
    goal.polar = THREE.MathUtils.clamp(goal.polar - deltaY * .007, .10, 1.84);
    needsRender = true;
  }

  function zoom(amount) {
    cameraIdleTime = 0;
    goal.zoom = THREE.MathUtils.clamp(goal.zoom * Math.exp(amount), .59, 1.85);
    needsRender = true;
  }

  function reset() {
    cameraIdleTime = 0;
    // Use the shorter path back to the opening angle, even after several orbits.
    goal.azimuth = view.azimuth + THREE.MathUtils.euclideanModulo(home.azimuth - view.azimuth + Math.PI, TAU) - Math.PI;
    goal.polar = home.polar;
    goal.zoom = home.zoom;
    needsRender = true;
  }

  function trackCursor(clientX, clientY) {
    if ((starShowPhase !== 'exploring' && starShowPhase !== 'reforming') || !viewportWidth || !viewportHeight) return;
    const bounds = canvas.getBoundingClientRect();
    cursorState.ndcX = 2 * (clientX - bounds.left) / bounds.width - 1;
    cursorState.ndcY = 1 - 2 * (clientY - bounds.top) / bounds.height;
    cursorState.over = true;
    cursorState.idleTime = 0;
    needsRender = true;
  }

  canvas.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    cameraIdleTime = 0;
    const {pointerId, clientX, clientY} = event;
    trackCursor(clientX, clientY);
    const multiple = pointers.size > 0;
    for (const pointer of pointers.values()) pointer.dragging = true;
    pointers.set(pointerId, {x: clientX, y: clientY, startX: clientX, startY: clientY, dragging: multiple});
    canvas.setPointerCapture(pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    const {clientX, clientY} = event;
    trackCursor(clientX, clientY);
    const pointer = pointers.get(event.pointerId);
    if (!pointer) {
      if (event.pointerType === 'mouse') updateHover(clientX, clientY);
      return;
    }
    if (pointers.size === 1) {
      const limit = event.pointerType === 'touch' ? 9 : 5;
      if (!pointer.dragging && Math.hypot(clientX - pointer.startX, clientY - pointer.startY) <= limit) return;
      hoveredGiftIndex = -1;
      if (canvas.style.cursor) canvas.style.cursor = '';
      orbit(clientX - pointer.x, clientY - pointer.y);
      pointer.dragging = true;
    } else if (pointers.size === 2) {
      const other = [...pointers.entries()].find(([id]) => id !== event.pointerId)[1];
      const previousDistance = Math.hypot(pointer.x - other.x, pointer.y - other.y);
      const nextDistance = Math.hypot(clientX - other.x, clientY - other.y);
      if (previousDistance > 0 && nextDistance > 0) zoom(Math.log(previousDistance / nextDistance));
    }
    pointer.x = clientX;
    pointer.y = clientY;
  });
  canvas.addEventListener('pointerleave', () => {
    cursorState.over = false;
    hoveredGiftIndex = -1;
    if (canvas.style.cursor) canvas.style.cursor = '';
  });
  canvas.addEventListener('pointerup', event => {
    const pointer = pointers.get(event.pointerId);
    pointers.delete(event.pointerId);
    const touch = event.pointerType === 'touch';
    if (pointer && !pointer.dragging
      && Math.hypot(event.clientX - pointer.startX, event.clientY - pointer.startY) <= (touch ? 9 : 5)) {
      tapScene(event.clientX, event.clientY, touch);
    }
  });
  for (const name of ['pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(name, event => pointers.delete(event.pointerId));
  }
  // Prevent iOS Safari accidental double-tap / pinch page zoom while tapping sky meteors or zooming the 3D scene.
  let lastTouchEndAt = 0;
  canvas.addEventListener('touchend', event => {
    const now = performance.now();
    if (event.touches.length === 0 && now - lastTouchEndAt < 340) {
      event.preventDefault();
    }
    lastTouchEndAt = now;
  }, {passive: false});
  canvas.addEventListener('dblclick', event => event.preventDefault());
  for (const name of ['gesturestart', 'gesturechange']) {
    canvas.addEventListener(name, event => event.preventDefault(), {passive: false});
  }
  canvas.addEventListener('wheel', event => {
    event.preventDefault();
    const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewportHeight : 1;
    zoom(THREE.MathUtils.clamp(event.deltaY * units * .0012, -.38, .38));
  }, {passive: false});

  canvas.addEventListener('keydown', event => {
    switch (event.key) {
      case 'ArrowLeft': orbit(-17, 0); break;
      case 'ArrowRight': orbit(17, 0); break;
      case 'ArrowUp': orbit(0, 17); break;
      case 'ArrowDown': orbit(0, -17); break;
      case '+': case '=': zoom(-.12); break;
      case '-': case '_': zoom(.12); break;
      case 'Home': reset(); break;
      case 'Enter': if (sceneReady && !reading && starShowPhase === 'idle') lightNear(0, 0, viewportWidth); break;
      case 'Escape': if (pureView) setPureView(false); else if (giftOpen) returnLetter(); break;
      default: return;
    }
    event.preventDefault();
  });
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape' && pureView) setPureView(false);
    if (event.key === ' ' && sceneReady && !reading && !giftDialog.open && !pureView) {
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag !== 'BUTTON' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        event.preventDefault();
        triggerSnowFlurry();
      }
    }
  });
  window.addEventListener('devicemotion', event => {
    if (!sceneReady || paused || motion.matches) return;
    const acc = event.accelerationIncludingGravity || event.acceleration;
    if (!acc) return;
    const mag = Math.hypot(acc.x || 0, acc.y || 0, acc.z || 0);
    const now = performance.now();
    if (mag > 22 && now - lastShakeAt > 4500) {
      lastShakeAt = now;
      triggerSnowFlurry();
    }
  });
  resetButton.addEventListener('click', reset);
  new ResizeObserver(resize).observe(canvas);
  resize();
  document.fonts.ready.then(resize);

  let last;
  document.addEventListener('visibilitychange', () => { last = undefined; });
  let time = 0;
  replayButton.addEventListener('click', () => {
    Object.assign(view, home);
    Object.assign(goal, home);
    openingTime = -wind.leadIn;
    last = undefined;
    time = 0;
    paused = false;
    for (const entry of activeLights) poseGlobe(entry, 0, 0);
    activeLights.clear();
    touchLight.intensity = 0;
    returnLetter();
    giftRise = readProgress = 0;
    sceneReady = false;
    cameraIdleTime = 0;
    driftBlend = 0;
    flurryAge = -1;
    snowUniforms.flurry.value = 0;
    nightNotePending = -1;
    constellationUniforms.reveal.value = 0;
    constellationUniforms.draw.value = 0;
    hoveredGiftIndex = -1;
    canvas.style.cursor = '';
    wishBursts.length = 0;
    ornamentSparks.length = 0;
    discoveredGifts.clear();
    finaleTriggered = false;
    finalePending = -1;
    finaleAge = -1;
    wishBornArr.fill(-999);
    wishBornAttr.needsUpdate = true;
    setPureView(false);
    selectPalette(0, true);
    endStarShow();
    giftAction.hidden = starAction.hidden = true;
    if (modeButton) modeButton.hidden = true;
    lightTree();
    wind.update(openingTime);
    updatePause();
    needsRender = true;
  });

  function animate(now) {
    requestAnimationFrame(animate);
    const elapsed = last === undefined ? 0 : Math.max(0, (now - last) / 1000);
    const delta = Math.min(elapsed, .05);
    last = now;
    if (!paused) {
      if (!document.hidden && openingTime < openingDuration) {
        openingTime = Math.min(openingTime + elapsed, openingDuration);
        wind.update(openingTime);
        if (openingTime >= 0) lightTree();
      }
      time += delta;
      snowUniforms.time.value = time;
      skyUniforms.time.value = time;
      glowUniforms.time.value = time;
      crownUniforms.clock.value = time;
      meteorUniforms.time.value = time;
      meteorUniforms.enabled.value = sceneReady && !motion.matches ? 1 : 0;
      wishMeteorUniforms.wishClock.value = time;
      if (flurryAge >= 0) {
        flurryAge += delta;
        const f = smoothstep(flurryAge, 0, .45) * (1 - smoothstep(flurryAge, 2.1, 4.6));
        snowUniforms.flurry.value = f;
        flurrySpin += f * 1.85 * delta;
        snowUniforms.flurrySpin.value = flurrySpin;
        if (flurryAge > 4.65) {
          flurryAge = -1;
          snowUniforms.flurry.value = 0;
        }
      }
      if (sceneReady && pointers.size === 0) cameraIdleTime += delta;
      const driftTarget = (!sceneReady || motion.matches || pointers.size > 0)
        ? 0 : smoothstep(cameraIdleTime, 1.2, 4.0);
      driftBlend = lerp(driftBlend, driftTarget, 1 - Math.exp(-2.4 * delta));
    }
    const interacting = updateInteractions(delta);
    let moving = false;
    for (const key of ['azimuth', 'polar', 'zoom']) {
      if (Math.abs(goal[key] - view[key]) > .0004) {
        view[key] = THREE.MathUtils.lerp(view[key], goal[key], motion.matches ? 1 : 1 - Math.exp(-16 * delta));
        moving = true;
      } else {
        view[key] = goal[key];
      }
    }
    if (needsRender || moving || interacting || !paused) {
      frameCamera();
      if (starShowPhase !== 'idle') {
        const cursorActive = (starShowPhase === 'exploring' || starShowPhase === 'reforming')
          && cursorState.over && cursorState.idleTime < 1.35;
        starShow.updateCursor(camera, cursorState.ndcX, cursorState.ndcY, cursorActive, delta);
      } else if (sceneReady && !motion.matches) {
        const starBreath = .5 + .5 * Math.sin(time * 2.1);
        starHalo.scale.setScalar(3.28 + .26 * starBreath);
        starHalo.material.opacity = .85 + .11 * starBreath;
      }
      poseGift();
      renderer.render(scene, camera);
      drawStarDust(delta);
      needsRender = moving;
    }
  }
  requestAnimationFrame(animate);
}

let renderer;
try {
  renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: true});
} catch (error) {
  document.documentElement.classList.remove('scene-pending');
  document.querySelector('#scene-error').hidden = false;
  snowButton.disabled = resetButton.disabled = replayButton.disabled = starAction.disabled = true;
  if (modeButton) modeButton.disabled = true;
  if (pureButton) pureButton.disabled = true;
  canvas.removeAttribute('tabindex');
  const {clientWidth, clientHeight} = canvas;
  drawForest(clientWidth, clientHeight, 1, clientWidth <= 900 && clientHeight > clientWidth ? .5 : .68);
  console.error(error);
}
if (renderer) createWinterScene(THREE, renderer);
