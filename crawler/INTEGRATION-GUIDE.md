# Integration Guide - Boutique Hotel Explorer

Complete guide to integrating your Apify actor into your applications and workflows.

## 📋 Quick Start

### Step 1: Get Your Credentials

1. **API Token**: https://console.apify.com/account/integrations
2. **Username**: https://console.apify.com/account (look at the top)

### Step 2: Test Your Actor

Choose your preferred method:

#### Option A: Node.js (Recommended)
```bash
cd crawler
npm install apify-client
# Edit test-api.js with your credentials
node test-api.js
```

#### Option B: Python
```bash
cd crawler
pip install apify-client
# Edit test-api.py with your credentials
python test-api.py
```

#### Option C: Bash/cURL
```bash
cd crawler
# Edit test-api.sh with your credentials
bash test-api.sh
```

---

## 🔗 Access Methods

### 1. Web Console (Manual Runs)
Best for: Testing, manual data collection

**URL**: `https://console.apify.com/actors/YOUR_USERNAME~boutique-hotel-explorer`

Click "Start" and enter input JSON:
```json
{
  "city": "Chicago",
  "max_results": 20
}
```

### 2. Direct API (HTTP Requests)
Best for: Simple integrations, webhooks, one-off requests

**Start a run:**
```bash
curl -X POST "https://api.apify.com/v2/acts/YOUR_USERNAME~boutique-hotel-explorer/runs?token=YOUR_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"city":"Chicago","max_results":20}'
```

**Get latest results:**
```bash
curl "https://api.apify.com/v2/acts/YOUR_USERNAME~boutique-hotel-explorer/runs/last/dataset/items?token=YOUR_API_TOKEN"
```

### 3. JavaScript/Node.js
Best for: Backend applications, automation scripts

```javascript
const { ApifyClient } = require('apify-client');

const client = new ApifyClient({ token: 'YOUR_API_TOKEN' });

const run = await client.actor('YOUR_USERNAME/boutique-hotel-explorer').call({
    city: 'Chicago',
    max_results: 20,
});

const { items } = await client.dataset(run.defaultDatasetId).listItems();
console.log(`Found ${items.length} hotels`);
```

See `test-api.js` for complete example.

### 4. Python
Best for: Data analysis, ML pipelines, automation

```python
from apify_client import ApifyClient

client = ApifyClient('YOUR_API_TOKEN')

run = client.actor('YOUR_USERNAME/boutique-hotel-explorer').call(
    run_input={'city': 'Chicago', 'max_results': 20}
)

items = client.dataset(run['defaultDatasetId']).list_items().items
print(f'Found {len(items)} hotels')
```

See `test-api.py` for complete example.

---

## ⏰ Scheduled Runs

### Via Apify Console (Easiest)

1. Go to https://console.apify.com/actors
2. Click "boutique-hotel-explorer"
3. Click "Schedule" tab
4. Click "Create new schedule"
5. Configure:
   - **Name**: "Daily Chicago Hotels"
   - **Cron**: `0 9 * * *` (9 AM daily)
   - **Input**: Your actor input JSON
   - **Timezone**: Your timezone

### Via API

```bash
curl -X POST "https://api.apify.com/v2/schedules?token=YOUR_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Daily Hotel Scrape",
    "cronExpression": "0 9 * * *",
    "isEnabled": true,
    "actions": [{
      "type": "RUN_ACTOR",
      "actorId": "YOUR_USERNAME/boutique-hotel-explorer",
      "runInput": {
        "city": "Chicago",
        "max_results": 20
      }
    }]
  }'
```

See `schedule-example.json` for reference.

### Common Cron Patterns

- `0 9 * * *` - Every day at 9 AM
- `0 */6 * * *` - Every 6 hours
- `0 0 * * 0` - Every Sunday at midnight
- `0 0 1 * *` - First day of every month
- `*/30 * * * *` - Every 30 minutes

---

## 🪝 Webhooks

### Set Up Webhook (Apify Console)

1. Go to https://console.apify.com/actors
2. Click "boutique-hotel-explorer"
3. Click "Settings" → "Webhooks"
4. Add webhook:
   - **Event**: "Actor run succeeded"
   - **URL**: Your webhook endpoint
   - **Payload**: Custom or default

### Receive Webhook (Node.js Example)

```javascript
const express = require('express');
const { ApifyClient } = require('apify-client');

const app = express();
app.use(express.json());

const client = new ApifyClient({ token: 'YOUR_API_TOKEN' });

app.post('/webhook', async (req, res) => {
    const { runId } = req.body;

    // Get results
    const run = await client.run(runId).get();
    const { items } = await client.dataset(run.defaultDatasetId).listItems();

    console.log(`Received ${items.length} hotels`);

    // Process data (save to DB, send email, etc.)

    res.json({ success: true });
});

app.listen(3000);
```

---

## 🔌 Integration Platforms

### Make.com (Integromat)

1. Create new scenario
2. Add "Apify" → "Run an Actor"
3. Connect your account
4. Select: `YOUR_USERNAME/boutique-hotel-explorer`
5. Set input fields
6. Add follow-up actions (Google Sheets, etc.)

### Zapier

1. Create new Zap
2. Trigger: Your choice (Form, Webhook, Schedule)
3. Action: "Apify" → "Run Actor"
4. Select: `boutique-hotel-explorer`
5. Map input from trigger
6. Add actions for results

### n8n

1. Add "Apify" node
2. Operation: "Execute Actor"
3. Actor: `YOUR_USERNAME/boutique-hotel-explorer`
4. Input: Map from previous node
5. Connect to data destinations

---

## 📊 Google Sheets Integration

### Apps Script

```javascript
function scrapeHotels() {
  const API_TOKEN = 'YOUR_API_TOKEN';
  const ACTOR_ID = 'YOUR_USERNAME~boutique-hotel-explorer';

  // Start run
  const runUrl = `https://api.apify.com/v2/acts/${ACTOR_ID}/runs?token=${API_TOKEN}`;
  const runResponse = UrlFetchApp.fetch(runUrl, {
    method: 'POST',
    contentType: 'application/json',
    payload: JSON.stringify({ city: 'Chicago', max_results: 20 })
  });

  // Wait for completion
  Utilities.sleep(60000);

  // Get results
  const dataUrl = `https://api.apify.com/v2/acts/${ACTOR_ID}/runs/last/dataset/items?token=${API_TOKEN}`;
  const hotels = JSON.parse(UrlFetchApp.fetch(dataUrl).getContentText());

  // Write to sheet
  const sheet = SpreadsheetApp.getActiveSheet();
  sheet.clear();
  sheet.appendRow(['Name', 'City', 'Price', 'Rating', 'Reviews']);

  hotels.forEach(h => {
    sheet.appendRow([h.name, h.city, h.price_per_night, h.rating, h.review_count]);
  });
}
```

---

## 📥 Export Formats

Your data is available in multiple formats:

### JSON (Default)
```bash
curl "https://api.apify.com/v2/acts/YOUR_USERNAME~boutique-hotel-explorer/runs/last/dataset/items?token=YOUR_API_TOKEN"
```

### CSV
```bash
curl "https://api.apify.com/v2/acts/YOUR_USERNAME~boutique-hotel-explorer/runs/last/dataset/items?format=csv&token=YOUR_API_TOKEN" -o hotels.csv
```

### Excel
```bash
curl "https://api.apify.com/v2/acts/YOUR_USERNAME~boutique-hotel-explorer/runs/last/dataset/items?format=xlsx&token=YOUR_API_TOKEN" -o hotels.xlsx
```

### XML
```bash
curl "https://api.apify.com/v2/acts/YOUR_USERNAME~boutique-hotel-explorer/runs/last/dataset/items?format=xml&token=YOUR_API_TOKEN" -o hotels.xml
```

---

## 🛠️ Advanced Usage

### Wait for Run Completion

**Node.js:**
```javascript
const run = await client.actor('YOUR_USERNAME/boutique-hotel-explorer').call({...});
// `call()` waits automatically

// Or manually wait:
const runInfo = await client.actor('YOUR_USERNAME/boutique-hotel-explorer').start({...});
await client.run(runInfo.id).waitForFinish();
```

**Python:**
```python
run = client.actor('YOUR_USERNAME/boutique-hotel-explorer').call(run_input={...})
# call() waits automatically

# Or manually:
run_info = client.actor('YOUR_USERNAME/boutique-hotel-explorer').start(run_input={...})
client.run(run_info['id']).wait_for_finish()
```

### Monitor Run Progress

```bash
# Get run status
curl "https://api.apify.com/v2/actor-runs/RUN_ID?token=YOUR_API_TOKEN"

# Get run log
curl "https://api.apify.com/v2/actor-runs/RUN_ID/log?token=YOUR_API_TOKEN"
```

### Limit Run Time & Resources

```javascript
await client.actor('YOUR_USERNAME/boutique-hotel-explorer').call({
    city: 'Chicago',
    max_results: 20,
}, {
    timeout: 300, // 5 minutes max
    memory: 2048, // 2GB RAM
});
```

---

## 💰 Cost Optimization

1. **Use `max_results`**: Limit data extraction
2. **Schedule wisely**: Run during off-peak hours
3. **Cache results**: Don't re-scrape unnecessarily
4. **Monitor usage**: Check https://console.apify.com/billing
5. **Set timeouts**: Prevent runaway costs

---

## 🔍 Monitoring & Debugging

### View All Runs
```bash
curl "https://api.apify.com/v2/acts/YOUR_USERNAME~boutique-hotel-explorer/runs?token=YOUR_API_TOKEN"
```

### Get Run Details
```bash
curl "https://api.apify.com/v2/actor-runs/RUN_ID?token=YOUR_API_TOKEN"
```

### Download Logs
```bash
curl "https://api.apify.com/v2/actor-runs/RUN_ID/log?token=YOUR_API_TOKEN"
```

### Check Actor Stats
- Console: https://console.apify.com/actors
- Runs tab: See all executions
- Monitoring: Track performance

---

## 📚 Resources

- **API Documentation**: https://docs.apify.com/api/v2
- **Node.js Client**: https://docs.apify.com/api/client/js
- **Python Client**: https://docs.apify.com/api/client/python
- **Your Actor Console**: https://console.apify.com/actors

---

## 🆘 Support

**Issues with integration?**
1. Check your API token is valid
2. Verify actor name: `YOUR_USERNAME/boutique-hotel-explorer`
3. Review run logs in console
4. Check API rate limits

**Still stuck?**
- Apify Docs: https://docs.apify.com
- Community Forum: https://community.apify.com
