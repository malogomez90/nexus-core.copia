'use client';

import { motion } from 'framer-motion';
import AnimatedCounter from '@/components/AnimatedCounter';

interface HeroProps {
  onLogin: () => void;
  onRegister: () => void;
}

export default function Hero({ onLogin, onRegister }: HeroProps) {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const stats = [
    { value: 200, suffix: '+', label: 'Compuestos' },
    { value: 1500, suffix: '+', label: 'Estudios indexados' },
    { value: 98, suffix: '%', label: 'Precision' },
  ];

  return (
    <section className="relative overflow-hidden" style={{ minHeight: '100vh' }}>
      {/* Subtle radial glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[600px] bg-[radial-gradient(ellipse,rgba(201,169,110,0.06),transparent_70%)]" />
        <div className="absolute bottom-0 left-0 w-full h-px gold-line opacity-20" />
      </div>

      {/* Dot pattern */}
      <div className="absolute inset-0 bg-dot-pattern opacity-40 pointer-events-none" aria-hidden="true" />

      <div className="relative z-10 max-w-5xl mx-auto text-center px-6 pt-32 pb-20 flex flex-col items-center justify-center" style={{ minHeight: '100vh' }}>
        {/* Badge */}
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2.5 px-5 py-2 mb-10 text-xs font-semibold tracking-[0.2em] uppercase rounded-full border border-accent/20 bg-accent-muted text-accent"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-accent" />
          Acceso exclusivo
        </motion.span>

        {/* Title - serif heading */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold tracking-tight leading-[1.05] mb-6 text-balance text-foreground"
        >
          La farmacologia que
          <br />
          <span className="text-accent">otros censuran</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="max-w-2xl mx-auto text-base md:text-lg font-normal mb-12 leading-relaxed text-foreground-muted text-pretty"
        >
          Base de datos con estudios 2023-2026, literatura gris y analisis de metabolitos.
          Compuestos, interacciones y protocolos que ChatGPT no te dara y los medicos no conocen.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex flex-col sm:flex-row items-center gap-4 mb-20"
        >
          <button
            onClick={() => { onRegister(); scrollTo('auth-section'); }}
            className="px-8 py-4 text-sm font-semibold rounded-full bg-accent text-background-secondary hover:bg-accent-light transition-all duration-200 hover:scale-[1.02]"
          >
            Comenzar gratis
          </button>
          <button
            onClick={() => scrollTo('demo-section')}
            className="group px-8 py-4 text-sm font-medium rounded-full border border-border hover:border-border-hover text-foreground-muted hover:text-foreground bg-transparent transition-all duration-200 flex items-center gap-2"
          >
            Ver demo
            <svg className="w-4 h-4 transition-transform group-hover:translate-x-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>
        </motion.div>

        {/* Stats bar */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.55 }}
          className="flex items-center justify-center gap-8 md:gap-16"
        >
          {stats.map((stat, i) => (
            <div key={stat.label} className="flex flex-col items-center gap-1.5">
              <div className="flex items-baseline gap-0.5">
                <AnimatedCounter
                  target={stat.value}
                  suffix={stat.suffix}
                  delay={0.6 + i * 0.15}
                  className="text-2xl md:text-3xl font-bold tabular-nums text-foreground"
                />
              </div>
              <span className="text-xs font-medium tracking-wide uppercase text-foreground-subtle">
                {stat.label}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
