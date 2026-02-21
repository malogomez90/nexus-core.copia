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
    <footer className="py-16 px-6 border-t border-border relative">
      <div className="max-w-4xl mx-auto">
        {/* CTA */}
        <div className="text-center mb-12">
          <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground mb-3 text-balance">
            Accede a la informacion que otros censuran
          </h3>
          <p className="text-sm text-foreground-muted mb-8">
            Comienza gratis. Sin compromisos.
          </p>
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={() => scrollToAuth(onRegister)}
              className="px-6 py-2.5 text-sm font-semibold rounded-full bg-accent text-background-secondary hover:bg-accent-light transition-colors"
            >
              Comenzar
            </button>
            <button
              onClick={() => scrollToAuth(onLogin)}
              className="px-6 py-2.5 text-sm font-medium rounded-full border border-border hover:border-border-hover text-foreground-muted hover:text-foreground transition-all"
            >
              Ya tengo cuenta
            </button>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-border mb-8" />

        {/* Bottom */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-md flex items-center justify-center bg-accent/15 border border-accent/20">
              <svg className="w-3 h-3 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M14.25 3.104v5.714a2.25 2.25 0 00.659 1.591L19 14.5" />
              </svg>
            </div>
            <span className="text-xs font-semibold text-foreground-muted">
              Off-Label <span className="text-accent">Data</span>
            </span>
          </div>

          <p className="text-xs text-foreground-subtle text-center max-w-md leading-relaxed">
            Informacion educativa basada en literatura cientifica. No sustituye consejo medico profesional.
          </p>

          <p className="text-xs text-foreground-subtle">
            {'© 2026 Off-Label Data'}
          </p>
        </div>
      </div>
    </footer>
  );
}
