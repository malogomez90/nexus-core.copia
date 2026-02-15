'use client';

import { useState, FormEvent, useEffect } from 'react';
import { motion } from 'framer-motion';
import MessageContent from './MessageContent';
import { login, register, logout, getCurrentUser, search, User, Source } from './utils/api';
import AnimatedCounter from '@/components/AnimatedCounter';

// Define types for our chat messages
type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  sources?: Source[];
  technical_data?: Record<string, any>;
};

// Local storage key for chat persistence
const MESSAGES_STORAGE_KEY = 'chat_messages';

// Features removed - using Clavion hero style now

export default function Home() {
  const [isLogin, setIsLogin] = useState(true);

  // Form data
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // App states
  const [error, setError] = useState('');
  const [userData, setUserData] = useState<User | null>(null);

  // Chat states
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  // Sidebar states
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    loadUserSession();
  }, []);

  // Persist messages to localStorage whenever they change
  useEffect(() => {
    if (userData && messages.length > 0) {
      localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(messages));
    }
  }, [messages, userData]);

  // Load user session on mount
  const loadUserSession = async () => {
    try {
      const user = await getCurrentUser();
      setUserData(user);

      // Load persisted messages
      const savedMessages = localStorage.getItem(MESSAGES_STORAGE_KEY);
      if (savedMessages) {
        const parsed = JSON.parse(savedMessages);
        const messagesWithDates = parsed.map((m: any) => ({
          ...m,
          timestamp: new Date(m.timestamp)
        }));
        setMessages(messagesWithDates);
      } else {
        setMessages([
          {
            id: 'welcome',
            role: 'assistant',
            content: `Bienvenido a DarkLabs.ai. Puedo ayudarte con farmacología deportiva, protocolos, interacciones entre compuestos, interpretación de analíticas y más. ¿Qué necesitas saber?`,
            timestamp: new Date()
          }
        ]);
      }
    } catch (err) {
      console.log('No active session');
    }
  };

  // --- 1. REGISTRO ---
  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await register(username, email, password);
      setError('✅ ¡Cuenta creada e iniciada sesión!');
      const user = await getCurrentUser();
      setUserData(user);
      setMessages([
        {
          id: 'welcome',
          role: 'assistant',
          content: `Bienvenido a DarkLabs.ai. Puedo ayudarte con farmacología deportiva, protocolos, interacciones entre compuestos, interpretación de analíticas y más. ¿Qué necesitas saber?`,
          timestamp: new Date()
        }
      ]);
    } catch (err: any) {
      console.error(err);
      setError(`Error: ${err.message || 'Fallo desconocido'}`);
    }
  };

  // --- 2. LOGIN ---
  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      await login(email, password);
      const user = await getCurrentUser();
      setUserData(user);

      const savedMessages = localStorage.getItem(MESSAGES_STORAGE_KEY);
      if (savedMessages) {
        const parsed = JSON.parse(savedMessages);
        const messagesWithDates = parsed.map((m: any) => ({
          ...m,
          timestamp: new Date(m.timestamp)
        }));
        setMessages(messagesWithDates);
      } else {
        setMessages([
          {
            id: 'welcome',
            role: 'assistant',
            content: `Bienvenido a DarkLabs.ai. Puedo ayudarte con farmacología deportiva, protocolos, interacciones entre compuestos, interpretación de analíticas y más. ¿Qué necesitas saber?`,
            timestamp: new Date()
          }
        ]);
      }
    } catch (err: any) {
      console.error(err);
      setError('Credenciales incorrectas.');
    }
  };

  // --- 3. LOGOUT ---
  const handleLogout = async () => {
    try {
      await logout();
      setUserData(null);
      setMessages([]);
      setInput('');
      setError('');
      localStorage.removeItem(MESSAGES_STORAGE_KEY);
      setIsLogin(true);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  // --- 4. CHAT FUNCTIONALITY ---
  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const userInput = input;
    setInput('');
    setLoading(true);

    try {
      const data = await search(userInput);

      setUserData((prev) => prev ? { ...prev, credits_remaining: data.credits_remaining } : null);

      const aiMessage: Message = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: data.answer || 'No pude generar una respuesta para esa consulta.',
        timestamp: new Date(),
        sources: data.sources,
        technical_data: data.technical_data
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (err: any) {
      console.error(err);

      if (err.message === "INSUFFICIENT_CREDITS") {
        setError("Te has quedado sin créditos. Recarga para seguir.");
        setUserData((prev) => prev ? { ...prev, credits_remaining: 0 } : null);
      } else if (err.message.includes("Unauthorized") || err.message.includes("Invalid or expired token")) {
        setError("Sesión caducada. Por favor, vuelve a iniciar sesión.");
        setUserData(null);
        localStorage.removeItem(MESSAGES_STORAGE_KEY);
      } else {
        setError("Error de conexión con el servidor: " + err.message);

        const errorMessage: Message = {
          id: `error-${Date.now()}`,
          role: 'assistant',
          content: 'Hubo un problema al procesar tu solicitud. Por favor, inténtalo de nuevo.',
          timestamp: new Date()
        };

        setMessages(prev => [...prev, errorMessage]);
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleNewChat = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: `Bienvenido a DarkLabs.ai. Puedo ayudarte con farmacología deportiva, protocolos, interacciones entre compuestos, interpretación de analíticas y más. ¿Qué necesitas saber?`,
        timestamp: new Date()
      }
    ]);
    localStorage.removeItem(MESSAGES_STORAGE_KEY);
  };

  // ================= VISTA: PANEL DE USUARIO (CHAT) =================
  if (userData) {
    return (
      <div className="h-screen bg-[#080b12] text-[#c9d1d9] flex overflow-hidden">

        {/* ===== SIDEBAR ===== */}
        <aside className={`relative flex flex-col transition-all duration-300 ease-in-out ${sidebarOpen ? 'w-[272px]' : 'w-[56px]'}`}>
          {/* Sidebar bg with subtle gradient */}
          <div className="absolute inset-0 bg-[#0d1117] border-r border-white/[0.06]" />
          <div className="absolute inset-0 bg-gradient-to-b from-white/[0.01] to-transparent pointer-events-none" />

          {/* Sidebar content */}
          <div className="relative z-10 flex flex-col h-full">
            {/* Brand */}
            <div className="h-14 flex items-center px-3 border-b border-white/[0.06]">
              {sidebarOpen ? (
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <div className="w-8 h-8 rounded-[10px] flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg, #f87171, #dc2626)', boxShadow: '0 4px 12px rgba(239,68,68,0.2)' }}>
                    <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M14.25 3.104v5.714a2.25 2.25 0 00.659 1.591L19 14.5" />
                    </svg>
                  </div>
                  <span className="text-[15px] font-semibold text-white tracking-tight">
                    DarkLabs<span style={{ color: '#f87171' }}>.ai</span>
                  </span>
                </div>
              ) : (
                <div className="w-8 h-8 rounded-[10px] flex items-center justify-center mx-auto" style={{ background: 'linear-gradient(135deg, #f87171, #dc2626)', boxShadow: '0 4px 12px rgba(239,68,68,0.2)' }}>
                  <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M14.25 3.104v5.714a2.25 2.25 0 00.659 1.591L19 14.5" />
                  </svg>
                </div>
              )}
              <button
                onClick={toggleSidebar}
                className={`p-1.5 rounded-lg hover:bg-white/[0.06] text-[#484f58] hover:text-[#c9d1d9] transition-colors flex-shrink-0 ${sidebarOpen ? '' : 'hidden'}`}
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>
            </div>

            {sidebarOpen ? (
              <div className="flex-1 flex flex-col px-3 py-3 overflow-hidden">
                {/* New chat */}
                <button
                  onClick={handleNewChat}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-medium text-[#c9d1d9] hover:text-white bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] hover:border-white/[0.1] transition-all mb-5"
                >
                  <svg className="w-4 h-4 text-[#484f58]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  Nuevo Chat
                </button>

                {/* User section */}
                <div className="mb-4">
                  <div className="flex items-center gap-3 px-2 py-2">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ring-2 ring-white/[0.06]" style={{ background: 'linear-gradient(135deg, rgba(248,113,113,0.8), rgba(220,38,38,0.8))' }}>
                      <span className="text-[13px] font-bold text-white">{userData.username.charAt(0).toUpperCase()}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium text-white truncate">{userData.username}</p>
                      <p className="text-[11px] text-[#484f58] truncate">{userData.email}</p>
                    </div>
                  </div>
                </div>

                {/* Stats */}
                <div className="space-y-1 px-2 mb-4">
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-[12px] text-[#484f58]">Créditos restantes</span>
                    <span className={`text-[13px] font-bold tabular-nums ${
                      userData.credits_remaining > 10
                        ? 'text-green-400'
                        : userData.credits_remaining > 0
                          ? 'text-amber-400'
                          : 'text-red-400'
                    }`}>
                      {userData.credits_remaining}
                    </span>
                  </div>
                  {/* Credits bar */}
                  <div className="h-1 rounded-full bg-white/[0.04] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        userData.credits_remaining > 10 ? 'bg-green-400/60' : userData.credits_remaining > 0 ? 'bg-amber-400/60' : 'bg-red-400/60'
                      }`}
                      style={{ width: `${Math.min(100, (userData.credits_remaining / 50) * 100)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-[12px] text-[#484f58]">Modelo</span>
                    <span className="text-[11px] text-[#6e7681] font-mono bg-white/[0.03] px-2 py-0.5 rounded">Claude 4.5 Sonnet</span>
                  </div>
                </div>

                {/* Spacer */}
                <div className="flex-1" />

                {/* Divider + Logout */}
                <div className="border-t border-white/[0.06] pt-3">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] text-[#484f58] hover:text-red-400 hover:bg-red-400/[0.06] transition-all"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
                      <polyline points="16,17 21,12 16,7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    Cerrar sesión
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 py-3">
                <button onClick={toggleSidebar} className="p-2 rounded-lg hover:bg-white/[0.06] text-[#484f58] hover:text-white transition-colors">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </button>
                <button onClick={handleNewChat} className="p-2 rounded-lg hover:bg-white/[0.06] text-[#484f58] hover:text-white transition-colors" title="Nuevo Chat">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* ===== MAIN CHAT ===== */}
        <main className="flex-1 flex flex-col min-w-0 relative">
          {/* Background subtle gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0d1117] via-[#080b12] to-[#080b12] pointer-events-none" />
          <div className="absolute top-0 right-0 w-[500px] h-[300px] bg-[radial-gradient(ellipse,rgba(16,185,129,0.02),transparent_70%)] pointer-events-none" />

          <div className="relative z-10 flex flex-col h-full">
            {/* Header */}
            <header className="h-14 flex items-center justify-between px-6 border-b border-white/[0.06] bg-[#0d1117]/70 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, rgba(248,113,113,0.2), rgba(220,38,38,0.2))', border: '1px solid rgba(248,113,113,0.1)' }}>
                    <svg className="w-3.5 h-3.5" style={{ color: '#f87171' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M14.25 3.104v5.714a2.25 2.25 0 00.659 1.591L19 14.5" />
                    </svg>
                  </div>
                  <h2 className="text-[14px] font-semibold text-white">DarkLabs AI</h2>
                </div>
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-md" style={{ backgroundColor: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.1)' }}>
                  <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: '#f87171' }} />
                  <span className="text-[11px] font-medium" style={{ color: '#f87171' }}>Online</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06]">
                  <svg className="w-3.5 h-3.5 text-[#484f58]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 6v6l4 2" />
                  </svg>
                  <span className={`text-[13px] font-semibold tabular-nums ${
                    userData.credits_remaining > 10 ? 'text-white' : userData.credits_remaining > 0 ? 'text-amber-400' : 'text-red-400'
                  }`}>
                    {userData.credits_remaining}
                  </span>
                  <span className="text-[11px] text-[#484f58]">créditos</span>
                </div>
              </div>
            </header>

            {/* Error banner */}
            {error && (
              <div className="bg-red-500/[0.08] border-b border-red-500/20 text-red-300 px-6 py-2.5 text-[13px] text-center flex items-center justify-center gap-2">
                <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 8v4M12 16h.01" />
                </svg>
                {error}
              </div>
            )}

            {/* Messages */}
            <div className="flex-1 overflow-y-auto">
              <div className="max-w-[800px] mx-auto px-6 py-8">
                {messages.map((message, idx) => (
                  <div key={message.id} className={`mb-8 ${message.role === 'user' ? '' : ''}`}>
                    {/* Message row */}
                    <div className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                      {/* Avatar */}
                      <div className="flex-shrink-0 pt-0.5">
                        {message.role === 'assistant' ? (
                          <div className="w-8 h-8 rounded-[10px] flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #f87171, #dc2626)', boxShadow: '0 4px 12px rgba(239,68,68,0.15)' }}>
                            <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M14.25 3.104v5.714a2.25 2.25 0 00.659 1.591L19 14.5" />
                            </svg>
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded-[10px] bg-[#21262d] border border-white/[0.06] flex items-center justify-center">
                            <span className="text-[12px] font-semibold text-[#c9d1d9]">{userData.username.charAt(0).toUpperCase()}</span>
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className={`min-w-0 ${message.role === 'user' ? 'max-w-[75%]' : 'max-w-[90%] flex-1'}`}>
                        {/* Name + time */}
                        <div className={`flex items-center gap-2 mb-1.5 ${message.role === 'user' ? 'justify-end' : ''}`}>
                          <span className="text-[12px] font-medium text-[#6e7681]">
                            {message.role === 'assistant' ? 'DarkLabs AI' : userData.username}
                          </span>
                        </div>

                        {/* Bubble */}
                        {message.role === 'user' ? (
                          <div className="bg-[#1f6feb]/[0.15] border border-[#1f6feb]/20 rounded-2xl rounded-tr-md px-4 py-3">
                            <div className="whitespace-pre-wrap text-[14px] text-[#e6edf3] leading-relaxed">{message.content}</div>
                          </div>
                        ) : (
                          <div className="bg-[#161b22] border border-white/[0.06] rounded-2xl rounded-tl-md px-5 py-4">
                            <MessageContent
                              content={message.content}
                              sources={message.sources}
                              technicalData={message.technical_data}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}

                {/* Loading */}
                {loading && (
                  <div className="mb-8">
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-[10px] flex items-center justify-center flex-shrink-0" style={{ background: 'linear-gradient(135deg, #f87171, #dc2626)', boxShadow: '0 4px 12px rgba(239,68,68,0.15)' }}>
                        <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M14.25 3.104v5.714a2.25 2.25 0 00.659 1.591L19 14.5" />
                        </svg>
                      </div>
                      <div className="bg-[#161b22] border border-white/[0.06] rounded-2xl rounded-tl-md px-5 py-4">
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: 'rgba(248,113,113,0.6)' }} />
                          <div className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: 'rgba(248,113,113,0.6)', animationDelay: '0.15s' }} />
                          <div className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: 'rgba(248,113,113,0.6)', animationDelay: '0.3s' }} />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Input Area */}
            <div className="border-t border-white/[0.06] bg-[#0d1117]/50 backdrop-blur-md">
              <div className="max-w-[800px] mx-auto px-6 py-4">
                <form onSubmit={handleSendMessage}>
                  <div className="relative">
                    <div className="flex items-end gap-3 bg-[#161b22] border border-white/[0.08] rounded-2xl px-4 py-3 transition-all duration-300" style={{ }}>
                      <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Pregunta sobre compuestos, protocolos, analíticas..."
                        className="flex-1 bg-transparent text-[14px] text-[#e6edf3] placeholder-[#484f58] focus:outline-none leading-relaxed"
                        disabled={loading || userData.credits_remaining <= 0}
                      />
                      <button
                        type="submit"
                        disabled={loading || !input.trim() || userData.credits_remaining <= 0}
                        className="p-2 rounded-xl text-white transition-all duration-200 disabled:opacity-20 disabled:cursor-not-allowed flex-shrink-0"
                        style={{ backgroundColor: '#dc2626', boxShadow: '0 4px 12px rgba(239,68,68,0.2)' }}
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="22" y1="2" x2="11" y2="13" />
                          <polygon points="22,2 15,22 11,13 2,9" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  {userData.credits_remaining <= 0 && (
                    <p className="text-center text-red-400/70 text-[12px] mt-2.5">Sin créditos disponibles. Contacta al administrador.</p>
                  )}
                  <p className="text-center text-[11px] text-[#30363d] mt-2">DarkLabs AI — Información educativa, no consejo médico. Verifica siempre con un profesional.</p>
                </form>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // ================= VISTA: LANDING PAGE - DARKLABS.AI =================
  return (
    <div style={{ backgroundColor: '#0a0a0a', color: '#e4e4e7', minHeight: '100vh' }}>

      {/* ===== HERO SECTION ===== */}
      <section className="relative overflow-hidden" style={{ minHeight: '100vh' }}>
        {/* Glows */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-to-b from-red-500/15 to-transparent blur-[150px] opacity-60" />
          <div className="absolute -top-40 right-0 w-96 h-96 bg-orange-500/10 rounded-full blur-[180px] opacity-40" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto text-center px-6 pt-24 pb-16 flex flex-col items-center justify-center" style={{ minHeight: '100vh' }}>
          {/* Badge */}
          <span className="inline-flex items-center gap-2 px-4 py-1.5 mb-8 text-xs font-semibold tracking-widest uppercase rounded-full" style={{ color: '#f87171', border: '1px solid rgba(239,68,68,0.2)', backgroundColor: 'rgba(239,68,68,0.05)', boxShadow: '0 0 20px -5px rgba(239,68,68,0.3)' }}>
            <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: '#f87171' }} />
            Powered by Claude 4.5 Sonnet
          </span>

          {/* Título */}
          <h1 className="text-5xl font-extrabold tracking-tighter md:text-7xl leading-[1.1] mb-4" style={{ color: '#fafafa' }}>
            DarkLabs.ai
          </h1>
          <p className="text-xl md:text-3xl font-medium tracking-tight mb-8 max-w-3xl" style={{ color: '#a1a1aa' }}>
            La base de datos farmacológica que{' '}
            <span style={{ color: '#f87171', fontWeight: 700 }}>los sistemas censuran</span>
          </p>

          {/* Subtítulo */}
          <p className="max-w-2xl mx-auto text-base md:text-lg font-light mb-12 leading-relaxed" style={{ color: '#71717a' }}>
            Datos técnicos sobre compuestos, interacciones y protocolos que ChatGPT no te dará y los médicos no conocen. Estudios 2023-2026, literatura gris, análisis de metabolitos.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-4 mb-6">
            <button
              onClick={() => { setIsLogin(true); document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' }); }}
              className="px-8 py-4 text-base font-semibold rounded-full transition-all duration-200"
              style={{ backgroundColor: '#ffffff', color: '#000000', boxShadow: '0 0 40px -10px rgba(255,255,255,0.3)' }}
            >
              Acceso a tu panel
            </button>
            <button
              onClick={() => { setIsLogin(false); document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' }); }}
              className="px-8 py-4 text-base font-semibold rounded-full transition-all duration-200"
              style={{ border: '1px solid rgba(255,255,255,0.1)', color: '#ffffff', backgroundColor: 'transparent' }}
            >
              Regístrate gratis
            </button>
          </div>

          {/* Disclaimer */}
          <p className="text-xs flex items-center gap-2" style={{ color: '#52525b' }}>
            <span style={{ color: '#f59e0b' }}>⚠️</span> Información educativa. No consejo médico.
          </p>
        </div>
      </section>

      {/* ===== SECCIÓN 1: EL PROBLEMA ===== */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-12 text-center" style={{ color: '#fafafa' }}>
            El problema real
          </h2>

          {/* Problem cards */}
          <div className="space-y-4 mb-12">
            {[
              { label: 'ChatGPT', text: '"No puedo dar información sobre ciclos de esteroides"', color: '#f87171' },
              { label: 'Médicos', text: '"300ng/dL es normal, no te preocupes"', color: '#fb923c' },
              { label: 'Foros', text: '"Copy-paste de 2015"', color: '#fbbf24' },
            ].map((item) => (
              <div key={item.label} className="p-5 rounded-2xl flex items-start gap-4" style={{ backgroundColor: 'rgba(24,24,27,0.5)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg flex-shrink-0" style={{ backgroundColor: `${item.color}15`, color: item.color, border: `1px solid ${item.color}30` }}>{item.label}</span>
                <p className="font-mono text-sm" style={{ color: '#a1a1aa' }}>{item.text}</p>
              </div>
            ))}
          </div>

          {/* What you need */}
          <div className="p-8 rounded-3xl" style={{ backgroundColor: 'rgba(24,24,27,0.5)', border: '1px solid rgba(255,255,255,0.05)' }}>
            <p className="text-lg font-semibold mb-4" style={{ color: '#fafafa' }}>Tú necesitas:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                'Estudios de 2023-2026',
                'Interacciones reales entre compuestos',
                'Protocolos optimizados (no básicos)',
                'Análisis de metabolitos y half-lives',
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: '#f87171' }} />
                  <span className="text-sm" style={{ color: '#d4d4d8' }}>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== SECCIÓN 2: LA SOLUCIÓN ===== */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-12 text-center" style={{ color: '#fafafa' }}>
            Lo que hacemos diferente
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Lo que SÍ */}
            <div className="p-8 rounded-3xl" style={{ backgroundColor: 'rgba(24,24,27,0.5)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <p className="text-sm font-bold uppercase tracking-widest mb-6" style={{ color: '#4ade80' }}>Lo que hacemos</p>
              <div className="space-y-4">
                {[
                  'Base de datos con literatura gris',
                  'Análisis de interacciones farmacocinéticas',
                  'Protocolos actualizados 2025-2026',
                  'Interpretación de labs deportivos (SHBG, E2 sensible)',
                  'Datos de metabolitos y estrategias de mitigación',
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <span className="mt-0.5" style={{ color: '#4ade80' }}>✓</span>
                    <span className="text-sm" style={{ color: '#d4d4d8' }}>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Lo que NO */}
            <div className="p-8 rounded-3xl" style={{ backgroundColor: 'rgba(24,24,27,0.5)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <p className="text-sm font-bold uppercase tracking-widest mb-6" style={{ color: '#f87171' }}>Lo que NO hacemos</p>
              <div className="space-y-4">
                {[
                  'Rutinas de gym',
                  'Conteo de macros',
                  '"Come más pollo"',
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <span className="mt-0.5" style={{ color: '#f87171' }}>✗</span>
                    <span className="text-sm" style={{ color: '#71717a' }}>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== SECCIÓN 3: DEMO ===== */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4" style={{ color: '#fafafa' }}>
            ¿Quieres ver cómo funciona?
          </h2>
          <p className="text-lg mb-10" style={{ color: '#71717a' }}>
            Te damos <span style={{ color: '#fafafa', fontWeight: 600 }}>1 respuesta técnica completa GRATIS</span>.
          </p>

          {/* Demo card */}
          <div className="p-8 rounded-3xl text-left" style={{ backgroundColor: 'rgba(24,24,27,0.5)', border: '1px solid rgba(255,255,255,0.05)' }}>
            <p className="text-xs font-mono uppercase tracking-widest mb-6" style={{ color: '#52525b' }}>Ejemplo real</p>
            <div className="space-y-4">
              <div className="p-4 rounded-xl" style={{ backgroundColor: 'rgba(59,130,246,0.05)', border: '1px solid rgba(59,130,246,0.1)' }}>
                <p className="text-xs font-mono mb-1" style={{ color: '#60a5fa' }}>USUARIO</p>
                <p className="text-sm" style={{ color: '#d4d4d8' }}>&ldquo;Tengo 1500ng/dL testo total pero me siento apagado&rdquo;</p>
              </div>
              <div className="p-4 rounded-xl" style={{ backgroundColor: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.1)' }}>
                <p className="text-xs font-mono mb-1" style={{ color: '#34d399' }}>DARKLABS.AI</p>
                <p className="text-sm" style={{ color: '#d4d4d8' }}>&ldquo;Probable SHBG elevada. Ratio Testo/SHBG de 1:50 sugiere que ~80% está ligada. Testo libre estimada: ~15ng/dL. Recomiendo: solicitar SHBG, testo libre por diálisis de equilibrio, y E2 sensible (LC-MS/MS). El panel estándar no detecta esto.&rdquo;</p>
              </div>
            </div>
          </div>

          <button
            onClick={() => { setIsLogin(false); document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' }); }}
            className="mt-8 px-8 py-4 text-base font-semibold rounded-full transition-all duration-200"
            style={{ backgroundColor: '#ffffff', color: '#000000', boxShadow: '0 0 40px -10px rgba(255,255,255,0.3)' }}
          >
            Probar demo gratuita
          </button>
        </div>
      </section>

      {/* ===== SECCIÓN 4: PRICING ===== */}
      <section className="py-20 px-6">
        <div className="max-w-lg mx-auto text-center">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4" style={{ color: '#fafafa' }}>
            Acceso completo
          </h2>
          <div className="mt-8 p-10 rounded-3xl relative overflow-hidden" style={{ backgroundColor: 'rgba(24,24,27,0.6)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="absolute top-0 left-0 w-full h-1" style={{ background: 'linear-gradient(to right, #f87171, #fb923c, #f87171)' }} />
            <p className="text-6xl font-extrabold tracking-tighter mb-1" style={{ color: '#fafafa' }}>29€<span className="text-2xl font-normal" style={{ color: '#71717a' }}>/mes</span></p>
            <p className="text-sm mb-8" style={{ color: '#71717a' }}>Sin compromisos. Cancelación en cualquier momento.</p>
            <div className="space-y-3 text-left mb-10">
              {[
                'Base de datos completa (200+ compuestos)',
                'IA sin límites',
                'Actualizaciones mensuales',
                'Análisis ilimitado de labs',
                'Comunidad privada (Telegram)',
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <span style={{ color: '#4ade80' }}>✓</span>
                  <span className="text-sm" style={{ color: '#d4d4d8' }}>{item}</span>
                </div>
              ))}
            </div>
            <button
              onClick={() => { setIsLogin(false); document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' }); }}
              className="w-full py-4 text-base font-semibold rounded-xl transition-all duration-200"
              style={{ backgroundColor: '#ffffff', color: '#000000', boxShadow: '0 0 40px -10px rgba(255,255,255,0.3)' }}
            >
              Empezar ahora
            </button>
          </div>
        </div>
      </section>

      {/* ===== SECCIÓN 5: SOCIAL PROOF ===== */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-12 text-center" style={{ color: '#fafafa' }}>
            Lo que dicen usuarios reales
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { quote: 'Esto es literalmente lo que necesitaba. ChatGPT me bloqueaba todo.', name: 'Juan', desc: 'Atleta competitivo' },
              { quote: 'Mi endocrino no entendía SHBG. La app me explicó todo en 2 minutos.', name: 'Miguel', desc: '2 años experiencia' },
              { quote: 'La diferencia entre foros y esto es como noche y día.', name: 'Carlos', desc: 'Investigador' },
            ].map((t) => (
              <div key={t.name} className="p-6 rounded-2xl" style={{ backgroundColor: 'rgba(24,24,27,0.5)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <p className="text-sm mb-4 leading-relaxed" style={{ color: '#a1a1aa' }}>&ldquo;{t.quote}&rdquo;</p>
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }} className="pt-4">
                  <p className="text-sm font-semibold" style={{ color: '#fafafa' }}>{t.name}</p>
                  <p className="text-xs" style={{ color: '#52525b' }}>{t.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== AUTH SECTION ===== */}
      <section id="auth-section" className="py-20 px-6">
        <div className="max-w-md mx-auto">
          <div className="rounded-2xl p-8" style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)', boxShadow: '0 0 60px -15px rgba(239,68,68,0.1)' }}>
            <h2 className="text-xl font-semibold mb-1 tracking-tight" style={{ color: '#ffffff' }}>
              {isLogin ? 'Accede a tu panel' : 'Crear cuenta'}
            </h2>
            <p className="text-sm mb-6" style={{ color: '#71717a' }}>
              {isLogin ? 'La información que otros censuran, aquí.' : (
                <>Regístrate y recibe <span style={{ color: '#f87171', fontWeight: 600 }}>1 consulta gratis</span></>
              )}
            </p>

            {error && (
              <div className="p-3 rounded-xl mb-4 text-[13px] text-center" style={{ backgroundColor: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#fca5a5' }}>
                {error}
              </div>
            )}

            <form onSubmit={isLogin ? handleLogin : handleRegister} className="space-y-3">
              {!isLogin && (
                <input type="text" placeholder="Nombre de usuario" className="w-full rounded-xl px-4 py-3 text-sm focus:outline-none transition-all" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }} value={username} onChange={(e) => setUsername(e.target.value)} required />
              )}
              <input type="email" placeholder="Email" className="w-full rounded-xl px-4 py-3 text-sm focus:outline-none transition-all" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }} value={email} onChange={(e) => setEmail(e.target.value)} required />
              <input type="password" placeholder="Contraseña" className="w-full rounded-xl px-4 py-3 text-sm focus:outline-none transition-all" style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }} value={password} onChange={(e) => setPassword(e.target.value)} required />
              <button type="submit" className="w-full py-3.5 text-sm font-semibold rounded-xl transition-all mt-1" style={{ backgroundColor: '#ffffff', color: '#000000', boxShadow: '0 0 40px -10px rgba(255,255,255,0.3)' }}>
                {isLogin ? 'Acceder' : 'Empezar gratis'}
              </button>
            </form>

            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px" style={{ backgroundColor: 'rgba(255,255,255,0.06)' }} />
              <span className="text-[11px] uppercase tracking-wider" style={{ color: '#52525b' }}>o</span>
              <div className="flex-1 h-px" style={{ backgroundColor: 'rgba(255,255,255,0.06)' }} />
            </div>

            <p className="text-center text-sm" style={{ color: '#71717a' }}>
              {isLogin ? '¿No tienes cuenta? ' : '¿Ya tienes cuenta? '}
              <button onClick={() => { setIsLogin(!isLogin); setError(''); }} className="font-medium transition-colors" style={{ color: '#f87171' }}>
                {isLogin ? 'Regístrate' : 'Inicia sesión'}
              </button>
            </p>
          </div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="py-12 px-6" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-xs leading-relaxed mb-6" style={{ color: '#52525b' }}>
            ⚠️ IMPORTANTE: Información educativa basada en literatura científica. No sustituye consejo médico profesional. Siempre consulta con tu médico.
          </p>
          <p className="text-sm mb-6" style={{ color: '#71717a' }}>
            ¿Listo para acceder a la información que otros censuran?
          </p>
          <div className="flex items-center justify-center gap-4">
            <button onClick={() => { setIsLogin(true); document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' }); }} className="px-6 py-2.5 text-sm font-semibold rounded-full" style={{ backgroundColor: '#ffffff', color: '#000000' }}>
              Acceso completo
            </button>
            <button onClick={() => { setIsLogin(false); document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' }); }} className="px-6 py-2.5 text-sm font-semibold rounded-full" style={{ border: '1px solid rgba(255,255,255,0.1)', color: '#a1a1aa' }}>
              Demo gratuita
            </button>
          </div>
          <p className="mt-8 text-xs" style={{ color: '#3f3f46' }}>© 2026 DarkLabs.ai — Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  );
}

