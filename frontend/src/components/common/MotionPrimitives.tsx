import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { ArrowUp } from 'lucide-react';

export function ScrollProgressBar() {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  if (shouldReduceMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[2.5px] z-50 origin-left bg-gradient-to-r from-accent via-cyan to-accent pointer-events-none"
    />
  );
}

export function SpotlightCard({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [coords, setCoords] = useState<{ x: number; y: number; hovered: boolean }>({
    x: 0,
    y: 0,
    hovered: false,
  });

  const handleMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      hovered: true,
    });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setCoords((c) => ({ ...c, hovered: false }))}
      className={`relative overflow-hidden ${className}`}
    >
      {!shouldReduceMotion && coords.hovered && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px transition-opacity duration-300"
          style={{
            background: `radial-gradient(320px circle at ${coords.x}px ${coords.y}px, rgba(139, 92, 246, 0.14), rgba(56, 189, 248, 0.07) 45%, transparent 75%)`,
          }}
        />
      )}
      <div className="relative z-10 h-full flex flex-col">{children}</div>
    </div>
  );
}

export function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  align = 'left',
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
}) {
  return (
    <Reveal
      className={
        align === 'center' ? 'text-center max-w-2xl mx-auto mb-12' : 'max-w-2xl mb-12'
      }
    >
      <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-mono uppercase tracking-widest bg-accent/10 text-accent-text border border-accent/25 mb-4 shadow-sm">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan" />
        {eyebrow}
      </span>
      <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-bold tracking-tight text-ink leading-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-base sm:text-lg text-muted leading-relaxed">
          {subtitle}
        </p>
      )}
    </Reveal>
  );
}

export function AmbientBackdrop() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none"
    >
      <div className="absolute inset-0 bg-tech-grid opacity-80" />
      <motion.div
        animate={shouldReduceMotion ? undefined : { scale: [1, 1.08, 1], opacity: [0.85, 1, 0.85] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-40 -left-32 w-[32rem] h-[32rem] rounded-full bg-accent/15 blur-[135px]"
      />
      <motion.div
        animate={shouldReduceMotion ? undefined : { scale: [1, 1.1, 1], opacity: [0.8, 1, 0.8] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
        className="absolute top-1/3 -right-40 w-[30rem] h-[30rem] rounded-full bg-cyan/12 blur-[145px]"
      />
      <div className="absolute -bottom-40 left-1/3 w-[28rem] h-[28rem] rounded-full bg-accent/10 blur-[140px]" />
    </div>
  );
}

export function CursorGlow() {
  const shouldReduceMotion = useReducedMotion();
  const [pos, setPos] = useState<{ x: number; y: number; active: boolean }>({
    x: -500,
    y: -500,
    active: false,
  });

  useEffect(() => {
    if (shouldReduceMotion) return;
    const isDesktop = window.matchMedia('(pointer: fine) and (min-width: 1024px)').matches;
    if (!isDesktop) return;

    const handleMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY, active: true });
    };
    const handleLeave = () => setPos((p) => ({ ...p, active: false }));

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [shouldReduceMotion]);

  if (!pos.active || shouldReduceMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="hidden lg:block fixed inset-0 pointer-events-none z-30 transition-opacity duration-300"
      style={{
        background: `radial-gradient(460px circle at ${pos.x}px ${pos.y}px, rgba(139, 92, 246, 0.08), rgba(56, 189, 248, 0.035) 42%, transparent 72%)`,
      }}
    />
  );
}

export function BackToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      className="fixed bottom-6 right-6 z-40 p-3 rounded-full glass-card gradient-border text-ink shadow-glow hover:-translate-y-1 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <ArrowUp className="w-5 h-5" />
    </button>
  );
}

export function LoadingScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-void text-ink px-6">
      <div className="relative w-14 h-14 rounded-2xl border border-accent/40 flex items-center justify-center bg-card shadow-glow">
        <div className="w-7 h-7 rounded-full border-2 border-accent border-t-cyan animate-spin" />
      </div>
      <p className="mt-4 font-mono text-xs tracking-widest uppercase text-muted">
        Initializing THOWFEEK.N
      </p>
    </div>
  );
}
