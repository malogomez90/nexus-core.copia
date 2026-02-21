'use client';

import { motion } from 'framer-motion';

export default function Testimonials() {
  const testimonials = [
    {
      quote: 'Esto es literalmente lo que necesitaba. ChatGPT me bloqueaba todo.',
      name: 'Juan',
      role: 'Atleta competitivo',
      initials: 'J',
    },
    {
      quote: 'Mi endocrino no entendia SHBG. La app me explico todo en 2 minutos.',
      name: 'Miguel',
      role: '2 anos de experiencia',
      initials: 'M',
    },
    {
      quote: 'La diferencia entre foros y esto es como noche y dia. Otro nivel.',
      name: 'Carlos',
      role: 'Investigador',
      initials: 'C',
    },
  ];

  return (
    <section className="py-24 px-6 relative">
      <div className="absolute top-0 left-0 w-full h-px gold-line opacity-10" aria-hidden="true" />
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-xs font-semibold tracking-[0.2em] uppercase text-accent mb-4 block">
            Testimonios
          </span>
          <h2 className="text-3xl md:text-5xl font-serif font-bold tracking-tight text-foreground text-balance">
            Lo que dicen usuarios reales
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-6 rounded-2xl bg-surface border border-border hover:border-border-hover transition-all duration-300"
            >
              {/* Quote mark */}
              <div className="text-accent/30 text-3xl font-serif leading-none mb-3" aria-hidden="true">
                {'\"'}
              </div>
              <p className="text-sm leading-relaxed text-foreground-muted mb-6">
                {t.quote}
              </p>
              <div className="flex items-center gap-3 pt-4 border-t border-border">
                <div className="w-8 h-8 rounded-full flex items-center justify-center bg-accent-muted border border-accent/10">
                  <span className="text-[11px] font-bold text-accent">{t.initials}</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{t.name}</p>
                  <p className="text-xs text-foreground-subtle">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
