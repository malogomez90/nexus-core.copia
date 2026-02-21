import os
import re
import asyncio
from typing import List, Dict, Any
import httpx # Cliente HTTP asíncrono para Brave Search

import psycopg2
from psycopg2.extras import RealDictCursor
from fastapi import HTTPException, status
from db import get_conn # Para la búsqueda interna
BRAVE_API_KEY = os.getenv("BRAVE_API_KEY")
BRAVE_API_URL = "https://api.search.brave.com/res/v1/web/search"

class SearchService:
    def __init__(self):
        # Inicialización de clientes (e.g., Brave Search client, modelos de ranking)
        # Usamos httpx.AsyncClient para llamadas asíncronas a APIs externas
        self.http_client = httpx.AsyncClient(timeout=5.0)

    def _expand_query_terms(self, query: str) -> List[str]:
        """
        Expande la consulta con términos relacionados para mejorar la recuperación.
        """
        # Mapeo de términos comunes para expansión
        term_expansion_map = {
            'psfm': ['psmf', 'lyle mcdonald', 'rapid fat loss', 'protocolo'],
            'psmf': ['psfm', 'lyle mcdonald', 'rapid fat loss', 'protocolo'],
            'lyle': ['lyle mcdonald', 'psfm', 'psmf', 'rapid fat loss'],
            'mcdonald': ['lyle mcdonald', 'psfm', 'psmf', 'rapid fat loss'],
            'creatina': ['creatine', 'monohidrato', 'suplemento'],
            'protein': ['proteina', 'aminoacidos', 'albumina'],
            'carbs': ['carbohidratos', 'glucogeno', 'dextrosa'],
            'cardio': ['cardiovascular', 'aerobico', 'entrenamiento'],
            'entrenamiento': ['workout', 'rutina', 'ejercicio'],
            'diet': ['dieta', 'nutricion', 'alimentacion'],
            'weight': ['peso', 'masa', 'libras'],
            'muscle': ['musculo', 'hipertrofia', 'ganancia'],
            'fat': ['grasa', 'perdida', 'adelgazar'],
            'calorias': ['calories', 'kcal', 'energia'],
            'macros': ['macronutrientes', 'proteinas', 'carbohidratos', 'grasas'],
            'macro': ['macros', 'proteina', 'carbohidrato', 'grasa'],
            'suplementos': ['supplements', 'vitaminas', 'minerales'],
            'intensidad': ['intensity', 'peso', 'repeticiones'],
            'volumen_entrenamiento': ['volume', 'series', 'repeticiones'],
            'recuperacion': ['recovery', 'descanso', 'sueno'],
            'periodizacion': ['periodization', 'ciclo', 'fase'],
            'corte': ['cutting', 'definicion', 'baja grasa'],
            'bulking': ['bulk', 'volumen', 'ganancia peso', 'masa muscular'],
            'ayuno': ['fasting', 'intermittent', 'ventana alimenticia'],
            'insulina': ['hormona', 'glucosa', 'carbohidratos'],
            'leptina': ['hormona', 'metabolismo', 'grasa'],
            'ghrelin': ['hormona', 'apetito', 'hambre'],
            'testosterona': ['hormona', 'masculina', 'musculo'],
            'cortisol': ['hormona', 'estres', 'catabolico'],
        }

        expanded_terms = [query.lower()]

        # Buscar coincidencias parciales en el mapa de expansión
        query_lower = query.lower()
        for key, values in term_expansion_map.items():
            if key in query_lower or query_lower in key:
                expanded_terms.extend(values)

        # Eliminar duplicados manteniendo el orden
        unique_terms = []
        for term in expanded_terms:
            if term not in unique_terms:
                unique_terms.append(term)

        return unique_terms

    def _prepare_tsquery(self, query: str) -> str:
        """Limpia el string de query y lo prepara para la búsqueda FTS."""
        # Reemplaza espacios con '&' para una búsqueda AND.
        clean_query = re.sub(r'[\'"]', '', query)
        return ' & '.join(clean_query.split())

    def _internal_search(self, query: str) -> List[Dict[str, Any]]:
        """
        Realiza la búsqueda de conocimiento en la base de datos PostgreSQL usando FTS (TSVECTOR),
        con búsqueda difusa y expansión de términos.
        """
        conn = get_conn()
        try:
            cur = conn.cursor(cursor_factory=RealDictCursor)

            # Expandir la consulta con términos relacionados
            expanded_terms = self._expand_query_terms(query)
            print(f"🔍 DEBUG SEARCH_SERVICE.PY: Original query: '{query}', Expanded terms: {expanded_terms}")

            # Validación: asegurar que expanded_terms no esté vacío
            if not expanded_terms:
                print(f"⚠️ WARNING: expanded_terms is empty for query '{query}', using query as fallback")
                expanded_terms = [query.lower()]

            # Preparar términos para búsqueda difusa
            fuzzy_conditions = []
            fuzzy_params = []

            # Añadir condiciones para búsqueda difusa con pg_trgm
            for term in expanded_terms:
                fuzzy_conditions.append("(s.title %% %s OR b.section_header %% %s OR b.content_text %% %s)")
                fuzzy_params.extend([term, term, term])

            fuzzy_where_clause = " OR ".join(fuzzy_conditions)

            # Preparar términos para búsqueda FTS
            fts_conditions = []
            fts_params = []

            for term in expanded_terms:
                ts_query = self._prepare_tsquery(term)
                fts_conditions.append("b.fts_vector @@ to_tsquery('spanish', %s)")
                fts_params.append(ts_query)

            fts_where_clause = " OR ".join(fts_conditions)

            # Combinar ambas búsquedas
            full_where_clause = f"({fts_where_clause}) OR ({fuzzy_where_clause})"

            # Parámetros finales
            all_params = fts_params + fuzzy_params

            # Query SQL mejorada con búsqueda difusa y FTS
            query_sql = f"""
                SELECT DISTINCT
                    s.title,
                    b.section_header,
                    b.content_text,
                    b.properties,
                    GREATEST(
                        COALESCE(ts_rank_cd(b.fts_vector, to_tsquery('spanish', %s)), 0),
                        COALESCE(SIMILARITY(s.title, %s), 0),
                        COALESCE(SIMILARITY(b.section_header, %s), 0),
                        COALESCE(SIMILARITY(b.content_text, %s), 0)
                    ) AS rank_score
                FROM knowledge_blocks b
                JOIN sources s ON b.source_id = s.id
                WHERE {full_where_clause}
                ORDER BY rank_score DESC NULLS LAST
                LIMIT 30
            """

            # Parámetros para la consulta (añadiendo los primeros términos para ts_rank_cd y SIMILARITY)
            final_params = [self._prepare_tsquery(expanded_terms[0]), expanded_terms[0], expanded_terms[0], expanded_terms[0]] + all_params

            # Contar placeholders en la query SQL
            placeholder_count = query_sql.count('%s')
            params_count = len(final_params)

            # Debug logging
            print(f"🔍 DEBUG: Query placeholders: {placeholder_count}, Parameters: {params_count}")
            print(f"🔍 DEBUG: Expanded terms count: {len(expanded_terms)}")
            print(f"🔍 DEBUG: FTS params: {len(fts_params)}, Fuzzy params: {len(fuzzy_params)}")
            print(f"🔍 DEBUG: All params length: {len(all_params)}")

            # Validación
            if placeholder_count != params_count:
                print("❌ ERROR: Mismatch detected!")
                print(f"   Placeholders expected: {placeholder_count}")
                print(f"   Parameters provided: {params_count}")
                print(f"   Expanded terms: {expanded_terms}")
                print(f"   Final params: {final_params}")
                print(f"   Query SQL: {query_sql}")
                raise ValueError(f"Parameter count mismatch: {placeholder_count} placeholders vs {params_count} parameters")

            try:
                cur.execute(query_sql, final_params)
            except (IndexError, psycopg2.ProgrammingError) as e:
                print("❌ EXCEPTION during cur.execute:")
                print(f"   Error type: {type(e).__name__}")
                print(f"   Error message: {str(e)}")
                print(f"   Query SQL:\n{query_sql}")
                print(f"   Final params ({len(final_params)} items): {final_params}")
                print(f"   Placeholder count in query: {query_sql.count('%s')}")
                raise

            results = cur.fetchall()

            # Formato de los resultados para la agregación
            formatted_results = [{
                'source': res['title'],
                'section': res['section_header'],
                'content': res['content_text'],
                'json_data': res.get('properties', {}),
                'type': 'internal_knowledge',
                'score': float(res['rank_score']) if res['rank_score'] else 0.0
            } for res in results]

            # Debug: Print number of internal results found
            print(f"🔍 DEBUG SEARCH_SERVICE.PY: Found {len(formatted_results)} internal results from DB for query: '{query}'")

            return formatted_results
        finally:
            conn.close()

    async def _external_search(self, query: str) -> List[Dict[str, Any]]:
        """
        Realiza la búsqueda de conocimiento en Brave Search API.
        """
        if not BRAVE_API_KEY:
            print("[WARNING] BRAVE_API_KEY no configurada. Saltando búsqueda externa.")
            return []
        
        headers = {
            "Accept": "application/json",
            "X-Subscription-Token": BRAVE_API_KEY,
        }
        params = {
            "q": query,
            "country": "es", # Asumimos búsqueda en español
            "search_lang": "es",
            "count": 5       # Limitamos a 5 resultados externos
        }
        
        try:
            response = await self.http_client.get(BRAVE_API_URL, headers=headers, params=params)
            response.raise_for_status() # Lanza excepción si el status code indica error
            data = response.json()
            
            # Procesamiento de resultados (extraemos solo lo necesario)
            web_results = data.get('web', {}).get('results', [])
            formatted_results = []
            for res in web_results:
                formatted_results.append({
                    'source': res.get('title', 'Web Externa'),
                    'section': res.get('url', ''),
                    'content': res.get('snippet', 'Contenido externo sin descripción.'),
                    'type': 'external_brave',
                    'score': 0.5 # Asignamos un score neutral para el ranking simple
                })
            
            return formatted_results
            
        except httpx.HTTPStatusError as e:
            # Errores específicos de la API de Brave (4xx, 5xx)
            print(f"[ERROR] Brave Search API falló con status {e.response.status_code}: {e.response.text}")
            return []
        except httpx.RequestError as e:
            # Errores de red
            print(f"[ERROR] Error de red al contactar Brave Search: {e}")
            return []
        except Exception as e:
            print(f"[ERROR] Error inesperado en _external_search: {e}")
            return []


    async def hybrid_search(self, query: str) -> List[Dict[str, Any]]:
        """
        Orquesta la búsqueda híbrida (PostgreSQL + Brave Search) y agrega resultados.
        """
        # Ejecutamos la búsqueda interna inmediatamente
        internal_results = self._internal_search(query)

        # Ejecutamos la búsqueda externa (si Brave API está configurada)
        external_results = await self._external_search(query)

        # Debug: Print counts
        print(f"📊 DEBUG SEARCH_SERVICE.PY: Internal results: {len(internal_results)}, External results: {len(external_results)}")

        # Agregación y Ranking (Prioritizing internal results)
        # Ensure internal results come first to give them priority in the final selection
        combined_results = internal_results + external_results

        # Limitamos el resultado final que se devuelve al usuario (e.g., 10 results to ensure internal ones are included)
        # Increased from 5 to 10 to ensure internal results are included
        final_results = combined_results[:10]

        # Final debug: Show how many internal results made it to the final list
        internal_in_final = sum(1 for r in final_results if r.get('type') == 'internal_knowledge')
        print(f"✅ DEBUG SEARCH_SERVICE.PY: {internal_in_final} internal results included in final response out of {len(final_results)} total")

        return final_results

# Exportar una instancia singleton del servicio
search_service = SearchService()
