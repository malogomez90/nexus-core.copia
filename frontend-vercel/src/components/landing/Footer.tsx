'use client';

interface FooterProps {
  onLogin: () => void;
  onRegister: () => void;
}

export default function Footer({ onLogin, onRegister }: FooterProps) {
  const scrollToAuth = (callback: () => void) => {
    callback();
    document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="py-16 px-6 border-t border-white/[0.06]">
      <div className="max-w-4xl mx-auto text-center">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-gradient-to-br from-lime-400 to-lime-600" style={{ boxShadow: '0 4px 12px rgba(163,230,53,0.2)' }}>
            <svg className="w-3.5 h-3.5 text-black" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M14.25 3.104v5.714a2.25 2.25 0 00.659 1.591L19 14.5" />
            </svg>
          </div>
          <span className="text-sm font-semibold text-zinc-400 tracking-tight">
            Off-Label <span className="text-lime-400">Data</span>
          </span>
        </div>

        <p className="text-sm mb-8 text-zinc-500">
          ¿Listo para acceder a la información que otros censuran?
        </p>

        <div className="flex items-center justify-center gap-4 mb-10">
          <button
            onClick={() => scrollToAuth(onLogin)}
            className="px-6 py-2.5 text-sm font-semibold rounded-full bg-white text-black transition-all duration-200 hover:scale-[1.03] hover:shadow-[0_0_30px_-6px_rgba(255,255,255,0.35)]"
          >
            Acceso completo
          </button>
          <button
            onClick={() => scrollToAuth(onRegister)}
            className="px-6 py-2.5 text-sm font-semibold rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-zinc-400 hover:border-white/20 hover:text-zinc-300 transition-all duration-200"
          >
            Demo gratuita
          </button>
        </div>

        <p className="text-xs leading-relaxed mb-8 text-zinc-600 max-w-xl mx-auto">
          ⚠️ IMPORTANTE: Información educativa basada en literatura científica. No sustituye consejo médico profesional. Siempre consulta con tu médico.
        </p>

        <div className="border-t border-white/[0.05] pt-6">
          <p className="text-xs font-mono text-zinc-700 tracking-widest">© 2026 OFF-LABEL DATA — TODOS LOS DERECHOS RESERVADOS</p>
        </div>
      </div>
    </footer>
  );
}
