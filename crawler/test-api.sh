#!/bin/bash
# Quick test script for your Apify Actor using cURL
#
# Setup:
# 1. Get your API token from: https://console.apify.com/account/integrations
# 2. Get your username from: https://console.apify.com/account
# 3. Update the variables below
# 4. Run: bash test-api.sh (or .\test-api.sh on Windows Git Bash)

# 🔧 CONFIGURATION - Update these values
API_TOKEN="YOUR_API_TOKEN_HERE"
USERNAME="YOUR_USERNAME_HERE"
ACTOR_NAME="boutique-hotel-explorer"

# Test input
CITY="Chicago"
MAX_RESULTS=5

# Validate configuration
if [ "$API_TOKEN" = "YOUR_API_TOKEN_HERE" ] || [ "$USERNAME" = "YOUR_USERNAME_HERE" ]; then
    echo "❌ ERROR: Please update API_TOKEN and USERNAME in this script!"
    echo ""
    echo "📝 Get your credentials:"
    echo "   API Token: https://console.apify.com/account/integrations"
    echo "   Username:  https://console.apify.com/account"
    echo ""
    exit 1
fi

ACTOR_ID="${USERNAME}~${ACTOR_NAME}"

echo "🚀 Testing Apify Actor Integration..."
echo ""
echo "📋 Actor ID: $ACTOR_ID"
echo "🌍 City: $CITY"
echo "📊 Max Results: $MAX_RESULTS"
echo ""

# Start the actor run
echo "⏳ Starting actor run..."
RUN_RESPONSE=$(curl -s -X POST \
    "https://api.apify.com/v2/acts/$ACTOR_ID/runs?token=$API_TOKEN" \
    -H "Content-Type: application/json" \
    -d "{\"city\":\"$CITY\",\"max_results\":$MAX_RESULTS}")

RUN_ID=$(echo $RUN_RESPONSE | grep -o '"id":"[^"]*' | head -1 | sed 's/"id":"//')

if [ -z "$RUN_ID" ]; then
    echo "❌ Failed to start run!"
    echo "Response: $RUN_RESPONSE"
    exit 1
fi

echo "✅ Run started! Run ID: $RUN_ID"
echo ""

# Wait for completion
echo "⏳ Waiting for run to complete..."
STATUS=""
while [ "$STATUS" != "SUCCEEDED" ] && [ "$STATUS" != "FAILED" ]; do
    sleep 5
    RUN_STATUS=$(curl -s "https://api.apify.com/v2/actor-runs/$RUN_ID?token=$API_TOKEN")
    STATUS=$(echo $RUN_STATUS | grep -o '"status":"[^"]*' | head -1 | sed 's/"status":"//')
    echo "   Status: $STATUS"

    if [ "$STATUS" = "FAILED" ]; then
        echo "❌ Run failed!"
        exit 1
    fi
done

echo ""
echo "✅ Run completed successfully!"
echo ""

# Get results
echo "📊 Fetching results..."
RESULTS=$(curl -s "https://api.apify.com/v2/actor-runs/$RUN_ID/dataset/items?token=$API_TOKEN")

# Count results
COUNT=$(echo $RESULTS | grep -o '"id":' | wc -l)
echo "✅ Found $COUNT properties"
echo ""

# Display first result (formatted)
echo "📍 Sample Result:"
echo $RESULTS | python -m json.tool 2>/dev/null || echo $RESULTS | jq '.[0]' 2>/dev/null || echo $RESULTS
echo ""

echo "✅ Test successful! Your actor is working."
echo ""
echo "🔗 View run in console:"
echo "   https://console.apify.com/actors/runs/$RUN_ID"
echo ""
