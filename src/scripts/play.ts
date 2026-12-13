// Share preferences between the desk and the two document readers.
export const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
export const canMove = () => !reduced.matches && !document.documentElement.hasAttribute('data-paused');

export function recall(key: string) {
  try { return sessionStorage.getItem('cici:' + key); } catch { return null; }
}
export function remember(key: string, value: string) {
  try { sessionStorage.setItem('cici:' + key, value); } catch { /* Private tabs can still play. */ }
}

// A short, softly struck toy piano note. Audio is only unlocked by a gesture.
let audio: AudioContext | undefined;
export function enableSound() {
  if (!window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === 'suspended') void audio.resume();
}
const pitches = [523, 587, 659, 784, 880, 1047, 1175, 1319];

export function chime(notes: number[], spacing = .095) {
  if (!audio || document.documentElement.dataset.sound !== 'on') return;
  const ctx = audio;
  notes.forEach((note, index) => {
    const start = ctx.currentTime + spacing * index;
    const oscillator = ctx.createOscillator();
    const volume = ctx.createGain();
    oscillator.frequency.setValueAtTime(pitches[note] * 1.007, start);
    oscillator.frequency.exponentialRampToValueAtTime(pitches[note], start + .08);
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(.062, start + .009);
    volume.gain.exponentialRampToValueAtTime(.0001, start + .42);
    oscillator.connect(volume).connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + .43);
  });
}
export function mute() {
  void audio?.close();
  audio = undefined;
}

const shapes = {
  star: 'M12 1 15 8 23 9 17 14 19 22 12 18 5 22 7 14 1 9 9 8Z',
  gleam: 'M12 1Q13 11 23 12Q13 13 12 23Q11 13 1 12Q11 11 12 1Z',
  petal: 'M3 5 Q15 1 22 16 Q15 23 3 5Z',
};
type Shape = keyof typeof shapes;
const colors = ['#ef6268', '#ffc134', '#449d97', '#fff9de', '#93a6ea'];

// Put ink marks inside the object that emitted them, including modal dialogs.
export function burst(host: HTMLElement, kind: Shape | 'confetti', count = 7, x = .5, y = .45) {
  if (!canMove()) return;
  const size = Math.min(128, Math.max(60, host.offsetWidth * .52));
  const party = kind === 'confetti';
  for (let i = 0; i < count; i++) {
    const type = party ? (['star', 'petal', 'gleam'] as const)[i % 3] : kind;
    const star = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    star.setAttribute('viewBox', '-1 -1 26 26');
    star.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(star.namespaceURI, 'path');
    path.setAttribute('d', shapes[type]);
    path.setAttribute('fill', party ? colors[i % colors.length] : i % 3 ? '#ffc732' : '#fff8df');
    path.setAttribute('stroke', '#64372b');
    path.setAttribute('stroke-width', '1.6');
    path.setAttribute('stroke-linejoin', 'round');
    star.append(path);
    star.style.cssText = `position:absolute;pointer-events:none;z-index:9;width:${12 + Math.random()*13}px;left:${100*x}%;top:${100*y}%;translate:-50% -50%`;
    host.append(star);
    const angle = Math.PI * (.11 + .78 * i / Math.max(count - 1, 1));
    const speed = (.8 + Math.random() * .72) * size * (party ? 2 : 1);
    const dx = speed * Math.cos(angle);
    const dy = -speed * Math.sin(angle);
    const spin = (Math.random() - .5) * (party ? 520 : 110);
    const duration = (party ? 1050 : 590) + Math.random() * 230;
    const animation = star.animate([
      { opacity: 0, transform: 'scale(.2)' },
      { opacity: 1, offset: .18 },
      { transform: `translate(${dx * .6}px, ${dy}px) rotate(${spin * .6}deg)`, offset: .53 },
      { opacity: 1, offset: .65 },
      { opacity: 0, transform: `translate(${dx}px, ${dy + (party ? size * 2.5 : size * .45)}px) rotate(${spin}deg) scale(.48)` },
    ], { duration, easing: 'ease-out', fill: 'both', delay: Math.random() * 85 });
    animation.onfinish = animation.oncancel = () => star.remove();
  }
}
