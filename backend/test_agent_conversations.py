#!/usr/bin/env python3
"""
Test Agent Conversations - Simulate frontend behavior
"""

import requests
import json

BASE_URL = "http://localhost:3000"  # Using Next.js proxy

def test_agent_conversations():
    print("🔍 Testing agent conversations via Next.js proxy...")

    # Step 1: Login as agent
    print("\n1. Login as agent...")
    login_data = {
        "username": "agent1@viennify.com",
        "password": "agent123"
    }

    try:
        response = requests.post(f"{BASE_URL}/api/v1/auth/login", data=login_data)
        print(f"Login response status: {response.status_code}")

        if response.status_code == 200:
            token_data = response.json()
            access_token = token_data.get("access_token")
            print(f"✅ Got token: {access_token[:50]}...")

            # Step 2: Get agent conversations
            print("\n2. Getting agent conversations...")
            headers = {
                "Authorization": f"Bearer {access_token}"
            }

            response = requests.get(f"{BASE_URL}/api/v1/conversations/agent?page=1&page_size=10", headers=headers)
            print(f"Conversations response status: {response.status_code}")

            if response.status_code == 200:
                data = response.json()
                print(f"✅ Conversations data: {json.dumps(data, indent=2)}")
            else:
                print(f"❌ Error getting conversations: {response.text}")

        else:
            print(f"❌ Login failed: {response.text}")

    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    test_agent_conversations()
