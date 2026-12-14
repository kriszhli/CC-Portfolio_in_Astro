import { diver } from './otter';
import { burst, canMove, chime, recall, remember } from './play';

export function setupCounting(dialog: HTMLDialogElement) {
  const seashore = dialog.querySelector<HTMLElement>('.seashore')!;
  const numerals = Array.from(seashore.querySelectorAll('button'));
  const shore = dialog.querySelector<HTMLElement>('.shore')!;
  const tide = shore.querySelector<HTMLElement>('.tide')!;
  const swimmer = diver(tide);
  const target = dialog.querySelector<HTMLElement>('.target')!;
  const model = dialog.querySelector<HTMLElement>('.model')!;
  const reading = dialog.querySelector<HTMLElement>('.ask .reading')!;
  const directions = dialog.querySelector<HTMLElement>('.direction')!;
  const announce = directions.querySelector<HTMLElement>('.announce')!;
  const hint = directions.querySelector<HTMLElement>('.hint')!;
  const again = dialog.querySelector<HTMLElement>('.again')!;
  const listen = dialog.querySelector<HTMLButtonElement>('.listen')!;
  const words = numerals.map(numeral => ({
    clue: numeral.dataset.clue!,
    han: numeral.querySelector('.han')!.textContent!,
    pinyin: numeral.querySelector('.reading')!.textContent!,
  }));
  const total = numerals.length;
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
    announce.textContent = counted === total ? '' : `Find ${number}. `;
    listen.setAttribute('aria-label', `Hear ${number} in Mandarin`);
  }

  function update() {
    numerals.forEach((numeral, index) => {
      const found = index < counted;
      numeral.toggleAttribute('data-found', found);
      numeral.querySelector<HTMLElement>('.number')!.hidden = !found;
    });
    again.hidden = counted !== total;
    delete directions.dataset.feedback;
    if (again.hidden) {
      hint.textContent = memory
        ? 'Count from 1 to 10 without the clues.'
        : words[counted].clue;
      prompt(counted + 1);
    } else {
      hint.textContent = 'You found all ten. Tap a number to review.';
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
    const order = resume ? recall('order')?.split(',').map(n => numerals[Number(n) - 1]) ?? [] : [];
    if (order.length !== total || !order.every(Boolean) || new Set(order).size !== total) {
      order.splice(0, order.length, ...numerals);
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

  function visit(numeral: HTMLButtonElement) {
    if (!canMove() || tide.dataset.motion) return;
    const token = numeral.querySelector<HTMLElement>('.token')!;
    swimmer.dive(() => token.append(tide), () => swimmer.dive(() => shore.append(tide)));
  }

  function choose(numeral: HTMLButtonElement) {
    const n = Number(numeral.value);
    const { han, pinyin, clue } = words[n - 1];
    delete directions.dataset.feedback;
    if (counted === total) {
      prompt(n, true);
      visit(numeral);
      hint.textContent = `${han} (${pinyin}) means ${n}. ${clue}`;
      return;
    }
    if (n !== counted + 1) {
      prompt(counted + 1, true);
      directions.dataset.feedback = 'retry';
      hint.textContent = `You picked ${n}. ${words[counted].clue}`;
      if (canMove()) numeral.animate({ rotate: ['0deg', '-4deg', '4deg', '0deg'] }, { duration: 260 });
      return;
    }
    counted++;
    visit(numeral);
    update();
    chime(counted === total ? [0, 2, 3, 5, 4, 7] : [counted % 6, counted % 6 + 1]);
    directions.dataset.feedback = 'correct';
    if (counted === total) {
      burst(seashore, 'confetti', 18, .5, .8);
    } else if (memory) {
      hint.textContent = `${han} (${pinyin}) means ${n}. Next, find ${n + 1}.`;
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
  numerals.forEach(numeral => {
    numeral.disabled = false;
    numeral.addEventListener('click', () => choose(numeral));
  });
  start(recall('memory') === 'true', true);
}
