# 🎉 CONFIGURACIÓN FINAL - Servidores MCP Separados

## ✅ Estado: COMPLETADO

Ambos servidores MCP están **completamente configurados y operativos** con bases de datos separadas.

---

## 📊 Resumen de Configuración

### 🏋️ Culturismo MCP
- **Ubicación:** `E:\proyectos\culturismo\mcp\`
- **Script:** `internal_mcp.py`
- **Base de datos:** `coachdb`
- **Usuario:** `coach`
- **Contraseña:** `coachpass`
- **Contenido:** 4 sources, 15 knowledge blocks
- **Herramientas MCP:**
  - `admin_buscar_conocimiento` - Búsqueda en BD de culturismo
  - `admin_guardar_dato` - Guardar conocimiento
  - `admin_borrar_documento` - Borrar documentos

### 🔐 Pentesting MCP
- **Ubicación:** `E:\proyectos\pentesting\`
- **Script:** `admin_mcp.py`
- **Base de datos:** `pentesting`
- **Usuario:** `pentesting_admin`
- **Contraseña:** `pentesting123`
- **Contenido:** 0 sources, 0 knowledge blocks (vacía, lista para usar)
- **Herramientas MCP:**
  - `admin_buscar` - Búsqueda en BD de pentesting
  - `admin_guardar` - Guardar conocimiento
  - `admin_borrar` - Borrar documentos

---

## 🔧 Configuración Claude Desktop

**Archivo:** `C:\Users\MANUEL\AppData\Roaming\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "culturismo-coach": {
      "command": "E:\\proyectos\\culturismo\\mcp\\venv\\Scripts\\python.exe",
      "args": [
        "E:\\proyectos\\culturismo\\mcp\\internal_mcp.py"
      ]
    },
    "pentesting-admin": {
      "command": "E:\\proyectos\\pentesting\\venv\\Scripts\\python.exe",
      "args": [
        "E:\\proyectos\\pentesting\\admin_mcp.py"
      ]
    }
  }
}
```

---

## 🚀 Cómo Usar

### Paso 1: Reiniciar Claude Desktop
Cierra y vuelve a abrir Claude Desktop para que cargue ambos servidores MCP.

### Paso 2: Verificar que están cargados
Ambos servidores se cargarán automáticamente. Las herramientas estarán disponibles en Claude Desktop.

### Paso 3: Usar las herramientas
- **Para Culturismo:** Usa las herramientas `admin_buscar_conocimiento`, `admin_guardar_dato`, `admin_borrar_documento`
- **Para Pentesting:** Usa las herramientas `admin_buscar`, `admin_guardar`, `admin_borrar`

---

## 🔍 Verificación

Para verificar que todo está funcionando correctamente:

```bash
# Desde e:/proyectos/culturismo/mcp/
.\venv\Scripts\Activate.ps1
python verificar_separacion.py
```

Deberías ver:
```
✅ Culturismo MCP → Base de datos 'coachdb'
✅ Pentesting MCP → Base de datos 'pentesting'
🎉 AMBAS BASES DE DATOS ESTÁN SEPARADAS Y OPERATIVAS
```

---

## 📁 Estructura de Archivos

### Culturismo (`E:\proyectos\culturismo\mcp\`)
```
culturismo/mcp/
├── venv/                          # Entorno virtual
├── .env                           # DB: coachdb, User: coach
├── internal_mcp.py               # Servidor MCP
├── setup_db.py                   # Configuración de tablas
├── verificar_separacion.py       # Script de verificación
└── ... (otros archivos)
```

### Pentesting (`E:\proyectos\pentesting\`)
```
pentesting/
├── venv/                          # Entorno virtual
├── .env                           # DB: pentesting, User: pentesting_admin
├── admin_mcp.py                  # Servidor MCP
├── setup_db.py                   # Configuración de tablas
├── crear_bd_docker.py            # Script para crear BD
├── arreglar_permisos.py          # Script para permisos
├── arreglar_funcion.py           # Script para triggers
├── verificar_bd.py               # Verificación de BD
└── ... (otros archivos)
```

---

## 🎯 Características

### ✅ Completamente Separados
- Cada servidor tiene su propia base de datos
- Cada servidor tiene su propio entorno virtual
- Cada servidor tiene su propia configuración
- No hay interferencia entre ellos

### ✅ Funcionan Simultáneamente
- Ambos servidores se cargan al mismo tiempo en Claude Desktop
- Puedes usar herramientas de ambos en la misma conversación
- No necesitas cambiar nada manualmente

### ✅ Búsqueda Full-Text en Español
- Ambos servidores usan búsqueda full-text optimizada para español
- Índices GIN configurados para búsquedas rápidas
- Soporte para búsquedas complejas con `websearch_to_tsquery`

---

## 🛠️ Scripts Útiles Creados

### Culturismo
- `verificar_separacion.py` - Verifica que ambas BD estén separadas

### Pentesting
- `crear_bd_docker.py` - Crea la BD usando credenciales de Docker
- `arreglar_permisos.py` - Corrige permisos de tablas
- `arreglar_funcion.py` - Corrige permisos de funciones/triggers
- `verificar_bd.py` - Verifica estado de la BD

---

## 📝 Notas Importantes

1. **PostgreSQL en Docker:** El servidor PostgreSQL está corriendo en Docker con el usuario administrador `coach` (no `postgres`)

2. **Bases de Datos Separadas:**
   - `coachdb` → Culturismo (con datos existentes)
   - `pentesting` → Pentesting (vacía, lista para usar)

3. **No Requiere Cambios Manuales:** Una vez configurado, todo funciona automáticamente. No necesitas cambiar archivos `.env` ni nada más.

4. **Reinicio de Claude Desktop:** Solo necesitas reiniciar Claude Desktop una vez después de la configuración inicial.

---

## ✅ Checklist de Verificación

- [x] Base de datos `coachdb` operativa
- [x] Base de datos `pentesting` creada y operativa
- [x] Usuario `coach` con permisos en `coachdb`
- [x] Usuario `pentesting_admin` con permisos en `pentesting`
- [x] Tablas creadas en ambas bases de datos
- [x] Índices de búsqueda configurados
- [x] Triggers automáticos configurados
- [x] Archivos `.env` correctamente configurados
- [x] Servidores MCP registrados en Claude Desktop
- [x] Verificación exitosa de separación de bases de datos

---

## 🎉 ¡Todo Listo!

Ambos servidores MCP están completamente configurados y listos para usar. Solo necesitas reiniciar Claude Desktop y comenzar a trabajar.
