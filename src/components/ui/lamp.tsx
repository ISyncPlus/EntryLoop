import { useEffect, useRef, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { cn } from '@/lib/utils';

/** Marketing-only light; never wrap a live QR or camera surface. */
export function LampContainer({
  children,
  className,
  paused,
}: {
  children: ReactNode;
  className?: string;
  paused: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (paused || !root.current) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const context = gsap.context(() => {
        gsap.from('.lamp-light', {
          scaleX: 0.65,
          opacity: 0.3,
          duration: 1.2,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: root.current,
            start: 'top 85%',
            once: true,
          },
        });
      }, root);
      return () => context.revert();
    });
    return () => media.revert();
  }, [paused]);
  return (
    <div ref={root} className={cn('entryloop-lamp', className)}>
      <div className="lamp-light" aria-hidden="true">
        <div className="lamp-beam lamp-beam-left" />
        <div className="lamp-beam lamp-beam-right" />
        <div className="lamp-source" />
      </div>
      <div className="lamp-content">{children}</div>
    </div>
  );
}
