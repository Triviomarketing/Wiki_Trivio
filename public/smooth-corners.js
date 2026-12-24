import { getSvgPath } from './vendor/figma-squircle.js';

// Figma's 60% smoothing, using each component's existing responsive radius.
// Circles and fully rounded pills keep their original circular end caps.
export function setupSmoothCorners() {
  if (!CSS.supports('clip-path', 'path("M 0 0 L 1 0 L 1 1 Z")')) return;
  const active = new Set();
  const observed = new Set();
  let frame = 0;
  const schedule = () => { if (!frame) frame = requestAnimationFrame(refresh); };
  const observer = new ResizeObserver(schedule);

  function refresh() {
    frame = 0;
    // Reveal the original stylesheet radii before reading, so breakpoints remain
    // authoritative. All reads and writes finish together before the next paint.
    for (const element of active) element.classList.remove('smooth-corners');
    const shapes = [];
    for (const element of document.body.querySelectorAll('*')) {
      if (element.closest('.hero-stage')) continue;
      const style = getComputedStyle(element);
      const radii = [style.borderTopLeftRadius, style.borderTopRightRadius,
        style.borderBottomRightRadius, style.borderBottomLeftRadius];
      if (!radii.some(value => parseFloat(value) > 0)) continue;
      const { width, height } = element.getBoundingClientRect();
      if (!width || !height || style.display === 'none') continue;
      const radius = radii.map(value => value.endsWith('%')
        ? parseFloat(value) * Math.min(width, height) / 100 : parseFloat(value));
      if (radius.every(value => value >= Math.min(width, height) / 2)) continue;
      shapes.push({ element, width, height, radius });
    }
    const next = new Set(shapes.map(shape => shape.element));
    for (const element of active) {
      if (next.has(element)) continue;
      element.style.removeProperty('--smooth-path');
      delete element.dataset.cornerSmoothing;
    }
    active.clear();
    for (const { element, width, height, radius } of shapes) {
      const path = getSvgPath({ width, height, cornerSmoothing: 0.6,
        topLeftCornerRadius: radius[0], topRightCornerRadius: radius[1],
        bottomRightCornerRadius: radius[2], bottomLeftCornerRadius: radius[3] });
      element.style.setProperty('--smooth-path', `path('${path}')`);
      element.dataset.cornerSmoothing = '0.6';
      element.classList.add('smooth-corners');
      active.add(element);
      if (!observed.has(element)) { observer.observe(element); observed.add(element); }
    }
    for (const element of observed) {
      if (element.isConnected) continue;
      observer.unobserve(element); observed.delete(element);
    }
  }

  new MutationObserver(schedule).observe(document.body, {
    childList: true, subtree: true, attributes: true, attributeFilter: ['open', 'hidden']
  });
  window.addEventListener('resize', schedule, { passive: true });
  document.addEventListener('load', schedule, true);
  document.fonts.ready.then(schedule);
  schedule();
}
