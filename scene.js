'use strict';

const canvas = document.querySelector('#scene');
const forest = document.querySelector('#forest');
const snowButton = document.querySelector('#snow-toggle');
const resetButton = document.querySelector('#reset-view');
const greeting = document.querySelector('.greeting');
const recipient = greeting.querySelector('h1 em');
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

  // Needle sprays grow from real branches, with pale tips on their upper faces.
  const needles = [];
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

  function crownRadius(height) {
    return 2.72 * Math.pow(Math.max(0, (7.05 - height) / 6.42), .87) + .055;
  }

  const bark = new THREE.Mesh(
    new THREE.CylinderGeometry(.045, .22, 6.95, 11),
    new THREE.MeshStandardMaterial({color: 0x433127, roughness: 1})
  );
  bark.position.y = 3.5;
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
  foliage.computeVertexNormals();
  scene.add(new THREE.Mesh(foliage, new THREE.MeshLambertMaterial({vertexColors: true, side: THREE.DoubleSide})));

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
  scene.add(new THREE.Line(wireGeometry, new THREE.LineBasicMaterial({color: 0x514a34, transparent: true, opacity: .48})));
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
    [0x8c1b34, .38, .84], [0xa9314a, .35, .69], [0xffb29e, .34, .55],
    [0xffca79, .29, .74], [0xf9e8d2, .5, .27], [0x77203a, .29, .86],
  ].map(([color, roughness, metalness]) => new THREE.MeshStandardMaterial({
    color, roughness, metalness, envMap: reflectionTexture, envMapIntensity: 1.35,
  }));
  const gold = new THREE.MeshStandardMaterial({color: 0xf0bc75, roughness: .33, metalness: .61, envMap: reflectionTexture});
  const ornamentGeometry = new THREE.SphereGeometry(1, 21, 14);
  const capGeometry = new THREE.CylinderGeometry(.038, .046, .049, 12);
  const bandGeometry = new THREE.TorusGeometry(1, .019, 5, 34);

  for (let i = 0; i < 59; i++) {
    const t = (i + .55) / 59;
    const y = .88 + 5.59 * t;
    const angle = i * 2.39996 + (random() - .5) * .20;
    const radius = crownRadius(y) * (.92 + random() * .09) + .058;
    const position = positionAlong(angle, radius, y);
    const size = (.115 + random() * .141) * (1 - .42 * t);
    const sphere = new THREE.Mesh(ornamentGeometry, baubleMaterials[i % baubleMaterials.length]);
    sphere.position.copy(position);
    sphere.scale.set(size, size * 1.045, size);
    const cap = new THREE.Mesh(capGeometry, gold);
    cap.position.copy(position);
    cap.position.y += size * 1.08;
    const cord = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([cap.position, cap.position.clone().add(new THREE.Vector3(-.045 * Math.cos(angle), .15, -.045 * Math.sin(angle)))]),
      new THREE.LineBasicMaterial({color: 0xc9aa7b, transparent: true, opacity: .59})
    );
    scene.add(sphere, cap, cord);
    if (i % 5 === 0 || i % 7 === 0) {
      const band = new THREE.Mesh(bandGeometry, gold);
      band.position.copy(position);
      band.rotation.x = Math.PI / 2 + (random() - .5) * .88;
      band.rotation.y = (random() - .5) * .86;
      band.scale.setScalar(size * 1.006);
      scene.add(band);
    }
  }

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

  const wrapColors = [0x76233e, 0x4f2536, 0xc59b7f, 0x93565d, 0x573650];
  function present(x, z, width, height, depth, rotation, color, ribbonColor) {
    giftShadows.push(new THREE.Vector3(x, -z, Math.max(width, depth) * .74));
    const gift = new THREE.Group();
    gift.position.set(x, -.065, z);
    gift.rotation.y = rotation;
    const wrapping = new THREE.MeshStandardMaterial({color, roughness: .83});
    const ribbon = new THREE.MeshStandardMaterial({color: ribbonColor, roughness: .4, metalness: .39, envMap: reflectionTexture});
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
  present(-1.26, 1.19, .83, .51, .60, -.23, wrapColors[0], 0xf1be7c);
  present(-.65, 1.84, .51, .32, .48, .29, wrapColors[2], 0x702541);
  present(.89, 1.58, .98, .63, .72, .22, wrapColors[1], 0xe9b371);
  present(1.58, .93, .51, .36, .48, -.42, wrapColors[3], 0xf0cf9d);
  present(.12, -1.87, .94, .59, .72, -.31, wrapColors[4], 0xe8c295);
  present(-1.57, -.84, .61, .42, .54, .11, wrapColors[0], 0xe9af77);
  present(1.44, -.63, .49, .29, .44, .57, wrapColors[2], 0x782d49);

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
    snowSpeeds[i] = .19 + random() * .31;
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
        softness = 1.0 - smoothstep(2.1, 4.6, -eye.z);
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

  const firstBulbAt = 2.42;
  const travelTime = 5.5;
  const warmup = .22;
  const strandEnd = firstBulbAt + travelTime + warmup;
  const starSettled = strandEnd + 1.25;
  const sheenStart = starSettled + .18;
  const openingDuration = sheenStart + 1.35;
  const silver = new THREE.Color(0xdce9ff);
  const warm = new THREE.Color(0xffcf83);
  const landingHalo = gradientTexture(64, [[0, '#fff'], [.25, '#fff8'], [1, '#fff0']]);
  const landings = [
    {branch: [-1.23, 3.8, 1.26], starts: .05, arrives: 1.05, drift: -.34},
    {branch: [.7, 4.96, .8], starts: .36, arrives: 1.48, drift: .41},
    {branch: [-1.78, 2.28, 1.56], starts: .61, arrives: 1.79, drift: -.43},
    {branch: [.67, 3.18, 1.72], starts: .93, arrives: 2.06, drift: .48},
    {target: glows[0].position, starts: 1.06, arrives: firstBulbAt, drift: .88, ignites: true},
  ].map(({branch, target, ...timing}) => {
    if (branch) {
      // Find a needle tip near the visible surface of the chosen bough.
      let best = Infinity;
      for (let i = 6; i < needles.length; i += 27) {
        const dx = needles[i] - branch[0], dy = needles[i + 1] - branch[1], dz = needles[i + 2] - branch[2];
        const distance = dx * dx + dy * dy + dz * dz;
        if (distance < best) {
          best = distance;
          target = new THREE.Vector3(needles[i], needles[i + 1] + .048, needles[i + 2] + .045);
        }
      }
    }
    const flake = new THREE.Sprite(new THREE.SpriteMaterial({
      map: snowUniforms.crystal.value, color: 0xe4eeff, transparent: true, depthWrite: false,
    }));
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: landingHalo, color: silver, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending,
    }));
    scene.add(halo, flake);
    return {target, flake, halo, ...timing};
  });
  const unlitGlass = new THREE.Color(0x3e382e);
  const ember = new THREE.Color(0xff8a36);
  const bulbColor = new THREE.Color();
  let openingTime = motion.matches ? openingDuration : 0;
  function lightTree() {
    for (const {target, flake, halo, starts, arrives, drift, ignites} of landings) {
      const beforeLanding = THREE.MathUtils.clamp((openingTime - starts) / (arrives - starts), 0, 1);
      const afterLanding = Math.max(0, openingTime - arrives);
      const float = 1 - beforeLanding;
      const fadeIn = THREE.MathUtils.smoothstep(beforeLanding, 0, .22);
      const sparkle = THREE.MathUtils.smoothstep(openingTime, arrives - .07, arrives + .095)
        * (1 - THREE.MathUtils.smoothstep(afterLanding, .10, .64));
      flake.visible = openingTime > starts && openingTime < arrives + .12;
      halo.visible = flake.visible || sparkle > 0;
      flake.position.set(target.x + float * (drift + .14 * Math.sin(beforeLanding * TAU)),
        target.y + float * (ignites ? 1.65 : 1.06), target.z + .30 * float);
      flake.material.rotation = drift + beforeLanding * 1.05;
      flake.material.opacity = .94 * fadeIn * (1 - THREE.MathUtils.smoothstep(afterLanding, 0, .12));
      flake.scale.setScalar(ignites ? .22 : .16);
      halo.position.copy(flake.position);
      halo.material.color.lerpColors(silver, warm, ignites ? THREE.MathUtils.smoothstep(afterLanding, 0, .21) : 0);
      halo.material.opacity = (ignites ? .30 : .18) * fadeIn * float + sparkle * (ignites ? .91 : .73);
      halo.scale.setScalar((ignites ? .48 : .32) + .48 * afterLanding);
    }

    let nextBulb = 0;
    glows.forEach(({distance, tint}, i) => {
      const arrival = firstBulbAt + travelTime * distance / wireLength;
      const heat = THREE.MathUtils.smoothstep(openingTime, arrival, arrival + warmup);
      filament.setX(i, heat);
      if (heat > .5) nextBulb = i;
      bulbColor.lerpColors(unlitGlass, ember, heat).lerp(tint, heat * heat);
      bulbs.setColorAt(i, bulbColor);
    });
    bulbs.instanceColor.needsUpdate = true;
    filament.needsUpdate = true;
    for (const {light, index} of reflectedLights) light.intensity = .24 * filament.getX(index);
    const lead = glows[nextBulb];
    const following = glows[Math.min(nextBulb + 1, glows.length - 1)];
    const reflectionTime = openingTime - firstBulbAt - warmup * .5;
    const travelled = THREE.MathUtils.clamp(reflectionTime / travelTime, 0, 1) * wireLength;
    const between = following.distance === lead.distance ? 0
      : THREE.MathUtils.clamp((travelled - lead.distance) / (following.distance - lead.distance), 0, 1);
    travellingReflection.position.copy(lead.position).lerp(following.position, between);
    travellingReflection.intensity = .33 * THREE.MathUtils.smoothstep(reflectionTime, -.1, .18)
      * (1 - THREE.MathUtils.smoothstep(openingTime, strandEnd - .16, strandEnd + .23));

    const starHeat = THREE.MathUtils.smoothstep(openingTime, strandEnd, starSettled);
    starMaterial.color.lerpColors(brass, litGold, starHeat);
    starMaterial.emissiveIntensity = 1.18 * starHeat;
    starEdge.material.opacity = .08 + .64 * starHeat;
    starHalo.material.opacity = starHeat;
    starHalo.scale.setScalar(2.3 + 1.15 * starHeat);
    starLight.intensity = .55 * starHeat;
    const sheen = THREE.MathUtils.clamp((openingTime - sheenStart) / (openingDuration - sheenStart), 0, 1);
    const shining = sheen > 0 && sheen < 1;
    if (shining) {
      recipient.style.setProperty('--starlight-x', `${136 - 172 * sheen}%`);
      recipient.style.setProperty('--starlight-opacity', String(.48 * Math.sin(Math.PI * sheen)));
    }
    recipient.classList.toggle('starlight', shining);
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
