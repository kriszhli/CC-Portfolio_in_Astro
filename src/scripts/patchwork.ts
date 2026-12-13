import { burst, canMove, chime } from './play';

const melody = [0, 2, 3, 5, 4, 3, 2, 1, 2, 3, 5];

export function patchwork(name: HTMLButtonElement) {
  const keys = Array.from(name.querySelectorAll<HTMLElement>('.glyph'));
  name.setAttribute('aria-label', 'Ms. Cici Qiao, play the patchwork name');
  name.disabled = false;

  function bounce(index: number, delay = 0) {
    if (!canMove()) return;
    const key = keys[index];
    key.getAnimations().forEach(animation => animation.cancel());
    key.animate([
      { transform: 'none' },
      { transform: `translateY(-11%) rotate(${index % 2 ? -7 : 7}deg)`, offset: .36 },
      { transform: 'translateY(1%) rotate(2deg)', offset: .68 },
      { transform: 'translateY(-1.8%)', offset: .84 },
      { transform: 'none' },
    ], {duration: 485, delay, easing: 'ease-in-out'});
  }
  function wave() { keys.forEach((_, i) => bounce(i, i * 82)); }
  let last = -1;
  let playingUntil = 0;
  name.addEventListener('pointermove', event => {
    if (performance.now() < playingUntil) return;
    const index = keys.findIndex(key => key.parentElement === event.target);
    if (index === last || index < 0) return;
    last = index;
    bounce(index);
    chime([melody[index]]);
  });
  name.addEventListener('pointerleave', () => { last = -1; });
  name.addEventListener('click', () => {
    if (performance.now() < playingUntil) return;
    playingUntil = performance.now() + 1250;
    wave();
    chime(melody, .082);
    burst(name, 'gleam', 5, .52, .35);
  });
  if (!location.hash) wave();
}
