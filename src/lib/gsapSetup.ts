import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let registered = false;

export function ensureGsapPlugins(): void {
  if (typeof window === 'undefined' || registered) return;
  gsap.registerPlugin(ScrollTrigger);
  registered = true;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function animateModalIn(target: HTMLElement | null): gsap.core.Tween | null {
  if (!target || prefersReducedMotion()) return null;
  ensureGsapPlugins();
  return gsap.fromTo(
    target,
    { opacity: 0, y: 18, scale: 0.97 },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 0.38,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    },
  );
}

export { gsap, ScrollTrigger };
