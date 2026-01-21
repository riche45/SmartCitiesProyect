#!/usr/bin/env python3
"""
Quick Seed Script - Simple database population
"""

import os
import sys
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

def main():
    # Database connection
    DATABASE_URL = os.getenv('DATABASE_URL', 'postgresql://viennify:viennify123@localhost:5432/viennify')
    engine = create_engine(DATABASE_URL)
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

    print("🚀 Quick seeding database...")

    try:
        with engine.connect() as conn:
            # Check existing tables
            result = conn.execute(text("SELECT tablename FROM pg_tables WHERE schemaname='public'"))
            tables = [row[0] for row in result]
            print(f"📋 Tables found: {tables}")

            if 'users' not in tables:
                print("❌ Users table doesn't exist. Run migrations first!")
                return

            # Check existing users
            result = conn.execute(text("SELECT COUNT(*) FROM users"))
            user_count = result.scalar()
            print(f"👥 Existing users: {user_count}")

            # Insert test agents (only if they don't exist)
            print("👥 Creating agents...")
            agents = [
                ("agent1@viennify.com", "María González", "+34 600 123 456", "Inmobiliaria Madrid Centro", "LIC-AG-001", "Especialista en propiedades de lujo en Madrid"),
                ("agent2@viennify.com", "Carlos Rodríguez", "+34 600 654 321", "Propiedades Valencia", "LIC-AG-002", "Experto en alquileres residenciales en Valencia"),
                ("agent3@viennify.com", "Ana López", "+34 600 987 654", "Barcelona Real Estate", "LIC-AG-003", "Especialista en estudios y apartamentos céntricos")
            ]

            hashed_pwd = "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/Le0XcXyJkq.CVrLKu"  # agent123

            for email, name, phone, company, license_num, bio in agents:
                # Check if agent exists
                result = conn.execute(text("SELECT id FROM users WHERE email = :email"), {"email": email})
                existing = result.fetchone()

                if existing:
                    print(f"   ⚠️  Agent {email} already exists, skipping...")
                else:
                    conn.execute(text("""
                        INSERT INTO users (email, hashed_password, full_name, phone, company_name, license_number, bio, role, is_active, is_verified)
                        VALUES (:email, :password, :name, :phone, :company, :license, :bio, 'agent', true, true)
                    """), {
                        'email': email, 'password': hashed_pwd, 'name': name, 'phone': phone,
                        'company': company, 'license': license_num, 'bio': bio
                    })
                    print(f"   ✅ Created agent: {name}")

            # Insert test users (only if they don't exist)
            print("👤 Creating users...")
            users = [
                ("user1@viennify.com", "Juan Pérez", "+34 600 111 222"),
                ("user2@viennify.com", "Laura Martínez", "+34 600 333 444")
            ]

            for email, name, phone in users:
                # Check if user exists
                result = conn.execute(text("SELECT id FROM users WHERE email = :email"), {"email": email})
                existing = result.fetchone()

                if existing:
                    print(f"   ⚠️  User {email} already exists, skipping...")
                else:
                    conn.execute(text("""
                        INSERT INTO users (email, hashed_password, full_name, phone, role, is_active, is_verified)
                        VALUES (:email, :password, :name, :phone, 'user', true, true)
                    """), {
                        'email': email, 'password': hashed_pwd, 'name': name, 'phone': phone
                    })
                    print(f"   ✅ Created user: {name}")

            # Get agent IDs
            result = conn.execute(text("SELECT id, email FROM users WHERE role = 'agent' ORDER BY email"))
            agent_ids = {row[1]: row[0] for row in result}

            # Insert properties (only for test agents if they exist)
            print("🏠 Creating properties...")
            properties = [
                ("agent1@viennify.com", "Apartamento moderno en el centro", 350000.00, "sale", "apartment", 3, 2, 120.0, "Madrid", "Centro", "Calle Gran Vía, 45"),
                ("agent1@viennify.com", "Ático con terraza en Malasaña", 450000.00, "sale", "penthouse", 2, 2, 95.0, "Madrid", "Malasaña", "Calle de Velarde, 8"),
                ("agent2@viennify.com", "Chalet con jardín en las afueras", 2500.00, "rent", "house", 4, 3, 250.0, "Valencia", "Benimaclet", "Avenida de la Constitución, 123"),
                ("agent2@viennify.com", "Piso familiar en Ruzafa", 1900.00, "rent", "apartment", 4, 2, 110.0, "Valencia", "Ruzafa", "Calle del Doctor Serrano, 15"),
                ("agent3@viennify.com", "Estudio céntrico", 180000.00, "sale", "studio", 1, 1, 45.0, "Barcelona", "Gothic Quarter", "Carrer de Ferran, 25")
            ]

            for agent_email, title, price, listing_type, prop_type, beds, baths, sqm, city, neighborhood, address in properties:
                owner_id = agent_ids.get(agent_email)
                if not owner_id:
                    print(f"   ⚠️  Agent {agent_email} not found, skipping property: {title}")
                    continue

                # Check if property exists
                result = conn.execute(text("SELECT id FROM properties WHERE title = :title AND owner_id = :owner_id"),
                                    {"title": title, "owner_id": owner_id})
                existing = result.fetchone()

                if existing:
                    print(f"   ⚠️  Property '{title}' already exists, skipping...")
                else:
                    conn.execute(text("""
                        INSERT INTO properties (title, price, listing_type, property_type, bedrooms, bathrooms, square_meters,
                                              city, neighborhood, address, owner_id, status, is_active, is_verified)
                        VALUES (:title, :price, :listing_type, :property_type, :bedrooms, :bathrooms, :square_meters,
                               :city, :neighborhood, :address, :owner_id, 'active', true, true)
                    """), {
                        'title': title, 'price': price, 'listing_type': listing_type, 'property_type': prop_type,
                        'bedrooms': beds, 'bathrooms': baths, 'square_meters': sqm, 'city': city,
                        'neighborhood': neighborhood, 'address': address, 'owner_id': owner_id
                    })
                    print(f"   ✅ Created property: {title}")

            conn.commit()
            print("✅ Database seeded successfully!")
            print("\n🔑 Test Credentials:")
            print("   Agents: agent1@viennify.com / agent123")
            print("   Users: user1@viennify.com / user123")

    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()
