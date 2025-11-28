// Quick test script for your Apify Actor
//
// Setup:
// 1. Get your API token from: https://console.apify.com/account/integrations
// 2. Get your username from: https://console.apify.com/account
// 3. Install: npm install apify-client
// 4. Run: node test-api.js

import { ApifyClient } from 'apify-client';

// 🔧 CONFIGURATION - Update these values
const CONFIG = {
    apiToken: 'YOUR_API_TOKEN_HERE', // Get from https://console.apify.com/account/integrations
    username: 'YOUR_USERNAME_HERE',  // Get from https://console.apify.com/account
    actorName: 'boutique-hotel-explorer',
};

// Test configuration
const TEST_INPUT = {
    city: 'Chicago',
    max_results: 5,  // Small number for quick test
};

async function testActor() {
    console.log('🚀 Testing Apify Actor Integration...\n');

    // Validate configuration
    if (CONFIG.apiToken === 'YOUR_API_TOKEN_HERE' || CONFIG.username === 'YOUR_USERNAME_HERE') {
        console.error('❌ ERROR: Please update CONFIG with your API token and username!');
        console.log('\n📝 Get your credentials:');
        console.log('   API Token: https://console.apify.com/account/integrations');
        console.log('   Username:  https://console.apify.com/account\n');
        process.exit(1);
    }

    // Initialize client
    const client = new ApifyClient({ token: CONFIG.apiToken });
    const actorId = `${CONFIG.username}/${CONFIG.actorName}`;

    console.log(`📋 Actor ID: ${actorId}`);
    console.log(`🌍 Input: ${JSON.stringify(TEST_INPUT, null, 2)}\n`);

    try {
        // Start the actor
        console.log('⏳ Starting actor run...');
        const run = await client.actor(actorId).call(TEST_INPUT);

        console.log(`✅ Run completed!`);
        console.log(`   Run ID: ${run.id}`);
        console.log(`   Status: ${run.status}`);
        console.log(`   Started: ${run.startedAt}`);
        console.log(`   Finished: ${run.finishedAt}\n`);

        // Get results
        console.log('📊 Fetching results...');
        const { items } = await client.dataset(run.defaultDatasetId).listItems();

        console.log(`✅ Found ${items.length} properties\n`);

        // Display first result
        if (items.length > 0) {
            console.log('📍 Sample Result:');
            console.log(JSON.stringify(items[0], null, 2));
            console.log('\n');
        }

        // Summary
        console.log('📈 Summary:');
        items.forEach((item, index) => {
            console.log(`   ${index + 1}. ${item.name || 'Unknown'} - $${item.price_per_night || 'N/A'}/night (⭐ ${item.rating || 'N/A'})`);
        });

        console.log('\n✅ Test successful! Your actor is working.\n');
        console.log('🔗 View run in console:');
        console.log(`   https://console.apify.com/actors/runs/${run.id}\n`);

    } catch (error) {
        console.error('❌ Error:', error.message);

        if (error.message.includes('not found')) {
            console.log('\n💡 Tip: Make sure your username and actor name are correct.');
            console.log(`   Looking for: ${actorId}`);
        } else if (error.message.includes('Unauthorized')) {
            console.log('\n💡 Tip: Check your API token is correct and has proper permissions.');
        }

        process.exit(1);
    }
}

// Run the test
testActor();
