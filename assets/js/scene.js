// scene.js
// Simple interactive parallax + tilt for the CSS 3D "scene"
// Uses requestAnimationFrame to smooth updates.

(() => {
  const sceneWrap = document.getElementById('sceneWrap');
  const scene = document.getElementById('scene');
  if (!sceneWrap || !scene) return;

  let mouseX = 0, mouseY = 0;
  let targetRX = 18, targetRY = -18;
  let currentRX = targetRX, currentRY = targetRY;
  const ease = 0.12;

  // map range helper
  function mapRange(value, inMin, inMax, outMin, outMax) {
    return outMin + (outMax - outMin) * ((value - inMin) / (inMax - inMin));
  }

  function update() {
    // lerp rotate values
    currentRX += (targetRX - currentRX) * ease;
    currentRY += (targetRY - currentRY) * ease;
    scene.style.transform = `rotateX(${currentRX}deg) rotateY(${currentRY}deg)`;
    requestAnimationFrame(update);
  }

  requestAnimationFrame(update);

  function handleMove(e) {
    const rect = sceneWrap.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const x = (e.clientX || (e.touches && e.touches[0].clientX)) || cx;
    const y = (e.clientY || (e.touches && e.touches[0].clientY)) || cy;
    const dx = x - cx;
    const dy = y - cy;
    const ry = mapRange(dx, -rect.width/2, rect.width/2, 24, -24); // yaw
    const rx = mapRange(dy, -rect.height/2, rect.height/2, -10, 28); // pitch

    targetRX = rx;
    targetRY = ry;
  }

  // Mouse + touch listeners
  sceneWrap.addEventListener('mousemove', handleMove, {passive:true});
  sceneWrap.addEventListener('touchmove', handleMove, {passive:true});

  // reset to default on leave
  sceneWrap.addEventListener('mouseleave', () => { targetRX = 18; targetRY = -18; });
  sceneWrap.addEventListener('touchend', () => { targetRX = 18; targetRY = -18; });

  // subtle per-tower variation for parallax (depth effect)
  const towers = document.querySelectorAll('.tower');
  if (towers.length) {
    // change translateZ slightly based on stored data-offset
    towers.forEach(t => {
      const offset = Number(t.getAttribute('data-offset') || 0);
      t.style.transform += ` translateZ(${offset}px)`;
    });
  }
})();