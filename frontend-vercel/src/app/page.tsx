'use client';

import { useState, useRef, FormEvent, useEffect } from 'react';
import dynamic from 'next/dynamic';
import MessageContent from './MessageContent';
import { login, register, logout, getCurrentUser, searchStream, createCheckoutSession, createPortalSession, User, Source, StreamMetadata, ChatHistoryMessage } from './utils/api';

const Hero = dynamic(() => import('@/components/landing/Hero'));
const BentoFeatures = dynamic(() => import('@/components/landing/BentoFeatures'));
const Pricing = dynamic(() => import('@/components/landing/Pricing'));
const Footer = dynamic(() => import('@/components/landing/Footer'));
const AuthForm = dynamic(() => import('@/components/auth/AuthForm'));

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  sources?: Source[];
  technical_data?: Record<string, unknown>;
};

const LEGACY_MESSAGES_STORAGE_KEY = 'chat_messages';
const getMessagesStorageKey = (email: string) => `chat_messages:${email.toLowerCase()}`;

export default function Home() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [userData, setUserData] = useState<User | null>(null);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [pendingQuery, setPendingQuery] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadUserSession();
    const params = new URLSearchParams(window.location.search);
    if (params.get('payment') === 'success') {
      setError('');
      window.history.replaceState({}, '', '/');
    }
  }, []);

  useEffect(() => {
    if (userData && messages.length > 0) {
      try {
        localStorage.setItem(getMessagesStorageKey(userData.email), JSON.stringify(messages));
      } catch {
        // Ignore storage quota / browser storage errors
      }
    }
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, userData]);

  useEffect(() => {
    if (userData) return;
    const onScroll = () => setScrolled(window.scrollY > 100);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [userData]);

  const welcomeMessage = (): Message => ({
    id: 'welcome',
    role: 'assistant',
    content: 'Bienvenido a Off-Label Data. Puedo ayudarte con farmacología deportiva, protocolos, interacciones entre compuestos, interpretación de analíticas y más. ¿Qué necesitas saber?',
    timestamp: new Date(),
  });

  const loadMessagesFromStorage = (email: string): Message[] | null => {
    try {
      const userKey = getMessagesStorageKey(email);
      const saved = localStorage.getItem(userKey) ?? localStorage.getItem(LEGACY_MESSAGES_STORAGE_KEY);
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return null;
      if (!localStorage.getItem(userKey)) {
        localStorage.setItem(userKey, saved);
      }
      return parsed.map((m: Record<string, unknown>) => ({
        ...m,
        timestamp: new Date(m.timestamp as string),
      })) as Message[];
    } catch {
      localStorage.removeItem(getMessagesStorageKey(email));
      localStorage.removeItem(LEGACY_MESSAGES_STORAGE_KEY);
      return null;
    }
  };

  const loadUserSession = async () => {
    try {
      const user = await getCurrentUser();
      setUserData(user);
      const saved = loadMessagesFromStorage(user.email);
      setMessages(saved ?? [welcomeMessage()]);
    } catch {
      // No active session
    }
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await register(username, email, password);
      setError('¡Cuenta creada e iniciada sesión!');
      const user = await getCurrentUser();
      setUserData(user);
      const saved = loadMessagesFromStorage(user.email);
      setMessages(saved ?? [welcomeMessage()]);
      if (pendingQuery) {
        setInput(pendingQuery);
        setPendingQuery('');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Fallo desconocido');
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      const user = await getCurrentUser();
      setUserData(user);
      const saved = loadMessagesFromStorage(user.email);
      setMessages(saved ?? [welcomeMessage()]);
      if (pendingQuery) {
        setInput(pendingQuery);
        setPendingQuery('');
      }
    } catch {
      setError('Credenciales incorrectas.');
    }
  };

  const handleLogout = async () => {
    try { await logout(); } catch { /* ignore */ }
    if (userData?.email) {
      localStorage.removeItem(getMessagesStorageKey(userData.email));
    }
    localStorage.removeItem(LEGACY_MESSAGES_STORAGE_KEY);
    setUserData(null);
    setMessages([]);
    setInput('');
    setError('');
    setIsLogin(true);
  };

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: input, timestamp: new Date() };
    const chatHistory: ChatHistoryMessage[] = messages
      .filter((m) => m.id !== 'welcome' && m.content.trim().length > 0)
      .map((m) => ({ role: m.role, content: m.content }));

    const assistantId = `ai-${Date.now() + 1}`;
    setMessages(prev => [...prev, userMessage, {
      id: assistantId, role: 'assistant', content: '', timestamp: new Date(),
    }]);
    const userInput = input;
    setInput('');
    setLoading(true);

    try {
      await searchStream(
        userInput,
        chatHistory,
        (chunk: string) => {
          setMessages(prev => prev.map(m =>
            m.id === assistantId ? { ...m, content: m.content + chunk } : m
          ));
        },
        (metadata: StreamMetadata) => {
          const normalizedSources = metadata.results
            ?.reduce<Source[]>((acc, r) => {
              if (Array.isArray(r)) {
                const title = typeof r[0] === 'string' ? r[0].trim() : '';
                if (!title) return acc;

                const pages = typeof r[1] === 'string' ? r[1].trim() : '';
                const content = typeof r[2] === 'string' ? r[2] : undefined;
                acc.push({ title, pages: pages || 'N/A', content });
                return acc;
              }

              const title = typeof r?.source === 'string' ? r.source.trim() : '';
              if (!title) return acc;

              const pages = typeof r?.section === 'string' ? r.section.trim() : '';
              const content = typeof r?.content === 'string' ? r.content : undefined;
              acc.push({ title, pages: pages || 'N/A', content });
              return acc;
            }, []);

          const sources = normalizedSources && normalizedSources.length > 0
            ? normalizedSources
            : undefined;
          setMessages(prev => prev.map(m =>
            m.id === assistantId
              ? { ...m, sources, technical_data: metadata.technical_data }
              : m
          ));
          setUserData(prev => prev ? { ...prev, credits_remaining: metadata.credits_remaining } : null);
        },
        (errorMsg) => {
          if (errorMsg.includes('429') || errorMsg.toLowerCase().includes('rate limit')) {
            setError("Has alcanzado el límite de consultas por hora. Espera un momento.");
            setMessages(prev => prev.filter(m => m.id !== assistantId));
          } else if (errorMsg.includes('402') || errorMsg.toLowerCase().includes('credits')) {
            setError("Te has quedado sin créditos. Recarga para seguir.");
            setUserData(prev => prev ? { ...prev, credits_remaining: 0 } : null);
            setMessages(prev => prev.filter(m => m.id !== assistantId));
          } else if (errorMsg.includes('401') || errorMsg.toLowerCase().includes('unauthorized')) {
            setError("Sesión caducada. Por favor, vuelve a iniciar sesión.");
            if (userData?.email) {
              localStorage.removeItem(getMessagesStorageKey(userData.email));
            }
            localStorage.removeItem(LEGACY_MESSAGES_STORAGE_KEY);
            setUserData(null);
          } else {
            setMessages(prev => prev.map(m =>
              m.id === assistantId
                ? { ...m, content: 'Hubo un problema al procesar tu solicitud. Por favor, inténtalo de nuevo.' }
                : m
            ));
          }
        }
      );
    } catch {
      setMessages(prev => prev.map(m =>
        m.id === assistantId
          ? { ...m, content: 'Hubo un problema al procesar tu solicitud. Por favor, inténtalo de nuevo.' }
          : m
      ));
    } finally {
      setLoading(false);
    }
  };

  const handleNewChat = () => {
    setMessages([welcomeMessage()]);
    if (userData?.email) {
      localStorage.removeItem(getMessagesStorageKey(userData.email));
    }
    localStorage.removeItem(LEGACY_MESSAGES_STORAGE_KEY);
  };

  // ================= VISTA: PANEL DE USUARIO (CHAT) =================
  if (userData) {
    return (
      <div className="h-screen bg-[#09090b] text-zinc-300 flex overflow-hidden">
        {/* SIDEBAR */}
        <aside className={`relative flex flex-col transition-all duration-300 ease-in-out ${sidebarOpen ? 'w-[272px]' : 'w-[56px]'}`}>
          <div className="absolute inset-0 bg-zinc-950/80 backdrop-blur-xl border-r border-white/[0.06]" />
          <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />

          <div className="relative z-10 flex flex-col h-full">
            {/* Brand */}
            <div className="h-14 flex items-center px-3 border-b border-white/[0.06]">
              {sidebarOpen ? (
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <div className="w-8 h-8 rounded-[10px] flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-lime-400 to-lime-600" style={{ boxShadow: '0 4px 12px rgba(163,230,53,0.2)' }}>
                    <svg className="w-4 h-4 text-black" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M14.25 3.104v5.714a2.25 2.25 0 00.659 1.591L19 14.5" />
                    </svg>
                  </div>
                  <span className="text-[15px] font-semibold text-white tracking-tight">
                    Off-Label <span className="text-lime-400">Data</span>
                  </span>
                </div>
              ) : (
                <div className="w-8 h-8 rounded-[10px] flex items-center justify-center mx-auto bg-gradient-to-br from-lime-400 to-lime-600" style={{ boxShadow: '0 4px 12px rgba(163,230,53,0.2)' }}>
                  <svg className="w-4 h-4 text-black" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M14.25 3.104v5.714a2.25 2.25 0 00.659 1.591L19 14.5" />
                  </svg>
                </div>
              )}
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className={`p-1.5 rounded-lg hover:bg-white/[0.06] text-zinc-600 hover:text-zinc-300 transition-colors flex-shrink-0 ${sidebarOpen ? '' : 'hidden'}`}
                >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M15 18l-6-6 6-6" /></svg>
              </button>
            </div>

            {sidebarOpen ? (
              <div className="flex-1 flex flex-col px-3 py-3 overflow-hidden">
                <button onClick={handleNewChat} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-medium text-zinc-300 hover:text-white bg-white/5 hover:bg-white/[0.08] border border-white/10 hover:border-white/[0.15] transition-all mb-5">
                  <svg className="w-4 h-4 text-zinc-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
                  Nuevo Chat
                </button>

                {/* User */}
                <div className="mb-4">
                  <div className="flex items-center gap-3 px-2 py-2">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ring-2 ring-white/[0.03] bg-gradient-to-br from-lime-400/80 to-lime-600/80">
                      <span className="text-[13px] font-bold text-black">{userData.username.charAt(0).toUpperCase()}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium text-white truncate">{userData.username}</p>
                      <p className="text-[11px] text-zinc-600 truncate">{userData.email}</p>
                    </div>
                  </div>
                </div>

                {/* Stats */}
                <div className="space-y-1 px-2 mb-4">
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-[12px] text-zinc-600">Créditos restantes</span>
                    <span className={`text-[13px] font-bold tabular-nums font-mono ${userData.credits_remaining > 10 ? 'text-lime-400' : userData.credits_remaining > 0 ? 'text-amber-400' : 'text-red-400'}`}>
                      {userData.credits_remaining}
                    </span>
                  </div>
                  <div className="h-1 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${userData.credits_remaining > 10 ? 'bg-lime-400/70' : userData.credits_remaining > 0 ? 'bg-amber-400/70' : 'bg-red-400/70'}`}
                      style={{ width: `${Math.min(100, (userData.credits_remaining / 50) * 100)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-[12px] text-zinc-600">Modelo</span>
                    <span className="text-[11px] text-zinc-500 font-mono bg-white/5 border border-white/[0.06] px-2 py-0.5 rounded">Motor Experto</span>
                  </div>
                </div>

                <div className="flex-1" />

                <div className="border-t border-white/[0.06] pt-3 space-y-1">
                  {userData.subscription_tier === 'pro' ? (
                    <button
                      onClick={async () => {
                        try {
                          const url = await createPortalSession();
                          window.location.href = url;
                        } catch { /* silently fail */ }
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.04] transition-all duration-200"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="1" y="4" width="22" height="16" rx="2" /><line x1="1" y1="10" x2="23" y2="10" /></svg>
                      Gestionar suscripción
                    </button>
                  ) : (
                    <button
                      onClick={async () => {
                        try {
                          const url = await createCheckoutSession();
                          window.location.href = url;
                        } catch { /* silently fail */ }
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] text-lime-400 hover:text-lime-300 hover:bg-lime-400/[0.06] transition-all duration-200"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polygon points="13,2 3,14 12,14 11,22 21,10 12,10" /></svg>
                      Upgrade a Pro
                    </button>
                  )}
                  <button onClick={handleLogout} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] text-zinc-600 hover:text-red-400 hover:bg-red-400/[0.06] transition-all duration-200">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" /><polyline points="16,17 21,12 16,7" /><line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    Cerrar sesión
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 py-3">
                <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg hover:bg-white/[0.06] text-zinc-600 hover:text-white transition-colors">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 18l6-6-6-6" /></svg>
                </button>
                <button onClick={handleNewChat} className="p-2 rounded-lg hover:bg-white/[0.06] text-zinc-600 hover:text-white transition-colors" title="Nuevo Chat">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* MAIN CHAT */}
        <main className="flex-1 flex flex-col min-w-0 relative">
          <div className="absolute inset-0 bg-[#09090b] pointer-events-none" />
          <div className="absolute top-0 right-0 w-[600px] h-[400px] bg-[radial-gradient(ellipse,rgba(163,230,53,0.025),transparent_70%)] pointer-events-none" />
          <div className="absolute bottom-0 left-1/4 w-[400px] h-[300px] bg-[radial-gradient(ellipse,rgba(163,230,53,0.015),transparent_70%)] pointer-events-none" />

          <div className="relative z-10 flex flex-col h-full">
            {/* Header */}
            <header className="h-14 flex items-center justify-between px-6 border-b border-white/[0.06] bg-zinc-950/70 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-lime-400/10 border border-lime-400/10">
                    <svg className="w-3.5 h-3.5 text-lime-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M14.25 3.104v5.714a2.25 2.25 0 00.659 1.591L19 14.5" />
                    </svg>
                  </div>
                  <h2 className="text-[14px] font-semibold text-white">Off-Label Data</h2>
                </div>
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-lime-400/5 border border-lime-400/10">
                  <div className="w-1.5 h-1.5 rounded-full bg-lime-400 animate-pulse" />
                  <span className="text-[11px] font-medium text-lime-400">Online</span>
                </div>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
                <svg className="w-3.5 h-3.5 text-zinc-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>
                <span className={`text-[13px] font-bold tabular-nums font-mono ${userData.credits_remaining > 10 ? 'text-lime-400' : userData.credits_remaining > 0 ? 'text-amber-400' : 'text-red-400'}`}>{userData.credits_remaining}</span>
                <span className="text-[11px] text-zinc-600">créditos</span>
              </div>
            </header>

            {/* Error banner */}
            {error && (
              <div className="bg-red-500/[0.06] border-b border-red-500/20 text-red-300 px-6 py-2.5 text-[13px] text-center flex items-center justify-center gap-2">
                <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></svg>
                {error}
              </div>
            )}

            {/* Messages */}
            <div className="flex-1 overflow-y-auto">
              <div className="max-w-[800px] mx-auto px-6 py-8">
                {messages.map((message) => (
                  <div key={message.id} className="mb-8">
                    <div className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                      <div className="flex-shrink-0 pt-0.5">
                        {message.role === 'assistant' ? (
                          <div className="w-8 h-8 rounded-[10px] flex items-center justify-center bg-gradient-to-br from-lime-400 to-lime-600" style={{ boxShadow: '0 4px 12px rgba(163,230,53,0.15)' }}>
                            <svg className="w-4 h-4 text-black" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M14.25 3.104v5.714a2.25 2.25 0 00.659 1.591L19 14.5" />
                            </svg>
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded-[10px] bg-white/[0.03] border border-white/[0.03] flex items-center justify-center">
                            <span className="text-[12px] font-semibold text-zinc-300">{userData.username.charAt(0).toUpperCase()}</span>
                          </div>
                        )}
                      </div>
                      <div className={`min-w-0 ${message.role === 'user' ? 'max-w-[75%]' : 'max-w-[90%] flex-1'}`}>
                        <div className={`flex items-center gap-2 mb-1.5 ${message.role === 'user' ? 'justify-end' : ''}`}>
                          <span className="text-[12px] font-medium text-zinc-500">{message.role === 'assistant' ? 'Off-Label Data' : userData.username}</span>
                        </div>
                        {message.role === 'user' ? (
                          <div className="bg-lime-400/[0.07] border border-lime-400/[0.18] rounded-2xl rounded-tr-md px-4 py-3">
                            <div className="whitespace-pre-wrap text-[14px] text-zinc-100 leading-relaxed">{message.content}</div>
                          </div>
                        ) : (
                          <div className="bg-white/5 border border-white/10 rounded-2xl rounded-tl-md px-5 py-4 backdrop-blur-sm">
                            {!message.content && loading ? (
                              <div className="flex items-center gap-1.5">
                                <div className="w-2 h-2 rounded-full bg-lime-400/70 animate-bounce" />
                                <div className="w-2 h-2 rounded-full bg-lime-400/70 animate-bounce" style={{ animationDelay: '0.15s' }} />
                                <div className="w-2 h-2 rounded-full bg-lime-400/70 animate-bounce" style={{ animationDelay: '0.3s' }} />
                              </div>
                            ) : (
                              <MessageContent content={message.content} sources={message.sources} technicalData={message.technical_data} />
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Input */}
            <div className="border-t border-white/[0.06] bg-zinc-950/60 backdrop-blur-xl">
              <div className="max-w-[800px] mx-auto px-6 py-4">
                <form onSubmit={handleSendMessage}>
                  <div className="flex items-end gap-3 bg-white/5 border border-white/10 hover:border-white/[0.15] focus-within:border-white/[0.15] rounded-2xl px-4 py-3 transition-all duration-300 backdrop-blur-sm">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Pregunta sobre compuestos, protocolos, analíticas..."
                      aria-label="Escribe tu consulta"
                      className="flex-1 bg-transparent text-[14px] text-zinc-200 placeholder-zinc-600 focus:outline-none leading-relaxed"
                      disabled={loading || userData.credits_remaining <= 0}
                    />
                    <button
                      type="submit"
                      aria-label="Enviar mensaje"
                      disabled={loading || !input.trim() || userData.credits_remaining <= 0}
                      className="p-2 rounded-xl text-black bg-lime-400 transition-all duration-200 disabled:opacity-20 disabled:cursor-not-allowed flex-shrink-0 hover:bg-lime-300"
                      style={{ boxShadow: '0 4px 12px rgba(163,230,53,0.2)' }}
                    >
                      <svg className="w-4 h-4" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22,2 15,22 11,13 2,9" />
                      </svg>
                    </button>
                  </div>
                  {userData.credits_remaining <= 0 && (
                    <p className="text-center text-red-400/70 text-[12px] mt-2.5">Sin créditos disponibles. Contacta al administrador.</p>
                  )}
                  <p className="text-center text-[11px] text-zinc-700 mt-2">Off-Label Data — Información educativa, no consejo médico. Verifica siempre con un profesional.</p>
                </form>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // ================= VISTA: LANDING PAGE =================

  const handleHeroSearch = (query: string) => {
    setPendingQuery(query);
    setIsLogin(false);
    document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const testimonials = [
    { quote: 'Esto es literalmente lo que necesitaba. ChatGPT me bloqueaba todo.', name: 'Juan', sport: 'Powerlifting', desc: '8 años de experiencia', color: 'from-lime-400 to-emerald-500' },
    { quote: 'Mi endocrino no entendía SHBG. La app me explicó todo en 2 minutos.', name: 'Miguel', sport: 'Bodybuilding', desc: 'Preparador físico', color: 'from-sky-400 to-blue-500' },
    { quote: 'La diferencia entre foros y esto es como noche y día.', name: 'Carlos', sport: 'Investigación', desc: 'Bioquímico deportivo', color: 'from-purple-400 to-fuchsia-500' },
  ];

  const stats = [
    { value: '+200', label: 'Compuestos' },
    { value: '+1,500', label: 'Estudios' },
    { value: '24/7', label: 'Disponible' },
    { value: '2023-2026', label: 'Datos actualizados' },
  ];

  return (
    <div className="bg-[#09090b] text-zinc-200 min-h-screen">
      {/* Sticky Header */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-zinc-950/80 backdrop-blur-xl border-b border-white/[0.06] translate-y-0' : '-translate-y-full'}`}>
        <div className="max-w-5xl mx-auto flex items-center justify-between px-6 h-14">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-gradient-to-br from-lime-400 to-lime-600" style={{ boxShadow: '0 4px 12px rgba(163,230,53,0.2)' }}>
              <svg className="w-3.5 h-3.5 text-black" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M14.25 3.104v5.714a2.25 2.25 0 00.659 1.591L19 14.5" />
              </svg>
            </div>
            <span className="text-sm font-semibold text-white tracking-tight">Off-Label <span className="text-lime-400">Data</span></span>
          </div>
          <button
            onClick={() => { setIsLogin(false); document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' }); }}
            className="px-5 py-2 text-sm font-semibold rounded-full bg-white text-black transition-all duration-200 hover:scale-[1.03] hover:shadow-[0_0_30px_-6px_rgba(255,255,255,0.35)]"
          >
            Empezar ahora
          </button>
        </div>
      </header>

      <Hero onSearch={handleHeroSearch} />

      {/* Stats Bar */}
      <section className="py-12 px-6 border-y border-white/[0.06]">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map((s) => (
            <div key={s.label}>
              <p className="text-3xl md:text-4xl font-extrabold tracking-tight text-lime-400">{s.value}</p>
              <p className="text-xs font-mono uppercase tracking-widest text-zinc-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <BentoFeatures />
      <Pricing onRegister={() => { setIsLogin(false); document.getElementById('auth-section')?.scrollIntoView({ behavior: 'smooth' }); }} />

      {/* Testimonials */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-14 text-center text-zinc-100">
            Lo que dicen usuarios reales
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="p-6 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 hover:border-white/[0.15] hover:bg-white/[0.07] transition-all duration-300">
                <p className="text-sm mb-5 leading-relaxed text-zinc-400">&ldquo;{t.quote}&rdquo;</p>
                <div className="border-t border-white/[0.06] pt-4 flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 bg-gradient-to-br ${t.color}`}>
                    <span className="text-xs font-bold text-black">{t.name.charAt(0)}</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-zinc-100">{t.name}</p>
                    <p className="text-[11px] text-zinc-500 font-mono">{t.sport} · {t.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <AuthForm
        isLogin={isLogin}
        username={username}
        email={email}
        password={password}
        error={error}
        onUsernameChange={setUsername}
        onEmailChange={setEmail}
        onPasswordChange={setPassword}
        onSubmit={isLogin ? handleLogin : handleRegister}
        onToggleMode={() => { setIsLogin(!isLogin); setError(''); }}
      />

      <Footer
        onLogin={() => setIsLogin(true)}
        onRegister={() => setIsLogin(false)}
      />
    </div>
  );
}

