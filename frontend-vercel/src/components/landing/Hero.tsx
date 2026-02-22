'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';

interface HeroProps {
  onSearch: (query: string) => void;
}

export default function Hero({ onSearch }: HeroProps) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query || '¿Qué interacciones tiene la nandrolona con exemestano?');
  };

  return (
    <section className="relative overflow-hidden" style={{ minHeight: '100vh' }}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[600px] bg-gradient-to-b from-lime-400/8 to-transparent blur-[160px]" />
        <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] bg-emerald-500/4 rounded-full blur-[200px]" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[300px] bg-lime-400/3 rounded-full blur-[180px]" />
      </div>
      <div className="absolute inset-0 bg-dot-pattern opacity-60 pointer-events-none" aria-hidden="true" />

      <div className="relative z-10 max-w-5xl mx-auto text-center px-6 pt-24 pb-16 flex flex-col items-center justify-center" style={{ minHeight: '100vh' }}>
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

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.26 }}
          className="max-w-2xl mx-auto text-base md:text-lg font-light mb-10 leading-relaxed text-zinc-500"
        >
          Datos técnicos sobre compuestos, interacciones y protocolos que ChatGPT no te dará y los médicos no conocen. Estudios 2023-2026, literatura gris, análisis de metabolitos.
        </motion.p>

        {/* Search bar */}
        <motion.form
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.34 }}
          onSubmit={handleSubmit}
          className="w-full max-w-2xl mb-6"
        >
          <div className="flex items-center gap-0 bg-white/5 border border-white/10 hover:border-white/[0.15] focus-within:border-lime-400/30 rounded-2xl px-4 py-2.5 transition-all duration-300 backdrop-blur-sm">
            <svg className="w-5 h-5 text-zinc-600 flex-shrink-0 mr-3" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ej: interacciones entre nandrolona y exemestano"
              aria-label="Escribe tu consulta farmacológica"
              className="flex-1 bg-transparent text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none leading-relaxed"
            />
            <button
              type="submit"
              className="ml-2 px-5 py-2 text-sm font-semibold rounded-xl bg-lime-400 text-black transition-all duration-200 hover:bg-lime-300 hover:scale-[1.03] active:scale-[0.98] flex-shrink-0"
              style={{ boxShadow: '0 4px 16px rgba(163,230,53,0.25)' }}
            >
              Buscar
            </button>
          </div>
          <p className="text-xs text-zinc-600 mt-2.5">
            Regístrate gratis y recibe <span className="text-lime-400 font-semibold">1 consulta completa GRATIS</span>
          </p>
        </motion.form>

        {/* Secondary CTA */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          onClick={() => document.getElementById('pricing-section')?.scrollIntoView({ behavior: 'smooth' })}
          className="text-sm font-medium text-zinc-500 hover:text-zinc-300 transition-colors border-b border-zinc-700 hover:border-zinc-400 pb-0.5"
        >
          Ver planes
        </motion.button>
      </div>
    </section>
  );
}
