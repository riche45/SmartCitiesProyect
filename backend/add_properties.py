#!/usr/bin/env python3
"""
Add Properties Script - Add test properties to database
"""

import os
from sqlalchemy import create_engine, text

def main():
    DATABASE_URL = os.getenv('DATABASE_URL', 'postgresql://viennify:viennify123@localhost:5432/viennify')
    engine = create_engine(DATABASE_URL)

    print("🏠 Adding test properties...")

    try:
        with engine.connect() as conn:
            # Get agent IDs
            result = conn.execute(text("SELECT id, email FROM users WHERE role = 'agent' AND email LIKE 'agent%@viennify.com'"))
            agents = {row[1]: row[0] for row in result}
            print(f"Agents found: {agents}")

            # Test properties
            properties = [
                (agents.get('agent1@viennify.com'), 'Apartamento moderno en el centro', 350000.00, 'sale', 'apartment', 3, 2, 120.0, 'Madrid', 'Centro'),
                (agents.get('agent2@viennify.com'), 'Chalet con jardín en las afueras', 2500.00, 'rent', 'house', 4, 3, 250.0, 'Valencia', 'Benimaclet'),
                (agents.get('agent3@viennify.com'), 'Estudio céntrico', 180000.00, 'sale', 'studio', 1, 1, 45.0, 'Barcelona', 'Gothic Quarter'),
                (agents.get('agent1@viennify.com'), 'Ático con terraza en Malasaña', 450000.00, 'sale', 'penthouse', 2, 2, 95.0, 'Madrid', 'Malasaña'),
                (agents.get('agent2@viennify.com'), 'Piso familiar en Ruzafa', 1900.00, 'rent', 'apartment', 4, 2, 110.0, 'Valencia', 'Ruzafa')
            ]

            for owner_id, title, price, listing_type, prop_type, beds, baths, sqm, city, neighborhood in properties:
                if owner_id:
                    conn.execute(text("""
                        INSERT INTO properties (title, price, listing_type, property_type, bedrooms, bathrooms, square_meters, city, neighborhood, owner_id, status, is_verified)
                        VALUES (:title, :price, :listing_type, :property_type, :bedrooms, :bathrooms, :square_meters, :city, :neighborhood, :owner_id, 'active', true)
                    """), {
                        'title': title, 'price': price, 'listing_type': listing_type, 'property_type': prop_type,
                        'bedrooms': beds, 'bathrooms': baths, 'square_meters': sqm, 'city': city, 'neighborhood': neighborhood, 'owner_id': owner_id
                    })
                    print(f"✅ Created property: {title}")

            conn.commit()
            print("\n✅ Properties added successfully!")

            # Show final stats
            result = conn.execute(text("SELECT COUNT(*) FROM properties"))
            prop_count = result.scalar()
            print(f"🏠 Total properties: {prop_count}")

    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()
