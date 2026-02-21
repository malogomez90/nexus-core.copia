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
      {/* Glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-to-b from-lime-400/10 to-transparent blur-[150px] opacity-50" />
        <div className="absolute -top-40 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-[180px] opacity-40" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto text-center px-6 pt-24 pb-16 flex flex-col items-center justify-center" style={{ minHeight: '100vh' }}>
        {/* Badge */}
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 mb-8 text-xs font-semibold tracking-widest uppercase rounded-full border border-lime-400/20 bg-lime-400/5 text-lime-400"
          style={{ boxShadow: '0 0 20px -5px rgba(163,230,53,0.3)' }}
        >
          <span className="w-2 h-2 rounded-full bg-lime-400 animate-pulse" />
          Powered by Claude 4.5 Sonnet
        </motion.span>

        {/* Título */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl font-extrabold tracking-tighter md:text-7xl leading-[1.1] mb-4 text-[#fafafa]"
        >
          DarkLabs.ai
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-xl md:text-3xl font-medium tracking-tight mb-8 max-w-3xl text-zinc-400"
        >
          La base de datos farmacológica que{' '}
          <span className="text-lime-400 font-bold">los sistemas censuran</span>
        </motion.p>

        {/* Subtítulo */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="max-w-2xl mx-auto text-base md:text-lg font-light mb-12 leading-relaxed text-zinc-500"
        >
          Datos técnicos sobre compuestos, interacciones y protocolos que ChatGPT no te dará y los médicos no conocen. Estudios 2023-2026, literatura gris, análisis de metabolitos.
        </motion.p>

        {/* CTA Buttons — scroll a pricing */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex flex-col sm:flex-row items-center gap-4 mb-6"
        >
          <button
            onClick={() => { onLogin(); scrollTo('pricing-section'); }}
            className="px-8 py-4 text-base font-semibold rounded-full bg-white text-black transition-all duration-200 hover:scale-105"
            style={{ boxShadow: '0 0 40px -10px rgba(255,255,255,0.3)' }}
          >
            Acceso completo
          </button>
          <button
            onClick={() => { onRegister(); scrollTo('pricing-section'); }}
            className="px-8 py-4 text-base font-semibold rounded-full border border-white/10 text-white bg-transparent transition-all duration-200 hover:border-white/20"
          >
            Regístrate gratis
          </button>
        </motion.div>

        {/* Disclaimer */}
        <p className="text-xs text-zinc-600 flex items-center gap-2">
          <span className="text-amber-500">⚠️</span> Información educativa. No consejo médico.
        </p>
      </div>
    </section>
  );
}
