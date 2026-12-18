/**
 * Liquid boot: creates the engine once, rebinds the section driver on every
 * Astro page load, and paints the light tone strips behind the canvas so the
 * blend-difference content flips colour over light sections.
 */

import { Liquid } from './engine';
import { SectionDriver } from './driver';

let liquid: Liquid | null = null;
let driver: SectionDriver | null = null;
let tonesRO: ResizeObserver | null = null;

function paintTones() {
  const host = document.getElementById('tones');
  if (!host) return;
  host.innerHTML = '';
  host.style.height = `${document.documentElement.scrollHeight}px`;
  document.querySelectorAll<HTMLElement>('[data-tone="light"]').forEach((el) => {
    const r = el.getBoundingClientRect();
    const top = r.top + scrollY;
    if (r.height < 2) return;
    const strip = document.createElement('div');
    strip.style.top = `${top}px`;
    strip.style.height = `${r.height}px`;
    host.appendChild(strip);
  });
}

function bootLiquid() {
  const canvas = document.getElementById('liquid') as HTMLCanvasElement | null;
  if (!canvas) return;

  if (!liquid) {
    try {
      liquid = new Liquid(canvas);
    } catch (err) {
      console.warn('[liquid] disabled:', err);
      canvas.remove();
      return;
    }
    liquid.start();
  }

  if (!driver) driver = new SectionDriver();
  driver.bind(document);
  liquid.driver = (dt, time) => driver!.drive(dt, time);

  paintTones();
  tonesRO?.disconnect();
  tonesRO = new ResizeObserver(() => paintTones());
  tonesRO.observe(document.body);
  document.fonts?.ready.then(paintTones);
}

function bootScenes() {
  const tracks = Array.from(document.querySelectorAll<HTMLElement>('[data-track]'));
  const scenes = Array.from(document.querySelectorAll<HTMLElement>('.manifesto, .mark'));

  const update = () => {
    const vh = innerHeight;
    tracks.forEach((el) => {
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
      el.style.setProperty('--p', p.toFixed(4));
      const steps = Number(el.dataset.steps || 0);
      if (steps) el.dataset.step = String(Math.min(steps - 1, Math.floor(p * steps)));
    });
    scenes.forEach((el) => {
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
      el.style.setProperty('--p', p.toFixed(4));
    });
  };

  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
}

function bootReveal() {
  const items = document.querySelectorAll<HTMLElement>('[data-reveal], .split, .mark');
  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
  );
  items.forEach((el) => io.observe(el));
}

function bootMenu() {
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  if (!toggle) return;
  const set = (open: boolean) => {
    document.documentElement.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (open) document.querySelector('.menu')?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
  };
  toggle.onclick = () => set(!document.documentElement.classList.contains('menu-open'));
  document.querySelectorAll('[data-menu-close]').forEach((a) => {
    a.addEventListener('click', () => set(false));
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') set(false);
  });
}

function bootForms() {
  document.querySelectorAll<HTMLFormElement>('form[data-form]').forEach((form) => {
    if (form.dataset.bound) return;
    form.dataset.bound = '1';
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const status = form.querySelector<HTMLElement>('[data-status]');
      const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
      const email = form.querySelector<HTMLInputElement>('input[type="email"]');
      if (email && !email.checkValidity()) {
        if (status) status.textContent = 'Please enter a valid email address.';
        email.focus();
        return;
      }

      const success = form.dataset.success || 'Thank you. We will be in touch.';
      if (status) status.textContent = 'Sending...';
      submit?.setAttribute('disabled', '');

      try {
        const res = await fetch(form.action || '/api/contact', {
          method: 'POST',
          body: new FormData(form),
          headers: { accept: 'application/json' },
        });
        const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
        if (res.status === 404 || res.status === 405) {
          throw new Error('The form is not available on this static deployment. Write to hello@basalt.studio instead.');
        }
        if (!res.ok || body.ok === false) throw new Error(body.error || 'Something went wrong.');
        form.classList.add('sent');
        if (status) status.textContent = success;
        form.reset();
      } catch (err) {
        if (status) {
          status.textContent =
            err instanceof Error ? err.message : 'Could not send. Write to hello@basalt.studio instead.';
        }
      } finally {
        submit?.removeAttribute('disabled');
      }
    });
  });
}

function bootMagnetic() {
  if (matchMedia('(pointer: coarse)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll<HTMLElement>('.btn').forEach((el) => {
    if (el.dataset.magnetic) return;
    el.dataset.magnetic = '1';
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let raf = 0;
    const tick = () => {
      cx += (tx - cx) * 0.2;
      cy += (ty - cy) * 0.2;
      const done = Math.abs(tx - cx) < 0.05 && Math.abs(ty - cy) < 0.05;
      if (done) {
        cx = tx;
        cy = ty;
      }
      el.style.transform = cx === 0 && cy === 0 ? '' : `translate(${cx.toFixed(2)}px, ${cy.toFixed(2)}px)`;
      raf = done ? 0 : requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      tx = Math.max(-8, Math.min(8, (e.clientX - (r.left + r.width / 2)) * 0.22));
      ty = Math.max(-6, Math.min(6, (e.clientY - (r.top + r.height / 2)) * 0.3));
      kick();
    });
    el.addEventListener('pointerleave', () => {
      tx = 0;
      ty = 0;
      kick();
    });
  });
}

function boot() {
  bootLiquid();
  bootScenes();
  bootReveal();
  bootMenu();
  bootForms();
  bootMagnetic();
}

document.addEventListener('astro:page-load', boot);
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
