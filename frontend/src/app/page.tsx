'use client';

import { useState, FormEvent, useEffect } from 'react';
import MessageContent from './MessageContent';
import { login, register, logout, getCurrentUser, search, User, Source } from './utils/api';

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

  // On mount, try to load user session and messages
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
        // Convert timestamp strings back to Date objects
        const messagesWithDates = parsed.map((m: any) => ({
          ...m,
          timestamp: new Date(m.timestamp)
        }));
        setMessages(messagesWithDates);
      } else {
        // Initialize with welcome message
        setMessages([
          {
            id: 'welcome',
            role: 'assistant',
            content: `¡Hola! Soy tu Coach AI de culturismo. Puedo ayudarte con protocolos de entrenamiento, nutrición, suplementación y más. ¿En qué puedo ayudarte hoy?`,
            timestamp: new Date()
          }
        ]);
      }
    } catch (err) {
      // User not authenticated, stay on login page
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
      // Load user data after successful registration (auto-login)
      const user = await getCurrentUser();
      setUserData(user);
      // Initialize with welcome message
      setMessages([
        {
          id: 'welcome',
          role: 'assistant',
          content: `¡Hola! Soy tu Coach AI de culturismo. Puedo ayudarte con protocolos de entrenamiento, nutrición, suplementación y más. ¿En qué puedo ayudarte hoy?`,
          timestamp: new Date()
        }
      ]);
    } catch (err: any) {
      console.error(err);
      setError(`❌ Error: ${err.message || 'Fallo desconocido'}`);
    }
  };

  // --- 2. LOGIN ---
  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      await login(username, password);
      // Load user data after successful login
      const user = await getCurrentUser();
      setUserData(user);

      // Load persisted messages or show welcome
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
            content: `¡Hola! Soy tu Coach AI de culturismo. Puedo ayudarte con protocolos de entrenamiento, nutrición, suplementación y más. ¿En qué puedo ayudarte hoy?`,
            timestamp: new Date()
          }
        ]);
      }
    } catch (err: any) {
      console.error(err);
      setError('❌ Credenciales incorrectas.');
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
      // Clear persisted messages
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

    // Add user message to chat
    setMessages(prev => [...prev, userMessage]);
    const userInput = input;
    setInput('');
    setLoading(true);

    try {
      const data = await search(userInput);

      // Update credits (Rule #2: Sync with backend credits_remaining)
      setUserData((prev) => prev ? { ...prev, credits_remaining: data.credits_remaining } : null);

      // Add AI response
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
        setError("⚠️ TE HAS QUEDADO SIN CRÉDITOS. Recarga para seguir.");
        setUserData((prev) => prev ? { ...prev, credits_remaining: 0 } : null);
      } else if (err.message.includes("Unauthorized") || err.message.includes("Invalid or expired token")) {
        setError("Sesión caducada. Por favor, vuelve a iniciar sesión.");
        // Clear session
        setUserData(null);
        localStorage.removeItem(MESSAGES_STORAGE_KEY);
      } else {
        setError("Error de conexión con el servidor: " + err.message);

        // Add error message to chat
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

  // Toggle sidebar
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // New chat (clear messages)
  const handleNewChat = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: `¡Hola! Soy tu Coach AI de culturismo. Puedo ayudarte con protocolos de entrenamiento, nutrición, suplementación y más. ¿En qué puedo ayudarte hoy?`,
        timestamp: new Date()
      }
    ]);
    localStorage.removeItem(MESSAGES_STORAGE_KEY);
  };

  // ================= VISTA: PANEL DE USUARIO =================
  if (userData) {
    return (
      <div className="h-screen bg-slate-950 text-white flex overflow-hidden">
        {/* Sidebar */}
        <div className={`bg-slate-900 border-r border-slate-800 transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-16'}`}>
          <div className="p-4 border-b border-slate-800">
            <div className="flex items-center justify-between">
              {sidebarOpen && (
                <h1 className="text-lg font-bold text-emerald-400 truncate">CULTURISMO COACH AI</h1>
              )}
              <button
                onClick={toggleSidebar}
                className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                {sidebarOpen ? '«' : '»'}
              </button>
            </div>
          </div>

          {sidebarOpen && (
            <div className="p-4">
              <div className="mb-6">
                <h2 className="text-sm font-semibold text-slate-400 mb-2 uppercase tracking-wider">Tu Perfil</h2>
                <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-3 border border-slate-700/50">
                  <p className="text-sm font-medium">{userData.username}</p>
                  <p className="text-xs text-slate-400 mt-1">{userData.email}</p>
                  <div className="flex items-center mt-2">
                    <span className="text-xs text-slate-400 mr-2">Créditos:</span>
                    <span className={`text-sm font-bold ${
                      userData.credits_remaining > 10 
                        ? 'text-emerald-400' 
                        : userData.credits_remaining > 0 
                          ? 'text-orange-400 animate-pulse' 
                          : 'text-red-500'
                    }`}>
                      {userData.credits_remaining}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1">Claude 4.5 Sonnet</div>
                  {userData.credits_remaining <= 10 && userData.credits_remaining > 0 && (
                    <p className="text-xs text-orange-400 mt-1">Créditos bajos, recarga pronto</p>
                  )}
                </div>
              </div>

              <div className="mb-6">
                <h2 className="text-sm font-semibold text-slate-400 mb-2 uppercase tracking-wider">Historial</h2>
                <div className="space-y-1">
                  <button
                    className="w-full text-left p-2 rounded hover:bg-slate-800/50 text-sm truncate"
                    onClick={handleNewChat}
                  >
                    Nuevo Chat
                  </button>
                </div>
              </div>

              <div className="mt-auto pt-4 border-t border-slate-800">
                <button
                  onClick={handleLogout}
                  className="w-full text-left p-2 rounded hover:bg-slate-800/50 text-sm text-red-400"
                >
                  Cerrar Sesión
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col">
          {/* Chat Header */}
          <div className="border-b border-slate-800 p-4 flex items-center">
            <h2 className="text-lg font-semibold">Coach AI</h2>
            <div className="ml-auto flex items-center">
              <div className="text-right">
                <span className={`text-sm block ${
                  userData.credits_remaining > 10 
                    ? 'text-emerald-400' 
                    : userData.credits_remaining > 0 
                      ? 'text-orange-400 animate-pulse' 
                      : 'text-red-500'
                }`}>
                  Créditos: {userData.credits_remaining}
                </span>
                <span className="text-xs text-slate-400">Claude 4.5 Sonnet</span>
              </div>
            </div>
          </div>

          {/* Error banner */}
          {error && (
            <div className="bg-red-900/50 border-b border-red-500 text-red-200 p-3 text-sm text-center">
              {error}
            </div>
          )}

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4">
            <div className="max-w-3xl mx-auto w-full">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`mb-6 flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} transition-all duration-300`}
                >
                  <div
                    className={`max-w-[85%] px-4 py-3 ${
                      message.role === 'user'
                        ? 'bg-slate-800 text-white rounded-2xl'
                        : 'bg-transparent text-slate-100 border-l-4 border-cyan-500 pl-4'
                    }`}
                  >
                    {message.role === 'assistant' ? (
                      <MessageContent 
                        content={message.content} 
                        sources={message.sources} 
                        technicalData={message.technical_data} 
                      />
                    ) : (
                      <div className="whitespace-pre-wrap">{message.content}</div>
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="mb-6 flex justify-start transition-all duration-300">
                  <div className="bg-transparent text-slate-100 border-l-4 border-cyan-500 pl-4 max-w-[85%]">
                    <div className="flex space-x-2">
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Input Area */}
          <div className="p-4">
            <form onSubmit={handleSendMessage} className="max-w-3xl mx-auto">
              <div className="relative">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Escribe tu pregunta sobre culturismo, nutrición o entrenamiento..."
                  className="w-full p-4 pr-12 rounded-full bg-slate-900 border border-slate-700 text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none shadow-lg"
                  disabled={loading || userData.credits_remaining <= 0}
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim() || userData.credits_remaining <= 0}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 p-2 text-slate-300 hover:text-cyan-400 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                    <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
                  </svg>
                </button>
              </div>
              {userData.credits_remaining <= 0 && (
                <p className="text-center text-red-500 text-sm mt-2">⛔ Sin créditos. Contacta al administrador para recargar.</p>
              )}
            </form>
          </div>
        </div>
      </div>
    );
  }

  // ================= VISTA: LOGIN / REGISTRO =================
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-gradient-to-r from-emerald-500 to-cyan-600 rounded-full flex items-center justify-center mb-4">
            <span className="text-2xl font-bold text-white">C</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Culturismo Coach AI</h1>
          <p className="text-slate-400">{isLogin ? 'Accede a tu panel' : 'Únete y recibe créditos gratis'}</p>
        </div>

        {error && <div className="bg-red-900/50 border border-red-500 text-red-200 p-3 rounded mb-4 text-sm text-center">{error}</div>}

        <form onSubmit={isLogin ? handleLogin : handleRegister} className="space-y-4">
          <div>
            <input
              type="text"
              placeholder="Nombre de usuario"
              className="w-full p-3 rounded-lg bg-slate-700/50 border border-slate-600 text-white placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 focus:outline-none"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          {!isLogin && (
            <div>
              <input
                type="email"
                placeholder="Correo electrónico"
                className="w-full p-3 rounded-lg bg-slate-700/50 border border-slate-600 text-white placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          )}
          <div>
            <input
              type="password"
              placeholder="Contraseña"
              className="w-full p-3 rounded-lg bg-slate-700/50 border border-slate-600 text-white placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 focus:outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-700 hover:to-cyan-700 text-white font-bold rounded-lg transition-all"
          >
            {isLogin ? 'INICIAR SESIÓN' : 'CREAR CUENTA'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => { setIsLogin(!isLogin); setError(''); }}
            className="text-sm text-slate-400 hover:text-slate-200 underline"
          >
            {isLogin ? '¿No tienes cuenta? Regístrate gratis' : '¿Ya tienes cuenta? Inicia sesión'}
          </button>
        </div>
      </div>
    </div>
  );
}
