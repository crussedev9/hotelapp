import { Actor } from 'apify';
import { PlaywrightCrawler, Dataset } from 'crawlee';

// Helper function to extract numeric value from price string
function extractPrice(priceText) {
    if (!priceText) return null;
    const match = priceText.match(/[\d,]+/);
    return match ? parseFloat(match[0].replace(/,/g, '')) : null;
}

// Helper function to extract rating
function extractRating(ratingText) {
    if (!ratingText) return null;
    const match = ratingText.match(/[\d.]+/);
    return match ? parseFloat(match[0]) : null;
}

// Helper function to extract review count
function extractReviewCount(reviewText) {
    if (!reviewText) return 0;
    const match = reviewText.match(/[\d,]+/);
    return match ? parseInt(match[0].replace(/,/g, ''), 10) : 0;
}

// Helper function to extract distance
function extractDistance(distanceText) {
    if (!distanceText) return null;
    const match = distanceText.match(/([\d.]+)\s*(km|mi)/i);
    if (!match) return null;
    let distance = parseFloat(match[1]);
    // Convert miles to km if needed
    if (match[2].toLowerCase() === 'mi') {
        distance = distance * 1.60934;
    }
    return distance;
}

await Actor.main(async () => {
    const input = await Actor.getInput();

    // Validate required input
    if (!input || !input.city) {
        throw new Error('Input must include a city name');
    }

    const {
        city,
        check_in_date,
        check_out_date,
        min_rating = 0,
        min_price = 0,
        max_price = Infinity,
        max_results = 50
    } = input;

    console.log('Starting hotel search for:', city);
    console.log('Input parameters:', input);

    let extractedCount = 0;
    const processedUrls = new Set();

    // Detect if running on Apify platform
    const isApifyCloud = !!process.env.APIFY_IS_AT_HOME;

    // Create proxy configuration only if running on Apify Cloud
    let proxyConfiguration = null;
    if (isApifyCloud) {
        try {
            proxyConfiguration = await Actor.createProxyConfiguration({
                groups: ['RESIDENTIAL'],
                countryCode: 'US', // Use US proxies for US-based site
            });
            console.log('Using Apify residential proxies (US)');
        } catch (error) {
            console.log('Proxy configuration failed, continuing without proxies:', error.message);
        }
    } else {
        console.log('Running locally - proxies are only available on Apify Cloud');
        console.log('Note: You may encounter 429 rate limiting without proxies');
    }

    const crawlerOptions = {
        maxRequestsPerCrawl: 100,
        maxConcurrency: 1,
        minConcurrency: 1,
        maxRequestRetries: 3,
        requestHandlerTimeoutSecs: 300, // Increase timeout for slow responses
        navigationTimeoutSecs: 120,
        retryOnBlocked: true,
        sessionPoolOptions: {
            maxPoolSize: 10, // Create pool of 10 sessions
            sessionOptions: {
                maxUsageCount: 1, // Use each session only once (new IP per request)
                maxErrorScore: 1, // Mark session as bad after 1 error
            },
        },
        useSessionPool: true, // Enable session rotation
        launchContext: {
            useIncognitoPages: true, // Use incognito mode for cleaner browser state
            launchOptions: {
                headless: isApifyCloud ? true : false, // Headless on cloud, visible locally
                args: [
                    '--disable-blink-features=AutomationControlled',
                    '--disable-dev-shm-usage',
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-web-security',
                    '--disable-features=IsolateOrigins,site-per-process',
                    '--disable-background-timer-throttling',
                    '--disable-backgrounding-occluded-windows',
                    '--disable-renderer-backgrounding',
                ],
            },
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        },
        preNavigationHooks: [
            async ({ page }) => {
                // Enhanced anti-detection measures
                await page.addInitScript(() => {
                    // Hide webdriver property
                    Object.defineProperty(navigator, 'webdriver', {
                        get: () => false,
                    });

                    // Override the plugins array
                    Object.defineProperty(navigator, 'plugins', {
                        get: () => [1, 2, 3, 4, 5],
                    });

                    // Override languages
                    Object.defineProperty(navigator, 'languages', {
                        get: () => ['en-US', 'en'],
                    });

                    // Mock chrome property
                    window.chrome = {
                        runtime: {},
                    };

                    // Override permissions
                    const originalQuery = window.navigator.permissions.query;
                    window.navigator.permissions.query = (parameters) => (
                        parameters.name === 'notifications' ?
                            Promise.resolve({ state: Notification.permission }) :
                            originalQuery(parameters)
                    );
                });

                // Set viewport
                await page.setViewportSize({ width: 1920, height: 1080 });
            },
        ],

        async requestHandler({ page, request, log }) {
            log.info(`Processing: ${request.url}`);

            // First request - navigate directly to search results
            if (request.userData.label === 'START' || request.userData.label === 'PAGINATION') {
                try {
                    // Add random delay to appear more human-like (3-7 seconds)
                    const initialDelay = Math.random() * 4000 + 3000;
                    log.info(`Waiting ${Math.round(initialDelay / 1000)}s before interacting...`);
                    await page.waitForTimeout(initialDelay);

                    // Simulate human mouse movement
                    try {
                        await page.mouse.move(100, 100);
                        await page.waitForTimeout(200);
                        await page.mouse.move(300, 400);
                    } catch (e) {
                        // Mouse movement optional
                    }

                    log.info('Waiting for hotel listings to load...');

                    // Wait for results to load with retries
                    let retries = 3;
                    let loaded = false;

                    while (retries > 0 && !loaded) {
                        try {
                            // Airbnb selectors - look for listing cards
                            await page.waitForSelector('[data-testid="card-container"], [itemprop="itemListElement"], div[data-index]', {
                                timeout: 20000,
                                state: 'visible'
                            });
                            loaded = true;
                            log.info('Found Airbnb listings');
                        } catch (e) {
                            retries--;
                            if (retries > 0) {
                                log.warning(`Could not find listings, retrying... (${retries} attempts left)`);
                                await page.waitForTimeout(5000);
                                await page.reload({ waitUntil: 'domcontentloaded' });
                            } else {
                                log.warning('Could not find listings with standard selectors, will try generic extraction');
                                loaded = true; // Continue anyway
                            }
                        }
                    }

                    // Simulate human scrolling behavior
                    try {
                        await page.evaluate(() => {
                            window.scrollTo(0, 200);
                        });
                        await page.waitForTimeout(500);
                        await page.evaluate(() => {
                            window.scrollTo(0, 500);
                        });
                        await page.waitForTimeout(500);
                        await page.evaluate(() => {
                            window.scrollTo(0, 0);
                        });
                    } catch (e) {
                        // Scrolling optional
                    }

                    await page.waitForTimeout(2000);

                    // Debug: Take screenshot and log page info
                    try {
                        await page.screenshot({ path: './debug-page.png', fullPage: false });
                        const title = await page.title();
                        const url = page.url();
                        log.info(`Page title: "${title}"`);
                        log.info(`Current URL: ${url}`);

                        // Check for common blocking indicators
                        const bodyText = await page.evaluate(() => document.body.innerText);
                        if (bodyText.toLowerCase().includes('captcha') || bodyText.toLowerCase().includes('access denied')) {
                            log.warning('Possible CAPTCHA or access denial detected');
                        }

                        // Count different potential listing selectors for Airbnb
                        const selectorCounts = await page.evaluate(() => {
                            return {
                                '[data-testid="card-container"]': document.querySelectorAll('[data-testid="card-container"]').length,
                                '[itemprop="itemListElement"]': document.querySelectorAll('[itemprop="itemListElement"]').length,
                                'div[data-index]': document.querySelectorAll('div[data-index]').length,
                                'a[href*="/rooms/"]': document.querySelectorAll('a[href*="/rooms/"]').length,
                                'All divs': document.querySelectorAll('div').length,
                                'h1, h2, h3 headings': document.querySelectorAll('h1, h2, h3').length
                            };
                        });
                        log.info('Airbnb selector counts:', selectorCounts);
                    } catch (debugError) {
                        log.warning('Debug logging failed:', debugError.message);
                    }

                    // Now extract hotels from this page
                    await extractHotels(page, log);

                } catch (error) {
                    log.error('Error during search:', error);
                    throw error;
                }
            }

            // Check if we should continue to next page
            if (extractedCount < max_results) {
                try {
                    // Look for next page button
                    const nextButton = await page.$('button[data-stid="pagination-next-button"]:not([disabled])');

                    if (nextButton) {
                        log.info('Found next page button, navigating...');
                        const currentUrl = page.url();

                        await nextButton.click();
                        await page.waitForTimeout(3000);

                        const newUrl = page.url();
                        if (newUrl !== currentUrl && !processedUrls.has(newUrl)) {
                            processedUrls.add(newUrl);
                            await crawler.addRequests([{
                                url: newUrl,
                                userData: { label: 'PAGINATION' }
                            }]);
                        }
                    } else {
                        log.info('No more pages available');
                    }
                } catch (error) {
                    log.info('Pagination ended or error:', error.message);
                }
            }

            async function extractHotels(page, log) {
                try {
                    // Airbnb uses different selectors - try multiple approaches
                    let hotels = await page.$$('[data-testid="card-container"]');

                    if (hotels.length === 0) {
                        // Fallback: look for itemprop itemListElement
                        hotels = await page.$$('[itemprop="itemListElement"]');
                        log.info(`Using fallback selector, found ${hotels.length} listing elements`);
                    }

                    if (hotels.length === 0) {
                        // Second fallback: look for data-index divs
                        hotels = await page.$$('div[data-index]');
                        log.info(`Using second fallback, found ${hotels.length} indexed divs`);
                    } else {
                        log.info(`Found ${hotels.length} listings on page using primary selector`);
                    }

                    for (const hotel of hotels) {
                        if (extractedCount >= max_results) {
                            log.info(`Reached max_results limit of ${max_results}`);
                            break;
                        }

                        try {
                            const hotelData = await hotel.evaluate((el, city) => {
                                const data = {
                                    city: city,
                                    country: 'United States',
                                };

                                // Airbnb extraction - flexible selectors
                                // Extract name/title
                                const nameEl = el.querySelector('[data-testid="listing-card-title"]') ||
                                             el.querySelector('[itemprop="name"]') ||
                                             el.querySelector('div[id*="title"]');
                                data.name = nameEl ? nameEl.textContent.trim() : 'Unknown Property';

                                // Extract URL - Airbnb uses /rooms/ format
                                const linkEl = el.querySelector('a[href*="/rooms/"]') ||
                                             el.querySelector('a[href*="/plus/"]') ||
                                             el.querySelector('a');
                                if (linkEl && linkEl.href) {
                                    data.url = linkEl.href.split('?')[0]; // Remove query params
                                } else {
                                    data.url = null;
                                }

                                // Extract ID from URL (Airbnb format: /rooms/12345)
                                if (data.url) {
                                    const idMatch = data.url.match(/\/rooms\/(\d+)/);
                                    data.id = idMatch ? idMatch[1] : null;
                                }

                                // Extract neighborhood - Airbnb sometimes shows this
                                const neighborhoodEl = el.querySelector('[data-testid="listing-card-subtitle"]');
                                data.neighborhood = neighborhoodEl ? neighborhoodEl.textContent.trim() : null;

                                // Extract price - Airbnb shows price per night
                                const priceEl = el.querySelector('[data-testid="price-availability"]') ||
                                              el.querySelector('span[class*="price"]') ||
                                              el.querySelector('[class*="_1p7iugi"]');
                                data.price_text = priceEl ? priceEl.textContent.trim() : null;

                                // Extract currency
                                data.currency = 'USD';

                                // Extract rating - Airbnb uses star ratings
                                const ratingEl = el.querySelector('[aria-label*="rating"]') ||
                                               el.querySelector('span[class*="rating"]');
                                if (ratingEl) {
                                    const ratingText = ratingEl.getAttribute('aria-label') || ratingEl.textContent;
                                    data.rating_text = ratingText;
                                } else {
                                    data.rating_text = null;
                                }

                                // Extract review count
                                const reviewEl = el.querySelector('span[aria-label*="reviews"]') ||
                                               el.querySelector('[class*="review"]');
                                data.review_text = reviewEl ? (reviewEl.getAttribute('aria-label') || reviewEl.textContent.trim()) : null;

                                // Distance - may not be available on Airbnb
                                data.distance_text = null;

                                // Extract latitude/longitude if available
                                data.latitude = null;
                                data.longitude = null;

                                // Extract image
                                const imgEl = el.querySelector('img');
                                data.image_url = imgEl ? (imgEl.src || imgEl.getAttribute('data-original-uri')) : null;

                                // Extract amenities/features
                                const tags = [];
                                const amenityEls = el.querySelectorAll('[data-testid="listing-card-badge"]');
                                amenityEls.forEach(amenity => {
                                    const text = amenity.textContent.trim();
                                    if (text && text.length < 50) {
                                        tags.push(text);
                                    }
                                });
                                data.tags = tags;

                                // Free cancellation - check in text
                                const fullText = el.textContent.toLowerCase();
                                data.free_cancellation = fullText.includes('free cancellation');

                                // Breakfast - typically not mentioned on Airbnb
                                data.breakfast_included = fullText.includes('breakfast');

                                return data;
                            }, city);

                            // Process extracted data
                            hotelData.price_per_night = extractPrice(hotelData.price_text);
                            hotelData.rating = extractRating(hotelData.rating_text);
                            hotelData.review_count = extractReviewCount(hotelData.review_text);
                            hotelData.distance_to_center_km = extractDistance(hotelData.distance_text);

                            // Clean up temporary fields
                            delete hotelData.price_text;
                            delete hotelData.rating_text;
                            delete hotelData.review_text;
                            delete hotelData.distance_text;

                            // Apply filters
                            if (hotelData.rating && hotelData.rating < min_rating) {
                                continue;
                            }
                            if (hotelData.price_per_night) {
                                if (hotelData.price_per_night < min_price || hotelData.price_per_night > max_price) {
                                    continue;
                                }
                            }

                            // Push data to dataset
                            await Actor.pushData(hotelData);
                            extractedCount++;

                            log.info(`Extracted hotel ${extractedCount}/${max_results}: ${hotelData.name}`);

                        } catch (error) {
                            log.warning('Error extracting individual hotel:', error.message);
                        }
                    }
                } catch (error) {
                    log.error('Error extracting hotels from page:', error);
                }
            }
        },

        failedRequestHandler({ request, log }) {
            log.error(`Request ${request.url} failed multiple times`);
        },
    };

    // Add proxy configuration if available
    if (proxyConfiguration) {
        crawlerOptions.proxyConfiguration = proxyConfiguration;
    }

    // Create the crawler instance
    const crawler = new PlaywrightCrawler(crawlerOptions);

    // Construct Airbnb search URL
    // Airbnb uses a /s/Location/homes format
    const cityFormatted = city.replace(/\s+/g, '--');
    let searchUrl = `https://www.airbnb.com/s/${cityFormatted}/homes`;

    // Add dates if provided
    if (check_in_date && check_out_date) {
        searchUrl += `?checkin=${check_in_date}&checkout=${check_out_date}`;
    }

    console.log('Search URL:', searchUrl);
    console.log('Note: Airbnb will show vacation rentals and hotels');

    // Start the crawler
    await crawler.run([{
        url: searchUrl,
        userData: { label: 'START' }
    }]);

    console.log(`Extraction complete. Total hotels extracted: ${extractedCount}`);
});
