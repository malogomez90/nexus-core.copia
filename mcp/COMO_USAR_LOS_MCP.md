# 📖 Cómo Usar los Servidores MCP

## 🎯 Ambos Servidores Están Siempre Activos

**Importante:** No necesitas "elegir" cuál usar. Ambos servidores MCP están **siempre activos simultáneamente** en Claude Desktop. Simplemente usas las herramientas del servidor que necesites en cada momento.

---

## 🔧 Herramientas Disponibles

### 🏋️ Culturismo MCP (Base de datos: `coachdb`)

**Herramientas:**
1. `admin_buscar_conocimiento` - Busca información sobre culturismo/farmacología
2. `admin_guardar_dato` - Guarda nuevo conocimiento de culturismo
3. `admin_borrar_documento` - Borra documentos de culturismo

**Cuándo usar:**
- Preguntas sobre entrenamiento, nutrición, suplementación
- Protocolos de culturismo
- Información sobre farmacología deportiva
- Cualquier tema relacionado con fitness/bodybuilding

**Ejemplo de uso en Claude Desktop:**
```
Usuario: "Busca información sobre creatina"
Claude: [Usa automáticamente admin_buscar_conocimiento]

Usuario: "Guarda este protocolo de volumen"
Claude: [Usa automáticamente admin_guardar_dato]
```

---

### 🔐 Pentesting MCP (Base de datos: `pentesting`)

**Herramientas:**
1. `admin_buscar` - Busca información sobre pentesting/seguridad
2. `admin_guardar` - Guarda nuevo conocimiento de pentesting
3. `admin_borrar` - Borra documentos de pentesting

**Cuándo usar:**
- Preguntas sobre seguridad informática
- Técnicas de pentesting
- Herramientas de hacking ético
- Vulnerabilidades y exploits
- Cualquier tema relacionado con ciberseguridad

**Ejemplo de uso en Claude Desktop:**
```
Usuario: "Busca información sobre SQL injection"
Claude: [Usa automáticamente admin_buscar]

Usuario: "Guarda este tutorial de Metasploit"
Claude: [Usa automáticamente admin_guardar]
```

---

## 🚀 Cómo Funciona en la Práctica

### Escenario 1: Solo Culturismo
```
Tú: "¿Cuál es el mejor protocolo para ganar masa muscular?"
Claude: [Usa admin_buscar_conocimiento en la BD de culturismo]
        [Te muestra información de la BD coachdb]
```

### Escenario 2: Solo Pentesting
```
Tú: "¿Cómo funciona un ataque de fuerza bruta?"
Claude: [Usa admin_buscar en la BD de pentesting]
        [Te muestra información de la BD pentesting]
```

### Escenario 3: Ambos en la Misma Conversación
```
Tú: "Busca información sobre creatina"
Claude: [Usa admin_buscar_conocimiento → BD culturismo]

Tú: "Ahora busca sobre XSS"
Claude: [Usa admin_buscar → BD pentesting]

Tú: "Vuelve a culturismo, ¿qué hay sobre proteínas?"
Claude: [Usa admin_buscar_conocimiento → BD culturismo]
```

---

## 🎨 Diferenciación Automática

Claude Desktop **automáticamente** sabe qué herramienta usar basándose en tu pregunta:

| Tu Pregunta | Herramienta Usada | Base de Datos |
|-------------|-------------------|---------------|
| "Protocolo de trembolona" | `admin_buscar_conocimiento` | `coachdb` |
| "Técnicas de SQL injection" | `admin_buscar` | `pentesting` |
| "Guarda este plan de entrenamiento" | `admin_guardar_dato` | `coachdb` |
| "Guarda este script de Nmap" | `admin_guardar` | `pentesting` |

---

## 🔄 Activar/Desactivar Servidores (Opcional)

Si por alguna razón quieres usar **solo uno** de los servidores:

### Opción 1: Editar `claude_desktop_config.json`

**Ubicación:** `C:\Users\MANUEL\AppData\Roaming\Claude\claude_desktop_config.json`

**Para usar SOLO Culturismo:**
```json
{
  "mcpServers": {
    "culturismo-coach": {
      "command": "E:\\proyectos\\culturismo\\mcp\\venv\\Scripts\\python.exe",
      "args": ["E:\\proyectos\\culturismo\\mcp\\internal_mcp.py"]
    }
  }
}
```

**Para usar SOLO Pentesting:**
```json
{
  "mcpServers": {
    "pentesting-admin": {
      "command": "E:\\proyectos\\pentesting\\venv\\Scripts\\python.exe",
      "args": ["E:\\proyectos\\pentesting\\admin_mcp.py"]
    }
  }
}
```

**Para usar AMBOS (configuración actual recomendada):**
```json
{
  "mcpServers": {
    "culturismo-coach": {
      "command": "E:\\proyectos\\culturismo\\mcp\\venv\\Scripts\\python.exe",
      "args": ["E:\\proyectos\\culturismo\\mcp\\internal_mcp.py"]
    },
    "pentesting-admin": {
      "command": "E:\\proyectos\\pentesting\\venv\\Scripts\\python.exe",
      "args": ["E:\\proyectos\\pentesting\\admin_mcp.py"]
    }
  }
}
```

**Después de editar:** Reinicia Claude Desktop

---

## 💡 Recomendación

**Deja ambos servidores activos.** No hay ninguna desventaja:
- ✅ No consumen recursos cuando no se usan
- ✅ Claude sabe automáticamente cuál usar
- ✅ Puedes cambiar de tema sin reiniciar
- ✅ Máxima flexibilidad

---

## 🐛 Solución de Problemas

### "No veo las herramientas MCP"
1. Verifica que Claude Desktop esté reiniciado
2. Revisa el archivo `claude_desktop_config.json`
3. Verifica que los servidores estén corriendo:
   ```bash
   cd e:/proyectos/culturismo/mcp
   .\venv\Scripts\python.exe verificar_separacion.py
   ```

### "Las herramientas no funcionan"
1. Verifica que las bases de datos estén activas
2. Ejecuta el script de verificación
3. Revisa los archivos `.env` de cada proyecto

### "Quiero ver qué herramientas están disponibles"
En Claude Desktop, las herramientas MCP aparecen automáticamente cuando son relevantes para tu pregunta. No necesitas invocarlas manualmente.

---

## 📝 Resumen

**Configuración Actual (Recomendada):**
- ✅ Ambos servidores activos simultáneamente
- ✅ Claude elige automáticamente según tu pregunta
- ✅ Sin necesidad de cambiar configuración manualmente
- ✅ Máxima flexibilidad y comodidad

**No necesitas hacer nada especial para "elegir" cuál usar. Simplemente pregunta lo que necesites y Claude usará el servidor correcto automáticamente.**
