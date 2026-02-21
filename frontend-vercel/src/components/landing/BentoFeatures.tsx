'use client';

import { motion } from 'framer-motion';

export default function BentoFeatures() {
  const problems = [
    {
      label: 'ChatGPT',
      text: '"No puedo dar informacion sobre ciclos de esteroides"',
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="10" /><path d="M18 6L6 18" />
        </svg>
      ),
    },
    {
      label: 'Medicos',
      text: '"300ng/dL es normal, no te preocupes"',
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M12 8v4M12 16h.01" /><circle cx="12" cy="12" r="10" />
        </svg>
      ),
    },
    {
      label: 'Foros',
      text: '"Copy-paste de 2015 sin fuentes verificables"',
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" /><path d="M12 9v4M12 17h.01" />
        </svg>
      ),
    },
  ];

  const capabilities = [
    {
      title: 'Base de datos completa',
      description: 'Literatura gris, estudios 2023-2026 y datos que no aparecen en PubMed convencional.',
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5" /><path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3" />
        </svg>
      ),
    },
    {
      title: 'Interacciones farmacologicas',
      description: 'Analisis de interacciones entre compuestos con datos farmacocineticos reales.',
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M14.25 3.104v5.714a2.25 2.25 0 00.659 1.591L19 14.5" />
        </svg>
      ),
    },
    {
      title: 'Protocolos actualizados',
      description: 'Protocolos 2025-2026 optimizados, no los basicos que llevan anos circulando.',
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14,2 14,8 20,8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10,9 9,9 8,9" />
        </svg>
      ),
    },
    {
      title: 'Interpretacion de labs',
      description: 'SHBG, E2 sensible (LC-MS/MS), testo libre por dialisis de equilibrio y mas.',
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
        </svg>
      ),
    },
    {
      title: 'Metabolitos y half-lives',
      description: 'Datos de metabolitos, estrategias de mitigacion y ventanas de deteccion.',
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" /><polyline points="12,6 12,12 16,14" />
        </svg>
      ),
    },
  ];

  const excluded = [
    'Rutinas de gym',
    'Conteo de macros',
    '"Come mas pollo"',
  ];

  return (
    <>
      {/* El Problema */}
      <section id="problem-section" className="py-24 px-6 relative">
        <div className="absolute inset-0 bg-dot-pattern opacity-20 pointer-events-none" aria-hidden="true" />
        <div className="max-w-4xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-xs font-semibold tracking-[0.2em] uppercase text-accent mb-4 block">
              El problema
            </span>
            <h2 className="text-3xl md:text-5xl font-serif font-bold tracking-tight text-foreground text-balance">
              La informacion que necesitas
              <br />
              <span className="text-foreground-muted">no esta disponible</span>
            </h2>
          </motion.div>

          <div className="flex flex-col gap-3 mb-16">
            {problems.map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group p-5 rounded-2xl flex items-center gap-5 bg-surface border border-border hover:border-border-hover transition-all duration-300"
              >
                <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-destructive/10 text-destructive border border-destructive/10 flex-shrink-0">
                  {item.icon}
                </span>
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="text-xs font-semibold tracking-wider uppercase text-foreground-subtle flex-shrink-0 w-20">
                    {item.label}
                  </span>
                  <span className="font-mono text-sm text-foreground-muted">{item.text}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* La Solucion */}
      <section id="solution-section" className="py-24 px-6 relative">
        <div className="absolute top-0 left-0 w-full h-px gold-line opacity-10" aria-hidden="true" />
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-xs font-semibold tracking-[0.2em] uppercase text-accent mb-4 block">
              La solucion
            </span>
            <h2 className="text-3xl md:text-5xl font-serif font-bold tracking-tight text-foreground text-balance">
              Datos tecnicos, sin filtros
            </h2>
          </motion.div>

          {/* Capabilities grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
            {capabilities.map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="group p-6 rounded-2xl bg-surface border border-border hover:border-accent/20 transition-all duration-300"
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-accent-muted text-accent mb-4 border border-accent/10 group-hover:bg-accent/15 transition-colors">
                  {item.icon}
                </div>
                <h3 className="text-sm font-semibold text-foreground mb-2">{item.title}</h3>
                <p className="text-[13px] leading-relaxed text-foreground-muted">{item.description}</p>
              </motion.div>
            ))}

            {/* "What we don't do" card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="p-6 rounded-2xl bg-surface border border-border"
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-foreground-subtle/10 text-foreground-subtle mb-4 border border-foreground-subtle/10">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                  <circle cx="12" cy="12" r="10" /><path d="M18 6L6 18" />
                </svg>
              </div>
              <h3 className="text-sm font-semibold text-foreground-subtle mb-3">Lo que NO hacemos</h3>
              <div className="flex flex-col gap-2">
                {excluded.map((item) => (
                  <div key={item} className="flex items-center gap-2.5">
                    <span className="w-1 h-1 rounded-full bg-foreground-subtle flex-shrink-0" />
                    <span className="text-[13px] text-foreground-subtle">{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Demo */}
      <section id="demo-section" className="py-24 px-6 relative">
        <div className="absolute top-0 left-0 w-full h-px gold-line opacity-10" aria-hidden="true" />
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-xs font-semibold tracking-[0.2em] uppercase text-accent mb-4 block">
              Demo en vivo
            </span>
            <h2 className="text-3xl md:text-5xl font-serif font-bold tracking-tight text-foreground mb-4 text-balance">
              Compruebalo tu mismo
            </h2>
            <p className="text-base text-foreground-muted">
              Te damos <span className="text-foreground font-semibold">1 respuesta tecnica completa</span> sin coste.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 }}
            className="rounded-2xl overflow-hidden border border-border bg-background-secondary"
          >
            {/* Terminal header */}
            <div className="flex items-center gap-2 px-5 py-3 border-b border-border bg-surface">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-destructive/40" />
                <div className="w-2.5 h-2.5 rounded-full bg-warning/40" />
                <div className="w-2.5 h-2.5 rounded-full bg-accent/40" />
              </div>
              <span className="text-[11px] font-mono text-foreground-subtle ml-2">off-label-data</span>
            </div>

            <div className="p-6 flex flex-col gap-4">
              {/* User message */}
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-surface border border-border flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-[10px] font-bold text-foreground-muted">TU</span>
                </div>
                <div className="bg-surface border border-border rounded-xl rounded-tl-sm px-4 py-3 max-w-[85%]">
                  <p className="text-sm text-foreground leading-relaxed">
                    {'Tengo 1500ng/dL testo total pero me siento apagado'}
                  </p>
                </div>
              </div>

              {/* AI response */}
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-accent/15 border border-accent/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <svg className="w-3.5 h-3.5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M14.25 3.104v5.714a2.25 2.25 0 00.659 1.591L19 14.5" />
                  </svg>
                </div>
                <div className="bg-accent-muted border border-accent/10 rounded-xl rounded-tl-sm px-4 py-3 flex-1">
                  <p className="text-sm text-foreground leading-relaxed">
                    {'Probable SHBG elevada. Ratio Testo/SHBG de 1:50 sugiere que ~80% esta ligada. Testo libre estimada: ~15ng/dL.'}
                  </p>
                  <div className="mt-3 pt-3 border-t border-accent/10">
                    <p className="text-xs text-accent font-medium mb-1">Recomendacion:</p>
                    <p className="text-[13px] text-foreground-muted leading-relaxed">
                      {'Solicitar SHBG, testo libre por dialisis de equilibrio, y E2 sensible (LC-MS/MS). El panel estandar no detecta esto.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
