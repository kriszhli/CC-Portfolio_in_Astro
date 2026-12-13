import { diver } from './otter';
import { burst, canMove, chime, recall, remember } from './play';

export function setupCounting(dialog: HTMLDialogElement) {
  const seashore = dialog.querySelector<HTMLElement>('.seashore')!;
  const shells = Array.from(seashore.querySelectorAll('button'));
  const shore = dialog.querySelector<HTMLElement>('.shore')!;
  const tide = shore.querySelector<HTMLElement>('.tide')!;
  const swimmer = diver(tide);
  const target = dialog.querySelector<HTMLElement>('.target')!;
  const model = dialog.querySelector<HTMLElement>('.model')!;
  const reading = dialog.querySelector<HTMLElement>('.ask .reading')!;
  const directions = dialog.querySelector<HTMLElement>('.direction')!;
  const again = dialog.querySelector<HTMLElement>('.again')!;
  const listen = dialog.querySelector<HTMLButtonElement>('.listen')!;
  const words = shells.map(shell => ({
    han: shell.querySelector('.han')!.textContent!,
    pinyin: shell.querySelector('.reading')!.textContent!,
  }));
  const total = shells.length;
  let counted = 0;
  let memory = false;
  let current = 1;

  function returnToShore() {
    swimmer.cancel();
    shore.append(tide);
  }

  function prompt(number: number, reveal = !memory) {
    current = number;
    const { han, pinyin } = words[number - 1];
    target.textContent = counted === total ? String(number) : `Find ${number}`;
    model.textContent = reveal ? han : '';
    reading.textContent = reveal ? pinyin : '';
    listen.setAttribute('aria-label', `Hear ${number} in Mandarin`);
  }

  function update() {
    shells.forEach((shell, index) => {
      const found = index < counted;
      shell.toggleAttribute('data-found', found);
      shell.querySelector<HTMLElement>('.number')!.hidden = !found;
    });
    again.hidden = counted !== total;
    delete directions.dataset.feedback;
    if (again.hidden) {
      directions.textContent = 'Find the shells in order from 1 to 10.';
      prompt(counted + 1);
    } else {
      directions.textContent = 'You found all ten. Tap a shell to review.';
      prompt(total, true);
    }
    remember('count', String(counted));
    remember('memory', String(memory));
  }

  function start(practice: boolean, resume = false) {
    returnToShore();
    memory = practice;
    const saved = resume ? Number(recall('count')) : 0;
    counted = Number.isInteger(saved) && saved > 0 && saved <= total ? saved : 0;
    const order = resume ? recall('order')?.split(',').map(n => shells[Number(n) - 1]) ?? [] : [];
    if (order.length !== total || !order.every(Boolean) || new Set(order).size !== total) {
      order.splice(0, order.length, ...shells);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      remember('order', order.map(f => f.value).join(','));
    }
    // The visual, tab and screen reader orders stay together after a shuffle.
    seashore.append(...order);
    update();
    if (!resume) order[0].focus({ preventScroll: true });
  }

  function visit(shell: HTMLButtonElement) {
    if (!canMove() || tide.dataset.motion) return;
    const token = shell.querySelector<HTMLElement>('.token')!;
    swimmer.dive(() => token.append(tide), () => swimmer.dive(() => shore.append(tide)));
  }

  function choose(shell: HTMLButtonElement) {
    const n = Number(shell.value);
    const { han, pinyin } = words[n - 1];
    delete directions.dataset.feedback;
    if (counted === total) {
      prompt(n, true);
      visit(shell);
      directions.textContent = `${han} (${pinyin}) means ${n}.`;
      return;
    }
    if (n !== counted + 1) {
      prompt(counted + 1, true);
      directions.dataset.feedback = 'retry';
      directions.textContent = `${han} (${pinyin}) means ${n}. Find ${counted + 1} (${reading.textContent}).`;
      if (canMove()) shell.animate({ rotate: ['0deg', '-4deg', '4deg', '0deg'] }, { duration: 260 });
      return;
    }
    counted++;
    visit(shell);
    update();
    chime(counted === total ? [0, 2, 3, 5, 4, 7] : [counted % 6, counted % 6 + 1]);
    directions.dataset.feedback = 'correct';
    if (counted < total) {
      directions.textContent = `${han} (${pinyin}) means ${n}. Next, find ${n + 1}.`;
    } else {
      burst(seashore, 'confetti', 18, .5, .8);
    }
  }

  // Optional pronunciation uses an installed Mandarin voice. The printed
  // tones and matching activity also work when speech is unavailable.
  if (window.speechSynthesis && typeof SpeechSynthesisUtterance === 'function') {
    const synth = window.speechSynthesis;
    let voice: SpeechSynthesisVoice | undefined;
    function voices() {
      const local = synth.getVoices().filter(v => v.localService);
      const mandarin = local.filter(v => /^(zh[-_](CN|Hans)|cmn)/i.test(v.lang));
      voice = mandarin.find(v => v.default || v.name === 'Tingting') ?? mandarin[0]
        ?? local.find(v => /^zh[-_](TW|Hant[-_]TW)/i.test(v.lang));
      listen.hidden = !voice;
    }
    voices();
    synth.addEventListener('voiceschanged', voices);
    listen.addEventListener('click', () => {
      if (!voice) return;
      synth.cancel();
      const speech = new SpeechSynthesisUtterance(words[current - 1].han);
      speech.voice = voice;
      speech.lang = voice.lang;
      speech.rate = .8;
      synth.speak(speech);
    });
    dialog.addEventListener('close', () => { if (synth.speaking) synth.cancel(); });
  }

  dialog.querySelector<HTMLElement>('.guide')!.hidden = false;
  dialog.addEventListener('close', returnToShore);
  document.addEventListener('desk-motion', returnToShore);
  again.querySelector('.ribbon')!.addEventListener('click', () => start(false));
  again.querySelector('.memory')!.addEventListener('click', () => start(true));
  shells.forEach(shell => {
    shell.disabled = false;
    shell.addEventListener('click', () => choose(shell));
  });
  start(recall('memory') === 'true', true);
}
