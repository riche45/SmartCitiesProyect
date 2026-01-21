#!/usr/bin/env python3
import os
from sqlalchemy import create_engine, text

DATABASE_URL = os.getenv('DATABASE_URL', 'postgresql://viennify:viennify123@localhost:5432/viennify')
engine = create_engine(DATABASE_URL)

with engine.connect() as conn:
    result = conn.execute(text("SELECT column_name FROM information_schema.columns WHERE table_name = 'properties' ORDER BY ordinal_position"))
    columns = [row[0] for row in result]
    print('📋 Columnas en tabla properties:')
    for col in columns:
        print(f'   - {col}')
