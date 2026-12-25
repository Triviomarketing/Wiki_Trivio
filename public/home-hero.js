// Home page hero stage: flicker-free 2x-DPR Canvas diagonal alternating marquee
// of bright, light-toned platform screenshots with dynamic row coverage so tall
// full-height containers never show empty corners.

const THUMB_COUNT = 60;
const TILES_PER_ROW = 10;
const ANGLE_RAD = (-35 * Math.PI) / 180;
const SPEED_PX_PER_SEC = 15.5; // calm & smooth

function makeRoundedTile(img, w, h, radius) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, radius);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(img, 0, 0, w, h);
  // Subtle 1px hairline border so bright UI edges stay crisp on pure white
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.045)';
  ctx.lineWidth = 2;
  ctx.stroke();
  return c;
}

export function mountHomeHero(heroContainer, withBase) {
  const surface = heroContainer?.querySelector(':scope > .surface');
  if (!surface) return () => {};

  const stage = document.createElement('div');
  stage.className = 'hero-stage';
  stage.setAttribute('aria-label', 'Галерея экранов платформы Trivio');

  const canvas = document.createElement('canvas');
  canvas.className = 'hero-marquee-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  stage.append(canvas);
  surface.append(stage);

  const ctx = canvas.getContext('2d', { alpha: false });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const tiles = new Array(THUMB_COUNT).fill(null);
  let alive = true;
  let dirty = true;

  for (let i = 0; i < THUMB_COUNT; i++) {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (!alive) return;
      tiles[i] = makeRoundedTile(img, 536, 302, 12);
      dirty = true;
    };
    img.src = withBase(`/assets/hero-thumbs/t${String(i).padStart(2, '0')}.webp?v=3`);
  }

  let width = 0;
  let height = 0;
  let dpr = 1;

  const resize = () => {
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    dirty = true;
  };
  resize();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(stage);

  const rowCache = new Map();
  const getRowSeq = (r) => {
    let seq = rowCache.get(r);
    if (!seq) {
      seq = Array.from({ length: TILES_PER_ROW }, (_, c) =>
        (((r * 7 + c * 11) % THUMB_COUNT) + THUMB_COUNT) % THUMB_COUNT
      );
      rowCache.set(r, seq);
    }
    return seq;
  };

  let rafId = 0;
  let lastTime = 0;
  let elapsed = 0;

  const draw = (now) => {
    if (!alive) return;
    if (lastTime) {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      if (!reduced.matches) elapsed += dt;
    }
    lastTime = now;

    if (width > 0 && height > 0 && (!reduced.matches || dirty)) {
      dirty = false;
      const vw = window.innerWidth;
      const tileW = vw < 640 ? 168 : vw < 1200 ? 210 : 268;
      const tileH = vw < 640 ? 95 : vw < 1200 ? 118 : 151;
      const gap = vw < 640 ? 10 : vw < 1200 ? 12 : 16;
      const stepX = tileW + gap;
      const stepY = tileH + gap;
      const period = TILES_PER_ROW * stepX;

      // Exact rotated bounds covering the viewport with comfortable margin
      const cosA = Math.abs(Math.cos(ANGLE_RAD));
      const sinA = Math.abs(Math.sin(ANGLE_RAD));
      const halfSpanX = (width * cosA + height * sinA) / 2 + stepX;
      const halfSpanY = (width * sinA + height * cosA) / 2 + stepY;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.rotate(ANGLE_RAD);

      // Subtle, crisp shadow that never muddies the pure white background
      ctx.shadowColor = 'rgba(15, 23, 42, 0.06)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 2;

      const halfRows = Math.ceil(halfSpanY / stepY) + 1;
      const rowCount = halfRows * 2 + 1;
      const totalRowsH = rowCount * stepY - gap;
      const startY = -totalRowsH / 2;

      for (let i = 0; i < rowCount; i++) {
        const r = i - halfRows;
        const y = startY + i * stepY;
        if (y + tileH < -halfSpanY || y > halfSpanY) continue;

        const dir = i % 2 === 0 ? 1 : -1;
        const phase = (((r * 173) % period) + period) % period;
        const shift = (((dir * elapsed * SPEED_PX_PER_SEC + phase) % period) + period) % period;
        const seq = getRowSeq(r);

        // Start left of -halfSpanX and tile seamlessly past +halfSpanX (zero FP rounding)
        let x0 = -halfSpanX - period + shift;
        let firstSlot = 0;
        while (x0 + stepX < -halfSpanX) {
          x0 += stepX;
          firstSlot = (firstSlot + 1) % TILES_PER_ROW;
        }

        for (let k = 0; ; k++) {
          const x = x0 + k * stepX;
          if (x > halfSpanX) break;
          const slot = (firstSlot + k) % TILES_PER_ROW;
          const tileCanvas = tiles[seq[slot]];
          if (tileCanvas) {
            ctx.drawImage(tileCanvas, x, y, tileW, tileH);
          } else {
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.roundRect(x, y, tileW, tileH, 6);
            ctx.fill();
          }
        }
      }

      ctx.restore();
    }

    if (!reduced.matches) {
      rafId = requestAnimationFrame(draw);
    }
  };

  rafId = requestAnimationFrame(draw);

  return () => {
    alive = false;
    if (rafId) cancelAnimationFrame(rafId);
    resizeObserver.disconnect();
    stage.remove();
  };
}
