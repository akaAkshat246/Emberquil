import { useEffect, useRef } from 'react';
import { ensureGsapPlugins, gsap, prefersReducedMotion } from '@/src/lib/gsapSetup';

export function DotWaveDivider({ count = 11, className = '' }: { count?: number; className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    ensureGsapPlugins();
    if (!ref.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.to('[data-wave-dot="true"]', {
        y: -5,
        opacity: 0.95,
        scale: 1.3,
        duration: 1.25,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        stagger: { each: 0.12, from: 'center' },
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className={`flex items-center justify-center gap-3 ${className}`}>
      <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#D4B06A]/40" />
      <div className="flex items-center gap-2">
        {Array.from({ length: count }).map((_, idx) => (
          <span
            key={idx}
            data-wave-dot="true"
            className={`inline-block rounded-full bg-[#D4B06A] ${
              idx === Math.floor(count / 2) ? 'h-1.5 w-1.5 opacity-80' : 'h-1 w-1 opacity-40'
            }`}
          />
        ))}
      </div>
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#D4B06A]/40" />
    </div>
  );
}
