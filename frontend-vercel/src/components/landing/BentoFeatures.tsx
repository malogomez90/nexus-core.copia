'use client';

import { motion } from 'framer-motion';

export default function BentoFeatures() {
  const problems = [
    { label: 'ChatGPT', text: '"No puedo dar información sobre ciclos de esteroides"', color: '#f87171' },
    { label: 'Médicos', text: '"300ng/dL es normal, no te preocupes"', color: '#fb923c' },
    { label: 'Foros', text: '"Copy-paste de 2015"', color: '#fbbf24' },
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

  return (
    <>
      {/* El Problema */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-5xl font-bold tracking-tighter mb-12 text-center text-[#fafafa]"
          >
            El problema real
          </motion.h2>

          <div className="space-y-4 mb-12">
            {problems.map((item) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="p-5 rounded-2xl flex items-start gap-4 bg-white/[0.02] border border-white/[0.03] hover:border-white/[0.08] transition-all duration-300"
              >
                <span
                  className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg flex-shrink-0"
                  style={{ backgroundColor: `${item.color}15`, color: item.color, border: `1px solid ${item.color}30` }}
                >
                  {item.label}
                </span>
                <p className="font-mono text-sm text-zinc-400">{item.text}</p>
              </motion.div>
            ))}
          </div>

          <div className="p-8 rounded-3xl bg-white/[0.02] border border-white/[0.03] hover:border-white/[0.08] transition-all duration-300">
            <p className="text-lg font-semibold mb-4 text-[#fafafa]">Tú necesitas:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {needs.map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-lime-400 flex-shrink-0" />
                  <span className="text-sm text-zinc-300">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* La Solución */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-5xl font-bold tracking-tighter mb-12 text-center text-[#fafafa]"
          >
            Lo que hacemos diferente
          </motion.h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-8 rounded-3xl bg-white/[0.02] border border-white/[0.03] hover:border-white/[0.08] transition-all duration-300">
              <p className="text-sm font-bold uppercase tracking-widest mb-6 text-lime-400">Lo que hacemos</p>
              <div className="space-y-4">
                {weDo.map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 text-lime-400">✓</span>
                    <span className="text-sm text-zinc-300">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-8 rounded-3xl bg-white/[0.02] border border-white/[0.03] hover:border-white/[0.08] transition-all duration-300">
              <p className="text-sm font-bold uppercase tracking-widest mb-6 text-red-400">Lo que NO hacemos</p>
              <div className="space-y-4">
                {weDont.map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 text-red-400">✗</span>
                    <span className="text-sm text-zinc-500">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Demo */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-5xl font-bold tracking-tighter mb-4 text-[#fafafa]"
          >
            ¿Quieres ver cómo funciona?
          </motion.h2>
          <p className="text-lg mb-10 text-zinc-500">
            Te damos <span className="text-[#fafafa] font-semibold">1 respuesta técnica completa GRATIS</span>.
          </p>

          <div className="p-8 rounded-3xl text-left bg-white/[0.02] border border-white/[0.03]">
            <p className="text-xs font-mono uppercase tracking-widest mb-6 text-zinc-600">Ejemplo real</p>
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/10">
                <p className="text-xs font-mono mb-1 text-blue-400">USUARIO</p>
                <p className="text-sm text-zinc-300">&ldquo;Tengo 1500ng/dL testo total pero me siento apagado&rdquo;</p>
              </div>
              <div className="p-4 rounded-xl bg-lime-400/5 border border-lime-400/10">
                <p className="text-xs font-mono mb-1 text-lime-400">OFF-LABEL DATA</p>
                <p className="text-sm text-zinc-300">&ldquo;Probable SHBG elevada. Ratio Testo/SHBG de 1:50 sugiere que ~80% está ligada. Testo libre estimada: ~15ng/dL. Recomiendo: solicitar SHBG, testo libre por diálisis de equilibrio, y E2 sensible (LC-MS/MS). El panel estándar no detecta esto.&rdquo;</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
