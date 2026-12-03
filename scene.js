'use strict';

const canvas = document.querySelector('#scene');
const forest = document.querySelector('#forest');
const snowButton = document.querySelector('#snow-toggle');
const resetButton = document.querySelector('#reset-view');
const greeting = document.querySelector('.greeting');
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
  sky.addColorStop(0, '#10131e');
  sky.addColorStop(.48, '#1d2333');
  sky.addColorStop(1, '#171623');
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
  haze(lightX, height * .32, lightRadius, [[0, '#8c6880b8'], [.42, '#6b5a7b6b'], [1, '#55537500']], 1, .94);
  haze(lightX + width * .13, height * .52, lightRadius, [[0, '#77648193'], [.53, '#51537044'], [1, '#52547300']], 1, .86);
  haze(lightX - width * .13, horizon, lightRadius, [[0, '#7c576477'], [.56, '#6e4e6633'], [1, '#6e4e6600']], 1, .43);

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
    {foot: .72, low: .12, high: .31, spacing: 10, color: 'rgba(37,40,62,.42)'},
    {foot: .8, low: .19, high: .47, spacing: 26, color: 'rgba(20,27,43,.56)'},
    {foot: .87, low: .23, high: .60, spacing: 58, color: 'rgba(13,20,32,.78)'},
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
  ctx.globalAlpha = .62;
  ctx.fillStyle = ctx.createPattern(tile, 'repeat');
  ctx.fillRect(0, 0, width, height);
}

function createWinterScene(THREE, renderer) {
  const random = seededRandom(214032);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(39, 1, .1, 100);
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

  // The original framing uses 3.2 scene units per metre.
  const unitsPerMetre = 3.2;
  const firHeight = 2.2 * unitsPerMetre;
  const up = new THREE.Vector3(0, 1, 0);
  function crownRadius(y) {
    const fraction = THREE.MathUtils.clamp((firHeight - y) / (firHeight - .96), 0, 1);
    return .035 + 2.43 * Math.pow(fraction, .82);
  }

  function paintedTexture(width, height, draw) {
    const tile = document.createElement('canvas');
    tile.width = width;
    tile.height = height;
    draw(tile.getContext('2d'), width, height);
    const texture = new THREE.CanvasTexture(tile);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    return texture;
  }
  const grainRandom = seededRandom(7182);
  const barkMap = paintedTexture(128, 256, (ctx, w, h) => {
    ctx.fillStyle = '#694e3c';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 940; i++) {
      const x = grainRandom() * w, y = grainRandom() * h;
      const length = 2 + grainRandom() * 34;
      ctx.strokeStyle = i % 3 ? '#402f2773' : '#a58a694f';
      ctx.lineWidth = .6 + grainRandom() * 1.7;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x - 1, y + length * .45, x + 1.8, y + length * .7, x + .8, y + length);
      ctx.stroke();
    }
  });
  barkMap.repeat.set(2, 5);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.025, .145, firHeight - .12, 19),
    new THREE.MeshStandardMaterial({map: barkMap, bumpMap: barkMap, bumpScale: .024, roughness: .95}));
  trunk.position.y = (firHeight + .12) / 2;
  scene.add(trunk);

  const timberMap = paintedTexture(192, 64, (ctx, w, h) => {
    ctx.fillStyle = '#ac8054';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 165; i++) {
      const y = grainRandom() * h, x = grainRandom() * w;
      ctx.strokeStyle = i % 3 ? '#68422742' : '#ead2a03f';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + 17, y - 2, x + 40, y + 2.1, x + 74, y);
      ctx.stroke();
    }
  });
  const standWood = new THREE.MeshStandardMaterial({map: timberMap, roughness: .82});
  for (const [turn, level] of [[.28, .115], [.28 + Math.PI / 2, .23]]) {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(1.12, .145, .22), standWood);
    foot.position.y = level;
    foot.rotation.y = turn;
    scene.add(foot);
  }
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(.205, .235, .30, 12), standWood);
  collar.position.y = .32;
  scene.add(collar);

  const blades = [], bladeColors = [], axes = [], tierTips = [];
  const rootGreen = new THREE.Color(0x193726), deepGreen = new THREE.Color(0x264933);
  const matureGreen = new THREE.Color(0x426b45), freshGreen = new THREE.Color(0x7c9b5e);
  const tint = new THREE.Color(), end = new THREE.Vector3(), stem = new THREE.Vector3();
  function needlesOnTwig(base, twig, bearing, vigour, growth) {
    const leaves = Math.ceil(3 + twig.length() * 7);
    const acrossX = -Math.sin(bearing), acrossZ = Math.cos(bearing);
    const midGreen = deepGreen.clone().lerp(matureGreen, .28 + growth * .33);
    let lastLeft, lastRidge, lastRight;
    for (let n = 0; n <= leaves; n++) {
      const f = n / leaves;
      stem.copy(base).addScaledVector(twig, f);
      stem.y += .036 * Math.sin(Math.PI * f);
      // The interior needles overlap into a dark spine, even below pixel resolution.
      const half = (.012 + .060 * Math.sin(Math.PI * f)) * vigour * (n % 2 ? .82 : 1);
      const left = [stem.x + half * acrossX, stem.y, stem.z + half * acrossZ];
      const right = [stem.x - half * acrossX, stem.y, stem.z - half * acrossZ];
      const ridge = [stem.x, stem.y + half * .43, stem.z];
      if (n && (n % 2 === 0 || n === leaves)) {
        blades.push(...lastLeft, ...lastRidge, ...left, ...left, ...lastRidge, ...ridge,
          ...lastRidge, ...lastRight, ...ridge, ...ridge, ...lastRight, ...right);
        for (let v = 0; v < 12; v++) {
          const c = v % 3 === 1 ? deepGreen : midGreen;
          bladeColors.push(c.r, c.g, c.b);
        }
      }
      if (n % 2 === 0) {
        lastLeft = left; lastRidge = ridge; lastRight = right;
      }
      for (let j = 0; j < 4; j++) {
        const side = j % 2 ? -1 : 1;
        const heading = bearing + side * (.44 + .31 * (j % 3) + random() * .46);
        const length = (.074 + random() * .064) * vigour * (1 - .16 * f);
        const dx = Math.cos(heading), dz = Math.sin(heading);
        const width = (.011 + .005 * random()) * vigour;
        end.set(stem.x + dx * length, stem.y + length * (.11 + .22 * (j % 3) + .28 * f), stem.z + dz * length);
        blades.push(stem.x - dz * width, stem.y, stem.z + dx * width,
          stem.x + dz * width, stem.y, stem.z - dx * width, end.x, end.y, end.z);
        tint.copy(deepGreen).lerp(matureGreen, .23 + .64 * random())
          .lerp(freshGreen, (.15 + .55 * growth) * (.24 + .76 * f) * (.42 + .58 * random()));
        bladeColors.push(rootGreen.r, rootGreen.g, rootGreen.b, tint.r * .68, tint.g * .68, tint.b * .68, tint.r, tint.g, tint.b);
      }
    }
  }

  // Each whorl carries long drooping leaders and shorter, raised interior fans.
  for (let tier = 0; tier < 8; tier++) {
    const seat = 1.56 + tier * .704;
    const taper = 1 - .66 * (tier / 7) ** 2.3;
    const span = crownRadius(seat - .44);
    const spokes = Math.round(8 + 3.6 * span);
    const tips = [];
    tierTips.push(tips);
    for (let spoke = 0; spoke < spokes * 2; spoke++) {
      const inner = spoke % 2;
      const angle = tier * 2.39996 + spoke * Math.PI / spokes + (random() - .5) * .12;
      const reach = span * (.92 + random() * .14) * (inner ? .83 : 1);
      const seatY = seat + (random() - .5) * .18 * taper + (inner ? .27 * taper : 0);
      const sag = (.18 + .23 * reach) * (.84 + random() * .32);
      const sweep = (random() - .5) * .27;
      const stations = Math.round(9 + reach * 4);
      let previous;
      for (let step = 0; step <= stations; step++) {
        const f = step / stations;
        const bearing = angle + sweep * f;
        const y = seatY + taper * (.16 * Math.sin(Math.PI * f) + .12 * Math.pow(f, 5)) - sag * Math.pow(f, 1.35);
        const base = positionAlong(bearing, .035 + reach * f, y);
        if (previous) axes.push({start: previous, end: base, width: (.013 + reach * .009) * (1.1 - .77 * f)});
        previous = base;
        const fan = (.22 + .24 * reach) * (.41 + .59 * Math.sin(Math.PI * (.12 + .85 * f))) * (.70 + .30 * taper);
        for (const side of [-1, 1]) {
          const direction = bearing + side * (.52 + random() * .46);
          const length = fan * (.81 + .36 * random());
          const twig = positionAlong(direction, length, (.13 + .20 * random()) * (1 - .33 * f) * taper);
          needlesOnTwig(base, twig, direction, (.90 + .23 * random()) * (.62 + .38 * taper), .22 + .68 * f);
          if (step % 4 === 1 && f < .88) {
            const fork = base.clone().addScaledVector(twig, .4);
            const heading = direction + side * .58;
            needlesOnTwig(fork, positionAlong(heading, length * .59, .11), heading, .83, .58);
          }
        }
        if (step % 3 === 1 && f < .88) {
          const heading = bearing + .46 * Math.sin(spoke + step);
          const rise = (.22 + random() * .30) * (1 - .38 * f);
          needlesOnTwig(base, positionAlong(heading, .23 + .11 * random(), rise), heading, .79, .76);
        }
        if (!inner && step === stations - 1) tips.push({angle: bearing, point: base.clone()});
      }
    }
  }
  for (let n = 0; n < 38; n++) {
    const f = n / 37, angle = n * 2.4;
    needlesOnTwig(new THREE.Vector3(0, firHeight - .87 + .79 * f, 0),
      positionAlong(angle, .37 * (1 - f) + .009, .13 - .09 * f), angle, .86 - .50 * f, .9);
  }

  const skeleton = new THREE.InstancedMesh(new THREE.CylinderGeometry(.62, 1, 1, 5),
    new THREE.MeshLambertMaterial({color: 0x493b2a}), axes.length);
  const segment = new THREE.Object3D();
  const delta = new THREE.Vector3();
  axes.forEach(({start, end, width}, i) => {
    delta.subVectors(end, start);
    segment.scale.set(width, delta.length(), width);
    segment.quaternion.setFromUnitVectors(up, delta.normalize());
    segment.position.copy(start).lerp(end, .5);
    segment.updateMatrix();
    skeleton.setMatrixAt(i, segment.matrix);
  });
  scene.add(skeleton);
  const foliage = new THREE.BufferGeometry();
  foliage.setAttribute('position', new THREE.Float32BufferAttribute(blades, 3));
  foliage.setAttribute('color', new THREE.Float32BufferAttribute(bladeColors, 3));
  foliage.computeVertexNormals();
  scene.add(new THREE.Mesh(foliage, new THREE.MeshLambertMaterial({
    vertexColors: true, side: THREE.DoubleSide, emissive: 0x18351f, emissiveIntensity: .38,
  })));

  const glows = [];
  const thread = [];
  function onCrown(angle, y, offset = 0) {
    const ripples = .033 * Math.cos(angle * 3 + y * 1.8) + .022 * Math.sin(5 * angle - y);
    return positionAlong(angle, crownRadius(y) * (1 + ripples) + offset, y);
  }
  const lampCount = 300;
  for (let i = 0; i <= 1000; i++) {
    const t = i / 1000, angle = (.06 + 10 * t) * TAU;
    const y = 1.05 + 5.81 * t + .045 * Math.sin(angle * 1.25 + .4);
    thread.push(onCrown(angle, y, .012));
  }
  const wire = new THREE.CatmullRomCurve3(thread);
  wire.arcLengthDivisions = 1800;
  const wireLength = wire.getLength();
  // Approximate a 2700 K emitter on an sRGB display, with a pale hot core.
  const ledWarmth = new THREE.Color(0xffa757);
  const ledCore = ledWarmth.clone().lerp(new THREE.Color(0xfff1cc), .59);
  wire.getSpacedPoints(lampCount - 1).forEach((position, i) => {
    glows.push({position, tint: ledWarmth, size: .17 + random() * .10,
      phase: random() * TAU, distance: wireLength * i / (lampCount - 1)});
  });
  const wireGeometry = new THREE.BufferGeometry().setFromPoints(thread);
  scene.add(new THREE.Line(wireGeometry, new THREE.LineBasicMaterial({color: 0x203b28, transparent: true, opacity: .64})));
  const bulbGeometry = new THREE.SphereGeometry(.016, 6, 4);
  const bulbs = new THREE.InstancedMesh(bulbGeometry, new THREE.MeshBasicMaterial({toneMapped: false}), glows.length);
  const bulbMatrix = new THREE.Matrix4();
  glows.forEach(({position}, i) => bulbs.setMatrixAt(i, bulbMatrix.makeTranslation(position.x, position.y, position.z)));
  scene.add(bulbs);
  // A few short-range lights give nearby needles and ornaments a warm reflection.
  const reflectedLights = [12, 86, 158, 223].map(index => {
    const light = new THREE.PointLight(ledWarmth, 0, 1.3);
    light.position.copy(glows[index].position);
    scene.add(light);
    return {light, index};
  });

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
    [0xc59b52, .61, .58], [0x79142a, .19, .57],
    [0xe4c49b, .34, .72], [0xf1eee4, .82, .10],
  ].map(([color, roughness, metalness]) => new THREE.MeshStandardMaterial({
    color, roughness, metalness, envMap: reflectionTexture, envMapIntensity: 1.08,
  }));
  const gold = new THREE.MeshStandardMaterial({color: 0xc6a264, roughness: .44, metalness: .53, envMap: reflectionTexture});
  const ornamentGeometry = new THREE.SphereGeometry(1, 18, 12);
  const capGeometry = new THREE.CylinderGeometry(.021, .027, .032, 10);
  const hangers = [];
  const occupiedTips = new Set();
  function hang(tier, azimuth, drop) {
    const tips = tierTips[tier].filter(tip => !occupiedTips.has(tip));
    const nearest = tips.reduce((best, tip) =>
      Math.cos(tip.angle - azimuth) > Math.cos(best.angle - azimuth) ? tip : best);
    occupiedTips.add(nearest);
    const hook = nearest.point.clone();
    const pendant = hook.clone();
    pendant.y -= drop;
    hangers.push(hook, pendant);
    return pendant;
  }
  const perTier = [7, 6, 5, 4, 4, 3, 2, 1];
  let ornament = 0;
  perTier.forEach((count, tier) => {
    for (let j = 0; j < count; j++, ornament++) {
      const angle = 1.38 + tier * 2.4 + j * TAU / count;
      const diameter = (.04 + .04 * (.24 * (1 - tier / 7) + .76 * random())) * unitsPerMetre;
      const radius = diameter / 2;
      const capPoint = hang(tier, angle, .085 + .055 * random());
      const sphere = new THREE.Mesh(ornamentGeometry, baubleMaterials[ornament % 4]);
      sphere.position.copy(capPoint);
      sphere.position.y -= radius + .011;
      sphere.scale.setScalar(radius);
      const cap = new THREE.Mesh(capGeometry, gold);
      cap.position.copy(capPoint);
      scene.add(sphere, cap);
    }
  });

  const satin = new THREE.MeshPhysicalMaterial({
    color: 0xc5a166, roughness: .43, metalness: .24, side: THREE.DoubleSide,
    sheen: .7, sheenColor: 0xffdc96, sheenRoughness: .42, envMap: reflectionTexture,
  });
  for (let strip = 0; strip < 2; strip++) {
    const vertices = [], indices = [];
    for (let i = 0; i <= 310; i++) {
      const t = i / 310, angle = 1.1 + strip * Math.PI + t * 1.62 * TAU + .1 * Math.sin(11 * t);
      const y = 6.67 - 5.58 * t + (.06 + .08 * t) * Math.sin(4 * angle);
      const roll = .43 + .52 * Math.sin(angle * 3.2 + strip);
      for (const side of [-1, 0, 1]) {
        const width = side * (.029 + .012 * t);
        const p = onCrown(angle, y, .025 + .048 * Math.sin(3 * angle + .6)
          + width * Math.sin(roll) + (side === 0 ? .009 : 0));
        vertices.push(p.x, y + width * Math.cos(roll), p.z);
      }
      if (i > 0) {
        const k = i * 3;
        indices.push(k - 3, k, k - 2, k - 2, k, k + 1, k - 2, k + 1, k - 1, k - 1, k + 1, k + 2);
      }
    }
    const ribbon = new THREE.BufferGeometry();
    ribbon.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    ribbon.setIndex(indices);
    ribbon.computeVertexNormals();
    scene.add(new THREE.Mesh(ribbon, satin));
  }

  // Overlapping woody scales open towards the rounded end of each hanging cone.
  const scales = [], scaleColors = [];
  const umber = new THREE.Color(0x503524), ochre = new THREE.Color(0x967250);
  for (let row = 0; row < 9; row++) {
    const f = (row + .5) / 9, radius = .11 * Math.pow(Math.sin(Math.PI * f), .64) * (1.14 - .31 * f);
    const count = Math.round(5 + 5 * Math.sin(Math.PI * f));
    for (let j = 0; j < count; j++) {
      const angle = TAU * j / count + row * 2.4, y = -.32 * f;
      const root = positionAlong(angle, radius * .44, y + .045);
      const left = positionAlong(angle - 2.6 / count, radius, y - .012);
      const right = positionAlong(angle + 2.6 / count, radius, y - .012);
      const point = positionAlong(angle, radius * 1.08, y - .037);
      const ridge = positionAlong(angle, radius + .006, y + .009);
      for (const v of [root, left, ridge, root, ridge, right, left, point, ridge, ridge, point, right]) {
        scales.push(v.x, v.y, v.z);
        const c = v === root ? umber : ochre;
        const shade = v === point ? 1.12 : .65 + .35 * f;
        scaleColors.push(c.r * shade, c.g * shade, c.b * shade);
      }
    }
  }
  const coneShape = new THREE.BufferGeometry();
  coneShape.setAttribute('position', new THREE.Float32BufferAttribute(scales, 3));
  coneShape.setAttribute('color', new THREE.Float32BufferAttribute(scaleColors, 3));
  coneShape.computeVertexNormals();
  const coneMaterial = new THREE.MeshStandardMaterial({vertexColors: true, roughness: .98, side: THREE.DoubleSide});
  for (let i = 0; i < 6; i++) {
    const cone = new THREE.Mesh(coneShape, coneMaterial);
    cone.position.copy(hang(i, 1.86 + i * 2.4, .056));
    cone.rotation.set(.12 * Math.cos(i), i * 1.47, .18 * Math.sin(i + .6));
    scene.add(cone);
  }

  const orangeMap = paintedTexture(192, 192, (ctx) => {
    ctx.translate(96, 96);
    const pulp = ctx.createRadialGradient(-8, 4, 6, 0, 0, 96);
    for (const [stop, color] of [[0, '#d7aa51'], [.44, '#b96927'], [.82, '#ce8535'],
      [.86, '#ebbf70'], [.92, '#e8b665'], [.96, '#a95b28'], [1, '#814021']]) pulp.addColorStop(stop, color);
    ctx.fillStyle = pulp;
    ctx.fillRect(-96, -96, 192, 192);
    for (let j = 0; j < 11; j++) {
      const a = j * TAU / 11 + grainRandom() * .09;
      ctx.strokeStyle = '#f5d09ab5';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-3, 2);
      ctx.quadraticCurveTo(43 * Math.cos(a + .05), 43 * Math.sin(a + .05), 82 * Math.cos(a), 82 * Math.sin(a)); ctx.stroke();
    }
    for (let i = 0; i < 1900; i++) {
      const a = grainRandom() * TAU, r = Math.sqrt(grainRandom()) * 81;
      ctx.strokeStyle = i % 3 ? '#fed99a50' : '#71381765';
      ctx.beginPath(); ctx.moveTo(r * Math.cos(a), r * Math.sin(a));
      ctx.lineTo((r + 2) * Math.cos(a + .014), (r + 2) * Math.sin(a + .014)); ctx.stroke();
    }
  });
  const orangeFace = new THREE.MeshStandardMaterial({map: orangeMap, roughness: .84});
  const rind = new THREE.MeshStandardMaterial({color: 0x97552a, roughness: .92});
  const sliceShape = new THREE.CylinderGeometry(.112, .114, .018, 40);
  sliceShape.rotateX(Math.PI / 2);
  for (const [i, tier] of [0, 2, 3, 5].entries()) {
    const angle = 1.21 + i * 2.74;
    const slice = new THREE.Mesh(sliceShape, [rind, orangeFace, orangeFace]);
    slice.position.copy(hang(tier, angle, .06));
    slice.position.y -= .10;
    slice.rotation.set(.21 * Math.cos(i), Math.PI / 2 - angle, .25 * Math.sin(i + .5));
    scene.add(slice);
  }
  scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(hangers),
    new THREE.LineBasicMaterial({color: 0x967b54, transparent: true, opacity: .63})));

  // The topper is a bevelled, double-sided star that also turns with the tree.
  const star = new THREE.Group();
  const starRadius = .15 * unitsPerMetre / (1 + Math.cos(Math.PI / 5));
  star.position.set(0, firHeight + starRadius * Math.cos(Math.PI / 5) - .025, 0);
  star.rotation.y = .22;
  const facets = [];
  const starColors = [];
  const border = [];
  for (let i = 0; i < 10; i++) {
    const angle = Math.PI / 2 + i * TAU / 10;
    const radius = starRadius * (i % 2 ? .425 : 1);
    border.push(new THREE.Vector3(radius * Math.cos(angle), radius * Math.sin(angle), 0));
  }
  const facetTints = [0xffe2a3, 0xd2a05d, 0xffedc1, 0xad6940].map(hex => new THREE.Color(hex));
  for (const side of [1, -1]) {
    for (let i = 0; i < 10; i++) {
      const a = border[i];
      const b = border[(i + 1) % 10];
      facets.push(0, .006, side * starRadius * .29, ...(side > 0 ? a : b), ...(side > 0 ? b : a));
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
  });
  star.add(new THREE.Mesh(starGeometry, starMaterial));
  const starEdge = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(border), new THREE.LineBasicMaterial({color: 0xffe4b2, transparent: true, opacity: .08}));
  star.add(starEdge);
  scene.add(star);
  const starHalo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: gradientTexture(128, [[0, '#fff1cdeb'], [.12, '#ffda9994'], [.38, '#ffbc6a36'], [.70, '#ffac6110'], [1, '#ffac6100']]),
    depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0,
  }));
  starHalo.position.copy(star.position);
  const starLight = new THREE.PointLight(0xffcf94, 0, 2.25);
  starLight.position.copy(star.position);
  starLight.position.y += .18;
  scene.add(starHalo, starLight);

  const lightGeometry = new THREE.BufferGeometry().setFromPoints(glows.map(glow => glow.position));
  lightGeometry.setAttribute('tint', new THREE.Float32BufferAttribute(glows.flatMap(({tint}) => [tint.r, tint.g, tint.b]), 3));
  lightGeometry.setAttribute('diameter', new THREE.Float32BufferAttribute(glows.map(glow => glow.size), 1));
  lightGeometry.setAttribute('phase', new THREE.Float32BufferAttribute(glows.map(glow => glow.phase), 1));
  const filament = new THREE.Float32BufferAttribute(new Float32Array(glows.length), 1);
  filament.setUsage(THREE.DynamicDrawUsage);
  lightGeometry.setAttribute('filament', filament);
  const glowUniforms = {time: {value: 0}, focalPixels: {value: 1}};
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
        flare = smoothstep(.24, .27, diameter);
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
  scene.add(new THREE.Points(lightGeometry, glowMaterial));

  const giftShadows = [];
  const ground = new THREE.Mesh(new THREE.CircleGeometry(7.7, 96), new THREE.ShaderMaterial({
    uniforms: {giftShadows: {value: giftShadows}},
    transparent: true, depthWrite: true,
    vertexShader: `
      varying vec2 terrain;
      void main() {
        terrain = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 giftShadows[7];
      varying vec2 terrain;
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      void main() {
        float radius = length(terrain + .13 * sin(terrain.yx * 2.1));
        float edge = 1.0 - smoothstep(3.4, 7.56, radius);
        float warmth = exp(-.39 * length((terrain - vec2(-.65, -1.42)) * vec2(.79, .9)));
        float shadow = .59 * exp(-.44 * radius * radius);
        for (int i = 0; i < 7; i++) {
          vec2 offset = (terrain - giftShadows[i].xy) / giftShadows[i].z;
          shadow = max(shadow, .63 * exp(-1.65 * dot(offset, offset)));
        }
        float grain = .016 * (hash(floor(terrain * 148.0)) - .5);
        float ripple = .011 * sin(terrain.y * 7.0 + sin(terrain.x * 2.0));
        vec3 color = mix(vec3(.134, .141, .215), vec3(.39, .252, .212), warmth) * (1.0 - shadow);
        if (edge < .009) discard;
        gl_FragColor = vec4(color + grain + ripple, edge * .91);
        #include <colorspace_fragment>
      }
    `,
  }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -.09;
  scene.add(ground);

  const paperGrain = paintedTexture(96, 96, (ctx, w, h) => {
    ctx.fillStyle = '#f7efe2'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) {
      ctx.fillStyle = i % 3 ? '#98754d34' : '#fff8e570';
      ctx.fillRect(grainRandom() * w, grainRandom() * h, .65 + grainRandom() * 2.1, .7);
    }
  });
  function skirtHeight(f, angle) {
    const fold = .5 + .5 * Math.cos(11 * angle + 1.2 * Math.sin(3 * angle) + 2.1 * f);
    return -.075 + .19 * (1 - f) ** 2 + (.012 + .14 * Math.sin(Math.PI * f)) * fold;
  }
  function present(x, z, width, height, depth, rotation, color) {
    giftShadows.push(new THREE.Vector3(x, -z, Math.max(width, depth) * .74));
    const gift = new THREE.Group();
    const onSkirt = THREE.MathUtils.clamp((Math.hypot(x, z) - .30) / 2.17, 0, 1);
    gift.position.set(x, skirtHeight(onSkirt, Math.atan2(z, x)) - .018, z);
    gift.rotation.y = rotation;
    const wrapping = new THREE.MeshStandardMaterial({color, map: paperGrain, roughness: .94});
    const ribbon = new THREE.MeshStandardMaterial({color: 0x94243a, roughness: .45, metalness: .16, envMap: reflectionTexture});
    function box(w, h, d, y, material) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
      mesh.position.y = y;
      gift.add(mesh);
    }
    box(width, height, depth, height / 2, wrapping);
    box(width * 1.031, height * .133, depth * 1.031, height * .94, wrapping);
    box(width * .14, height * 1.021, depth * 1.044, height * .505, ribbon);
    box(width * 1.044, height * 1.017, depth * .16, height * .505, ribbon);
    for (const side of [-1, 1]) {
      const bow = new THREE.CubicBezierCurve3(
        new THREE.Vector3(0, height * 1.018, 0),
        new THREE.Vector3(side * width * .47, height + width * .30, .02),
        new THREE.Vector3(side * width * .36, height + width * .015, .05),
        new THREE.Vector3(0, height * 1.018, .018)
      );
      gift.add(new THREE.Mesh(new THREE.TubeGeometry(bow, 18, width * .021, 6), ribbon));
    }
    scene.add(gift);
  }
  present(-1.35, .97, .82, .45, .57, -.27, 0xbe9366);
  present(-1.64, 1.50, .49, .32, .41, .18, 0xcda878);
  present(1.09, 1.40, .76, .51, .56, .20, 0xb58960);
  present(1.69, .89, .47, .32, .41, -.39, 0xcd9e70);
  present(.13, -1.55, .72, .45, .53, -.27, 0xba926a);
  present(-1.38, -.82, .54, .36, .43, .12, 0xc6a277);
  present(1.39, -.68, .47, .28, .39, .52, 0xb88b61);

  const knitting = paintedTexture(64, 64, (ctx, w, h) => {
    ctx.fillStyle = '#bfad97'; ctx.fillRect(0, 0, w, h);
    for (let row = -1; row <= 4; row++) {
      for (let col = -1; col <= 4; col++) {
        const x = col * 16, y = row * 16 + (col % 2) * 1.5;
        for (const [width, color] of [[5.8, '#b29f88'], [4.3, '#d6c7af'], [1.2, '#e9ddc6']]) {
          ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x - 6, y - 2); ctx.quadraticCurveTo(x - 5, y + 5, x, y + 12);
          ctx.moveTo(x + 6, y - 2); ctx.quadraticCurveTo(x + 5, y + 5, x, y + 12); ctx.stroke();
        }
      }
    }
  });
  const clothVertices = [], clothUVs = [], clothColors = [], clothIndices = [];
  for (let ring = 0; ring <= 18; ring++) {
    const f = ring / 18;
    for (let k = 0; k <= 144; k++) {
      const angle = k * TAU / 144;
      const r = .30 + f * (2.17 + .037 * Math.cos(11 * angle + Math.sin(3 * angle)) + .065 * Math.sin(3 * angle));
      const x = r * Math.cos(angle), z = r * Math.sin(angle);
      const y = skirtHeight(f, angle);
      clothVertices.push(x, y, z); clothUVs.push(29 * k / 144, 8 * f);
      let shade = .86 - .50 * Math.exp(-.42 * r * r);
      for (const gift of giftShadows) {
        const d2 = ((x - gift.x) ** 2 + (z + gift.y) ** 2) / (gift.z * gift.z);
        shade -= .22 * Math.exp(-2.3 * d2);
      }
      clothColors.push(shade, shade, shade);
      if (ring && k) {
        const n = ring * 145 + k;
        clothIndices.push(n - 146, n - 145, n, n - 146, n, n - 1);
      }
    }
  }
  const skirt = new THREE.BufferGeometry();
  skirt.setAttribute('position', new THREE.Float32BufferAttribute(clothVertices, 3));
  skirt.setAttribute('uv', new THREE.Float32BufferAttribute(clothUVs, 2));
  skirt.setAttribute('color', new THREE.Float32BufferAttribute(clothColors, 3));
  skirt.setIndex(clothIndices); skirt.computeVertexNormals();
  scene.add(new THREE.Mesh(skirt, new THREE.MeshStandardMaterial({
    color: 0xf3e5cf, map: knitting, bumpMap: knitting, bumpScale: .012, vertexColors: true, roughness: 1, side: THREE.DoubleSide,
  })));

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
  for (let i = 0; i < snowCount; i++) {
    snowPositions.set([(random() - .5) * 30, random() * 14 - .16, (random() - .5) * 27], i * 3);
    snowSizes[i] = random() < .12 ? .095 + random() * .10 : .018 + random() * .065;
    snowPhases[i] = random() * TAU;
    snowSpeeds[i] = .14 + random() * .23;
  }
  const snowGeometry = new THREE.BufferGeometry();
  snowGeometry.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
  snowGeometry.setAttribute('diameter', new THREE.BufferAttribute(snowSizes, 1));
  snowGeometry.setAttribute('phase', new THREE.BufferAttribute(snowPhases, 1));
  snowGeometry.setAttribute('speed', new THREE.BufferAttribute(snowSpeeds, 1));
  const snowUniforms = {time: {value: 0}, focalPixels: {value: 1}, crystal: {value: new THREE.CanvasTexture(snowTexture)}};
  const snowMaterial = new THREE.ShaderMaterial({
    uniforms: snowUniforms, transparent: true, depthWrite: false,
    vertexShader: `
      uniform float time, focalPixels;
      attribute float diameter, phase, speed;
      varying float size, spin, strength, softness;
      void main() {
        vec3 point = position;
        point.y = mod(point.y + .16 - time * speed, 14.0) - .16;
        point.x += sin(time * .46 + phase + point.y * .39) * (.19 + speed * .39) + .10 * sin(time * .23 + phase);
        point.z += .24 * cos(time * .26 + phase);
        vec4 eye = modelViewMatrix * vec4(point, 1.0);
        size = clamp(focalPixels * diameter / max(.5, -eye.z), 1.05, 36.0);
        gl_PointSize = size;
        spin = phase + time * (.14 + speed * .23);
        softness = max(1.0 - smoothstep(3.0, 7.0, -eye.z), .72 * smoothstep(18.0, 29.0, -eye.z));
        strength = (.39 + .31 * sin(phase * 3.0)) * smoothstep(.55, 1.7, -eye.z) * (1.0 - smoothstep(14.0, 31.0, -eye.z));
        strength *= smoothstep(-.16, .28, point.y) * (1.0 - smoothstep(13.2, 13.84, point.y));
        gl_Position = projectionMatrix * eye;
      }
    `,
    fragmentShader: `
      uniform sampler2D crystal;
      varying float size, spin, strength, softness;
      void main() {
        vec2 p = gl_PointCoord - .5;
        float radius = length(p) * 2.0;
        vec2 q = mat2(cos(spin), -sin(spin), sin(spin), cos(spin)) * p + .5;
        float shape = texture2D(crystal, q).a;
        float dotAlpha = 1.0 - smoothstep(.14, .92, radius);
        float bokeh = exp(-2.9 * radius * radius) * (1.0 - smoothstep(.65, 1.0, radius)) * .58;
        float flake = mix(dotAlpha, shape, smoothstep(5.0, 11.0, size));
        gl_FragColor = vec4(vec3(.82, .85, 1.0), strength * mix(flake, bokeh, softness));
      }
    `,
  });
  const snowfall = new THREE.Points(snowGeometry, snowMaterial);
  snowfall.frustumCulled = false;
  snowfall.renderOrder = 5;
  scene.add(snowfall);

  const firstBulbAt = .18;
  const travelTime = 5.5;
  const warmup = .22;
  const strandEnd = firstBulbAt + travelTime + warmup;
  const openingDuration = strandEnd + 1.25;
  const unlitGlass = new THREE.Color(0x3e382e);
  const ember = new THREE.Color(0xff8a36);
  const bulbColor = new THREE.Color();
  let openingTime = motion.matches ? openingDuration : 0;
  function lightTree() {
    glows.forEach(({distance}, i) => {
      const arrival = firstBulbAt + travelTime * distance / wireLength;
      const heat = THREE.MathUtils.smoothstep(openingTime, arrival, arrival + warmup);
      filament.setX(i, heat);
      bulbColor.lerpColors(unlitGlass, ember, heat).lerp(ledCore, heat * heat);
      bulbs.setColorAt(i, bulbColor);
    });
    bulbs.instanceColor.needsUpdate = true;
    filament.needsUpdate = true;
    for (const {light, index} of reflectedLights) light.intensity = .24 * filament.getX(index);

    const starHeat = THREE.MathUtils.smoothstep(openingTime, strandEnd, openingDuration);
    starMaterial.color.lerpColors(brass, litGold, starHeat);
    starMaterial.emissiveIntensity = 1.18 * starHeat;
    starEdge.material.opacity = .08 + .64 * starHeat;
    starHalo.material.opacity = starHeat;
    starHalo.scale.setScalar(1.12 + .78 * starHeat);
    starLight.intensity = .55 * starHeat;
  }
  lightTree();

  function updatePause() {
    snowButton.setAttribute('aria-pressed', String(paused));
    snowButton.setAttribute('aria-label', paused ? 'Resume animation' : 'Pause animation');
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
    }
    updatePause();
    needsRender = true;
  });

  function frameCamera() {
    const distance = baseDistance * view.zoom;
    const horizontal = Math.sin(view.polar) * distance;
    camera.position.set(
      Math.sin(view.azimuth) * horizontal,
      Math.max(.21, target.y + Math.cos(view.polar) * distance),
      Math.cos(view.azimuth) * horizontal
    );
    camera.lookAt(target);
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
    camera.aspect = aspect;
    camera.setViewOffset(viewportWidth, viewportHeight, viewportWidth * (.5 - centerX), viewportHeight * (.5 - centerY), viewportWidth, viewportHeight);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(viewportWidth, viewportHeight, false);
    const focalPixels = pixelRatio * viewportHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
    glowUniforms.focalPixels.value = focalPixels;
    snowUniforms.focalPixels.value = focalPixels;
    drawForest(viewportWidth, viewportHeight, Math.min(pixelRatio, 1.35), centerX);
    needsRender = true;
  }

  function orbit(deltaX, deltaY) {
    goal.azimuth -= deltaX * .008;
    goal.polar = THREE.MathUtils.clamp(goal.polar - deltaY * .007, .10, 1.84);
    needsRender = true;
  }

  function zoom(amount) {
    goal.zoom = THREE.MathUtils.clamp(goal.zoom * Math.exp(amount), .59, 1.85);
    needsRender = true;
  }

  function reset() {
    // Use the shorter path back to the opening angle, even after several orbits.
    goal.azimuth = view.azimuth + THREE.MathUtils.euclideanModulo(home.azimuth - view.azimuth + Math.PI, TAU) - Math.PI;
    goal.polar = home.polar;
    goal.zoom = home.zoom;
    needsRender = true;
  }

  canvas.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    pointers.set(event.pointerId, {x: event.clientX, y: event.clientY});
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    const before = pointers.get(event.pointerId);
    if (!before) return;
    const after = {x: event.clientX, y: event.clientY};
    pointers.set(event.pointerId, after);
    if (pointers.size === 1) {
      orbit(after.x - before.x, after.y - before.y);
    } else if (pointers.size === 2) {
      const other = [...pointers.entries()].find(([id]) => id !== event.pointerId)[1];
      const previousDistance = Math.hypot(before.x - other.x, before.y - other.y);
      const nextDistance = Math.hypot(after.x - other.x, after.y - other.y);
      if (previousDistance > 0 && nextDistance > 0) zoom(Math.log(previousDistance / nextDistance));
    }
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(name, event => pointers.delete(event.pointerId));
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
      default: return;
    }
    event.preventDefault();
  });
  resetButton.addEventListener('click', reset);
  new ResizeObserver(resize).observe(canvas);
  resize();

  let last;
  document.addEventListener('visibilitychange', () => { last = undefined; });
  let time = 0;
  function animate(now) {
    requestAnimationFrame(animate);
    const elapsed = last === undefined ? 0 : Math.max(0, (now - last) / 1000);
    const delta = Math.min(elapsed, .05);
    last = now;
    if (!paused) {
      if (!document.hidden && openingTime < openingDuration) {
        openingTime = Math.min(openingTime + elapsed, openingDuration);
        lightTree();
      }
      time += delta;
      snowUniforms.time.value = time;
      glowUniforms.time.value = time;
    }
    let moving = false;
    for (const key of ['azimuth', 'polar', 'zoom']) {
      if (Math.abs(goal[key] - view[key]) > .0004) {
        view[key] = THREE.MathUtils.lerp(view[key], goal[key], motion.matches ? 1 : 1 - Math.exp(-16 * delta));
        moving = true;
      } else {
        view[key] = goal[key];
      }
    }
    if (needsRender || moving || !paused) {
      frameCamera();
      renderer.render(scene, camera);
      needsRender = moving;
    }
  }
  requestAnimationFrame(animate);
}

let renderer;
try {
  renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: true});
} catch (error) {
  document.querySelector('#scene-error').hidden = false;
  snowButton.disabled = resetButton.disabled = true;
  canvas.removeAttribute('tabindex');
  const {clientWidth, clientHeight} = canvas;
  drawForest(clientWidth, clientHeight, 1, clientWidth <= 900 && clientHeight > clientWidth ? .5 : .68);
  console.error(error);
}
if (renderer) createWinterScene(THREE, renderer);
