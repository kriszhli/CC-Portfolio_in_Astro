import { canMove } from './play';

// The 560 ms submerge animation finishes before the pool changes position.
export function diver(tide: HTMLElement) {
  let timer: number;
  function cancel() {
    window.clearTimeout(timer);
    delete tide.dataset.motion;
  }
  function dive(relocate: () => void, after?: () => void) {
    cancel();
    tide.dataset.motion = 'down';
    timer = window.setTimeout(() => {
      relocate();
      tide.dataset.motion = 'up';
      timer = window.setTimeout(() => {
        cancel();
        after?.();
      }, 680);
    }, 580);
  }
  return { dive, cancel };
}

export function roam(desk: HTMLElement, link: HTMLAnchorElement) {
  const tide = link.querySelector<HTMLElement>('.tide')!;
  const bubble = link.querySelector<HTMLElement>('.invitation')!;
  const swimmer = diver(tide);
  const obstacles = document.querySelectorAll<HTMLElement>(
    '.desk .name, .subtitle, .desk .piece a, .switches, .glints, .rays'
  );
  const portrait = desk.querySelector<HTMLElement>('.portrait')!;
  let stop = 0;
  let timer: number;
  let held = false;
  link.hidden = false;

  function place() {
    const box = desk.getBoundingClientRect();
    const { width, height } = box;
    const bounds = Array.from(obstacles, node => node.getBoundingClientRect()).filter(r => r.width);
    const photo = portrait.getBoundingClientRect();
    const upright = width < height * .88;
    const phone = width <= height * 2 / 3;
    // Each preferred stop is checked against the actual layout. Search
    // nearby open linen if rotation, text scaling or a breakpoint moved a link.
    const stops = phone ? [[.50, .54], [.87, .86], [.08, .71], [.72, .04]]
      : upright ? [[.5, .54], [.85, .90], [.12, .23], [.88, .24], [.16, .78]]
      : [[.61, .37], [.09, .72], [.94, .53], [.43, .35], [.93, .71]];
    const [tx, ty] = stops[stop % stops.length];
    link.toggleAttribute('data-small', phone && (ty < .3 || tx < .2));
    const dx = link.offsetWidth / 2 + 4;
    const dy = link.offsetHeight / 2 + 4;
    // The top of the photo link is round. A rectangle over it would
    // unnecessarily rule out the linen next to Cici's head.
    const radiusX = photo.width / 2;
    const radiusY = photo.height / 2;
    let best = Infinity;
    let x = width * tx, y = height * ty;
    const step = Math.max(4, Math.min(height, width) / 72);
    // Only the space between the switches and the pencils is clear
    // along the top of the portrait desk.
    for (let cy = dy; cy <= height - dy; cy += step) {
      for (let cx = dx; cx <= width - dx; cx += step) {
        if (cy < height * .13 + dy && !(phone && cx > width * .65 && cx + dx < width * .81)) continue;
        const distance = (cx / width - tx) ** 2 + (cy / height - ty) ** 2;
        if (distance >= best) continue;
        const px = cx + box.x, py = cy + box.y;
        if (bounds.some(r => px + dx > r.left && px - dx < r.right &&
            py + dy > r.top && py - dy < r.bottom)) continue;
        const horizontal = Math.max(0, Math.abs(px - photo.left - radiusX) - dx);
        const vertical = Math.max(0, photo.top + radiusY - py - dy);
        if ((horizontal / radiusX) ** 2 + (vertical / radiusY) ** 2 < 1) continue;
        x = cx;
        y = cy;
        best = distance;
      }
    }
    link.style.left = x + 'px';
    link.style.top = y + 'px';
    const half = bubble.offsetWidth / 2 + 8;
    bubble.style.left = link.offsetWidth / 2 + Math.max(half - x, Math.min(0, width - half - x)) + 'px';
    link.toggleAttribute('data-below', y < dy + bubble.offsetHeight + 7);
  }

  function schedule() {
    window.clearTimeout(timer);
    if (held || document.hidden || !canMove()) return;
    timer = window.setTimeout(() => {
      if (!document.querySelector('dialog[open]') && !link.matches(':focus-visible, :active')) {
        swimmer.dive(() => { stop++; place(); });
      }
      schedule();
    }, 5400);
  }

  function hold() {
    held = true;
    window.clearTimeout(timer);
    swimmer.cancel();
  }
  function release() {
    held = link.matches(':focus-visible') || link.hasAttribute('data-hover');
    schedule();
  }
  link.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch') return;
    link.setAttribute('data-hover', '');
    hold();
  });
  link.addEventListener('pointerleave', () => {
    link.removeAttribute('data-hover');
    release();
  });
  link.addEventListener('focus', () => { if (link.matches(':focus-visible')) hold(); });
  link.addEventListener('blur', release);
  link.addEventListener('pointerdown', hold);
  link.addEventListener('pointerup', release);
  link.addEventListener('pointercancel', release);
  document.addEventListener('desk-motion', () => { swimmer.cancel(); schedule(); });
  document.addEventListener('visibilitychange', schedule);
  new ResizeObserver(place).observe(desk);
  place();
  schedule();
}
