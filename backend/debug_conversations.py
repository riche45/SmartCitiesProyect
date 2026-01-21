#!/usr/bin/env python3
"""
Debug Conversations Script - Check conversations and messages
"""

import os
from sqlalchemy import create_engine, text

def main():
    DATABASE_URL = os.getenv('DATABASE_URL', 'postgresql://viennify:viennify123@localhost:5432/viennify')
    engine = create_engine(DATABASE_URL)

    with engine.connect() as conn:
        print("🔍 Debugging conversations and messages...")

        # Ver conversaciones existentes
        result = conn.execute(text("SELECT c.id, c.property_id, c.user_id, c.agent_id, c.status, u.full_name as user_name, a.full_name as agent_name FROM conversations c JOIN users u ON c.user_id = u.id JOIN users a ON c.agent_id = a.id"))
        conversations = result.fetchall()

        print("\n💬 Conversaciones existentes:")
        if conversations:
            for conv in conversations:
                print(f"   ID {conv[0]}: User '{conv[5]}' → Agent '{conv[6]}' (Property {conv[1]}) - Status: {conv[4]}")
        else:
            print("   📭 No hay conversaciones")

        # Ver mensajes existentes
        result = conn.execute(text("SELECT m.id, m.conversation_id, m.sender_id, u.full_name as sender_name, LEFT(m.content, 50) as content_preview FROM messages m JOIN users u ON m.sender_id = u.id ORDER BY m.created_at DESC LIMIT 5"))
        messages = result.fetchall()

        print("\n📨 Mensajes recientes:")
        if messages:
            for msg in messages:
                print(f"   ID {msg[0]}: Conversation {msg[1]} - {msg[2]} ({msg[3]}): '{msg[4]}...'")
        else:
            print("   📭 No hay mensajes")

        # Ver propiedades del agente María González
        result = conn.execute(text("SELECT p.id, p.title, p.owner_id, u.full_name FROM properties p JOIN users u ON p.owner_id = u.id WHERE u.email = 'agent1@viennify.com'"))
        agent_props = result.fetchall()

        print("\n🏠 Propiedades de María González (agent1@viennify.com):")
        if agent_props:
            for prop in agent_props:
                print(f"   ID {prop[0]}: '{prop[1]}'")
        else:
            print("   📭 No tiene propiedades")

        # Ver usuarios agentes
        result = conn.execute(text("SELECT id, email, full_name, role FROM users WHERE role = 'agent'"))
        agents = result.fetchall()

        print("\n👥 Usuarios agentes:")
        for agent in agents:
            print(f"   ID {agent[0]}: {agent[1]} ({agent[2]})")

if __name__ == "__main__":
    main()
