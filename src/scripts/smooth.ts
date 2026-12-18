import Lenis from 'lenis';

let lenis: Lenis | null = null;
let rafRunning = false;

function boot() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  lenis?.destroy();
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
  if (rafRunning) return;
  rafRunning = true;
  const raf = (time: number) => {
    lenis?.raf(time);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
}

document.addEventListener('astro:page-load', boot);
if (document.readyState !== 'loading') boot();
