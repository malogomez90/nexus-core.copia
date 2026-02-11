import os
import psycopg2
import traceback
from dotenv import load_dotenv

# Load environment variables for DB_CONFIG
load_dotenv()

DB_CONFIG = {
    "dbname": os.getenv("DB_NAME", "coachdb"),
    "user": os.getenv("DB_USER", "coach"),
    "password": os.getenv("DB_PASS", "coachpass"),
    "host": os.getenv("DB_HOST", "localhost"),
    "port": os.getenv("DB_PORT", "5432")
}

def run_db_test():
    print(f"Attempting to connect to database: {DB_CONFIG['dbname']} at {DB_CONFIG['host']}:{DB_CONFIG['port']}")
    conn = None
    try:
        # Connect to the database
        conn = psycopg2.connect(**DB_CONFIG)
        conn.autocommit = True
        print("\n[SUCCESS] Database Connection Test SUCCESSFUL.")
        
        # Execute a simple query to ensure readability (checking if sources table exists and has data)
        cur = conn.cursor()
        cur.execute("SELECT count(*) FROM sources;")
        count = cur.fetchone()[0]
        
        print(f"[SUCCESS] Simple Query Test SUCCESSFUL. Found {count} sources (Lyle McDonald books).")
        
        if count == 0:
            print("\n[WARNING] Database is reachable but contains 0 source documents. This will cause search failures.")
            
    except psycopg2.Error as e:
        print("\n[FAILURE] Database Connection Test FAILED.")
        print("--------------------------------------------------")
        print("Error Type: psycopg2.Error")
        print(f"Error Detail: {e}")
        print(traceback.format_exc())
        print("--------------------------------------------------")
        print("\nPossible Causes: Docker container 'coachdb' is down, wrong DB credentials, or host/port blocked.")
    except Exception as e:
        print("\n[FAILURE] Database Test FAILED (Unexpected Error).")
        print(f"Error Detail: {e}")
        print(traceback.format_exc())
    finally:
        if conn:
            conn.close()

if __name__ == "__main__":
    run_db_test()