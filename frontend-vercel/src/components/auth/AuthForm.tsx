'use client';

import { FormEvent, useState } from 'react';

interface AuthFormProps {
  isLogin: boolean;
  username: string;
  referralCode: string;
  email: string;
  password: string;
  error: string;
  onUsernameChange: (v: string) => void;
  onReferralCodeChange: (v: string) => void;
  onEmailChange: (v: string) => void;
  onPasswordChange: (v: string) => void;
  onSubmit: (e: FormEvent) => void;
  onToggleMode: () => void;
}

const inputClass = 'w-full rounded-xl px-4 py-3 text-sm focus:outline-none transition-all duration-200 bg-white/5 border border-white/10 hover:border-white/[0.15] focus:border-lime-400/40 focus:bg-white/[0.07] text-zinc-100 placeholder-zinc-600 backdrop-blur-sm';

export default function AuthForm({
  isLogin, username, referralCode, email, password, error,
  onUsernameChange, onReferralCodeChange, onEmailChange, onPasswordChange, onSubmit, onToggleMode,
}: AuthFormProps) {
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);

  return (
    <section id="auth-section" className="py-24 px-6">
      <div className="max-w-md mx-auto">
        <div
          className="rounded-2xl p-8 bg-white/5 backdrop-blur-md border border-white/10"
          style={{ boxShadow: '0 0 80px -20px rgba(163,230,53,0.08)' }}
        >
          {/* Header */}
          <div className="mb-6">
            <h2 className="text-xl font-bold mb-1 tracking-tight text-zinc-100">
              {isLogin ? 'Accede a tu panel' : 'Crear cuenta'}
            </h2>
            <p className="text-sm text-zinc-500">
              {isLogin ? 'La información que otros censuran, aquí.' : (
                <>Regístrate, activa trial de Stripe y opcionalmente aplica un código de referido.</>
              )}
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl mb-5 text-[13px] text-center bg-red-500/8 border border-red-500/20 text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-3">
            {!isLogin && (
              <input
                type="text"
                placeholder="Nombre de usuario"
                className={inputClass}
                value={username}
                onChange={(e) => onUsernameChange(e.target.value)}
                required
              />
            )}
            {!isLogin && (
              <input
                type="text"
                placeholder="Código de referido (opcional)"
                className={inputClass}
                value={referralCode}
                onChange={(e) => onReferralCodeChange(e.target.value.toUpperCase())}
              />
            )}
            <input
              type="email"
              placeholder="Email"
              className={inputClass}
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Contraseña"
              className={inputClass}
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              required
            />
            {!isLogin && (
              <label className="flex items-start gap-3 mt-2 cursor-pointer select-none group">
                <input
                  type="checkbox"
                  checked={disclaimerAccepted}
                  onChange={(e) => setDisclaimerAccepted(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border border-white/20 bg-white/5 accent-lime-400 flex-shrink-0 cursor-pointer"
                />
                <span className="text-xs leading-relaxed text-zinc-500 group-hover:text-zinc-400 transition-colors">
                  Entiendo que esta plataforma es solo para fines educativos de investigación y <span className="text-zinc-400">no es consejo médico</span>.
                </span>
              </label>
            )}
            <button
              type="submit"
              disabled={!isLogin && !disclaimerAccepted}
              className="w-full py-3.5 text-sm font-semibold rounded-xl bg-white text-black transition-all duration-200 mt-1 hover:scale-[1.02] hover:shadow-[0_0_40px_-8px_rgba(255,255,255,0.4)] active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
              style={{ boxShadow: '0 0 40px -10px rgba(255,255,255,0.3)' }}
            >
              {isLogin ? 'Acceder' : 'Empezar gratis'}
            </button>
          </form>

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-white/[0.06]" />
            <span className="text-[11px] font-mono uppercase tracking-widest text-zinc-600">o</span>
            <div className="flex-1 h-px bg-white/[0.06]" />
          </div>

          <p className="text-center text-sm text-zinc-500">
            {isLogin ? '¿No tienes cuenta? ' : '¿Ya tienes cuenta? '}
            <button onClick={onToggleMode} className="font-semibold text-lime-400 transition-colors hover:text-lime-300">
              {isLogin ? 'Regístrate' : 'Inicia sesión'}
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}
