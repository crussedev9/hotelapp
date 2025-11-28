# Apify Actor API Integration Examples

## Your Actor Details

**Actor Name**: `boutique-hotel-explorer`
**Find your username**: https://console.apify.com/account
**Get API Token**: https://console.apify.com/account/integrations

Replace `YOUR_USERNAME` and `YOUR_API_TOKEN` in examples below.

---

## 1. Simple HTTP API Call

### Start a Run (cURL)

```bash
curl -X POST "https://api.apify.com/v2/acts/YOUR_USERNAME~boutique-hotel-explorer/runs?token=YOUR_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "city": "Chicago",
    "check_in_date": "2025-05-01",
    "check_out_date": "2025-05-05",
    "max_results": 20
  }'
```

### Get Latest Results

```bash
curl "https://api.apify.com/v2/acts/YOUR_USERNAME~boutique-hotel-explorer/runs/last/dataset/items?token=YOUR_API_TOKEN"
```

### Download Results as CSV

```bash
curl "https://api.apify.com/v2/acts/YOUR_USERNAME~boutique-hotel-explorer/runs/last/dataset/items?format=csv&token=YOUR_API_TOKEN" \
  -o hotels.csv
```

---

## 2. Node.js Integration

### Install Apify Client

```bash
npm install apify-client
```

### Example Code

```javascript
const { ApifyClient } = require('apify-client');

// Initialize the client
const client = new ApifyClient({
    token: 'YOUR_API_TOKEN',
});

async function scrapeHotels(city) {
    console.log(`Starting scrape for ${city}...`);

    // Start the actor run
    const run = await client.actor('YOUR_USERNAME/boutique-hotel-explorer').call({
        city: city,
        check_in_date: '2025-05-01',
        check_out_date: '2025-05-05',
        max_results: 20,
    });

    console.log(`Run finished! Status: ${run.status}`);

    // Fetch results from the dataset
    const { items } = await client.dataset(run.defaultDatasetId).listItems();

    console.log(`Found ${items.length} hotels`);
    return items;
}

// Run it
scrapeHotels('Chicago')
    .then(hotels => {
        console.log('Hotels:', JSON.stringify(hotels, null, 2));
    })
    .catch(error => {
        console.error('Error:', error);
    });
```

---

## 3. Python Integration

### Install Apify Client

```bash
pip install apify-client
```

### Example Code

```python
from apify_client import ApifyClient
import json

# Initialize the client
client = ApifyClient('YOUR_API_TOKEN')

def scrape_hotels(city):
    print(f'Starting scrape for {city}...')

    # Start the actor run
    run = client.actor('YOUR_USERNAME/boutique-hotel-explorer').call(
        run_input={
            'city': city,
            'check_in_date': '2025-05-01',
            'check_out_date': '2025-05-05',
            'max_results': 20
        }
    )

    print(f"Run finished! Status: {run['status']}")

    # Fetch results from the dataset
    items = client.dataset(run['defaultDatasetId']).list_items().items

    print(f'Found {len(items)} hotels')
    return items

# Run it
if __name__ == '__main__':
    hotels = scrape_hotels('Chicago')
    print(json.dumps(hotels, indent=2))
```

---

## 4. Webhook Integration

### Set Up Webhook to Receive Results

**Option A: Via Apify Console**
1. Go to https://console.apify.com/actors
2. Click "boutique-hotel-explorer"
3. Go to "Settings" → "Webhooks"
4. Add webhook URL (e.g., `https://your-server.com/webhook`)
5. Select events: "Actor run succeeded"

**Option B: Via API**

```bash
curl -X POST "https://api.apify.com/v2/webhooks?token=YOUR_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "eventTypes": ["ACTOR.RUN.SUCCEEDED"],
    "requestUrl": "https://your-server.com/webhook",
    "payloadTemplate": "{\"runId\":{{resource.id}},\"status\":{{resource.status}}}",
    "actorId": "YOUR_USERNAME/boutique-hotel-explorer"
  }'
```

### Example Webhook Receiver (Node.js/Express)

```javascript
const express = require('express');
const { ApifyClient } = require('apify-client');

const app = express();
app.use(express.json());

const client = new ApifyClient({ token: 'YOUR_API_TOKEN' });

app.post('/webhook', async (req, res) => {
    const { runId } = req.body;

    console.log(`Received webhook for run: ${runId}`);

    // Get the dataset from the run
    const run = await client.run(runId).get();
    const { items } = await client.dataset(run.defaultDatasetId).listItems();

    console.log(`Processed ${items.length} hotels`);

    // Do something with the data (save to DB, send email, etc.)
    // ...

    res.json({ success: true });
});

app.listen(3000, () => {
    console.log('Webhook receiver running on port 3000');
});
```

---

## 5. Make.com / Zapier Integration

### Make.com (formerly Integromat)

1. Create new scenario in Make.com
2. Add "Apify" module → "Run an Actor"
3. Connect your Apify account
4. Select actor: `YOUR_USERNAME/boutique-hotel-explorer`
5. Set input JSON:
   ```json
   {
     "city": "{{1.city}}",
     "max_results": 20
   }
   ```
6. Add "Apify" → "Get Dataset Items" module
7. Connect to Google Sheets, Airtable, or other apps

### Zapier

1. Create new Zap
2. Trigger: Choose your app (e.g., Google Forms, Webhook)
3. Action: "Apify" → "Run Actor"
4. Select actor: `boutique-hotel-explorer`
5. Map input fields from trigger
6. Add another action to handle results (save to Sheets, etc.)

---

## 6. Direct URL Triggers

### Run Actor via URL (Browser/GET Request)

```
https://api.apify.com/v2/acts/YOUR_USERNAME~boutique-hotel-explorer/runs?token=YOUR_API_TOKEN&city=Chicago&max_results=20
```

⚠️ **Warning**: Don't expose your API token in public URLs!

### Safer Option: Use Webhooks or Scheduled Runs

---

## 7. Google Sheets Integration

### Apps Script Example

```javascript
function scrapeHotels() {
  const apiToken = 'YOUR_API_TOKEN';
  const actorId = 'YOUR_USERNAME~boutique-hotel-explorer';

  // Start the actor
  const runUrl = `https://api.apify.com/v2/acts/${actorId}/runs?token=${apiToken}`;
  const runResponse = UrlFetchApp.fetch(runUrl, {
    method: 'POST',
    contentType: 'application/json',
    payload: JSON.stringify({
      city: 'Chicago',
      max_results: 20
    })
  });

  const run = JSON.parse(runResponse.getContentText());
  const runId = run.data.id;

  // Wait for completion (check every 10 seconds)
  Utilities.sleep(60000); // Wait 60 seconds

  // Get results
  const dataUrl = `https://api.apify.com/v2/acts/${actorId}/runs/last/dataset/items?token=${apiToken}`;
  const dataResponse = UrlFetchApp.fetch(dataUrl);
  const hotels = JSON.parse(dataResponse.getContentText());

  // Write to sheet
  const sheet = SpreadsheetApp.getActiveSheet();
  sheet.clear();

  // Headers
  sheet.appendRow(['Name', 'City', 'Price', 'Rating', 'Reviews', 'URL']);

  // Data
  hotels.forEach(hotel => {
    sheet.appendRow([
      hotel.name,
      hotel.city,
      hotel.price_per_night,
      hotel.rating,
      hotel.review_count,
      hotel.url
    ]);
  });
}
```

---

## 8. Check Run Status

```bash
# Get specific run
curl "https://api.apify.com/v2/actor-runs/RUN_ID?token=YOUR_API_TOKEN"

# Wait for run to finish (polling)
while true; do
  STATUS=$(curl -s "https://api.apify.com/v2/actor-runs/RUN_ID?token=YOUR_API_TOKEN" | jq -r '.data.status')
  echo "Status: $STATUS"
  if [ "$STATUS" = "SUCCEEDED" ]; then
    break
  fi
  sleep 5
done
```

---

## Common Cron Schedules

- `0 9 * * *` - Daily at 9 AM
- `0 */6 * * *` - Every 6 hours
- `0 0 * * 0` - Weekly on Sunday at midnight
- `0 0 1 * *` - Monthly on the 1st at midnight
- `*/30 * * * *` - Every 30 minutes

---

## Rate Limits & Best Practices

- **Free Tier**: Limited compute hours
- **Paid Plans**: More resources and concurrent runs
- **Best Practice**: Use scheduled runs for regular scraping
- **Cost Optimization**: Set `max_results` to limit data and runtime
- **Monitoring**: Check https://console.apify.com/actors for run history

---

## Troubleshooting

### Check Latest Run Status
```bash
curl "https://api.apify.com/v2/acts/YOUR_USERNAME~boutique-hotel-explorer/runs/last?token=YOUR_API_TOKEN"
```

### View Run Logs
```bash
curl "https://api.apify.com/v2/acts/YOUR_USERNAME~boutique-hotel-explorer/runs/last/log?token=YOUR_API_TOKEN"
```

### List All Runs
```bash
curl "https://api.apify.com/v2/acts/YOUR_USERNAME~boutique-hotel-explorer/runs?token=YOUR_API_TOKEN"
```
