/** Turns the static step list into an auto-playing tour and marks the visitor's install card. */
const demo = document.querySelector<HTMLElement>('.demo')!;
const slides = [...demo.querySelectorAll<HTMLElement>('.slide')];
const dots = [...demo.querySelectorAll<HTMLButtonElement>('[data-step]')];
const play = demo.querySelector<HTMLButtonElement>('.play')!;

let step = 0;
let timer: ReturnType<typeof setInterval> | undefined;

function show(next: number) {
  step = (next + slides.length) % slides.length;
  slides.forEach((slide, i) => slide.classList.toggle('on', i === step));
  dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === step)));
}

function run(on: boolean) {
  clearInterval(timer);
  timer = on ? setInterval(() => show(step + 1), 3500) : undefined;
  const [stop, start] =
    document.documentElement.lang === 'en' ? ['Pause tour', 'Play tour'] : ['إيقاف العرض', 'شغّل العرض'];
  play.textContent = on ? stop : start;
}

demo.classList.add('tour');
demo.querySelector<HTMLElement>('.controls')!.hidden = false;
show(0);
run(!matchMedia('(prefers-reduced-motion: reduce)').matches);

play.addEventListener('click', () => run(!timer));
// any manual move stops the auto-play, so the screen stays where the reader put it
demo.addEventListener('click', (event) => {
  const target = (event.target as HTMLElement).closest<HTMLElement>('[data-step], [data-go], .phone');
  if (!target) return;
  run(false);
  show(target.dataset.step ? Number(target.dataset.step) : step + Number(target.dataset.go ?? 1));
});

const ua = navigator.userAgent;
// iPadOS says it is a Mac; only the touch points give it away
const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
const os = ios
  ? 'ios'
  : /SamsungBrowser/.test(ua)
    ? 'samsung'
    : /Android/.test(ua)
      ? /Firefox|EdgA/.test(ua)
        ? 'android-other'
        : 'android'
      : /Firefox/.test(ua)
        ? 'other'
        : /Chrome|Edg/.test(ua)
          ? 'desktop'
          : /Macintosh/.test(ua)
            ? 'mac'
            : 'other';
const mine = document.querySelector(`.cards [data-os="${os}"]`)!;
mine.classList.add('mine');
mine.parentElement!.prepend(mine);
