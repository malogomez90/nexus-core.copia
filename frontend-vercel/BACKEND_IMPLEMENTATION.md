# Backend Implementation Guide: RAG System Integration

## Overview
This document outlines the necessary changes to the backend to support the new frontend features for displaying RAG system metadata, sources, and technical data.

## 1. Updated Search Service

### File: `backend/services/search_service.py`

```python
from typing import List, Dict, Any, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import text
from ..models import KnowledgeBlock, Source, User
from ..utils import get_embedding, cosine_similarity
import json
import logging

logger = logging.getLogger(__name__)

def search_knowledge_blocks(db: Session, query: str, user_id: int) -> Tuple[str, List[Dict[str, Any]], List[Dict[str, Any]], Dict[str, Any]]:
    """
    Perform RAG search with enhanced metadata retrieval
    
    Args:
        db: Database session
        query: User query
        user_id: ID of the requesting user
        
    Returns:
        Tuple of (answer, results, sources, technical_data)
    """
    # Get embedding for the query
    query_embedding = get_embedding(query)
    
    # Enhanced query to retrieve knowledge blocks with properties and source titles
    sql_query = """
    SELECT 
        kb.id,
        kb.content,
        kb.properties,
        s.title as source_title,
        s.id as source_id,
        1 - (kb.embedding <=> :query_embedding::vector) as similarity_score
    FROM knowledge_blocks kb
    JOIN sources s ON kb.source_id = s.id
    WHERE kb.embedding IS NOT NULL
    ORDER BY similarity_score DESC
    LIMIT 5
    """
    
    result = db.execute(text(sql_query), {"query_embedding": query_embedding})
    retrieved_blocks = result.fetchall()
    
    # Extract relevant information
    sources = []
    technical_data = {}
    results = []
    
    for row in retrieved_blocks:
        # Add to sources if not already present
        source_exists = False
        for existing_source in sources:
            if existing_source['title'] == row.source_title:
                source_exists = True
                break
        
        if not source_exists:
            pages = "N/A"
            properties = row.properties if row.properties else {}
            
            # Extract page information from properties
            if isinstance(properties, dict):
                pages = properties.get('paginas_referencia', 'N/A')
                # Collect technical data
                for key, value in properties.items():
                    if key in ['dosis_sugerida', 'vida_media', 'ratio_anabolico', 'biodisponibilidad', 'semivida', 'via_administracion', 'efectos_secundarios', 'contraindicaciones', 'clasificacion', 'mecanismo_accion']:
                        technical_data[key] = value
            
            sources.append({
                "title": row.source_title,
                "pages": str(pages),
                "content": row.content[:200] + "..." if len(row.content) > 200 else row.content
            })
        
        # Add to results
        results.append([
            str(row.id),
            row.content,
            str(row.similarity_score),
            properties
        ])
    
    # Generate answer using LLM (simplified for this example)
    # In a real implementation, this would call your LLM service
    answer = f"Basado en la información encontrada en los documentos consultados, aquí tienes una respuesta a tu pregunta: '{query}'."
    
    return answer, results, sources, technical_data


def get_user_credits(db: Session, user_id: int) -> int:
    """Get current credit balance for user"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise ValueError("User not found")
    return user.credits_remaining


def consume_credit(db: Session, user_id: int) -> int:
    """Consume one credit and return the new balance"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise ValueError("User not found")
    
    if user.credits_remaining <= 0:
        raise ValueError("Insufficient credits")
    
    user.credits_remaining -= 1
    db.commit()
    
    return user.credits_remaining
```

## 2. Updated Streaming Endpoint

### File: `backend/api/endpoints/search_stream.py`

```python
from fastapi import APIRouter, Depends, Request
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import AsyncGenerator, Dict, Any
import json
import asyncio
from ...database import get_db
from ...services.search_service import search_knowledge_blocks, consume_credit, get_user_credits
from ...utils.auth import get_current_user
from ...models.user import User
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

async def generate_search_stream(
    query: str,
    user: User,
    db: Session
) -> AsyncGenerator[str, None]:
    """
    Generate streaming response with text chunks and metadata
    """
    try:
        # Consume credit before starting the search
        new_credits = consume_credit(db, user.id)
        
        # Perform the search to get knowledge blocks and metadata
        answer, results, sources, technical_data = search_knowledge_blocks(db, query, user.id)
        
        # Simulate streaming the answer word by word
        words = answer.split()
        for i, word in enumerate(words):
            # Send text chunk
            text_chunk = {
                "type": "text",
                "content": word + (" " if i < len(words) - 1 else "")
            }
            yield f"data: {json.dumps(text_chunk)}\n\n"
            
            # Small delay to simulate processing
            await asyncio.sleep(0.01)
        
        # Send metadata at the end
        metadata = {
            "type": "metadata",
            "results": results,
            "credits_remaining": new_credits,
            "sources": sources,
            "technical_data": technical_data
        }
        yield f"data: {json.dumps(metadata)}\n\n"
        
        # Send completion signal
        done_signal = {
            "type": "done"
        }
        yield f"data: {json.dumps(done_signal)}\n\n"
        
    except Exception as e:
        logger.error(f"Error in search stream: {str(e)}")
        error_response = {
            "type": "error",
            "content": str(e)
        }
        yield f"data: {json.dumps(error_response)}\n\n"


@router.post("/search-stream")
async def stream_search(
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Stream search results with metadata
    """
    try:
        body = await request.json()
        query = body.get("query", "")
        
        if not query:
            return {"error": "Query is required"}
        
        return StreamingResponse(
            generate_search_stream(query, current_user, db),
            media_type="text/event-stream"
        )
    except Exception as e:
        logger.error(f"Error in stream_search endpoint: {str(e)}")
        return {"error": str(e)}
```

## 3. Non-Streaming Search Endpoint

### File: `backend/api/endpoints/search.py`

```python
from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session
from typing import Dict, Any
import json
from ...database import get_db
from ...services.search_service import search_knowledge_blocks, consume_credit
from ...utils.auth import get_current_user
from ...models.user import User
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

@router.post("/search")
async def search(
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Dict[str, Any]:
    """
    Non-streaming search endpoint that returns complete response
    """
    try:
        body = await request.json()
        query = body.get("query", "")
        
        if not query:
            return {"error": "Query is required"}
        
        # Consume credit before starting the search
        new_credits = consume_credit(db, current_user.id)
        
        # Perform the search to get knowledge blocks and metadata
        answer, results, sources, technical_data = search_knowledge_blocks(db, query, current_user.id)
        
        return {
            "answer": answer,
            "credits_remaining": new_credits,
            "results": results,
            "sources": sources,
            "technical_data": technical_data
        }
    except Exception as e:
        logger.error(f"Error in search endpoint: {str(e)}")
        return {"error": str(e)}
```

## 4. Database Models (for reference)

### File: `backend/models/knowledge_block.py`

```python
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import relationship
from datetime import datetime
from ..database import Base

class KnowledgeBlock(Base):
    __tablename__ = "knowledge_blocks"
    
    id = Column(Integer, primary_key=True, index=True)
    content = Column(Text, nullable=False)
    properties = Column(JSONB)  # Store metadata like dosis, vida media, etc.
    source_id = Column(Integer, ForeignKey("sources.id"), nullable=False)
    embedding = Column(Vector(1536))  # Assuming OpenAI embeddings
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationship
    source = relationship("Source", back_populates="knowledge_blocks")
```

### File: `backend/models/source.py`

```python
from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from ..database import Base

class Source(Base):
    __tablename__ = "sources"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)  # Book title
    author = Column(String)
    publication_year = Column(Integer)
    description = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationship
    knowledge_blocks = relationship("KnowledgeBlock", back_populates="source")
```

## 5. Key Changes Summary

1. **Enhanced SQL Query**: The search now joins knowledge_blocks with sources to get book titles and retrieves the properties field containing page references and technical data.

2. **Sources Array**: The response now includes an array of source objects with title and page information extracted from the properties field.

3. **Technical Data**: Properties are filtered to extract specific technical information like dosis, vida media, etc.

4. **SSE Format**: The streaming endpoint sends metadata in a separate event with type "metadata" to prevent mixing with text chunks.

5. **Credit Consumption**: Credits are consumed at the beginning of the search and the updated balance is sent in the metadata.

These changes ensure that the backend properly supports all the new frontend features for displaying RAG system metadata, sources, and technical data.