'use client';

import { motion } from 'framer-motion';

export default function BentoFeatures() {
  const problems = [
    {
      label: 'ChatGPT',
      text: '"No puedo dar información sobre ciclos de esteroides"',
      color: '#f87171',
      icon: (
        <svg className="w-5 h-5" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="11" width="18" height="10" rx="2" /><circle cx="9" cy="16" r="1.5" fill="currentColor" /><circle cx="15" cy="16" r="1.5" fill="currentColor" />
          <path d="M8 11V7a4 4 0 018 0v4" /><line x1="4" y1="4" x2="20" y2="20" strokeWidth="2" />
        </svg>
      ),
    },
    {
      label: 'Médicos',
      text: '"300ng/dL es normal, no te preocupes"',
      color: '#fb923c',
      icon: (
        <svg className="w-5 h-5" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4.8 2.3A2 2 0 006 7h0a2 2 0 002-2 2 2 0 00-3.2-2.7" /><path d="M4.2 5.2A2 2 0 002 7.5V8a2 2 0 002 2h0" />
          <path d="M8 8a6 6 0 006 6v4a2 2 0 004 0v-4" /><path d="M18 8a6 6 0 00-6-6" /><circle cx="18" cy="8" r="3" />
        </svg>
      ),
    },
    {
      label: 'Foros',
      text: '"Copy-paste de 2015"',
      color: '#fbbf24',
      icon: (
        <svg className="w-5 h-5" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
          <circle cx="12" cy="10" r="3" /><path d="M12 7V5" /><path d="M12 15v-2" />
        </svg>
      ),
    },
  ];

  const needs = [
    'Estudios de 2023-2026',
    'Interacciones reales entre compuestos',
    'Protocolos optimizados (no básicos)',
    'Análisis de metabolitos y half-lives',
  ];

  const weDo = [
    'Base de datos con literatura gris',
    'Análisis de interacciones farmacocinéticas',
    'Protocolos actualizados 2025-2026',
    'Interpretación de labs deportivos (SHBG, E2 sensible)',
    'Datos de metabolitos y estrategias de mitigación',
  ];

  const weDont = [
    'Rutinas de gym',
    'Conteo de macros',
    '"Come más pollo"',
  ];

  const cardBase = 'p-8 rounded-3xl bg-white/5 backdrop-blur-md border border-white/10 hover:border-white/[0.15] hover:bg-white/[0.07] transition-all duration-300';

  return (
    <>
      {/* El Problema */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4 text-center text-zinc-100"
          >
            El problema real
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.08 }}
            className="text-center text-zinc-500 mb-14 text-lg"
          >
            Cada vez que preguntas, te bloquean.
          </motion.p>

          <div className="space-y-4 mb-10">
            {problems.map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, x: -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="p-5 rounded-2xl flex items-start gap-4 bg-white/5 backdrop-blur-md border border-white/10 hover:border-white/[0.15] transition-all duration-300"
              >
                <span
                  className="flex items-center gap-1.5 text-xs font-mono font-bold px-2.5 py-1.5 rounded-lg flex-shrink-0 tracking-widest uppercase"
                  style={{ backgroundColor: `${item.color}12`, color: item.color, border: `1px solid ${item.color}28` }}
                >
                  {item.icon}
                  {item.label}
                </span>
                <p className="font-mono text-sm text-zinc-400 leading-relaxed">{item.text}</p>
              </motion.div>
            ))}
          </div>

          <div className={cardBase}>
            <p className="text-sm font-mono font-bold uppercase tracking-widest mb-5 text-zinc-400">Tú necesitas:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {needs.map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#79f2ec] flex-shrink-0" style={{ boxShadow: '0 0 6px rgba(121,242,236,0.5)' }} />
                  <span className="text-sm text-zinc-300">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* La Solución */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-6xl font-extrabold tracking-tight mb-14 text-center text-zinc-100"
          >
            Lo que hacemos diferente
          </motion.h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className={cardBase}
            >
              <p className="text-xs font-mono font-bold uppercase tracking-widest mb-6 text-[#79f2ec]">Lo que hacemos</p>
              <div className="space-y-4">
                {weDo.map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 text-[#79f2ec] flex-shrink-0">✓</span>
                    <span className="text-sm text-zinc-300">{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.08 }}
              className={cardBase}
            >
              <p className="text-xs font-mono font-bold uppercase tracking-widest mb-6 text-red-400">Lo que NO hacemos</p>
              <div className="space-y-4">
                {weDont.map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 text-red-400 flex-shrink-0">✗</span>
                    <span className="text-sm text-zinc-500">{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Demo */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4 text-zinc-100"
          >
            ¿Quieres ver cómo funciona?
          </motion.h2>
          <p className="text-lg mb-12 text-zinc-500">
            Te damos <span className="text-zinc-100 font-semibold">1 respuesta técnica completa GRATIS</span>.
          </p>

          <div className="p-8 rounded-3xl text-left bg-white/5 backdrop-blur-md border border-white/10">
            <p className="text-xs font-mono uppercase tracking-widest mb-6 text-zinc-600">Ejemplo real</p>
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/10">
                <p className="text-xs font-mono mb-1.5 text-blue-400 tracking-widest uppercase">Usuario</p>
                <p className="text-sm text-zinc-300">&ldquo;Tengo 1500ng/dL testo total pero me siento apagado&rdquo;</p>
              </div>
              <div className="p-4 rounded-xl bg-[#79f2ec]/5 border border-[#79f2ec]/10">
                <p className="text-xs font-mono mb-1.5 text-[#79f2ec] tracking-widest uppercase">Off-Label Data</p>
                <p className="text-sm text-zinc-300 leading-relaxed">&ldquo;Probable SHBG elevada. Ratio Testo/SHBG de 1:50 sugiere que ~80% está ligada. Testo libre estimada: ~15ng/dL. Recomiendo: solicitar SHBG, testo libre por diálisis de equilibrio, y E2 sensible (LC-MS/MS). El panel estándar no detecta esto.&rdquo;</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
