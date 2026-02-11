import sys
import os
# Añade la raíz del proyecto al path para encontrar db.py y otros módulos
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import psycopg2
from db import get_conn

def add_fuzzy_search_indexes():
    """
    Adds indexes to improve fuzzy search performance using pg_trgm.
    """
    conn = get_conn()
    try:
        cur = conn.cursor()
        
        print("[INFO] Adding pg_trgm indexes for fuzzy search...")

        # Index for similarity search on source titles
        cur.execute("""
            CREATE INDEX IF NOT EXISTS idx_sources_title_gin_trgm
            ON sources USING gin (title gin_trgm_ops);
        """)

        # Index for similarity search on section headers
        cur.execute("""
            CREATE INDEX IF NOT EXISTS idx_knowledge_blocks_section_gin_trgm
            ON knowledge_blocks USING gin (section_header gin_trgm_ops);
        """)

        # Index for similarity search on content text
        cur.execute("""
            CREATE INDEX IF NOT EXISTS idx_knowledge_blocks_content_gin_trgm
            ON knowledge_blocks USING gin (content_text gin_trgm_ops);
        """)

        # Combined index for better performance
        cur.execute("""
            CREATE INDEX IF NOT EXISTS idx_knowledge_blocks_combined_gin_trgm
            ON knowledge_blocks USING gin ((section_header || ' ' || content_text) gin_trgm_ops);
        """)

        print("[SUCCESS] Fuzzy search indexes added successfully!")

        # Test the similarity function
        print("\n[TEST] Testing similarity function...")
        cur.execute("SELECT SIMILARITY('PSFM', 'PSMF');")
        result = cur.fetchone()
        print(f"   Similarity between 'PSFM' and 'PSMF': {result[0]:.4f}")

        cur.execute("SELECT SIMILARITY('lyle', 'lyle mcdonald');")
        result = cur.fetchone()
        print(f"   Similarity between 'lyle' and 'lyle mcdonald': {result[0]:.4f}")
        
        conn.commit()
        
    except Exception as e:
        print(f"[ERROR] Error adding fuzzy search indexes: {e}")
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    add_fuzzy_search_indexes()
