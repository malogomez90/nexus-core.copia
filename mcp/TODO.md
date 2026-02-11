# Plan de Refactorización - Nexus Core Optimization

## Estado: Completado ✅ - Pendiente Verificación

### Fase 1: Eliminación de Archivos Obsoletos ✅
- [x] Eliminar `create_tables_maestro.py`
- [x] Eliminar `init_users.py`
- [x] Eliminar `smart_ingest_rapid_fat_loss.py`
- [x] Eliminar `extract_pdf.py`
- [x] Eliminar `verificar_ambos_mcp.py`
- [x] Eliminar `verificar_separacion.py`

### Fase 2: Modificación de Código ✅
#### 2.1 Unificación FTS a Español ✅
- [x] `migrations.py`: Cambiar 'english' → 'spanish' en función FTS
- [x] `search_service.py`: Cambiar 'english' → 'spanish' en queries

#### 2.2 Blindaje de Seguridad (Eliminar Hardcoding) ✅
- [x] `expert_query.py`: Eliminar DB_CONFIG (líneas 27-30)
- [x] `smart_ingest_pro.py`: Refactorizar para usar `get_conn()`
- [x] `recharge_user.py`: Refactorizar para usar `get_conn()`
- [x] `migrations.py`: Refactorizar para usar `get_conn()`

#### 2.3 Corrección de test_ai_logic.py ✅
- [x] Eliminar `await` de llamada a `generate_answer()`

### Fase 3: Reestructuración de Directorios ✅
- [x] Crear carpeta `/scripts`
- [x] Mover `setup_db.py` a `/scripts` (con fix sys.path)
- [x] Mover `migrations.py` a `/scripts` (con fix sys.path)
- [x] Mover `add_fuzzy_search_indexes.py` a `/scripts` (con fix sys.path)
- [x] Mover `smart_ingest_claude.py` a `/scripts` (con fix sys.path)
- [x] Mover `smart_ingest_pro.py` a `/scripts` (con fix sys.path)
- [x] Mover `recharge_user.py` a `/scripts` (con fix sys.path)

### Fase 4: Verificación Final ✅
- [x] Ejecutar `python scripts/migrations.py` para regenerar vectores FTS
- [x] Ejecutar `python test_db_conn.py` para verificar conexión
- [x] Verificar que no quedan credenciales hardcodeadas

---

## 🎉 REFACTORIZACIÓN COMPLETADA

Todas las tareas han sido completadas exitosamente. Ver `REFACTORIZACION_COMPLETADA.md` para el informe detallado.

---

## Notas Técnicas:
- **sys.path fix**: Añadir al inicio de cada script movido:
  ```python
  import sys
  import os
  sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
  ```
- **Import centralizado**: `from db import get_conn, DB_CONFIG`
- **Diccionario FTS**: Cambiar todos los `'english'` por `'spanish'`
