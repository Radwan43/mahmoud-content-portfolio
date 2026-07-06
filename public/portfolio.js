import * as THREE from '/vendor/three.module.min.js';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const cards = document.querySelectorAll('[data-material-card]');
const stages = [...document.querySelectorAll('[data-three-scene]')];

function setCardDrift(event) {
  const { innerWidth, innerHeight } = window;
  const x = (event.clientX / innerWidth - 0.5) * 10;
  const y = (event.clientY / innerHeight - 0.5) * 8;

  cards.forEach((card, index) => {
    const depth = (index + 1) / cards.length;
    card.style.setProperty('--mx', `${(x * depth).toFixed(2)}px`);
    card.style.setProperty('--my', `${(y * depth).toFixed(2)}px`);
  });
}

if (!prefersReducedMotion) {
  window.addEventListener('pointermove', setCardDrift, { passive: true });
}

function seededRandom(seed) {
  let value = seed;
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296;
    return value / 4294967296;
  };
}

function createGasTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const base = ctx.createRadialGradient(168, 76, 12, 255, 132, 248);
  base.addColorStop(0, '#f4fbff');
  base.addColorStop(0.12, '#9fefff');
  base.addColorStop(0.28, '#824dff');
  base.addColorStop(0.48, '#1b4b75');
  base.addColorStop(0.72, '#090b14');
  base.addColorStop(1, '#030303');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const bands = [
    ['#e7fbff', 32, 22, 0.42],
    ['#9fefff', 70, 38, 0.56],
    ['#8b5dff', 112, 46, 0.46],
    ['#0b1725', 154, 56, 0.58],
    ['#ff4fd8', 190, 26, 0.24],
    ['#64f5ff', 220, 20, 0.24]
  ];

  bands.forEach(([color, y, height, alpha], index) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(256, y);
    ctx.rotate((-7 + index * 1.7) * (Math.PI / 180));
    ctx.fillStyle = color;
    ctx.fillRect(-360, -height / 2, 720, height);
    ctx.restore();
  });

  const random = seededRandom(173);
  ctx.globalCompositeOperation = 'screen';
  for (let index = 0; index < 42; index += 1) {
    const x = random() * canvas.width;
    const y = random() * canvas.height;
    const radius = 30 + random() * 92;
    const wisp = ctx.createRadialGradient(x, y, 0, x, y, radius);
    wisp.addColorStop(0, `rgba(159,239,255,${0.1 + random() * 0.16})`);
    wisp.addColorStop(0.42, `rgba(130,77,255,${0.04 + random() * 0.1})`);
    wisp.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = wisp;
    ctx.beginPath();
    ctx.ellipse(x, y, radius * 1.7, radius * 0.44, random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

function createGasAlphaTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const random = seededRandom(931);
  for (let i = 0; i < 92; i += 1) {
    const x = random() * canvas.width;
    const y = random() * canvas.height;
    const radius = 24 + random() * 96;
    const cloud = ctx.createRadialGradient(x, y, 0, x, y, radius);
    cloud.addColorStop(0, `rgba(255,255,255,${0.045 + random() * 0.12})`);
    cloud.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = cloud;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}

function createParticleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const glow = ctx.createRadialGradient(64, 64, 0, 64, 64, 62);
  glow.addColorStop(0, 'rgba(255,255,255,.9)');
  glow.addColorStop(0.24, 'rgba(159,239,255,.42)');
  glow.addColorStop(0.55, 'rgba(130,77,255,.18)');
  glow.addColorStop(1, 'rgba(130,77,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createEnvironmentTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
  sky.addColorStop(0, '#ffffff');
  sky.addColorStop(0.16, '#bfc6cf');
  sky.addColorStop(0.32, '#111318');
  sky.addColorStop(0.5, '#050505');
  sky.addColorStop(0.7, '#33373d');
  sky.addColorStop(1, '#f4f1ea');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = 'rgba(255,255,255,.72)';
  ctx.fillRect(0, 52, canvas.width, 26);
  ctx.fillRect(0, 392, canvas.width, 34);
  ctx.fillStyle = 'rgba(143,13,27,.28)';
  ctx.fillRect(0, 210, canvas.width, 42);
  ctx.fillStyle = 'rgba(159,239,255,.26)';
  ctx.fillRect(0, 112, canvas.width, 20);
  ctx.fillStyle = 'rgba(255,79,216,.18)';
  ctx.fillRect(0, 306, canvas.width, 28);

  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createStarShape(outer = 1, inner = 0.46, points = 5) {
  const shape = new THREE.Shape();
  const total = points * 2;

  for (let index = 0; index <= total; index += 1) {
    const radius = index % 2 === 0 ? outer : inner;
    const angle = -Math.PI / 2 + (index / total) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (index === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }

  shape.closePath();
  return shape;
}

function createDiamondGeometry(segments = 8) {
  const vertices = [];
  const indices = [];
  const table = [];
  const girdle = [];
  const topCenter = vertices.push(0, 0.76, 0) / 3 - 1;
  const bottomPoint = vertices.push(0, -1.08, 0) / 3 - 1;

  for (let index = 0; index < segments; index += 1) {
    const angle = (index / segments) * Math.PI * 2 + Math.PI / segments;
    table.push(vertices.push(Math.cos(angle) * 0.43, 0.56, Math.sin(angle) * 0.43) / 3 - 1);
    girdle.push(vertices.push(Math.cos(angle) * 0.98, -0.08, Math.sin(angle) * 0.98) / 3 - 1);
  }

  for (let index = 0; index < segments; index += 1) {
    const next = (index + 1) % segments;
    indices.push(topCenter, table[index], table[next]);
    indices.push(table[index], girdle[index], girdle[next]);
    indices.push(table[index], girdle[next], table[next]);
    indices.push(bottomPoint, girdle[next], girdle[index]);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createLeakCurve(index) {
  const y = -0.2 + index * 0.18;
  return new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.66, y, 0.1),
    new THREE.Vector3(-1.14, y + 0.2, 0.2),
    new THREE.Vector3(-1.68, y + 0.08, 0.02),
    new THREE.Vector3(-2.36, y + 0.32, -0.08)
  ]);
}

function createSoftShadow(radius = 1.2, opacity = 0.42) {
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 48),
    new THREE.MeshBasicMaterial({
      color: 0x000000,
      opacity,
      transparent: true,
      depthWrite: false
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -1.16;
  shadow.position.z = 0.1;
  shadow.scale.y = 0.28;
  return shadow;
}

function addFacetedEdges(mesh, color = 0x120104, opacity = 0.34) {
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(mesh.geometry),
    new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity
    })
  );
  edges.position.copy(mesh.position);
  edges.rotation.copy(mesh.rotation);
  edges.scale.copy(mesh.scale);
  mesh.parent.add(edges);
  return edges;
}

function createDiamondShine(width, height, color, opacity) {
  return new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    })
  );
}

function buildEmerald(root) {
  const particleTexture = createParticleTexture();
  const geometry = createDiamondGeometry(8);
  const gemGroup = new THREE.Group();
  const emerald = new THREE.Mesh(
    geometry,
    new THREE.MeshPhysicalMaterial({
      color: 0x00f58a,
      emissive: 0x07572d,
      emissiveIntensity: 0.14,
      roughness: 0.018,
      metalness: 0.16,
      transparent: false,
      transmission: 0.18,
      thickness: 1.75,
      ior: 2.38,
      dispersion: 0.86,
      specularIntensity: 1,
      specularColor: 0xdffff0,
      iridescence: 0.52,
      iridescenceIOR: 1.8,
      clearcoat: 1,
      clearcoatRoughness: 0,
      envMapIntensity: 7.8,
      flatShading: true
    })
  );

  emerald.scale.set(1.02, 1.16, 1.02);

  const glassShell = new THREE.Mesh(
    geometry,
    new THREE.MeshPhysicalMaterial({
      color: 0xd9ffea,
      emissive: 0x0b6b35,
      emissiveIntensity: 0.16,
      roughness: 0,
      metalness: 0,
      transparent: true,
      opacity: 0.34,
      transmission: 0.96,
      thickness: 0.7,
      ior: 2.25,
      dispersion: 0.78,
      clearcoat: 1,
      clearcoatRoughness: 0,
      envMapIntensity: 9.5,
      flatShading: true,
      depthWrite: false
    })
  );
  glassShell.scale.set(1.06, 1.2, 1.06);

  const innerFlash = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.54, 0),
    new THREE.MeshPhysicalMaterial({
      color: 0xf3fff6,
      emissive: 0x80ffb5,
      emissiveIntensity: 0.68,
      transparent: true,
      opacity: 0.58,
      roughness: 0,
      metalness: 0,
      transmission: 0.92,
      ior: 2.4,
      clearcoat: 1,
      envMapIntensity: 6,
      flatShading: true,
      depthWrite: false
    })
  );
  innerFlash.rotation.set(0.22, 0.7, -0.44);

  const shineGroup = new THREE.Group();
  const shines = [
    [-0.28, 0.31, 0.7, 0.94, 0.085, 0xffffff, 0.68],
    [0.16, 0.07, 0.72, 0.7, 0.06, 0xcaffdf, 0.5],
    [0.08, -0.24, 0.74, 0.5, 0.045, 0xffffff, 0.42]
  ].map(([x, y, z, width, height, color, opacity]) => {
    const shine = createDiamondShine(width, height, color, opacity);
    shine.position.set(x, y, z);
    shine.rotation.z = -0.62;
    shineGroup.add(shine);
    return shine;
  });

  const glints = [
    [-0.4, 0.54, 0.78, 0.3],
    [0.44, 0.22, 0.8, 0.21],
    [0.04, -0.66, 0.78, 0.18]
  ].map(([x, y, z, scale]) => {
    const glint = createDiamondShine(scale, scale * 0.12, 0xf7fff9, 0.78);
    const cross = createDiamondShine(scale * 0.12, scale, 0xb8ffd4, 0.55);
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.add(glint, cross);
    shineGroup.add(group);
    return group;
  });

  const random = seededRandom(421);
  const count = 90;
  const positions = new Float32Array(count * 3);
  const seeds = [];
  for (let index = 0; index < count; index += 1) {
    const angle = random() * Math.PI * 2;
    const radius = 1.08 + random() * 0.68;
    positions[index * 3] = Math.cos(angle) * radius * 0.62;
    positions[index * 3 + 1] = Math.sin(angle) * radius * 0.5 + (random() - 0.5) * 0.18;
    positions[index * 3 + 2] = (random() - 0.5) * 0.58;
    seeds.push(random() * Math.PI * 2);
  }

  const particles = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(positions, 3)),
    new THREE.PointsMaterial({
      map: particleTexture,
      color: 0xd8ffe8,
      size: 0.1,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );

  const halo = new THREE.Mesh(
    new THREE.RingGeometry(0.88, 0.92, 80),
    new THREE.MeshBasicMaterial({
      color: 0x7dffb5,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    })
  );
  halo.rotation.set(1.1, 0.18, -0.32);
  halo.scale.set(1.25, 0.54, 1);

  const mintLight = new THREE.PointLight(0x9dffc5, 4.2, 5);
  mintLight.position.set(-0.7, 0.5, 1.2);
  const pinLight = new THREE.PointLight(0xffffff, 3.4, 4);
  pinLight.position.set(0.55, 0.72, 1.05);

  gemGroup.rotation.set(-0.48, 0.38, 0.18);
  gemGroup.add(halo, emerald, glassShell, innerFlash, shineGroup, mintLight, pinLight);
  root.add(createSoftShadow(1.28, 0.46), particles, gemGroup);
  const edges = addFacetedEdges(emerald, 0xf0fff7, 0.58);
  return {
    primary: gemGroup,
    emerald,
    edges,
    glassShell,
    innerFlash,
    shineGroup,
    shines,
    glints,
    halo,
    mintLight,
    pinLight,
    particles,
    particleSeeds: seeds
  };
}

function buildRuby(root) {
  const geometry = new THREE.ExtrudeGeometry(createStarShape(1, 0.45), {
    depth: 0.46,
    bevelEnabled: true,
    bevelSegments: 4,
    bevelSize: 0.16,
    bevelThickness: 0.18
  });
  geometry.center();

  const ruby = new THREE.Mesh(
    geometry,
    new THREE.MeshPhysicalMaterial({
      color: 0xb40922,
      emissive: 0x180004,
      emissiveIntensity: 0.08,
      roughness: 0.015,
      metalness: 0.05,
      transmission: 0.62,
      thickness: 1.35,
      ior: 2.15,
      dispersion: 0.74,
      iridescence: 0.72,
      iridescenceIOR: 1.8,
      clearcoat: 1,
      clearcoatRoughness: 0.015,
      envMapIntensity: 3.8,
      flatShading: true
    })
  );
  ruby.scale.set(1.08, 1.08, 1.08);
  ruby.rotation.set(-0.58, 0.28, 0.22);
  root.add(createSoftShadow(1.28, 0.48), ruby);
  const innerFlash = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.72, 0),
    new THREE.MeshPhysicalMaterial({
      color: 0xff8fa2,
      transparent: true,
      opacity: 0.24,
      roughness: 0,
      metalness: 0,
      transmission: 0.8,
      ior: 2.4,
      clearcoat: 1,
      envMapIntensity: 4.6,
      flatShading: true,
      depthWrite: false
    })
  );
  innerFlash.rotation.set(-0.1, 0.5, 0.8);
  root.add(innerFlash);
  const edges = addFacetedEdges(ruby, 0x2c0208, 0.18);
  return { primary: ruby, innerFlash, edges };
}

function buildChrome(root) {
  const material = new THREE.MeshPhysicalMaterial({
    color: 0xf7f9fb,
    emissive: 0x25282d,
    emissiveIntensity: 0.08,
    roughness: 0.045,
    metalness: 1,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    envMapIntensity: 2.6,
    flatShading: true
  });
  const geometry = new THREE.ExtrudeGeometry(createStarShape(0.78, 0.36), {
    depth: 0.16,
    bevelEnabled: true,
    bevelSegments: 1,
    bevelSize: 0.055,
    bevelThickness: 0.08
  });
  geometry.center();

  const specs = [
    [-0.66, 0.05, 0.05, -0.72, 0.38, -0.28, 0.92],
    [0.02, 0.22, -0.08, -0.66, 0.68, 0.04, 0.74],
    [0.62, -0.22, 0.08, -0.8, 0.48, 0.26, 1.02]
  ];

  root.add(createSoftShadow(1.38, 0.5));
  const diamonds = specs.map(([x, y, z, rx, ry, rz, scale]) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    mesh.scale.set(scale, scale, scale);
    root.add(mesh);
    const edges = addFacetedEdges(mesh, 0x111316, 0.28);
    return { mesh, edges };
  });

  root.rotation.z = -0.06;
  return { primary: root, diamonds };
}

function initStage(stage) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  stage.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.environment = createEnvironmentTexture();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 5.25);

  scene.add(new THREE.AmbientLight(0xffffff, 1.35));
  const key = new THREE.DirectionalLight(0xffffff, 3.2);
  key.position.set(2.4, 3.2, 4);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xdbe7ff, 1.1);
  fill.position.set(-3, 0.6, 2.2);
  scene.add(fill);
  const rim = new THREE.PointLight(0xffffff, 2.4, 10);
  rim.position.set(-2.6, 1.1, 2.4);
  scene.add(rim);
  const uv = new THREE.PointLight(0x9f54ff, 1.6, 8);
  uv.position.set(1.8, -1.4, 2.6);
  scene.add(uv);

  const root = new THREE.Group();
  scene.add(root);

  const kind = stage.dataset.threeScene;
  const parts = kind === 'emerald' ? buildEmerald(root) : kind === 'ruby' ? buildRuby(root) : buildChrome(root);

  function resize() {
    const { width, height } = stage.getBoundingClientRect();
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  resize();
  new ResizeObserver(resize).observe(stage);

  return { camera, kind, parts, renderer, root, scene };
}

const threeScenes = stages.map(initStage);
const startedAt = performance.now();

function render() {
  const time = (performance.now() - startedAt) / 1000;

  threeScenes.forEach(({ camera, kind, parts, renderer, root, scene }) => {
    if (!prefersReducedMotion) {
      if (kind === 'emerald') {
        parts.primary.rotation.y = 0.38 + time * 0.18;
        parts.primary.rotation.x = -0.48 + Math.sin(time * 0.85) * 0.07;
        parts.primary.rotation.z = 0.18 + Math.sin(time * 0.48) * 0.04;
        parts.halo.rotation.z = -0.32 + time * 0.34;
        parts.innerFlash.rotation.y = 0.7 + time * 0.62;
        parts.innerFlash.rotation.x = 0.22 + Math.sin(time * 0.95) * 0.14;
        parts.mintLight.intensity = 3.6 + Math.sin(time * 1.2) * 0.7;
        parts.pinLight.intensity = 2.8 + Math.sin(time * 1.6 + 0.7) * 0.8;
        parts.shines.forEach((shine, index) => {
          shine.position.x = -0.28 + index * 0.22 + Math.sin(time * 0.72 + index) * 0.06;
          shine.material.opacity = 0.22 + Math.sin(time * 1.25 + index * 0.7) * 0.12;
        });
        parts.glints.forEach((glint, index) => {
          const pulse = 1 + Math.sin(time * 1.8 + index * 1.1) * 0.22;
          glint.scale.set(pulse, pulse, pulse);
          glint.rotation.z = time * 0.7 + index * 0.42;
        });
        const positions = parts.particles.geometry.attributes.position;
        for (let index = 0; index < positions.count; index += 1) {
          const seed = parts.particleSeeds[index];
          positions.setY(index, positions.getY(index) + Math.sin(time * 0.7 + seed) * 0.0009);
          positions.setX(index, positions.getX(index) + Math.cos(time * 0.45 + seed) * 0.0008);
        }
        positions.needsUpdate = true;
      } else if (kind === 'ruby') {
        parts.primary.rotation.y = 0.2 + time * 0.12;
        parts.primary.rotation.x = -0.58 + Math.sin(time * 0.9) * 0.08;
        parts.innerFlash.rotation.y = time * 0.68;
        parts.innerFlash.rotation.x = 0.35 + Math.sin(time) * 0.18;
        parts.edges.rotation.copy(parts.primary.rotation);
      } else {
        root.rotation.y = Math.sin(time * 0.45) * 0.24;
        root.rotation.x = Math.sin(time * 0.38) * 0.08;
        parts.diamonds.forEach(({ mesh, edges }, index) => {
          mesh.rotation.y += 0.003 + index * 0.0015;
          edges.rotation.copy(mesh.rotation);
        });
      }
    }

    renderer.render(scene, camera);
  });

  requestAnimationFrame(render);
}

render();

// Coming Soon Toast System
function showComingSoonToast(message) {
  const existing = document.querySelector('.coming-soon-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'coming-soon-toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  toast.offsetHeight; // force repaint
  toast.classList.add('is-visible');

  setTimeout(() => {
    toast.classList.remove('is-visible');
    toast.addEventListener('transitionend', () => toast.remove());
  }, 2600);
}

document.querySelectorAll('[data-coming-soon]').forEach(card => {
  card.addEventListener('click', (e) => {
    e.preventDefault();
    showComingSoonToast("Copywriting section is coming soon!");
  });
});
