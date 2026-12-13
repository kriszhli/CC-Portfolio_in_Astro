import { canMove, chime } from './play';

// Drag on bare cloth to sew a line. Tap to sew a five-pointed star.
export function stitch(desk: HTMLElement, cloth: SVGSVGElement) {
  let thread = 0;
  const colors = ['#ac362b', '#284879', '#37745a'];
  desk.addEventListener('pointerdown', event => {
    if (event.target !== desk || event.button !== 0 || !event.isPrimary) return;

    const {left, top} = cloth.getBoundingClientRect();
    let x = event.clientX - left, y = event.clientY - top;
    let drawing = false;
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    line.setAttribute('stroke', colors[thread++ % colors.length]);
    line.setAttribute('d', `M${x} ${y}`);
    cloth.append(line);
    desk.setPointerCapture(event.pointerId);
    const events = new AbortController();
    const options = { signal: events.signal };
    function draw(move: PointerEvent) {
      if (move.pointerId !== event.pointerId) return;
      const dx = move.clientX - left - x, dy = move.clientY - top - y;
      // Sample roughly once per stitch, even on high-refresh displays.
      if (Math.hypot(dx, dy) < 6) return;
      drawing = true;
      x += dx;
      y += dy;
      line.setAttribute('d', line.getAttribute('d') + ` L${x} ${y}`);
    }
    desk.addEventListener('pointermove', draw, options);
    desk.addEventListener('lostpointercapture', end => {
      if (end.pointerId !== event.pointerId) return;
      events.abort();
      if (!drawing) {
        line.setAttribute('d', 'M0 -25 7 -8 25 -7 11 5 16 23 0 13 -16 23 -11 5 -25 -7 -7 -8Z');
        line.setAttribute('transform', `translate(${x} ${y}) rotate(-12)`);
        if (canMove()) line.animate({ scale: [.3, 1.18, 1] }, { duration: 330 });
      }
      chime([drawing ? 2 : 4]);
      if (!canMove()) {
        window.setTimeout(() => line.remove(), 2800);
        return;
      }
      const fade = line.animate({ opacity: [1, 0] }, { delay: 2100, duration: 700 });
      fade.onfinish = fade.oncancel = () => line.remove();
    }, options);
  });
}
