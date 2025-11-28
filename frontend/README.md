# Hotel Finder Frontend

A beautiful Next.js frontend for searching hotels and vacation rentals powered by your Apify scraper.

## Features

- 🎨 Beautiful, modern UI with Tailwind CSS
- 🔍 Real-time hotel search interface
- 🎯 Advanced filtering options (price, rating, dates)
- 📱 Fully responsive design
- ⚡ Fast and optimized with Next.js 15
- 🔒 Secure API key management with environment variables

## Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- An Apify account with your hotel scraper deployed
- Apify API token

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the root directory:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your Apify credentials:

```env
APIFY_API_TOKEN=your_apify_api_token_here
APIFY_ACTOR_ID=your_actor_id_here
```

#### Getting Your Apify Credentials:

**API Token:**
1. Go to [Apify Console](https://console.apify.com)
2. Click on Settings → Integrations
3. Copy your API token

**Actor ID:**
Option 1: Use the username~actor-name format:
```
incomparable_layout~boutique-hotel-explorer
```

Option 2: Use the actor ID from the URL:
- Go to your actor in Apify Console
- The URL will be: `https://console.apify.com/actors/YOUR_ACTOR_ID`
- Copy the actor ID from the URL

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Test the API Connection

Visit [http://localhost:3000/api/search](http://localhost:3000/api/search) to check if your API is configured correctly.

## Project Structure

```
frontend/
├── app/
│   ├── api/
│   │   └── search/
│   │       └── route.ts       # API endpoint that calls Apify
│   ├── layout.tsx             # Root layout
│   ├── page.tsx               # Home page with search
│   └── globals.css            # Global styles
├── components/
│   ├── SearchForm.tsx         # Search form component
│   └── HotelResults.tsx       # Results display component
├── public/                    # Static assets
├── .env.local                 # Environment variables (create this)
├── next.config.ts             # Next.js configuration
├── tailwind.config.ts         # Tailwind CSS configuration
└── package.json               # Dependencies
```

## Deploying to Vercel

### Option 1: Deploy via Vercel Dashboard (Easiest)

1. Push your code to GitHub:
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin your-github-repo-url
git push -u origin main
```

2. Go to [Vercel](https://vercel.com)
3. Click "New Project"
4. Import your GitHub repository
5. Add environment variables:
   - `APIFY_API_TOKEN`
   - `APIFY_ACTOR_ID`
6. Click "Deploy"

### Option 2: Deploy via Vercel CLI

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Login to Vercel:
```bash
vercel login
```

3. Deploy:
```bash
vercel
```

4. Add environment variables:
```bash
vercel env add APIFY_API_TOKEN
vercel env add APIFY_ACTOR_ID
```

5. Redeploy with environment variables:
```bash
vercel --prod
```

### Setting Environment Variables in Vercel

1. Go to your project in [Vercel Dashboard](https://vercel.com/dashboard)
2. Click on "Settings" → "Environment Variables"
3. Add:
   - **Name:** `APIFY_API_TOKEN` **Value:** Your Apify API token
   - **Name:** `APIFY_ACTOR_ID` **Value:** Your actor ID
4. Redeploy your project to apply the changes

## Build for Production

```bash
npm run build
npm start
```

## Troubleshooting

### API Not Configured Error

If you see "Apify API token or Actor ID not configured":
- Make sure `.env.local` exists and has both variables
- Restart your development server after adding environment variables
- Check for typos in variable names

### Actor Not Found Error

- Verify your `APIFY_ACTOR_ID` is correct
- Try using the `username~actor-name` format
- Make sure your actor is deployed and running on Apify

### Unauthorized Error

- Check that your `APIFY_API_TOKEN` is valid
- Generate a new token from Apify Console if needed

### Long Search Times

- Hotel searches typically take 30-60 seconds
- This is normal as the scraper needs to load pages and extract data
- Make sure your Apify actor has enough compute resources

### CORS Errors

- The API route handles CORS automatically
- If you're getting CORS errors, make sure you're calling `/api/search` from the same domain

## Customization

### Changing Colors

Edit `app/globals.css` and `tailwind.config.ts` to customize the color scheme.

### Modifying Search Parameters

Edit `components/SearchForm.tsx` to add or remove search fields.

### Customizing Results Display

Edit `components/HotelResults.tsx` to change how hotels are displayed.

## Technologies Used

- **Next.js 15** - React framework with App Router
- **React 19** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first CSS framework
- **Apify Client** - For calling Apify actors

## Performance Optimization

- Images are lazy-loaded automatically by Next.js
- API routes are edge-optimized
- Static assets are cached
- Build includes automatic code splitting

## Security

- API keys are stored securely in environment variables
- Never commit `.env.local` to version control
- API routes run on the server, keeping credentials safe
- Vercel automatically encrypts environment variables

## Support

For issues with:
- **Frontend**: Check this README and Next.js documentation
- **Apify Actor**: Check your actor logs in Apify Console
- **Deployment**: Check Vercel documentation

## License

ISC

## Next Steps

After deploying, consider:
- Adding user authentication
- Implementing favorites/bookmarks
- Adding email notifications for price drops
- Caching results for better performance
- Adding analytics to track searches
