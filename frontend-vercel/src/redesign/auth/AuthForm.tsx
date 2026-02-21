'use client';

import { FormEvent } from 'react';
import { motion } from 'framer-motion';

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
    <section id="auth-section" className="py-24 px-6 relative">
      <div className="absolute top-0 left-0 w-full h-px gold-line opacity-10" aria-hidden="true" />
      <div className="max-w-md mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <span className="text-xs font-semibold tracking-[0.2em] uppercase text-accent mb-4 block">
            {isLogin ? 'Acceso' : 'Registro'}
          </span>
          <h2 className="text-2xl md:text-3xl font-serif font-bold tracking-tight text-foreground text-balance">
            {isLogin ? 'Accede a tu panel' : 'Crea tu cuenta'}
          </h2>
          <p className="text-sm mt-2 text-foreground-muted">
            {isLogin ? 'La informacion que otros censuran, aqui.' : (
              <>{'Registrate y recibe '}<span className="text-accent font-semibold">1 consulta gratis</span></>
            )}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl p-8 bg-surface border border-border"
        >
          {error && (
            <div className="p-3 rounded-xl mb-5 text-[13px] text-center bg-destructive/10 border border-destructive/20 text-destructive">
              {error}
            </div>
          )}

          <form onSubmit={onSubmit} className="flex flex-col gap-3">
            {!isLogin && (
              <div>
                <label htmlFor="username" className="sr-only">Nombre de usuario</label>
                <input
                  id="username"
                  type="text"
                  placeholder="Nombre de usuario"
                  className="w-full rounded-xl px-4 py-3.5 text-sm focus:outline-none transition-all bg-background border border-border hover:border-border-hover focus:border-accent/40 text-foreground placeholder-foreground-subtle"
                  value={username}
                  onChange={(e) => onUsernameChange(e.target.value)}
                  required
                />
              </div>
            )}
            <div>
              <label htmlFor="email" className="sr-only">Email</label>
              <input
                id="email"
                type="email"
                placeholder="Email"
                className="w-full rounded-xl px-4 py-3.5 text-sm focus:outline-none transition-all bg-background border border-border hover:border-border-hover focus:border-accent/40 text-foreground placeholder-foreground-subtle"
                value={email}
                onChange={(e) => onEmailChange(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">Contrasena</label>
              <input
                id="password"
                type="password"
                placeholder="Contrasena"
                className="w-full rounded-xl px-4 py-3.5 text-sm focus:outline-none transition-all bg-background border border-border hover:border-border-hover focus:border-accent/40 text-foreground placeholder-foreground-subtle"
                value={password}
                onChange={(e) => onPasswordChange(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              className="w-full py-3.5 text-sm font-semibold rounded-xl bg-accent text-background-secondary hover:bg-accent-light transition-all mt-2 hover:scale-[1.01]"
            >
              {isLogin ? 'Acceder' : 'Empezar gratis'}
            </button>
          </form>

          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-border" />
            <span className="text-[11px] uppercase tracking-wider text-foreground-subtle">o</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          <p className="text-center text-sm text-foreground-muted">
            {isLogin ? 'No tienes cuenta? ' : 'Ya tienes cuenta? '}
            <button onClick={onToggleMode} className="font-semibold text-accent transition-colors hover:text-accent-light">
              {isLogin ? 'Registrate' : 'Inicia sesion'}
            </button>
          </p>
        </motion.div>
      </div>
    </section>
  );
}
