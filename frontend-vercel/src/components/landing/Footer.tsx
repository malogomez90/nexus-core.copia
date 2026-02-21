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
    <footer className="py-12 px-6 border-t border-white/[0.03]">
      <div className="max-w-4xl mx-auto text-center">
        <p className="text-xs leading-relaxed mb-6 text-zinc-600">
          ⚠️ IMPORTANTE: Información educativa basada en literatura científica. No sustituye consejo médico profesional. Siempre consulta con tu médico.
        </p>
        <p className="text-sm mb-6 text-zinc-500">
          ¿Listo para acceder a la información que otros censuran?
        </p>
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={() => scrollToAuth(onLogin)}
            className="px-6 py-2.5 text-sm font-semibold rounded-full bg-white text-black"
          >
            Acceso completo
          </button>
          <button
            onClick={() => scrollToAuth(onRegister)}
            className="px-6 py-2.5 text-sm font-semibold rounded-full border border-white/10 text-zinc-400 hover:border-white/20 transition-all"
          >
            Demo gratuita
          </button>
        </div>
        <p className="mt-8 text-xs text-zinc-700">© 2026 Off-Label Data — Todos los derechos reservados.</p>
      </div>
    </footer>
  );
}
