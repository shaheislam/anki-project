#!/bin/bash

# Flashcard API Test Script
# Make sure the server is running: npm run dev

BASE_URL="http://localhost:3001/api"

echo "=== Flashcard API Test ==="
echo

# 1. Register a new user
echo "1️⃣  Registering new user..."
REGISTER_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "username": "testuser",
    "password": "password123"
  }')
echo "$REGISTER_RESPONSE" | jq '.'
TOKEN=$(echo "$REGISTER_RESPONSE" | jq -r '.token')
echo

# 2. Create a deck
echo "2️⃣  Creating a deck..."
DECK_RESPONSE=$(curl -s -X POST "$BASE_URL/decks" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Spanish Vocabulary",
    "description": "Common Spanish words"
  }')
echo "$DECK_RESPONSE" | jq '.'
DECK_ID=$(echo "$DECK_RESPONSE" | jq -r '.id')
echo

# 3. Create cards
echo "3️⃣  Creating flashcards..."
for i in {1..5}; do
  curl -s -X POST "$BASE_URL/cards" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d "{
      \"deckId\": \"$DECK_ID\",
      \"front\": \"Spanish Word $i\",
      \"back\": \"English Translation $i\"
    }" > /dev/null
  echo "Created card $i"
done
echo

# 4. Get due cards
echo "4️⃣  Getting due cards..."
curl -s -X GET "$BASE_URL/study/due" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo

# 5. Get study stats
echo "5️⃣  Getting study statistics..."
curl -s -X GET "$BASE_URL/study/stats" \
  -H "Authorization: Bearer $TOKEN" | jq '.'
echo

# 6. Get next card to review
echo "6️⃣  Getting next card to review..."
CARD_RESPONSE=$(curl -s -X GET "$BASE_URL/study/deck/$DECK_ID/due" \
  -H "Authorization: Bearer $TOKEN")
echo "$CARD_RESPONSE" | jq '.'
CARD_ID=$(echo "$CARD_RESPONSE" | jq -r '.card.id')
echo

# 7. Submit an answer (quality 4 = good)
echo "7️⃣  Submitting answer (quality: 4)..."
curl -s -X POST "$BASE_URL/study/answer" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"cardId\": \"$CARD_ID\",
    \"quality\": 4
  }" | jq '.'
echo

echo "✅ Test complete!"
