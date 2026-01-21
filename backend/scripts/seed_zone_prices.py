"""
Script para poblar precios de alquiler por zona

Ejecutar con: docker-compose exec api python scripts/seed_zone_prices.py
"""

import sys
from pathlib import Path

# Añadir el directorio raíz al path
sys.path.insert(0, str(Path(__file__).parent.parent))

from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models.zone_rental_price import ZoneRentalPrice


def seed_zone_prices():
    """Poblar la tabla zone_rental_prices con datos iniciales"""
    db: Session = SessionLocal()
    
    try:
        # Verificar si ya existen datos
        existing = db.query(ZoneRentalPrice).count()
        if existing > 0:
            print(f"⚠️  Ya existen {existing} precios de zona en la base de datos.")
            print("   Si deseas recrearlos, elimínalos primero desde el panel admin.")
            return
        
        # Datos iniciales
        zones = [
            {
                "zone_name": "Madrid",
                "zone_key": "madrid",
                "price_per_sqm": 37.00,
                "is_active": True,
                "notes": "Precio promedio de alquiler tradicional en Madrid",
            },
            {
                "zone_name": "Barcelona",
                "zone_key": "barcelona",
                "price_per_sqm": 35.00,
                "is_active": True,
                "notes": "Precio promedio de alquiler tradicional en Barcelona",
            },
            {
                "zone_name": "Valencia",
                "zone_key": "valencia",
                "price_per_sqm": 28.00,
                "is_active": True,
                "notes": "Precio promedio de alquiler tradicional en Valencia",
            },
            {
                "zone_name": "Sevilla",
                "zone_key": "sevilla",
                "price_per_sqm": 15.00,
                "is_active": True,
                "notes": "Precio promedio de alquiler tradicional en Sevilla",
            },
        ]
        
        for zone_data in zones:
            zone = ZoneRentalPrice(**zone_data)
            db.add(zone)
        
        db.commit()
        print(f"✅ Se crearon {len(zones)} precios de zona correctamente:")
        for zone_data in zones:
            print(f"   - {zone_data['zone_name']}: €{zone_data['price_per_sqm']}/m²/mes")
        
    except Exception as e:
        db.rollback()
        print(f"❌ Error al poblar precios de zona: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    print("🌱 Poblando precios de alquiler por zona...")
    seed_zone_prices()
    print("✨ ¡Completado!")

