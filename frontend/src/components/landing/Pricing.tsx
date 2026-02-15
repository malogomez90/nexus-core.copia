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
    'IA sin límites',
    'Actualizaciones mensuales',
    'Análisis ilimitado de labs',
    'Comunidad privada (Telegram)',
  ];

  return (
    <section id="pricing-section" className="py-20 px-6">
      <div className="max-w-lg mx-auto text-center">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-3xl md:text-5xl font-bold tracking-tighter mb-4 text-[#fafafa]"
        >
          Acceso completo
        </motion.h2>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="mt-8 p-10 rounded-3xl relative overflow-hidden bg-white/[0.02] border border-white/[0.03] hover:border-white/[0.08] transition-all duration-300"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-lime-400 via-emerald-400 to-lime-400" />

          <p className="text-6xl font-extrabold tracking-tighter mb-1 text-[#fafafa]">
            29€<span className="text-2xl font-normal text-zinc-500">/mes</span>
          </p>
          <p className="text-sm mb-8 text-zinc-500">Sin compromisos. Cancelación en cualquier momento.</p>

          <div className="space-y-3 text-left mb-10">
            {features.map((item) => (
              <div key={item} className="flex items-center gap-3">
                <span className="text-lime-400">✓</span>
                <span className="text-sm text-zinc-300">{item}</span>
              </div>
            ))}
          </div>

          <button
            onClick={scrollToAuth}
            className="w-full py-4 text-base font-semibold rounded-xl bg-white text-black transition-all duration-200 hover:scale-[1.02]"
            style={{ boxShadow: '0 0 40px -10px rgba(255,255,255,0.3)' }}
          >
            Empezar ahora
          </button>
        </motion.div>
      </div>
    </section>
  );
}
