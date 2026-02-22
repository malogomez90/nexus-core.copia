'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { createCheckoutSession } from '@/app/utils/api';

interface PricingProps {
  onRegister: () => void;
}

export default function Pricing({ onRegister }: PricingProps) {
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const handleSubscribe = async () => {
    setCheckoutLoading(true);
    try {
      const url = await createCheckoutSession();
      window.location.href = url;
    } catch {
      onRegister();
      document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' });
    } finally {
      setCheckoutLoading(false);
    }
  };

  const features = [
    'Base de datos completa (200+ compuestos)',
    'IA sin límites',
    'Actualizaciones mensuales',
    'Análisis ilimitado de labs',
    'Comunidad privada (Telegram)',
  ];

  return (
    <section id="pricing-section" className="py-24 px-6">
      <div className="max-w-lg mx-auto text-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-xs font-mono font-bold uppercase tracking-widest text-lime-400 mb-4"
        >
          Pricing
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.06 }}
          className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4 text-zinc-100"
        >
          Acceso completo
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-zinc-500 mb-10"
        >
          Todo el conocimiento. Sin filtros. Sin censura.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.14 }}
          className="relative overflow-hidden rounded-3xl bg-white/5 backdrop-blur-md border border-white/10 hover:border-white/[0.15] transition-all duration-300 p-10"
          style={{ boxShadow: '0 0 80px -20px rgba(163,230,53,0.08)' }}
        >
          {/* Top accent bar */}
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-lime-400/60 to-transparent" />

          {/* Price */}
          <div className="mb-8">
            <p className="text-7xl font-extrabold tracking-tight text-zinc-100">
              29€<span className="text-3xl font-normal text-zinc-500">/mes</span>
            </p>
            <p className="text-sm mt-2 text-zinc-500 font-mono">Sin compromisos · Cancelación en cualquier momento</p>
          </div>

          {/* Features */}
          <div className="space-y-3.5 text-left mb-10">
            {features.map((item) => (
              <div key={item} className="flex items-center gap-3">
                <span className="text-lime-400 flex-shrink-0" style={{ textShadow: '0 0 8px rgba(163,230,53,0.5)' }}>✓</span>
                <span className="text-sm text-zinc-300">{item}</span>
              </div>
            ))}
          </div>

          <button
            onClick={handleSubscribe}
            disabled={checkoutLoading}
            className="w-full py-4 text-base font-semibold rounded-xl bg-white text-black transition-all duration-200 hover:scale-[1.02] hover:shadow-[0_0_50px_-8px_rgba(255,255,255,0.4)] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
            style={{ boxShadow: '0 0 40px -10px rgba(255,255,255,0.3)' }}
          >
            {checkoutLoading ? 'Redirigiendo...' : 'Empezar ahora'}
          </button>
        </motion.div>
      </div>
    </section>
  );
}
