'use client';

import React, { useState, useCallback, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { searchStream, ResultItem, getCurrentUser, User } from '../utils/api';

// Componente principal del Dashboard/Buscador
const DashboardPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [aiResponse, setAiResponse] = useState<string>('');
  const [results, setResults] = useState<ResultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);

  // Load user session on mount
  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await getCurrentUser();
      setUser(userData);
    } catch (err) {
      console.error('Not authenticated:', err);
      setUser(null);
    } finally {
      setIsLoadingUser(false);
    }
  };

  const handleSearch = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    if (!user) {
      setError("Necesitas iniciar sesión para usar el buscador.");
      return;
    }

    setLoading(true);
    setError(null);
    setAiResponse('');
    setResults([]);

    try {
      // Use streaming search with new secure API
      await searchStream(
        query,
        (chunk) => setAiResponse(prev => prev + chunk), // Append each chunk to the response
        (metadata) => {
          setResults(metadata.results);
          // Update credits in user state (Rule #2: Sync with backend)
          setUser(prev => prev ? { ...prev, credits_remaining: metadata.credits_remaining } : null);
        },
        (error) => setError(error)
      );
    } catch (err) {
      if (err instanceof Error && err.message === "INSUFFICIENT_CREDITS") {
        setError("Sin créditos: Por favor, recarga para continuar buscando.");
        setUser(prev => prev ? { ...prev, credits_remaining: 0 } : null);
      } else {
        setError(err instanceof Error ? err.message : "Error desconocido en la búsqueda.");
      }
    } finally {
      setLoading(false);
    }
  }, [query, user]);

  // Loading state
  if (isLoadingUser) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p className="mt-4 text-gray-600">Cargando...</p>
      </div>
    );
  }

  // Si no hay usuario autenticado, mostrar mensaje de acceso restringido
  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-gray-50">
        <div className="w-full max-w-4xl p-10 bg-white rounded-xl shadow-2xl">
          <h1 className="mb-6 text-4xl font-bold text-center text-red-600">Acceso Restringido</h1>
          <p className="mb-8 text-xl text-center text-gray-700">
            Para acceder al <span className="font-extrabold text-red-600">Buscador Inteligente</span>, debes estar autenticado. Por favor, <span className="font-semibold">inicia sesión</span> para continuar.
          </p>
          <div className="p-4 text-center text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg">
            Por favor, regresa a la página principal e inicia sesión.
          </div>
          <div className="mt-6 text-center">
            <a href="/" className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors inline-block">
              Ir a Inicio
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 bg-gray-50">
      <div className="w-full max-w-4xl mx-auto">

        {/* Header y Créditos */}
        <div className="flex items-center justify-between pb-6 border-b-2 border-gray-200">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Buscador Inteligente AI</h1>
            <p className="text-sm text-gray-600 mt-1">Usuario: {user.username}</p>
          </div>
          <div className="px-4 py-2 text-lg font-semibold text-white bg-green-600 rounded-full shadow-lg">
            Créditos restantes: {user.credits_remaining}
          </div>
        </div>

        {/* Formulario de Búsqueda */}
        <form onSubmit={handleSearch} className="flex gap-4 pt-8 mb-10">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Escribe tu consulta sobre fitness, nutrición o entrenamiento..."
            className="flex-grow p-4 text-lg border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:ring focus:ring-blue-200 transition duration-150"
            disabled={loading || user.credits_remaining <= 0}
          />
          <button
            type="submit"
            className="px-6 py-4 text-lg font-semibold text-white transition duration-150 bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading || user.credits_remaining <= 0}
          >
            {loading ? 'Buscando...' : 'Buscar'}
          </button>
        </form>

        {/* Aviso de sin créditos */}
        {user.credits_remaining <= 0 && (
          <div className="p-4 mb-6 text-white bg-red-500 rounded-lg shadow-md">
            <p className="font-bold text-center">🚨 ¡Sin Créditos!</p>
            <p className="text-center">Contacta al administrador para recargar tu cuenta.</p>
          </div>
        )}

        {/* Mensajes de Error/Aviso */}
        {error && (
          <div className="p-4 mb-6 text-white bg-red-500 rounded-lg shadow-md">
            <p className="font-bold">Error:</p>
            {error === "Sin créditos: Por favor, recarga para continuar buscando." ? (
              <div className="mt-2 text-center text-lg">
                <p className="font-extrabold">🚨 ¡Límite de Créditos Alcanzado! 🚨</p>
                <p>Tu consulta no pudo ser procesada. Por favor, visita la sección de recarga o contacta a soporte para adquirir más créditos y seguir usando el servicio profesional.</p>
              </div>
            ) : (
              <p>{error}</p>
            )}
          </div>
        )}

        {/* Resultados de Búsqueda */}
        <div className="space-y-10">
          {/* Respuesta principal de la IA */}
          {(aiResponse || loading) && (
            <div className="p-6 mb-6 text-white bg-gray-800 border-l-4 border-blue-500 rounded-lg shadow-md">
              <h2 className="text-xl font-bold text-blue-300 mb-2">Respuesta de Off-Label Data:</h2>
              <div className="text-gray-100 prose prose-invert max-w-none">
                <ReactMarkdown
                  components={{
                    h1: ({node, ...props}) => <h1 className="text-2xl font-bold mt-6 mb-4" {...props} />,
                    h2: ({node, ...props}) => <h2 className="text-xl font-bold mt-5 mb-3" {...props} />,
                    h3: ({node, ...props}) => <h3 className="text-lg font-bold mt-4 mb-2" {...props} />,
                    p: ({node, ...props}) => <p className="mb-4 leading-relaxed" {...props} />,
                    ul: ({node, ...props}) => <ul className="list-disc pl-6 mb-4 space-y-2" {...props} />,
                    ol: ({node, ...props}) => <ol className="list-decimal pl-6 mb-4 space-y-2" {...props} />,
                    li: ({node, ...props}) => <li className="leading-relaxed" {...props} />,
                    strong: ({node, ...props}) => <strong className="font-bold text-blue-200" {...props} />,
                    em: ({node, ...props}) => <em className="italic" {...props} />,
                    code: ({node, ...props}) => <code className="bg-gray-700 px-1.5 py-0.5 rounded text-sm" {...props} />,
                    pre: ({node, ...props}) => <pre className="bg-gray-700 p-3 rounded overflow-x-auto my-3" {...props} />,
                  }}
                >
                  {aiResponse}
                </ReactMarkdown>
              </div>
              {loading && (
                <div className="mt-4 flex items-center text-blue-300">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-300 mr-2"></div>
                  <span>Generando respuesta...</span>
                </div>
              )}
            </div>
          )}

          {/* Fuentes / Resultados Detallados */}
          {results.length > 0 && (
            <>
              <h2 className="mb-4 text-2xl font-bold text-gray-700 border-b pb-2">Fuentes Encontradas ({results.length})</h2>
              <div className="space-y-4">
                {results.map((item: ResultItem, index: number) => (
                  <div key={`${item[0]}-${index}`} className="p-4 bg-white border border-gray-200 rounded-lg shadow-sm">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-bold text-gray-800">{item[0]}</h3>
                      <span className="text-xs px-2 py-1 rounded text-gray-500 bg-gray-100 uppercase">{item[1]}</span>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">{item[2]}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          {!loading && aiResponse && results.length === 0 && (
            <div className="p-6 text-center text-lg text-gray-500 bg-yellow-50 rounded-lg border-l-4 border-yellow-400">
              No se encontraron fuentes de conocimiento para tu consulta.
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default DashboardPage;
