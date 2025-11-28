import { NextRequest, NextResponse } from 'next/server';
import { ApifyClient } from 'apify-client';

export async function POST(request: NextRequest) {
  try {
    // Get API token and Actor ID from environment variables
    const apiToken = process.env.APIFY_API_TOKEN;
    const actorId = process.env.APIFY_ACTOR_ID;

    if (!apiToken || !actorId) {
      return NextResponse.json(
        { error: 'Apify API token or Actor ID not configured. Please set APIFY_API_TOKEN and APIFY_ACTOR_ID environment variables.' },
        { status: 500 }
      );
    }

    // Parse search parameters from request body
    const searchParams = await request.json();

    // Validate required parameters
    if (!searchParams.city) {
      return NextResponse.json(
        { error: 'City is required' },
        { status: 400 }
      );
    }

    // Initialize Apify client
    const client = new ApifyClient({
      token: apiToken,
    });

    console.log('Starting Apify actor run with params:', searchParams);

    // Start the actor and wait for it to finish
    const run = await client.actor(actorId).call(searchParams, {
      waitSecs: 300, // Wait up to 5 minutes for the actor to finish
    });

    console.log('Actor run finished:', run.id);

    // Fetch the results from the actor's dataset
    const { items } = await client.dataset(run.defaultDatasetId).listItems();

    console.log(`Retrieved ${items.length} hotels from dataset`);

    // Return the results
    return NextResponse.json({
      hotels: items,
      runId: run.id,
      totalResults: items.length,
    });

  } catch (error: any) {
    console.error('Error running Apify actor:', error);

    // Return appropriate error message
    if (error.message?.includes('Actor not found')) {
      return NextResponse.json(
        { error: 'Actor not found. Please check your APIFY_ACTOR_ID environment variable.' },
        { status: 404 }
      );
    }

    if (error.message?.includes('unauthorized')) {
      return NextResponse.json(
        { error: 'Invalid API token. Please check your APIFY_API_TOKEN environment variable.' },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'Failed to search hotels. Please try again.' },
      { status: 500 }
    );
  }
}

// Optional: Add GET endpoint to check API status
export async function GET() {
  const apiToken = process.env.APIFY_API_TOKEN;
  const actorId = process.env.APIFY_ACTOR_ID;

  return NextResponse.json({
    status: 'ok',
    configured: !!(apiToken && actorId),
    message: apiToken && actorId
      ? 'API is properly configured'
      : 'Missing APIFY_API_TOKEN or APIFY_ACTOR_ID environment variables',
  });
}
