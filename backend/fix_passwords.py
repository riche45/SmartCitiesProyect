#!/usr/bin/env python3
"""
Fix Passwords Script - Generate valid password hashes
"""

import os
import sys
sys.path.append('/app')

from sqlalchemy import create_engine, text
from app.core.security import get_password_hash

def main():
    DATABASE_URL = os.getenv('DATABASE_URL', 'postgresql://viennify:viennify123@localhost:5432/viennify')
    engine = create_engine(DATABASE_URL)

    print("🔐 Generating valid password hashes...")

    try:
        with engine.connect() as conn:
            # Generate valid hashes
            agent_hash = get_password_hash("agent123")
            user_hash = get_password_hash("user123")

            print(f"Agent hash: {agent_hash}")
            print(f"User hash: {user_hash}")

            # Update agent passwords
            result = conn.execute(text("""
                UPDATE users
                SET hashed_password = :password
                WHERE email LIKE 'agent%@viennify.com'
            """), {'password': agent_hash})

            print(f"✅ Updated {result.rowcount} agent passwords")

            # Update user passwords
            result = conn.execute(text("""
                UPDATE users
                SET hashed_password = :password
                WHERE email LIKE 'user%@viennify.com'
            """), {'password': user_hash})

            print(f"✅ Updated {result.rowcount} user passwords")

            conn.commit()
            print("✅ All passwords fixed!")

    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()
