
#!/bin/bash

# desplegar.sh
# Script de arranque unificado para entorno de desarrollo/despliegue ligero en Linux.

# Función para matar procesos en background
cleanup() {
    echo ""
    echo "Deteniendo servicios (PIDs: $BACKEND_PID, $FRONTEND_PID)..."
    kill "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null
    exit 0
}

# Configurar trap para ejecutar cleanup al recibir INT (Ctrl+C)
trap cleanup INT

echo "[1/3] Preparando Entorno..."

# 1. Activar entorno virtual
if [ -d "venv" ]; then
    source venv/bin/activate
    echo "Entorno virtual activado."
else
    echo "[WARNING] No se encontró el entorno virtual 'venv'. Asegúrate de haberlo creado e instalado dependencias."
fi

# 2. Configurar PYTHONPATH (usando la sintaxis solicitada)
export PYTHONPATH=$PYTHONPATH:.
echo "PYTHONPATH configurado."

echo "==========================================="

echo "[2/3] Arrancando BACKEND (FastAPI - Puerto 8000) en background..."
# Usamos `uvicorn --reload` para desarrollo
uvicorn mcp.main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!

echo "[3/3] Arrancando FRONTEND (Next.js - Puerto 3000) en background..."
(cd frontend && npm run dev) &
FRONTEND_PID=$!

echo "==========================================="
echo "Ambos servicios están en ejecución (PIDs: $BACKEND_PID, $FRONTEND_PID). Presiona Ctrl+C para detenerlos."

# Esperar indefinidamente para mantener los procesos en ejecución
wait
