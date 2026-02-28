'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { createCheckoutSession } from '@/app/utils/api';

interface PricingProps {
  onRegister: () => void;
}

export default function Pricing({ onRegister }: PricingProps) {
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);

  const handleSubscribe = async (plan: string) => {
    setCheckoutLoading(plan);
    try {
      const selectedPlan = plan === 'annual' ? 'annual' : 'monthly';
      const url = await createCheckoutSession(selectedPlan);
      window.location.href = url;
    } catch {
      onRegister();
    } finally {
      setCheckoutLoading(null);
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
      <div className="max-w-3xl mx-auto text-center">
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Monthly Plan */}
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.14 }}
            className="relative overflow-hidden rounded-3xl bg-white/5 backdrop-blur-md border border-white/10 hover:border-white/[0.15] transition-all duration-300 p-8"
          >
            <p className="text-xs font-mono font-bold uppercase tracking-widest text-zinc-500 mb-6">Mensual</p>
            <div className="mb-6">
              <p className="text-5xl font-extrabold tracking-tight text-zinc-100">
                29€<span className="text-xl font-normal text-zinc-500">/mes</span>
              </p>
              <p className="text-sm mt-2 text-zinc-600 font-mono">Sin compromisos</p>
              <p className="text-xs mt-1 text-lime-400/90 font-mono">7 días de prueba gratis · 300 mensajes/mes</p>
            </div>

            <div className="space-y-3 text-left mb-8">
              {features.map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <span className="text-lime-400 flex-shrink-0" style={{ textShadow: '0 0 8px rgba(163,230,53,0.5)' }}>✓</span>
                  <span className="text-sm text-zinc-300">{item}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => handleSubscribe('monthly')}
              disabled={checkoutLoading !== null}
              className="w-full py-3.5 text-sm font-semibold rounded-xl border border-white/20 text-zinc-200 transition-all duration-200 hover:bg-white/5 hover:border-white/30 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {checkoutLoading === 'monthly' ? 'Redirigiendo...' : 'Empezar ahora'}
            </button>
          </motion.div>

          {/* Annual Plan */}
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="relative overflow-hidden rounded-3xl bg-white/5 backdrop-blur-md border border-lime-400/20 hover:border-lime-400/30 transition-all duration-300 p-8"
            style={{ boxShadow: '0 0 80px -20px rgba(163,230,53,0.08)' }}
          >
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-lime-400/60 to-transparent" />

            <div className="flex items-center justify-between mb-6">
              <p className="text-xs font-mono font-bold uppercase tracking-widest text-lime-400">Anual</p>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-lime-400/15 text-lime-400 border border-lime-400/25">
                Ahorra 30%
              </span>
            </div>

            <div className="mb-6">
              <p className="text-5xl font-extrabold tracking-tight text-zinc-100">
                20€<span className="text-xl font-normal text-zinc-500">/mes</span>
              </p>
              <p className="text-sm mt-2 text-zinc-600 font-mono">240€ facturados anualmente</p>
              <p className="text-xs mt-1 text-lime-400/90 font-mono">7 días de prueba gratis · 400 mensajes/mes</p>
            </div>

            <div className="space-y-3 text-left mb-8">
              {features.map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <span className="text-lime-400 flex-shrink-0" style={{ textShadow: '0 0 8px rgba(163,230,53,0.5)' }}>✓</span>
                  <span className="text-sm text-zinc-300">{item}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => handleSubscribe('annual')}
              disabled={checkoutLoading !== null}
              className="w-full py-3.5 text-sm font-semibold rounded-xl bg-white text-black transition-all duration-200 hover:scale-[1.02] hover:shadow-[0_0_50px_-8px_rgba(255,255,255,0.4)] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ boxShadow: '0 0 40px -10px rgba(255,255,255,0.3)' }}
            >
              {checkoutLoading === 'annual' ? 'Redirigiendo...' : 'Más popular — Empezar ahora'}
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
