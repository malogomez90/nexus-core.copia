from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

# Esquema para un bloque de conocimiento individual extraído de un PDF.
# Este esquema mapea directamente a la tabla 'knowledge_blocks' de PostgreSQL.
class KnowledgeBlock(BaseModel):
    # Campos que mapean a la tabla knowledge_blocks
    title: Optional[str] = Field(None, description="Título general o tema principal del bloque de conocimiento (opcional).")
    content_text: str = Field(..., description="Contenido textual detallado del bloque de conocimiento (protocolo, resumen, etc.).")
    section_header: Optional[str] = Field(None, description="Encabezado de la sección del documento de donde se extrajo el contenido.")
    tags: List[str] = Field([], description="Etiquetas clave para categorizar el bloque (Ej: ['nutricion', 'dieta_keto', 'protocolo_ciclico']).")
    properties: Dict[str, Any] = Field(
        default_factory=dict,
        description="Datos duros y estructurados (Ej: {'macronutrientes': '30/50/20', 'dias_semana': 5})."
    )

    # Nota: Los campos 'id', 'source_id' y 'created_at' serán generados por la base de datos.

# Esquema para la respuesta completa de Claude, que contendrá una lista de bloques
# (Por ejemplo, múltiples protocolos de un solo PDF)
class IngestionResult(BaseModel):
    source_title: str = Field(..., description="Título del documento fuente (Ej: El libro de Lyle McDonald)")
    source_type: str = Field("PDF", description="Tipo de recurso de la fuente.")
    extracted_blocks: List[KnowledgeBlock] = Field(..., description="Lista de bloques de conocimiento extraídos del documento.")
