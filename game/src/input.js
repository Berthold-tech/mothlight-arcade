// Keyboard and mouse input. The moth answers in the same frame the input
// arrives: keys give a direction vector, the mouse gives a target point, and
// clicks / Space / Enter confirm, R restarts, P or Escape pauses.

export const ACTION_CONFIRM = 1;
export const ACTION_RESTART = 2;
export const ACTION_PAUSE = 4;

export function createInput(canvas) {
  const keys = new Set();
  const mouse = { x: 640, y: 360, active: false, movedAt: 0 };
  let queued = 0;

  function keyName(event) {
    return event.key.length === 1 ? event.key.toLowerCase() : event.key;
  }

  window.addEventListener('keydown', (event) => {
    const k = keyName(event);
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      event.preventDefault();
    }
    if (k === ' ' || k === 'Enter') queued |= ACTION_CONFIRM;
    if (k === 'r') queued |= ACTION_RESTART;
    if (k === 'p' || k === 'Escape') queued |= ACTION_PAUSE;
    keys.add(k);
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(keyName(event));
  });

  function trackPointer(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((clientX - rect.left) / rect.width) * 1280;
    mouse.y = ((clientY - rect.top) / rect.height) * 720;
    mouse.active = true;
    mouse.movedAt = performance.now();
  }

  canvas.addEventListener('pointermove', (event) => trackPointer(event.clientX, event.clientY));
  canvas.addEventListener('pointerdown', (event) => {
    trackPointer(event.clientX, event.clientY);
    queued |= ACTION_CONFIRM;
  });
  // Touch counts as a pointer too: the same handlers steer the moth.
  canvas.addEventListener('touchstart', (event) => {
    event.preventDefault();
    const t = event.touches[0];
    if (t) trackPointer(t.clientX, t.clientY);
  }, { passive: false });

  return {
    mouse,
    takeActions() {
      const out = queued;
      queued = 0;
      return out;
    },
    direction() {
      let x = 0;
      let y = 0;
      if (keys.has('a') || keys.has('arrowleft')) x -= 1;
      if (keys.has('d') || keys.has('arrowright')) x += 1;
      if (keys.has('w') || keys.has('arrowup')) y -= 1;
      if (keys.has('s') || keys.has('arrowdown')) y += 1;
      if (x !== 0 && y !== 0) {
        x *= Math.SQRT1_2;
        y *= Math.SQRT1_2;
      }
      return { x, y, active: x !== 0 || y !== 0 };
    },
    anyKey() {
      return keys.size > 0;
    },
  };
}
