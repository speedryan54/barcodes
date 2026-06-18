import os
import psycopg2
from dotenv import load_dotenv

load_dotenv()

POSTGRES_URL = os.getenv("POSTGRES")

def init_db():
    if not POSTGRES_URL:
        print("POSTGRES connection string not found in environment.")
        return

    print("Connecting to database...")
    conn = psycopg2.connect(POSTGRES_URL)
    cur = conn.cursor()

    try:
        # 1. Create profiles table
        print("Creating table: profiles...")
        cur.execute("""
            CREATE TABLE IF NOT EXISTS profiles (
                id UUID PRIMARY KEY,
                email VARCHAR(255) UNIQUE NOT NULL,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
        """)

        # 2. Create roles table
        print("Creating table: roles...")
        cur.execute("""
            CREATE TABLE IF NOT EXISTS roles (
                id SERIAL PRIMARY KEY,
                name VARCHAR(50) UNIQUE NOT NULL
            );
        """)

        # 3. Create user_roles table
        print("Creating table: user_roles...")
        cur.execute("""
            CREATE TABLE IF NOT EXISTS user_roles (
                user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
                role_id INTEGER REFERENCES roles(id) ON DELETE CASCADE,
                PRIMARY KEY (user_id, role_id)
            );
        """)

        # 4. Create balances table (for paid-create flow support)
        print("Creating table: balances...")
        cur.execute("""
            CREATE TABLE IF NOT EXISTS balances (
                user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
                amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
        """)

        # 5. Create barcode_history table (for purchases/history support)
        print("Creating table: barcode_history...")
        cur.execute("""
            CREATE TABLE IF NOT EXISTS barcode_history (
                id SERIAL PRIMARY KEY,
                user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
                state_code VARCHAR(2) NOT NULL,
                raw_data TEXT NOT NULL,
                svg_data TEXT,
                fields JSONB,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
        """)

        # 5b. Create balance_transactions table
        print("Creating table: balance_transactions...")
        cur.execute("""
            CREATE TABLE IF NOT EXISTS balance_transactions (
                id SERIAL PRIMARY KEY,
                user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
                amount NUMERIC(10, 2) NOT NULL,
                type VARCHAR(50) NOT NULL,
                description VARCHAR(255),
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            );
        """)

        # Alter table for existing setup if fields column doesn't exist

        # 6. Create drafts table
        print("Creating table: drafts...")
        cur.execute("""
            CREATE TABLE IF NOT EXISTS drafts (
                id SERIAL PRIMARY KEY,
                user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
                state_code VARCHAR(2) NOT NULL,
                fields JSONB NOT NULL,
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
                UNIQUE(user_id, state_code)
            );
        """)

        # Alter table for existing setup if fields column doesn't exist
        cur.execute("ALTER TABLE barcode_history ADD COLUMN IF NOT EXISTS fields JSONB;")

        # Seed roles
        print("Seeding roles...")
        for role_name in ["admin", "user", "support", "moderator"]:
            cur.execute("""
                INSERT INTO roles (name) VALUES (%s)
                ON CONFLICT (name) DO NOTHING;
            """, (role_name,))

        conn.commit()
        print("Database initialized successfully!")

    except Exception as e:
        conn.rollback()
        print(f"Error initializing database: {e}")
        raise e
    finally:
        cur.close()
        conn.close()

if __name__ == "__main__":
    init_db()
