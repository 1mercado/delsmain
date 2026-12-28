import React, { useEffect, useRef, useState } from 'react';
import { GRADIENT_THEMES, useSiteStore } from '../store/SiteStore';

export function AmbientBackdrop() {
  const { data } = useSiteStore();
  const theme = GRADIENT_THEMES[data.settings.gradientTheme] || GRADIENT_THEMES['sunset-aurora'];
  const [scrollRatio, setScrollRatio] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const handleScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const doc = document.documentElement;
        const max = Math.max(1, doc.scrollHeight - window.innerHeight);
        setScrollRatio(Math.min(1, Math.max(0, window.scrollY / max)));
      });
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <>
      {/* Fixed top scroll-progress hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 right-0 left-0 z-[165] h-[2.5px] bg-white/15"
      >
        <div
          className="h-full origin-left"
          style={{
            transform: `scaleX(${scrollRatio})`,
            background:
              'linear-gradient(90deg, #f7c325 0%, #f39419 48%, #d66d87 100%)',
          }}
        />
      </div>

      {/* Fixed full-bleed abstract mesh gradient layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-[background] duration-700"
        style={{ background: theme.canvas }}
      >
        <div
          className="orb-a absolute -top-[16%] -left-[12%] h-[62vw] w-[62vw] max-h-[820px] max-w-[820px] rounded-full"
          style={{ background: theme.orbA, filter: 'blur(68px)' }}
        />
        <div
          className="orb-b absolute top-[4%] -right-[14%] h-[66vw] w-[66vw] max-h-[880px] max-w-[880px] rounded-full"
          style={{ background: theme.orbB, filter: 'blur(74px)' }}
        />
        <div
          className="orb-c absolute top-[36%] left-[12%] h-[58vw] w-[58vw] max-h-[760px] max-w-[760px] rounded-full"
          style={{ background: theme.orbC, filter: 'blur(78px)' }}
        />
        <div
          className="orb-d absolute -bottom-[18%] right-[8%] h-[64vw] w-[64vw] max-h-[860px] max-w-[860px] rounded-full"
          style={{ background: theme.orbD, filter: 'blur(76px)' }}
        />

        {/* Subtle champagne-gold abstract silk ribbons */}
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full opacity-[0.34]"
          style={{
            transform: `translate3d(0, ${(-scrollRatio * 48).toFixed(1)}px, 0) scale(1.06)`,
          }}
        >
          <defs>
            <linearGradient id="silkRibbonA" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.65" />
              <stop offset="50%" stopColor="#ffe1bf" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#d9b4dc" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="silkRibbonB" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fff7f0" stopOpacity="0.58" />
              <stop offset="55%" stopColor="#f5c2cf" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#c9bce8" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M-80,260 C240,120 460,420 820,280 C1140,155 1300,320 1520,210 L1520,390 C1280,490 1080,310 790,430 C440,575 210,275 -80,420 Z"
            fill="url(#silkRibbonA)"
          />
          <path
            d="M-100,640 C260,500 540,760 910,600 C1180,480 1340,620 1540,520 L1540,710 C1310,800 1120,660 880,760 C520,910 220,650 -100,800 Z"
            fill="url(#silkRibbonB)"
          />
        </svg>

        {/* Fine tactile grain overlay */}
        <div className="immersive-grain absolute inset-0" />
      </div>
    </>
  );
}

interface ImmersiveRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}

export function ImmersiveReveal({
  children,
  className = '',
  delayMs = 0,
}: ImmersiveRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`immerse-reveal ${shown ? 'is-in' : ''} ${className}`}
      style={{ transitionDelay: `${delayMs}ms` }}
    >
      {children}
    </div>
  );
}
