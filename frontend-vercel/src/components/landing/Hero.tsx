'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';

interface HeroProps {
  onSearch: (query: string) => void;
  stats?: { value: string; label: string }[];
}

export default function Hero({ onSearch, stats }: HeroProps) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query || '¿Qué interacciones tiene la nandrolona con exemestano?');
  };

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[600px] bg-gradient-to-b from-[#79f2ec]/8 to-transparent blur-[160px]" />
        <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] bg-[#1453c9]/4 rounded-full blur-[200px]" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[300px] bg-[#79f2ec]/3 rounded-full blur-[180px]" />
      </div>
      <div className="absolute inset-0 bg-dot-pattern opacity-60 pointer-events-none" aria-hidden="true" />

      <div className="relative z-10 max-w-5xl mx-auto text-center px-6 pt-32 pb-20 flex flex-col items-center justify-center">
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 mb-8 text-xs font-mono font-bold tracking-widest uppercase rounded-full border border-[#79f2ec]/25 bg-[#79f2ec]/8 text-[#79f2ec]"
          style={{ boxShadow: '0 0 24px -6px rgba(121,242,236,0.35)' }}
        >
          <span className="w-2 h-2 rounded-full bg-[#79f2ec] animate-pulse" />
          Off-Label Data
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1 }}
          className="text-5xl font-extrabold tracking-tight md:text-7xl leading-[1.08] mb-5 text-zinc-100"
        >
          Off-Label{' '}
          <span className="gradient-text">Data</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.18 }}
          className="text-xl md:text-3xl font-medium tracking-tight mb-8 max-w-3xl text-zinc-400"
        >
          La base de datos farmacológica que{' '}
          <span className="text-[#79f2ec] font-bold">los sistemas censuran</span>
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
          <div className="flex items-center gap-0 bg-white/5 border border-white/10 hover:border-white/[0.15] focus-within:border-[#79f2ec]/30 rounded-2xl px-4 py-2.5 transition-all duration-300 backdrop-blur-sm">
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
              className="ml-2 px-5 py-2 text-sm font-semibold rounded-xl bg-[#79f2ec] text-black transition-all duration-200 hover:bg-[#a0f7f3] hover:scale-[1.03] active:scale-[0.98] flex-shrink-0"
              style={{ boxShadow: '0 4px 16px rgba(121,242,236,0.25)' }}
            >
              Buscar
            </button>
          </div>
          <p className="text-xs text-zinc-600 mt-2.5">
            Regístrate gratis y recibe <span className="text-[#79f2ec] font-semibold">1 consulta completa GRATIS</span>
          </p>
        </motion.form>

        {/* Stats inline */}
        {stats && stats.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.42 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-10 mt-8 w-full max-w-2xl"
          >
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-2xl md:text-3xl font-extrabold tracking-tight text-[#79f2ec]">{s.value}</p>
                <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 mt-0.5">{s.label}</p>
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}
