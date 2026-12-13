import { roam } from './otter';
import { stitch } from './stitch';
import { burst, canMove, chime } from './play';
import { patchwork } from './patchwork';

export function setupDesk() {
  const desk = document.querySelector<HTMLElement>('.desk-home')!;
  const otter = desk.querySelector<HTMLAnchorElement>('.otter')!;
  roam(desk, otter);
  stitch(desk, desk.querySelector<SVGSVGElement>('.embroidery')!);
  patchwork(desk.querySelector<HTMLButtonElement>('.name')!);

  // Keep each word beside its object, including on touch devices without hover.
  const links = Array.from(desk.querySelectorAll<HTMLAnchorElement>('a[aria-describedby]'));
  let active: HTMLAnchorElement | undefined;
  let reset: number;
  function clear() {
    window.clearTimeout(reset);
    active?.removeAttribute('data-peek');
    active = undefined;
  }
  function show(link: HTMLAnchorElement, idle = false) {
    if (active === link && !idle) window.clearTimeout(reset);
    if (active === link || document.querySelector('dialog[open]')) return;
    clear();
    active = link;
    link.setAttribute('data-peek', '');
    const note = links.indexOf(link);
    if (!idle) {
      chime([note]);
      burst(note === 0 ? link : link.parentElement!, note % 2 ? 'star' : 'gleam', 4, .75, .54);
    } else {
      reset = window.setTimeout(clear, 2700);
    }
  }

  links.forEach(link => {
    const leave = () => { if (active === link) clear(); };
    link.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') show(link); });
    link.addEventListener('pointerdown', event => { if (event.pointerType === 'touch') show(link); });
    link.addEventListener('focus', () => { if (link.matches(':focus-visible')) show(link); });
    link.addEventListener('pointerleave', leave);
    link.addEventListener('blur', leave);
    link.addEventListener('click', leave);
  });
  otter.addEventListener('pointerenter', clear);
  otter.addEventListener('focus', clear);

  // Rotate through the vocabulary without hovering or delaying a link tap.
  let turn = 0;
  window.setInterval(() => {
    if (!canMove() || document.hidden || active || otter.matches('[data-hover]') ||
        document.querySelector('dialog[open]') || desk.querySelector(':focus-visible')) return;
    show(links[++turn % links.length], true);
  }, 8000);
}
