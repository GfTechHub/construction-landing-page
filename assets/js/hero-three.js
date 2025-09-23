// assets/js/hero-three.js
// Lightweight Three.js hero scene for construction landing page.
// No external models — built from primitives for small payload and fast startup.

(() => {
  // Safety: don't run if user prefers reduced motion
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  
  // Only instantiate on desktop-sized view to save mobile GPU
  if (window.innerWidth < 992) return;
  
  // ensure Three is available
  if (typeof THREE === 'undefined') {
    console.warn('Three.js not loaded — hero 3D skipped.');
    return;
  }
  
  const canvas = document.getElementById('threeHeroCanvas');
  if (!canvas) return;
  
  // Renderer
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0); // transparent background
  
  // Scene + Camera
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 1000);
  camera.position.set(0, 10, 28);
  
  // Lights
  const keyLight = new THREE.DirectionalLight(0xffffff, 0.95);
  keyLight.position.set(10, 18, 10);
  scene.add(keyLight);
  
  const fillLight = new THREE.DirectionalLight(0xdfefff, 0.45);
  fillLight.position.set(-10, 6, -6);
  scene.add(fillLight);
  
  const ambient = new THREE.AmbientLight(0xffffff, 0.35);
  scene.add(ambient);
  
  // Ground plane (subtle)
  const groundGeo = new THREE.PlaneGeometry(120, 80);
  const groundMat = new THREE.MeshStandardMaterial({ color: 0xf6f8fb, roughness: 0.95, metalness: 0.0 });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.5;
  ground.receiveShadow = false;
  scene.add(ground);
  
  // Helper to create low-poly building block
  function createBuilding(w, h, d, colorHex) {
    const geo = new THREE.BoxGeometry(w, h, d, 1, 1, 1);
    // subtle chamfer effect via beveling isn't native — simulate with gradient material
    const mat = new THREE.MeshStandardMaterial({
      color: colorHex,
      roughness: 0.45,
      metalness: 0.02,
      emissive: 0x000000
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    return mesh;
  }
  
  // create a small city cluster
  const cluster = new THREE.Object3D();
  const palette = [0x1f6feb, 0x8fb6ff, 0xdbefff, 0xc1d7ff];
  const positions = [
    { x: -8, z: -6, w: 5, h: 14, d: 5, c: palette[0] },
    { x: -3, z: -2, w: 6, h: 18, d: 6, c: palette[1] },
    { x: 2, z: -5, w: 4, h: 10, d: 4, c: palette[2] },
    { x: 7, z: -3, w: 7, h: 22, d: 7, c: palette[0] },
    { x: -1, z: 4, w: 10, h: 8, d: 8, c: palette[3] },
    { x: 5, z: 6, w: 6, h: 12, d: 5, c: palette[1] },
  ];
  
  positions.forEach((p, i) => {
    const b = createBuilding(p.w, p.h, p.d, p.c);
    b.position.set(p.x, p.h / 2 - 0.5, p.z);
    // slight rotation & scale variance for natural look
    b.rotation.y = (Math.random() - 0.5) * 0.08;
    b.scale.x *= 1;
    cluster.add(b);
  });
  
  scene.add(cluster);
  
  // create a simple crane (arm + hook)
  const crane = new THREE.Object3D();
  const craneBase = createBuilding(1.6, 8, 1.6, 0x2b2f35);
  craneBase.position.set(-11, 3.5, 8);
  crane.add(craneBase);
  
  // arm
  const armGeo = new THREE.BoxGeometry(16, 0.4, 1);
  const armMat = new THREE.MeshStandardMaterial({ color: 0x2b2f35, roughness: 0.6 });
  const arm = new THREE.Mesh(armGeo, armMat);
  arm.position.set(-3, 7.4, 8);
  arm.rotation.z = -0.06;
  crane.add(arm);
  
  // hook line (thin cylinder)
  const hookGeo = new THREE.BoxGeometry(0.12, 1.8, 0.12);
  const hook = new THREE.Mesh(hookGeo, new THREE.MeshStandardMaterial({ color: 0x1f2937 }));
  hook.position.set(5.8, 6.2, 8);
  crane.add(hook);
  
  // slight arm movement group
  crane.rotation.y = -0.18;
  scene.add(crane);
  
  // subtle ambient "fog" like feel (soft)
  scene.fog = new THREE.FogExp2(0xf7fbff, 0.003);
  
  // Responsive sizing
  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(320, Math.floor(rect.width));
    const h = Math.max(200, Math.floor(rect.height));
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize();
  window.addEventListener('resize', () => {
    if (window.innerWidth < 992) return; // we hide on mobile; if user resizes down, we don't stress GPU
    resize();
  }, { passive: true });
  
  // Mouse/touch parallax
  let pointer = { x: 0, y: 0 };
  let target = { x: 0, y: 0, z: 0 };
  const ease = 0.06;
  
  function onPointerMove(e) {
    const clientX = e.clientX ?? (e.touches && e.touches[0] && e.touches[0].clientX);
    const clientY = e.clientY ?? (e.touches && e.touches[0] && e.touches[0].clientY);
    if (clientX == null) return;
    const rect = canvas.getBoundingClientRect();
    const nx = (clientX - rect.left) / rect.width; // 0..1
    const ny = (clientY - rect.top) / rect.height;
    // normalized to -0.5 .. 0.5
    pointer.x = (nx - 0.5);
    pointer.y = (ny - 0.5);
  }
  
  // Attach listeners to parent for better hit area
  const parent = canvas.parentElement;
  parent.addEventListener('mousemove', onPointerMove, { passive: true });
  parent.addEventListener('touchmove', onPointerMove, { passive: true });
  
  // Animation loop
  let frameId = null;
  let lastTime = performance.now();
  
  function animate(now) {
    // reduce frequency if page not visible
    if (document.hidden) {
      frameId = requestAnimationFrame(animate);
      return;
    }
    
    const dt = (now - lastTime) / 1000;
    lastTime = now;
    
    // Lerp camera target based on pointer
    target.x += (pointer.x * 6 - target.x) * ease;
    target.y += (pointer.y * -8 - target.y) * ease;
    
    camera.position.x += (target.x - camera.position.x) * 0.08;
    camera.position.y += (6 + target.y - camera.position.y) * 0.08;
    camera.lookAt(new THREE.Vector3(0, 4, 0));
    
    // subtle cluster rotation + bob (unless reduced motion)
    if (!reduceMotion) {
      cluster.rotation.y += 0.08 * dt;
      cluster.position.y = Math.sin(now * 0.0012) * 0.12;
      crane.rotation.z = Math.sin(now * 0.0007) * 0.02 - 0.04;
    }
    
    renderer.render(scene, camera);
    frameId = requestAnimationFrame(animate);
  }
  
  frameId = requestAnimationFrame(animate);
  
  // stop animation when page hidden to save battery
  document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
      if (frameId) cancelAnimationFrame(frameId);
    } else {
      lastTime = performance.now();
      frameId = requestAnimationFrame(animate);
    }
  }, false);
  
  // Clean up if the element is removed (rare)
  const observer = new MutationObserver(() => {
    if (!document.body.contains(canvas)) {
      observer.disconnect();
      parent.removeEventListener('mousemove', onPointerMove);
      parent.removeEventListener('touchmove', onPointerMove);
      if (frameId) cancelAnimationFrame(frameId);
      renderer.dispose && renderer.dispose();
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  
})();