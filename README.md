<p align="center">
  <img src="app/icon.svg" alt="SignalDeck logo" width="96" height="96" />
</p>

<h1 align="center">SignalDeck</h1>

SignalDeck is a minimal SERP command deck for running multiple search APIs from one responsive interface. It currently supports Google Lens image search, TikTok profile lookup, Google News search, and Google Jobs search.

## What You Can Do

- Upload an image and run a Google Lens-style visual search.
- Search a TikTok username and view profile stats.
- Search Google News with an optional location filter.
- Search Google Jobs with an optional location filter.
- Open source links, apply links, and download visual-match images from the UI.

## Why This App Uses These APIs

This app combines APIs that cover different search intents:

- **SerpAPI Google Lens** is used for image-based search because Google Lens requires a public image URL. The app uploads the image first, then sends that URL to SerpAPI.
- **Cloudinary** is used as the temporary image host for Lens uploads, so local browser files can become public URLs that SerpAPI can read.
- **SearchAPI** is used for TikTok, Google News, and Google Jobs because those engines return structured data that is easy to render into cards, lists, and profile summaries.
- **Next.js App Router** is used so the UI and API proxy routes live in one app. The browser never needs to know your API keys.
- **Server API routes** are used to keep secrets on the server, normalize errors, and avoid exposing vendor credentials to the client.

## Tech Stack

- Next.js 16 App Router
- React 19
- Tailwind CSS 4
- TypeScript
- SerpAPI
- SearchAPI
- Cloudinary

## Setup

Install dependencies:

```bash
npm install
```

Create `.env.local` in the project root:

```bash
SERPAPI_API_KEY=your_serpapi_key
SEARCHAPI_API_KEY=your_searchapi_key
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Run the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## How To Use

1. Choose a tool from the home screen.
2. Enter the required input:
   - Google Lens: upload an image under 10 MB.
   - TikTok Profile: enter a TikTok username without `@`.
   - Google News: enter a news query and optionally a location.
   - Google Jobs: enter a job query and optionally a location.
3. Press the search button or hit Enter where supported.
4. Review the returned cards, links, images, and metadata.

## API Routes

| Route | Method | Purpose |
| --- | --- | --- |
| `/api/lens` | `POST` | Uploads an image to Cloudinary, then searches it with SerpAPI Google Lens. |
| `/api/tiktok` | `GET` | Looks up a TikTok profile with SearchAPI. |
| `/api/news` | `GET` | Searches Google News with SearchAPI. |
| `/api/jobs` | `GET` | Searches Google Jobs with SearchAPI. |
| `/api/download` | `GET` | Proxies an image URL as a downloadable file. |

## Useful Commands

```bash
npm run dev
npm run lint
npm run build
```

## Notes

- API keys must stay in `.env.local`; do not commit them.
- Lens search depends on Cloudinary because the uploaded image needs a public URL.
- Production builds use the local system font stack so the app can build without fetching Google Fonts.
- The UI is intentionally lightweight, animated, and responsive: the home screen works as a command deck, while result views stay dense enough for repeated searches.
