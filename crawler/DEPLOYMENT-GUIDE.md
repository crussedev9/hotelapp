# Deployment Guide - Boutique Hotel Explorer

## Understanding the Proxy Blocking Issue

### Why Local Testing Fails

Airbnb (and most major marketplace sites) employ sophisticated bot detection that:

- **Fingerprints browser automation** - Detects Playwright/Puppeteer even with stealth plugins
- **Tracks IP reputation** - Flags datacenter IPs and repeated requests
- **Shows CAPTCHA challenges** - Displays various verification challenges for suspected bots
- **Returns HTTP 403/429** - Forbidden or rate limiting responses
- **Varies behavior** - Sometimes works, sometimes fails (inconsistent)

### The actor encounters access blocks when running locally because:

1. **No proxy access locally** - Apify proxies only work when deployed to Apify Cloud
2. **Your home IP is detected** - Airbnb detects automated activity from your network
3. **Bot fingerprinting** - Even with anti-detection measures, sophisticated sites can detect automation
4. **Access verification** - Airbnb may require verification for automated requests

## Solution: Deploy to Apify Cloud with Proxies

### Step 1: Login to Apify

```bash
apify login
```

This will open a browser to authenticate with your Apify account.

### Step 2: Push Actor to Apify Cloud

```bash
apify push
```

This uploads your actor to Apify's platform where it can use their proxy infrastructure.

### Step 3: Configure Residential Proxies

When running on Apify Cloud, the actor automatically uses residential proxies (configured in main.js lines 67-72).

The key code that enables this:

```javascript
if (isApifyCloud) {
    proxyConfiguration = await Actor.createProxyConfiguration({
        groups: ['RESIDENTIAL'],
    });
}
```

### Step 4: Run on Apify Cloud

1. Go to https://console.apify.com/actors
2. Find your "boutique-hotel-explorer" actor
3. Click "Start" and provide input:
   ```json
   {
     "city": "Chicago",
     "check_in_date": "2025-05-01",
     "check_out_date": "2025-05-05",
     "max_results": 20
   }
   ```
4. Monitor the run in real-time

## Proxy Options on Apify

### Residential Proxies (Recommended)
- **Best for**: Travel sites, e-commerce, sites with strong bot detection
- **Cost**: Higher (billed per GB of data transferred)
- **Success rate**: 90%+
- **Appears as**: Real home user traffic

### Datacenter Proxies
- **Best for**: Less protected sites, APIs
- **Cost**: Lower
- **Success rate**: 50-70% on protected sites
- **Appears as**: Datacenter/VPS traffic

To switch to datacenter proxies, modify main.js line 70:

```javascript
// Remove groups entirely for datacenter proxies
proxyConfiguration = await Actor.createProxyConfiguration();
```

## Cost Optimization Tips

1. **Start small**: Use `max_results: 10-20` for testing
2. **Use datacenter first**: Try cheaper proxies, upgrade if needed
3. **Cache results**: Don't re-scrape the same hotels
4. **Add delays**: Longer waits = fewer requests = lower costs
5. **Filter early**: Use `min_price`/`max_price` to reduce data transfer

## Monitoring Success Rate

Check your Apify Cloud run logs for:

- ✅ **Good signs**: "Extracted hotel 1/20", "Found X hotels on page"
- ❌ **Bad signs**: "429 status code", "Request blocked", "CAPTCHA detected"

## Alternative Solutions

If Apify proxies are too expensive or unreliable:

### 1. Use Official APIs
- **Expedia Affiliate Network** - https://developers.expedia.com/
- **Booking.com API** - https://developers.booking.com/
- **Amadeus Travel API** - https://developers.amadeus.com/

### 2. Commercial Scraping Services
- **ScraperAPI** - Handles proxies and blocking
- **Bright Data** - Residential proxy networks
- **Oxylabs** - Enterprise web scraping

### 3. Target Alternative Sites
- Smaller hotel aggregators with less protection
- Direct hotel websites
- Regional travel sites

## Troubleshooting

### Still getting CAPTCHA or 403/429 on Apify Cloud?

1. **Verify proxy is active**:
   - Check logs for "Using Apify residential proxies (US)"
   - Should NOT see "Running locally" message
   - Confirm residential proxies are enabled in your Apify account

2. **Increase session rotation**:
   ```javascript
   proxyConfiguration = await Actor.createProxyConfiguration({
       groups: ['RESIDENTIAL'],
       newUrlFunction: () => true, // New IP for each request
   });
   ```

3. **Add more delays**:
   - Change `waitForTimeout` values in main.js
   - Increase from 3-7 seconds to 8-15 seconds
   - Add longer delays between requests

4. **Try different cities**:
   - Some locations may be less monitored
   - Test with "Miami", "Seattle", "Boston"

5. **Access blocks still appearing?**:
   - Residential proxies should bypass most access blocks
   - If blocks persist, Airbnb may have tightened detection
   - Consider using Airbnb's official API or alternative data sources
   - Try increasing delays and reducing concurrency further

### Selectors not finding hotels?

This means the page loaded but structure changed:

1. **Check the screenshot** - Look at `debug-page.png`
2. **Inspect selectors** - Review debug logs for selector counts
3. **Update selectors** - Modify main.js lines 154, 210 with correct selectors

## Local Testing Workarounds

While you can't fully test locally without proxies, you can:

1. **Test with headless: false** - Watch browser behavior
2. **Add manual delays** - Give yourself time to solve CAPTCHAs
3. **Use VPN** - Routes through different IPs (limited success)
4. **Test extraction logic** - Save HTML locally and test parsing

## Success Checklist

Before considering deployment complete:

- [ ] Actor runs without errors on Apify Cloud
- [ ] Residential proxies are enabled
- [ ] At least 10 hotels extracted successfully
- [ ] Data includes all required fields (name, price, rating, etc.)
- [ ] Sample output matches expected format
- [ ] Cost per run is acceptable
- [ ] Actor completes within timeout limits

## Support

- **Apify Documentation**: https://docs.apify.com/
- **Proxy Configuration**: https://docs.apify.com/platform/proxy
- **Residential Proxies**: https://docs.apify.com/platform/proxy/residential-proxy
- **Actor Pricing**: https://apify.com/pricing

## Final Notes

Web scraping travel sites is inherently challenging due to:
- Legal considerations (check Terms of Service)
- Technical barriers (bot detection)
- Cost of reliable proxies
- Maintenance (selectors change frequently)

For production use cases, always evaluate if official APIs or alternative data sources are available before committing to web scraping.
