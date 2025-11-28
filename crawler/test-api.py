"""
Quick test script for your Apify Actor

Setup:
1. Get your API token from: https://console.apify.com/account/integrations
2. Get your username from: https://console.apify.com/account
3. Install: pip install apify-client
4. Run: python test-api.py
"""

from apify_client import ApifyClient
import json
import sys

# 🔧 CONFIGURATION - Update these values
CONFIG = {
    'api_token': 'YOUR_API_TOKEN_HERE',  # Get from https://console.apify.com/account/integrations
    'username': 'YOUR_USERNAME_HERE',     # Get from https://console.apify.com/account
    'actor_name': 'boutique-hotel-explorer',
}

# Test configuration
TEST_INPUT = {
    'city': 'Chicago',
    'max_results': 5,  # Small number for quick test
}


def test_actor():
    print('🚀 Testing Apify Actor Integration...\n')

    # Validate configuration
    if CONFIG['api_token'] == 'YOUR_API_TOKEN_HERE' or CONFIG['username'] == 'YOUR_USERNAME_HERE':
        print('❌ ERROR: Please update CONFIG with your API token and username!')
        print('\n📝 Get your credentials:')
        print('   API Token: https://console.apify.com/account/integrations')
        print('   Username:  https://console.apify.com/account\n')
        sys.exit(1)

    # Initialize client
    client = ApifyClient(CONFIG['api_token'])
    actor_id = f"{CONFIG['username']}/{CONFIG['actor_name']}"

    print(f"📋 Actor ID: {actor_id}")
    print(f"🌍 Input: {json.dumps(TEST_INPUT, indent=2)}\n")

    try:
        # Start the actor
        print('⏳ Starting actor run...')
        run = client.actor(actor_id).call(run_input=TEST_INPUT)

        print(f"✅ Run completed!")
        print(f"   Run ID: {run['id']}")
        print(f"   Status: {run['status']}")
        print(f"   Started: {run['startedAt']}")
        print(f"   Finished: {run['finishedAt']}\n")

        # Get results
        print('📊 Fetching results...')
        items = client.dataset(run['defaultDatasetId']).list_items().items

        print(f"✅ Found {len(items)} properties\n")

        # Display first result
        if items:
            print('📍 Sample Result:')
            print(json.dumps(items[0], indent=2))
            print('\n')

        # Summary
        print('📈 Summary:')
        for index, item in enumerate(items, 1):
            name = item.get('name', 'Unknown')
            price = item.get('price_per_night', 'N/A')
            rating = item.get('rating', 'N/A')
            print(f"   {index}. {name} - ${price}/night (⭐ {rating})")

        print('\n✅ Test successful! Your actor is working.\n')
        print('🔗 View run in console:')
        print(f"   https://console.apify.com/actors/runs/{run['id']}\n")

    except Exception as error:
        print(f'❌ Error: {str(error)}')

        if 'not found' in str(error).lower():
            print('\n💡 Tip: Make sure your username and actor name are correct.')
            print(f'   Looking for: {actor_id}')
        elif 'unauthorized' in str(error).lower():
            print('\n💡 Tip: Check your API token is correct and has proper permissions.')

        sys.exit(1)


if __name__ == '__main__':
    test_actor()
