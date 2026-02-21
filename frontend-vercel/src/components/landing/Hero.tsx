'use client';

import { motion } from 'framer-motion';

interface HeroProps {
  onLogin: () => void;
  onRegister: () => void;
}

export default function Hero({ onLogin, onRegister }: HeroProps) {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative overflow-hidden" style={{ minHeight: '100vh' }}>
      {/* Ambient glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[600px] bg-gradient-to-b from-lime-400/8 to-transparent blur-[160px]" />
        <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] bg-emerald-500/4 rounded-full blur-[200px]" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[300px] bg-lime-400/3 rounded-full blur-[180px]" />
      </div>

      {/* Dot pattern */}
      <div className="absolute inset-0 bg-dot-pattern opacity-60 pointer-events-none" aria-hidden="true" />

      <div className="relative z-10 max-w-5xl mx-auto text-center px-6 pt-24 pb-16 flex flex-col items-center justify-center" style={{ minHeight: '100vh' }}>
        {/* Badge */}
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 mb-8 text-xs font-mono font-bold tracking-widest uppercase rounded-full border border-lime-400/25 bg-lime-400/8 text-lime-400"
          style={{ boxShadow: '0 0 24px -6px rgba(163,230,53,0.35)' }}
        >
          <span className="w-2 h-2 rounded-full bg-lime-400 animate-pulse" />
          Off-Label Data
        </motion.span>

        {/* Título principal */}
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1 }}
          className="text-5xl font-extrabold tracking-tight md:text-7xl leading-[1.08] mb-5 text-zinc-100"
        >
          Off-Label{' '}
          <span className="text-lime-400 text-accent-glow">Data</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.18 }}
          className="text-xl md:text-3xl font-medium tracking-tight mb-8 max-w-3xl text-zinc-400"
        >
          La base de datos farmacológica que{' '}
          <span className="text-lime-400 font-bold">los sistemas censuran</span>
        </motion.p>

        {/* Subtítulo */}
        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.26 }}
          className="max-w-2xl mx-auto text-base md:text-lg font-light mb-14 leading-relaxed text-zinc-500"
        >
          Datos técnicos sobre compuestos, interacciones y protocolos que ChatGPT no te dará y los médicos no conocen. Estudios 2023-2026, literatura gris, análisis de metabolitos.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.34 }}
          className="flex flex-col sm:flex-row items-center gap-4 mb-8"
        >
          <button
            onClick={() => { onLogin(); scrollTo('pricing-section'); }}
            className="px-8 py-4 text-base font-semibold rounded-full bg-white text-black transition-all duration-200 hover:scale-[1.03] hover:shadow-[0_0_50px_-8px_rgba(255,255,255,0.5)] active:scale-[0.98]"
            style={{ boxShadow: '0 0 40px -10px rgba(255,255,255,0.3)' }}
          >
            Acceso completo
          </button>
          <button
            onClick={() => { onRegister(); scrollTo('pricing-section'); }}
            className="px-8 py-4 text-base font-semibold rounded-full border border-white/10 text-zinc-300 bg-white/5 backdrop-blur-md transition-all duration-200 hover:border-white/20 hover:bg-white/8 hover:scale-[1.02] active:scale-[0.98]"
          >
            Regístrate gratis
          </button>
        </motion.div>

        {/* Social proof hint */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="text-xs font-mono tracking-widest text-zinc-600 uppercase"
        >
          200+ compuestos · Estudios 2023-2026 · Sin censura
        </motion.p>
      </div>
    </section>
  );
}
