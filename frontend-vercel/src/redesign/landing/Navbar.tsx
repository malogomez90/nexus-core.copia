'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface NavbarProps {
  onLogin: () => void;
  onRegister: () => void;
}

export default function Navbar({ onLogin, onRegister }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    setMobileOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const navLinks = [
    { label: 'Problema', id: 'problem-section' },
    { label: 'Solucion', id: 'solution-section' },
    { label: 'Demo', id: 'demo-section' },
    { label: 'Precio', id: 'pricing-section' },
  ];

  return (
    <>
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center justify-between px-6 py-3 rounded-full transition-all duration-500 ${
          scrolled
            ? 'bg-background-secondary/80 backdrop-blur-xl border border-border shadow-[0_4px_30px_rgba(0,0,0,0.5)]'
            : 'bg-transparent border border-transparent'
        }`}
        style={{ width: 'min(90vw, 860px)' }}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-accent/15 border border-accent/20">
            <svg className="w-3.5 h-3.5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M14.25 3.104v5.714a2.25 2.25 0 00.659 1.591L19 14.5" />
            </svg>
          </div>
          <span className="text-sm font-semibold tracking-tight text-foreground">
            Off-Label <span className="text-accent">Data</span>
          </span>
        </div>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => scrollTo(link.id)}
              className="px-3.5 py-1.5 text-[13px] font-medium text-foreground-muted hover:text-foreground transition-colors rounded-full hover:bg-surface-hover"
            >
              {link.label}
            </button>
          ))}
        </div>

        {/* CTA */}
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={() => { onLogin(); scrollTo('auth-section'); }}
            className="text-[13px] font-medium text-foreground-muted hover:text-foreground transition-colors"
          >
            Acceder
          </button>
          <button
            onClick={() => { onRegister(); scrollTo('auth-section'); }}
            className="px-5 py-2 text-[13px] font-semibold rounded-full bg-accent text-background-secondary hover:bg-accent-light transition-colors"
          >
            Comenzar
          </button>
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-full text-foreground-muted hover:text-foreground hover:bg-surface-hover transition-colors"
          aria-label="Toggle menu"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {mobileOpen ? (
              <path d="M18 6L6 18M6 6l12 12" />
            ) : (
              <path d="M4 8h16M4 16h16" />
            )}
          </svg>
        </button>
      </motion.nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-[90vw] max-w-sm bg-background-secondary/95 backdrop-blur-xl border border-border rounded-2xl p-4 shadow-[0_8px_40px_rgba(0,0,0,0.6)] md:hidden"
          >
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => scrollTo(link.id)}
                  className="px-4 py-3 text-sm font-medium text-foreground-muted hover:text-foreground hover:bg-surface-hover rounded-xl transition-colors text-left"
                >
                  {link.label}
                </button>
              ))}
              <div className="h-px bg-border my-2" />
              <button
                onClick={() => { setMobileOpen(false); onLogin(); scrollTo('auth-section'); }}
                className="px-4 py-3 text-sm font-medium text-foreground-muted hover:text-foreground hover:bg-surface-hover rounded-xl transition-colors text-left"
              >
                Acceder
              </button>
              <button
                onClick={() => { setMobileOpen(false); onRegister(); scrollTo('auth-section'); }}
                className="px-4 py-3 text-sm font-semibold text-background-secondary bg-accent hover:bg-accent-light rounded-xl transition-colors text-center"
              >
                Comenzar
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
