import os
import psycopg2
from psycopg2 import pool
from dotenv import load_dotenv

# Load env variables
load_dotenv()

POSTGRES_URL = os.getenv("POSTGRES")

if not POSTGRES_URL:
    raise ValueError("POSTGRES connection string not found in environment variables")

try:
    # Initialize connection pool
    db_pool = pool.ThreadedConnectionPool(
        minconn=1,
        maxconn=10,
        dsn=POSTGRES_URL
    )
except Exception as e:
    print(f"Error initializing connection pool: {e}")
    db_pool = None

def get_db_connection():
    if not db_pool:
        raise RuntimeError("Database connection pool is not initialized")
    return db_pool.getconn()

def release_db_connection(conn):
    if db_pool and conn:
        db_pool.putconn(conn)

def execute_query(query: str, params: tuple = (), fetch: bool = False, fetch_one: bool = False):
    conn = get_db_connection()
    try:
        with conn:
            with conn.cursor() as cur:
                cur.execute(query, params)
                if fetch_one:
                    return cur.fetchone()
                if fetch:
                    return cur.fetchall()
                return None
    except Exception as e:
        print(f"Database query error: {e}")
        raise e
    finally:
        release_db_connection(conn)
