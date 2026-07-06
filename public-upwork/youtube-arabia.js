let THREE;

const data = {
  gallery: [
    {
      category: 'Music fandom',
      title: 'Fandom as distribution',
      proof: 'Fan victory',
      permalink: 'https://www.instagram.com/reel/DKPXQ66onIE/',
      image: 'youtube_arabia_portfolio_assets/thumb_music_fandom.jpg',
      ratio: '9 / 16',
      alt: 'Music fandom Reel thumbnail for Tamer Hosny and Al Shami',
      why: 'A music release was framed as something fans could claim, quote, and circulate.'
    },
    {
      category: 'Nostalgia',
      title: 'Memory as shortcut',
      proof: 'Shared memory',
      permalink: 'https://www.instagram.com/reel/DPUXFNNjZPw/',
      image: 'youtube_arabia_portfolio_assets/thumb_nostalgia.jpg',
      ratio: '9 / 16',
      alt: 'Nostalgia Reel thumbnail from YouTube Arabia',
      why: 'Shared internet memory did the explaining before the caption had to.'
    },
    {
      category: 'Hyper-local humor',
      title: 'Specificity as scale',
      proof: 'Local identity',
      permalink: 'https://www.instagram.com/reel/DI_fieUo1P8/',
      image: 'youtube_arabia_portfolio_assets/thumb_edgyptians.jpg',
      ratio: '9 / 16',
      alt: 'Hyper-local Egypt humor Reel thumbnail',
      why: 'Local identity cues gave the post a reason to travel beyond one market.'
    },
    {
      category: 'Creator validation',
      title: 'Official account as proof',
      proof: 'Creator recognition',
      permalink: 'https://www.instagram.com/p/C_NyRjJo7oO/',
      image: 'youtube_arabia_portfolio_assets/ig_farrah_static.jpg',
      ratio: '4 / 5',
      alt: 'Creator feature static Instagram post',
      why: 'Features and milestones worked when the account sounded like a fan with authority.'
    },
    {
      category: 'Platform milestone',
      title: 'Celebrate like a creator',
      proof: 'Public ritual',
      permalink: 'https://www.instagram.com/reel/DS-G_mnDXrL/',
      image: 'youtube_arabia_portfolio_assets/thumb_500k_new_year.jpg',
      ratio: '9 / 16',
      alt: '500K celebration Reel thumbnail',
      why: 'Milestones became public rituals, not corporate updates.'
    },
    {
      category: 'Yoodle system',
      title: 'Logo day as culture',
      proof: 'Cultural format',
      permalink: 'https://www.instagram.com/reel/DBTTmF8ICgK/',
      image: 'youtube_arabia_portfolio_assets/thumb_yoodle_oud_history.jpg',
      ratio: '9 / 16',
      alt: 'Creator-led Yoodle culture Reel thumbnail',
      why: 'Creator-led logo moments worked when they became culture formats, not logo posts.'
    }
  ],
  deepDives: [
    {
      category: 'Music fandom',
      headline: 'Fandom as distribution',
      metric: 'Music fandom',
      title: 'A release became a regional fan event.',
      image: 'youtube_arabia_portfolio_assets/thumb_music_fandom.jpg',
      alt: 'Music fandom Reel thumbnail',
      copy:
        'The post did not behave like an announcement. It entered the emotional economy of fans: celebration, ranking, pride, and the urge to send the thing to someone who already cares.'
    },
    {
      category: 'Creator fluency',
      headline: 'Brand moments became creator behavior',
      metric: 'Creator role',
      title: 'Creator-led work was strongest when the creator had a native role.',
      image: 'youtube_arabia_portfolio_assets/thumb_yoodle_hands_on.jpg',
      alt: 'Hands-on creator-led Yoodle Reel thumbnail',
      copy:
        'The strongest creator moments gave the creator something real to do: make, answer, remember, explain, or play. That made brand moments feel like feed behavior.'
    },
    {
      category: 'Creator-as-format',
      headline: 'The creator was not the asset. The creator was the mechanic',
      metric: 'Creator game',
      title: 'Games, prompts, and pass-the-phone formats turned creators into participants.',
      image: 'youtube_arabia_portfolio_assets/thumb_creator_pass_phone.jpg',
      alt: 'Pass-the-phone creator Reel thumbnail',
      copy:
        'The best creator/event posts did not stop at screen time. They gave people a job on camera: answer, guess, pass, perform, remember, validate. That made the official account feel present at the culture, not outside it.'
    }
  ]
};

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function renderGallery() {
  const gallery = document.querySelector('[data-gallery]');
  if (!gallery) return;

  gallery.innerHTML = data.gallery
    .map(
      (item) => `
        <article class="artifact-card reveal">
          <a class="artifact-media" href="${item.permalink}" target="_blank" rel="noreferrer" style="--ratio:${item.ratio}" aria-label="Open ${escapeHtml(item.title)} on Instagram">
            <img src="${item.image}" alt="${escapeHtml(item.alt)}" loading="lazy" />
          </a>
          <div class="artifact-meta">
            <span>${escapeHtml(item.category)}</span>
            <strong>${escapeHtml(item.proof)}</strong>
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.why)}</p>
            <a class="artifact-link" href="${item.permalink}" target="_blank" rel="noreferrer">View post</a>
          </div>
        </article>
      `
    )
    .join('');
}

function renderDeepDives() {
  const host = document.querySelector('[data-deep-dives]');
  if (!host) return;

  host.innerHTML = data.deepDives
    .map(
      (item) => `
        <article class="deep-dive" data-scene-section="deep-dive">
          <div class="section-inner deep-grid">
            <div class="deep-media reveal">
              <div class="deep-thumb">
                <img src="${item.image}" alt="${escapeHtml(item.alt)}" loading="lazy" />
              </div>
            </div>
            <div class="deep-copy reveal">
              <p class="deep-category">${escapeHtml(item.category)}</p>
              <strong>${escapeHtml(item.metric)}</strong>
              <h2>${escapeHtml(item.headline)}</h2>
              <h3>${escapeHtml(item.title)}</h3>
              <p>${escapeHtml(item.copy)}</p>
            </div>
          </div>
        </article>
      `
    )
    .join('');
}

function setupHeader() {
  const header = document.querySelector('[data-header]');
  if (!header) return;

  const update = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 48);
  };

  update();
  window.addEventListener('scroll', update, { passive: true });
}

function setupReveals() {
  document.querySelector('[data-hero-title]')?.classList.add('is-visible');

  const revealEls = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16, rootMargin: '0px 0px -8% 0px' }
  );

  revealEls.forEach((el) => observer.observe(el));
}

function createEnvironmentMap() {
  const makeFace = (base, stripe, diagonal = false) => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = stripe;
    if (diagonal) {
      ctx.translate(128, 128);
      ctx.rotate(-0.42);
      ctx.fillRect(-170, -14, 340, 28);
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.fillRect(-140, 52, 280, 12);
    } else {
      ctx.fillRect(0, 52, 256, 28);
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.fillRect(0, 162, 256, 10);
    }
    return canvas;
  };

  const texture = new THREE.CubeTexture([
    makeFace('#050505', 'rgba(255,255,255,0.82)', true),
    makeFace('#020202', 'rgba(255,0,51,0.78)'),
    makeFace('#080808', 'rgba(255,255,255,0.72)'),
    makeFace('#000000', 'rgba(255,0,51,0.64)', true),
    makeFace('#0a0a0a', 'rgba(255,255,255,0.9)', true),
    makeFace('#030303', 'rgba(255,0,51,0.72)')
  ]);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createRoundedRectGeometry(width, height, radius, depth) {
  const x = -width / 2;
  const y = -height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.075,
    bevelSize: 0.075,
    bevelSegments: 14
  });
  geometry.center();
  return geometry;
}

function createPlayTriangleGeometry(depth = 0.2) {
  const shape = new THREE.Shape();
  shape.moveTo(-0.42, -0.56);
  shape.lineTo(-0.42, 0.56);
  shape.lineTo(0.72, 0);
  shape.lineTo(-0.42, -0.56);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.035,
    bevelSegments: 10
  });
  geometry.center();
  return geometry;
}

async function setupThree() {
  const canvas = document.querySelector('[data-webgl-stage]');
  if (!canvas) return () => {};

  if (!THREE) {
    try {
      THREE = await import('/vendor/three.module.min.js');
    } catch {
      canvas.remove();
      return () => {};
    }
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance'
    });
  } catch {
    canvas.remove();
    return () => {};
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 7);

  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const environmentMap = createEnvironmentMap();
  scene.environment = environmentMap;

  scene.add(new THREE.AmbientLight(0xffffff, 0.2));
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
  keyLight.position.set(-3.4, 4.8, 5.2);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0xffffff, 1.35);
  rimLight.position.set(3.8, 1.2, 2.4);
  scene.add(rimLight);
  const redLight = new THREE.PointLight(0xff0033, 2.8, 10);
  redLight.position.set(2.5, -1, 2);
  scene.add(redLight);

  const gunmetalMat = new THREE.MeshPhysicalMaterial({
    color: 0x070709,
    metalness: 0.96,
    roughness: 0.16,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.7
  });
  const obsidianMat = new THREE.MeshPhysicalMaterial({
    color: 0x010101,
    metalness: 0.74,
    roughness: 0.1,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.35
  });
  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xd8d8d8,
    metalness: 1,
    roughness: 0.11,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    envMapIntensity: 2.3
  });
  const redMat = new THREE.MeshPhysicalMaterial({
    color: 0xff0033,
    emissive: 0x8f001b,
    emissiveIntensity: 0.58,
    roughness: 0.045,
    metalness: 0.04,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    transparent: true,
    opacity: 0.9,
    envMapIntensity: 1.6
  });
  const signalObject = new THREE.Group();
  const chassis = new THREE.Mesh(createRoundedRectGeometry(3.58, 2.14, 0.28, 0.34), gunmetalMat);
  const inset = new THREE.Mesh(createRoundedRectGeometry(3.08, 1.58, 0.17, 0.08), obsidianMat);
  inset.position.z = 0.24;
  const triangle = new THREE.Mesh(createPlayTriangleGeometry(0.22), redMat);
  triangle.position.set(0.14, 0, 0.38);
  triangle.scale.set(1.04, 1.04, 1);
  signalObject.add(chassis, inset, triangle);

  const railGeometry = new THREE.BoxGeometry(3.08, 0.052, 0.08);
  const verticalRailGeometry = new THREE.BoxGeometry(0.052, 1.42, 0.08);
  [
    [railGeometry, 0, 0.91, 0.46],
    [railGeometry, 0, -0.91, 0.46],
    [verticalRailGeometry, -1.53, 0, 0.46],
    [verticalRailGeometry, 1.53, 0, 0.46]
  ].forEach(([geometry, x, y, z]) => {
    const rail = new THREE.Mesh(geometry, chromeMat);
    rail.position.set(x, y, z);
    signalObject.add(rail);
  });

  const boltGeometry = new THREE.CylinderGeometry(0.065, 0.065, 0.052, 32);
  [-1.34, 1.34].forEach((x) => {
    [-0.72, 0.72].forEach((y) => {
      const bolt = new THREE.Mesh(boltGeometry, chromeMat);
      bolt.position.set(x, y, 0.52);
      bolt.rotation.x = Math.PI / 2;
      signalObject.add(bolt);
    });
  });

  const redRailGeometry = new THREE.BoxGeometry(1.62, 0.035, 0.06);
  [-0.42, 0, 0.42].forEach((y, index) => {
    const blade = new THREE.Mesh(redRailGeometry, index === 1 ? chromeMat : redMat);
    blade.position.set(-1.15, y, 0.56);
    blade.rotation.z = -0.18;
    signalObject.add(blade);
  });

  signalObject.position.set(2.35, 0.18, -0.65);
  signalObject.scale.setScalar(0.78);
  signalObject.rotation.set(-0.08, -0.18, 0.02);
  scene.add(signalObject);

  const state = {
    pointerX: 0,
    pointerY: 0,
    targetPointerX: 0,
    targetPointerY: 0,
    section: 'hero',
    running: true
  };

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) state.section = visible.target.dataset.sceneSection || 'hero';
    },
    { threshold: [0.18, 0.42, 0.68] }
  );
  document.querySelectorAll('[data-scene-section]').forEach((section) => sectionObserver.observe(section));

  window.addEventListener(
    'pointermove',
    (event) => {
      state.targetPointerX = (event.clientX / window.innerWidth - 0.5) * 2;
      state.targetPointerY = (event.clientY / window.innerHeight - 0.5) * 2;
    },
    { passive: true }
  );

  function resize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);

    if (window.innerWidth < 720) {
      signalObject.position.set(1.86, -1.18, -1.48);
      signalObject.scale.setScalar(0.3);
    } else if (window.innerWidth < 1100) {
      signalObject.position.set(1.62, -0.24, -1.08);
      signalObject.scale.setScalar(0.58);
    } else {
      signalObject.position.set(2.35, 0.18, -0.65);
      signalObject.scale.setScalar(0.78);
    }
  }

  function updateVisibility() {
    const heroLike = state.section === 'hero';
    const closingLike = state.section === 'closing';

    signalObject.visible = heroLike || closingLike;

    const mobileHero = window.innerWidth < 720 && state.section === 'hero';
    const signalOpacity = mobileHero ? 0.18 : state.section === 'hero' || closingLike ? 1 : 0.26;
    signalObject.traverse((child) => {
      if (child.material) {
        child.material.transparent = true;
        child.material.opacity = signalOpacity;
      }
    });
  }

  function animate(time = 0) {
    if (!state.running) return;
    const t = time * 0.001;

    state.pointerX += (state.targetPointerX - state.pointerX) * 0.06;
    state.pointerY += (state.targetPointerY - state.pointerY) * 0.06;

    updateVisibility();

    if (!prefersReducedMotion) {
      signalObject.rotation.y += state.section === 'closing' ? 0.0008 : 0.0018;
      signalObject.rotation.x = Math.sin(t * 0.28) * 0.045 + state.pointerY * -0.08;
      signalObject.rotation.y += state.pointerX * 0.0008;
    }

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    state.running = document.visibilityState === 'visible';
    if (state.running) requestAnimationFrame(animate);
  });

  requestAnimationFrame(animate);
  return resize;
}

renderGallery();
renderDeepDives();
setupHeader();
setupReveals();
setupThree().catch(() => {
  document.querySelector('[data-webgl-stage]')?.remove();
});
