'use client';

import { motion } from 'framer-motion';

const features = [
  {
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
      </svg>
    ),
    title: '200+ Compuestos',
    description: 'Base de datos completa con literatura gris, estudios clínicos y datos off-label que no encontrarás en fuentes convencionales.',
  },
  {
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
      </svg>
    ),
    title: 'IA sin censura',
    description: 'Motor experto que responde sin filtros. Lo que ChatGPT bloquea y los médicos desconocen, aquí lo tienes.',
  },
  {
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
      </svg>
    ),
    title: 'Estudios 2023-2026',
    description: 'Datos actualizados de estudios recientes, no información reciclada de foros de 2015.',
  },
  {
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
      </svg>
    ),
    title: 'Análisis de labs',
    description: 'Interpretación de analíticas deportivas: SHBG, E2 sensible, testo libre, metabolitos y más.',
  },
  {
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
      </svg>
    ),
    title: 'Interacciones',
    description: 'Análisis de interacciones farmacocinéticas reales entre compuestos. Datos que importan.',
  },
  {
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11.42 15.17l-5.1-3.13M11.42 15.17l2.1-1.29m-2.1 1.29V18.9m5.56-5.01l-2.1 1.29m0 0V18.9m0-3.72l2.1-1.29m0 0l5.1-3.13m-5.1 3.13V5.22m0 0L16.98 2.1 11.42 5.22m5.56 0l-5.56 3.44m0 0L5.86 5.22m5.56 3.44V2.1L5.86 5.22m0 0v6.84" />
      </svg>
    ),
    title: 'Protocolos actualizados',
    description: 'Protocolos PCT, mitigación y estrategias basadas en evidencia actual, no en broscience.',
  },
];

export default function BentoFeatures() {
  return (
    <>
      {/* Features Grid */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-xs font-mono font-bold uppercase tracking-widest text-[#79f2ec] mb-4 text-center"
          >
            Features
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.06 }}
            className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4 text-center text-zinc-100"
          >
            Todo lo que necesitas
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-center text-zinc-500 mb-16 text-lg max-w-2xl mx-auto"
          >
            Lo que ChatGPT bloquea, los médicos desconocen y los foros reciclan de 2015.
          </motion.p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="group p-6 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 hover:border-[#79f2ec]/20 hover:bg-white/[0.07] transition-all duration-300"
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[#79f2ec]/10 border border-[#79f2ec]/15 text-[#79f2ec] mb-4 group-hover:bg-[#79f2ec]/15 transition-colors duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-base font-bold text-zinc-100 mb-2">{feature.title}</h3>
                <p className="text-sm text-zinc-500 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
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
