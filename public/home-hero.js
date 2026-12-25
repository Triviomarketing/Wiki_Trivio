// Home page hero stage: flicker-free 2x-DPR Canvas diagonal alternating marquee
// loaded from 2 WebP sprite atlases (2 HTTP requests instead of 60!) with
// dynamic row coverage so tall full-height containers never show empty corners.

const THUMB_COUNT = 60;
const ATLAS_COUNT = 2;
const ATLAS_COLS = 6;
const ATLAS_ROWS = 5;
const ATLAS_TILE_W = 440;
const ATLAS_TILE_H = 248;
const ATLAS_PER_SHEET = ATLAS_COLS * ATLAS_ROWS; // 30

const TILES_PER_ROW = 10;
const ANGLE_RAD = (-35 * Math.PI) / 180;
const SPEED_PX_PER_SEC = 15.5; // calm & smooth

// Module-level tile cache so returning to '/' paints on Frame 0 with zero reload.
let cachedTiles = null;
let atlasesStarted = false;
const atlasListeners = new Set();

function sliceRoundedTile(sheet, sx, sy, sw, sh, radius) {
  const c = document.createElement('canvas');
  c.width = sw;
  c.height = sh;
  const ctx = c.getContext('2d');
  ctx.beginPath();
  ctx.roundRect(0, 0, sw, sh, radius);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(sheet, sx, sy, sw, sh, 0, 0, sw, sh);
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.045)';
  ctx.lineWidth = 2;
  ctx.stroke();
  return c;
}

function ensureAtlases(withBase) {
  if (!cachedTiles) cachedTiles = new Array(THUMB_COUNT).fill(null);
  if (atlasesStarted) return cachedTiles;
  atlasesStarted = true;

  for (let a = 0; a < ATLAS_COUNT; a++) {
    const img = new Image();
    img.decoding = 'async';
    if (a === 0) img.fetchPriority = 'high';
    img.onload = () => {
      for (let k = 0; k < ATLAS_PER_SHEET; k++) {
        const r = Math.floor(k / ATLAS_COLS);
        const c = k % ATLAS_COLS;
        const idx = a * ATLAS_PER_SHEET + k;
        cachedTiles[idx] = sliceRoundedTile(
          img,
          c * ATLAS_TILE_W,
          r * ATLAS_TILE_H,
          ATLAS_TILE_W,
          ATLAS_TILE_H,
          10
        );
      }
      atlasListeners.forEach(fn => fn());
    };
    img.src = withBase(`/assets/hero-atlas-${a}.webp`);
  }
  return cachedTiles;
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
  const tiles = ensureAtlases(withBase);

  let alive = true;
  let dirty = true;
  const onAtlasReady = () => { dirty = true; };
  atlasListeners.add(onAtlasReady);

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
          const idx = seq[slot];
          // Fall back to atlas-0 tile while atlas-1 is arriving so zero blanks ever appear
          const tileCanvas = tiles[idx] || tiles[idx % ATLAS_PER_SHEET];
          if (tileCanvas) {
            ctx.drawImage(tileCanvas, x, y, tileW, tileH);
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
    atlasListeners.delete(onAtlasReady);
    if (rafId) cancelAnimationFrame(rafId);
    resizeObserver.disconnect();
    stage.remove();
  };
}
