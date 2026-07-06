/* ──────────────────────────────────────────────────────────────
   creative-direction.js
   - Mouse parallax on collage cards (data-depth layers)
   - Scroll-triggered reveal animations
   - Single Three.js chrome star near the hero title
   ────────────────────────────────────────────────────────────── */

/* ── 1. Mouse Parallax on Collage Cards ──────────────────────── */

const cards = document.querySelectorAll('.collage-card[data-depth]');
const hero = document.querySelector('.collage-hero');

if (hero && cards.length) {
  let mx = 0, my = 0, cx = 0, cy = 0;
  let ticking = false;

  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    mx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;  // -1 to 1
    my = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(applyParallax);
    }
  });

  hero.addEventListener('mouseleave', () => {
    mx = 0;
    my = 0;
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(applyParallax);
    }
  });

  function applyParallax() {
    cx += (mx - cx) * 0.08;
    cy += (my - cy) * 0.08;

    cards.forEach((card) => {
      const depth = parseFloat(card.dataset.depth) || 1;
      const xShift = cx * depth * 12;
      const yShift = cy * depth * 8;
      // Get the base rotation from the CSS class
      const baseTransform = getComputedStyle(card).transform;
      card.style.transform = `translate3d(${xShift}px, ${yShift}px, 0) ${card.dataset.baseRotation || ''}`;
    });

    if (Math.abs(mx - cx) > 0.001 || Math.abs(my - cy) > 0.001) {
      requestAnimationFrame(applyParallax);
    } else {
      ticking = false;
    }
  }

  // Cache base rotations from CSS
  cards.forEach((card) => {
    const cl = card.classList;
    if (cl.contains('card-1')) card.dataset.baseRotation = 'rotate(-3deg)';
    else if (cl.contains('card-2')) card.dataset.baseRotation = 'rotate(2deg)';
    else if (cl.contains('card-3')) card.dataset.baseRotation = 'rotate(-1deg)';
    else if (cl.contains('card-4')) card.dataset.baseRotation = 'rotate(4deg)';
    else if (cl.contains('card-5')) card.dataset.baseRotation = 'rotate(-2deg)';
    else if (cl.contains('card-6')) card.dataset.baseRotation = 'rotate(3deg)';
    else if (cl.contains('card-7')) card.dataset.baseRotation = 'rotate(-4deg)';
    else card.dataset.baseRotation = '';
  });
}


/* ── 2. Scroll Reveal ────────────────────────────────────────── */

const reveals = document.querySelectorAll('.reveal');

if (reveals.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );

  reveals.forEach((el) => observer.observe(el));
}


/* ── 3. Chrome Star (Three.js) ───────────────────────────────── */

const starStage = document.querySelector('[data-chrome-star]');

if (starStage) {
  // Dynamically import Three.js from CDN
  const loadThree = async () => {
    try {
      const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js');
      initChromeStar(THREE, starStage);
    } catch (err) {
      console.warn('Three.js failed to load — chrome star skipped.', err);
    }
  };

  // Only load when the star container is in view
  const starObserver = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        starObserver.disconnect();
        loadThree();
      }
    },
    { rootMargin: '200px' }
  );

  starObserver.observe(starStage);
}


function initChromeStar(THREE, container) {
  const w = container.clientWidth || 128;
  const h = container.clientHeight || 128;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
  camera.position.z = 3.5;

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  // Star geometry — 5-pointed via LatheGeometry
  const starPoints = [];
  const spikes = 5;
  const outerR = 1;
  const innerR = 0.45;
  const steps = spikes * 2;

  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    const r = i % 2 === 0 ? outerR : innerR;
    starPoints.push(new THREE.Vector2(Math.cos(angle) * r, Math.sin(angle) * r));
  }

  const starShape = new THREE.Shape(starPoints);
  const extrudeSettings = {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.04,
    bevelSegments: 3,
  };

  const geometry = new THREE.ExtrudeGeometry(starShape, extrudeSettings);
  geometry.center();

  // Chrome-like material
  const material = new THREE.MeshStandardMaterial({
    color: 0xd4d4d8,
    metalness: 0.95,
    roughness: 0.12,
    envMapIntensity: 1.2,
  });

  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);

  // Lights
  const directional = new THREE.DirectionalLight(0xffffff, 2.5);
  directional.position.set(3, 4, 5);
  scene.add(directional);

  const fill = new THREE.DirectionalLight(0x8888ff, 0.8);
  fill.position.set(-3, -1, 2);
  scene.add(fill);

  const ambient = new THREE.AmbientLight(0x404040, 0.6);
  scene.add(ambient);

  // Slow rotation animation
  let animId;
  function animate() {
    animId = requestAnimationFrame(animate);
    mesh.rotation.y += 0.006;
    mesh.rotation.x = Math.sin(Date.now() * 0.0008) * 0.15;
    renderer.render(scene, camera);
  }

  animate();

  // Cleanup on page hide
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(animId);
    } else {
      animate();
    }
  });
}
