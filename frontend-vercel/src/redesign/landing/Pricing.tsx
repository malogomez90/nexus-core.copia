'use client';

import { motion } from 'framer-motion';

interface PricingProps {
  onRegister: () => void;
}

export default function Pricing({ onRegister }: PricingProps) {
  const scrollToAuth = () => {
    onRegister();
    document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const features = [
    'Base de datos completa (200+ compuestos)',
    'IA sin limites de consulta',
    'Actualizaciones mensuales de estudios',
    'Analisis ilimitado de labs',
    'Comunidad privada (Telegram)',
  ];

  return (
    <section id="pricing-section" className="py-24 px-6 relative">
      <div className="absolute top-0 left-0 w-full h-px gold-line opacity-10" aria-hidden="true" />
      <div className="max-w-lg mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-12"
        >
          <span className="text-xs font-semibold tracking-[0.2em] uppercase text-accent mb-4 block">
            Precio
          </span>
          <h2 className="text-3xl md:text-5xl font-serif font-bold tracking-tight text-foreground text-balance">
            Acceso completo
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="p-10 rounded-2xl relative overflow-hidden bg-surface border border-border hover:border-accent/20 transition-all duration-500"
        >
          {/* Top accent line */}
          <div className="absolute top-0 left-0 w-full h-px bg-accent/40" />

          <p className="text-6xl font-serif font-bold tracking-tight mb-1 text-foreground">
            29{'€'}<span className="text-2xl font-sans font-normal text-foreground-muted">/mes</span>
          </p>
          <p className="text-sm mb-10 text-foreground-muted">Sin compromisos. Cancelacion en cualquier momento.</p>

          <div className="flex flex-col gap-3.5 text-left mb-10">
            {features.map((item) => (
              <div key={item} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full flex items-center justify-center bg-accent/10 flex-shrink-0">
                  <svg className="w-3 h-3 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20,6 9,17 4,12" />
                  </svg>
                </div>
                <span className="text-sm text-foreground">{item}</span>
              </div>
            ))}
          </div>

          <button
            onClick={scrollToAuth}
            className="w-full py-4 text-sm font-semibold rounded-xl bg-accent text-background-secondary hover:bg-accent-light transition-all duration-200 hover:scale-[1.01]"
          >
            Empezar ahora
          </button>
        </motion.div>
      </div>
    </section>
  );
}
