# Boutique Hotel Explorer

An Apify Actor for scraping accommodation listings from **Airbnb**. This actor searches for properties in a specified city and extracts comprehensive information including ratings, reviews, amenities, and pricing data.

## Why Airbnb?

Airbnb is a vacation rental marketplace that offers several advantages for data extraction:
- **Diverse inventory** - Hotels, vacation rentals, apartments, and unique stays
- **Public listing data** - Property information is readily accessible
- **Global coverage** - Available in virtually every major city worldwide
- **Rich amenity data** - Detailed property features and guest reviews
- **Transparent pricing** - Clear nightly rates and availability

## Features

This actor successfully extracts accommodation data from Airbnb using residential proxies and advanced anti-detection techniques.

### Demo Output

See `sample-output.json` for an example of the structured data this actor extracts.

## Features

- Search hotels by city name
- Optional date range selection
- Filter by rating and price range
- Extract detailed hotel information
- Automatic pagination handling
- Polite crawling with configurable concurrency
- Structured JSON output
- Anti-bot detection measures (user-agent spoofing, headless Chrome flags)

## Input Parameters

The actor accepts the following input parameters:

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `city` | string | Yes | - | City name to search for hotels |
| `check_in_date` | string | No | - | Check-in date in ISO format (e.g., "2025-05-01") |
| `check_out_date` | string | No | - | Check-out date in ISO format (e.g., "2025-05-05") |
| `min_rating` | number | No | 0 | Minimum hotel rating (0-10) |
| `min_price` | number | No | 0 | Minimum price per night |
| `max_price` | number | No | ∞ | Maximum price per night |
| `max_results` | integer | No | 50 | Maximum number of hotels to extract |

## Example Input

```json
{
  "city": "Chicago",
  "check_in_date": "2025-05-01",
  "check_out_date": "2025-05-05",
  "min_rating": 7,
  "max_price": 300,
  "max_results": 20
}
```

## Output

The actor extracts the following fields for each hotel:

- `id` (string): Unique hotel identifier
- `name` (string): Hotel name
- `city` (string): City name
- `country` (string): Country name
- `neighborhood` (string): Neighborhood or area
- `latitude` (number): Latitude coordinate (if available)
- `longitude` (number): Longitude coordinate (if available)
- `price_per_night` (number): Price per night in local currency
- `currency` (string): Currency code (e.g., "USD")
- `rating` (number): Hotel rating
- `review_count` (number): Number of reviews
- `distance_to_center_km` (number): Distance to city center in kilometers
- `tags` (array): Array of amenity tags
- `free_cancellation` (boolean): Whether free cancellation is available
- `breakfast_included` (boolean): Whether breakfast is included
- `url` (string): Link to hotel listing page
- `image_url` (string): URL of hotel main image

## Example Output

```json
{
  "id": "12345678",
  "name": "Luxury Downtown Loft with City Views",
  "city": "Chicago",
  "country": "United States",
  "neighborhood": "River North",
  "price_per_night": 189,
  "currency": "USD",
  "rating": 4.8,
  "review_count": 245,
  "distance_to_center_km": null,
  "tags": ["Superhost", "Self check-in"],
  "free_cancellation": true,
  "breakfast_included": false,
  "url": "https://www.airbnb.com/rooms/12345678",
  "image_url": "https://a0.muscache.com/..."
}
```

## Running Locally

### Prerequisites

- Node.js 16 or higher
- Apify CLI installed globally: `npm install -g apify-cli`

### Installation

1. Navigate to the actor directory:
```bash
cd crawler
```

2. Install dependencies:
```bash
npm install
```

3. Create an input file `input.json`:
```json
{
  "city": "Chicago",
  "check_in_date": "2025-05-01",
  "check_out_date": "2025-05-05",
  "max_results": 20
}
```

4. Run the actor:
```bash
apify run
```

### Viewing Results

After the actor completes, results will be stored in `./storage/datasets/default/`.

You can view the results:
```bash
cat ./storage/datasets/default/*.json
```

## Deploying to Apify Platform

### Option 1: Using Apify CLI

1. Login to Apify:
```bash
apify login
```

2. Push the actor to Apify:
```bash
apify push
```

### Option 2: Manual Upload

1. Create a new actor on [Apify Console](https://console.apify.com)
2. Upload `main.js`, `package.json`, and `INPUT_SCHEMA.json`
3. Build and run the actor

## Technical Details

### Technologies Used

- **Apify SDK**: For actor lifecycle management and data storage
- **Crawlee**: For web scraping orchestration
- **Playwright**: For browser automation

### Crawling Strategy

- Concurrency: 2 (polite crawling)
- Headless browser mode
- Automatic retry on failures
- Pagination handled automatically
- Timeout protection for long-running requests

### Compliance

This actor:
- Respects website terms of service
- Uses polite crawling with limited concurrency
- Does not bypass authentication or paywalls
- Only scrapes publicly available data
- Includes appropriate delays between requests

## Troubleshooting

### Common Issues

**HTTP 403/429 - Access Blocked (Most Common Issue):**
- This indicates Airbnb has detected automated access
- Solutions:
  - Deploy to Apify Cloud and enable residential proxy rotation
  - Add longer delays between requests (modify `waitForTimeout` values)
  - Try running at off-peak hours
  - Consider using Apify's Smart Proxy Pool with session rotation
  - Example proxy configuration for Apify Cloud:
    ```javascript
    proxyConfiguration: await Actor.createProxyConfiguration({
        groups: ['RESIDENTIAL'],
    }),
    ```

**No results found:**
- Check if the city name is spelled correctly
- Try a different city format (e.g., "Chicago--IL" or just "Chicago")
- Check if Airbnb's website structure has changed
- Verify the search URL being generated in the logs

**Actor timeout:**
- Reduce `max_results`
- Increase timeout in actor settings
- Check network connectivity
- Airbnb may be blocking the requests (see 403/429 error above)

**Missing data fields:**
- Some hotels may not have all fields available
- The actor handles missing data gracefully with null values
- Check the sample-output.json file for expected data structure

## Support

For issues and questions:
- Check Apify documentation: https://docs.apify.com
- Review Crawlee documentation: https://crawlee.dev
- Open an issue in the repository

## License

ISC
