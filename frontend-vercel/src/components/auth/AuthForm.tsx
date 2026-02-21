'use client';

import { FormEvent } from 'react';

interface AuthFormProps {
  isLogin: boolean;
  username: string;
  email: string;
  password: string;
  error: string;
  onUsernameChange: (v: string) => void;
  onEmailChange: (v: string) => void;
  onPasswordChange: (v: string) => void;
  onSubmit: (e: FormEvent) => void;
  onToggleMode: () => void;
}

export default function AuthForm({
  isLogin, username, email, password, error,
  onUsernameChange, onEmailChange, onPasswordChange, onSubmit, onToggleMode,
}: AuthFormProps) {
  return (
    <section id="auth-section" className="py-20 px-6">
      <div className="max-w-md mx-auto">
        <div className="rounded-2xl p-8 bg-white/[0.02] border border-white/[0.03] backdrop-blur-sm"
          style={{ boxShadow: '0 0 60px -15px rgba(163,230,53,0.05)' }}
        >
          <h2 className="text-xl font-semibold mb-1 tracking-tighter text-white">
            {isLogin ? 'Accede a tu panel' : 'Crear cuenta'}
          </h2>
          <p className="text-sm mb-6 text-zinc-500">
            {isLogin ? 'La información que otros censuran, aquí.' : (
              <>Regístrate y recibe <span className="text-lime-400 font-semibold">1 consulta gratis</span></>
            )}
          </p>

          {error && (
            <div className="p-3 rounded-xl mb-4 text-[13px] text-center bg-red-500/10 border border-red-500/20 text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-3">
            {!isLogin && (
              <input
                type="text"
                placeholder="Nombre de usuario"
                className="w-full rounded-xl px-4 py-3 text-sm focus:outline-none transition-all bg-white/[0.03] border border-white/[0.06] hover:border-white/[0.1] focus:border-lime-400/30 text-white placeholder-zinc-600"
                value={username}
                onChange={(e) => onUsernameChange(e.target.value)}
                required
              />
            )}
            <input
              type="email"
              placeholder="Email"
              className="w-full rounded-xl px-4 py-3 text-sm focus:outline-none transition-all bg-white/[0.03] border border-white/[0.06] hover:border-white/[0.1] focus:border-lime-400/30 text-white placeholder-zinc-600"
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Contraseña"
              className="w-full rounded-xl px-4 py-3 text-sm focus:outline-none transition-all bg-white/[0.03] border border-white/[0.06] hover:border-white/[0.1] focus:border-lime-400/30 text-white placeholder-zinc-600"
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              required
            />
            <button
              type="submit"
              className="w-full py-3.5 text-sm font-semibold rounded-xl bg-white text-black transition-all mt-1 hover:scale-[1.02]"
              style={{ boxShadow: '0 0 40px -10px rgba(255,255,255,0.3)' }}
            >
              {isLogin ? 'Acceder' : 'Empezar gratis'}
            </button>
          </form>

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-white/[0.03]" />
            <span className="text-[11px] uppercase tracking-wider text-zinc-600">o</span>
            <div className="flex-1 h-px bg-white/[0.03]" />
          </div>

          <p className="text-center text-sm text-zinc-500">
            {isLogin ? '¿No tienes cuenta? ' : '¿Ya tienes cuenta? '}
            <button onClick={onToggleMode} className="font-medium text-lime-400 transition-colors hover:text-lime-300">
              {isLogin ? 'Regístrate' : 'Inicia sesión'}
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}
