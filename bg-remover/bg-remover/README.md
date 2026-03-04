# CutOut — Free AI Background Remover

A production-ready background removal web app powered by the RMBG-1.4 model (HuggingFace free tier), built with Next.js 14, TailwindCSS, and TypeScript.

---

## Features

- **AI-powered background removal** via HuggingFace Inference API (free tier)
- **Before/After comparison slider** for instant visual feedback
- **Drag & drop upload** — JPG, PNG, WEBP up to 10MB
- **Transparent PNG download**
- **Advanced options**: custom background color, background image, drop shadow, edge smoothing
- **Batch processing** — up to 5 images at once
- **Rate limiting** — 10 req/min single, 3 req/min batch
- **Input validation** and sanitization
- **Public API** with structured `remove_background()` function
- **Responsive**, minimal UI

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), React 18, TailwindCSS |
| Animations | Framer Motion |
| Image processing | sharp (Node.js) |
| AI Model | RMBG-1.4 via HuggingFace Inference API |
| Rate limiting | rate-limiter-flexible (in-memory) |
| Deployment | Vercel / Docker |

---

## Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/your-org/cutout
cd cutout
npm install
```

### 2. Configure Environment Variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
# Required — get free token at https://huggingface.co/settings/tokens
HUGGINGFACE_API_TOKEN=hf_your_token_here

# Optional fallbacks
REMOVE_BG_API_KEY=your_key
PHOTOROOM_API_KEY=your_key
```

**Getting a free HuggingFace token:**
1. Go to https://huggingface.co/join — create free account
2. Visit https://huggingface.co/settings/tokens
3. Click "New token" → choose "Read" access
4. Copy the token to your `.env.local`

### 3. Run Development Server

```bash
npm run dev
```

Open http://localhost:3000

---

## Deployment

### Option A: Vercel (Recommended, Free)

```bash
npm install -g vercel
vercel
```

Add environment variables in the Vercel dashboard:
- `HUGGINGFACE_API_TOKEN`
- `NEXT_PUBLIC_APP_URL` → your Vercel URL

### Option B: Docker

```bash
# Build image
docker build -t cutout .

# Run with env vars
docker run -p 3000:3000 \
  -e HUGGINGFACE_API_TOKEN=your_token \
  cutout
```

### Option C: Docker Compose

```bash
# Copy and fill env vars
cp .env.example .env.local

# Start
docker-compose up -d
```

### Option D: Railway / Render / Fly.io (Free Tier)

All support Next.js deployment. Set environment variables via their dashboards. Railway and Render both have generous free tiers.

---

## API Documentation

### `POST /api/remove-bg`

Remove background from a single image.

**Request:**
```json
{
  "image_base64": "data:image/jpeg;base64,...",
  "options": {
    "edge_smoothing": 5,
    "add_shadow": false,
    "background_color": "#ffffff",
    "background_image_base64": null
  }
}
```

**Response:**
```json
{
  "success": true,
  "processed_image_base64": "iVBORw0KGgoAAAA...",
  "file_size": 245678,
  "processing_time_ms": 1843,
  "usage_count": 42
}
```

**Error response:**
```json
{
  "success": false,
  "error": "Model is loading, please retry in 20 seconds"
}
```

**Rate limit:** 10 requests/minute per IP

---

### `POST /api/batch-remove-bg`

Process up to 5 images in parallel.

**Request:**
```json
{
  "images": ["data:image/jpeg;base64,...", "..."],
  "options": { "edge_smoothing": 5 }
}
```

**Response:**
```json
{
  "success": true,
  "total": 3,
  "successful": 3,
  "results": [
    {
      "index": 0,
      "success": true,
      "processed_image_base64": "...",
      "file_size": 123456,
      "processing_time_ms": 2100
    }
  ]
}
```

**Rate limit:** 3 requests/minute per IP

---

### `GET /api/remove-bg`

Returns API documentation in JSON format.

---

## Core Function: `remove_background()`

Located in `lib/removeBg.ts`. This is the structured function called by the API:

```typescript
async function remove_background(
  image_base64: string,
  options?: RemoveBgOptions
): Promise<RemoveBgResult>

// Returns:
interface RemoveBgResult {
  success: boolean;
  processed_image_base64: string; // base64 PNG
  file_size: number;              // bytes
  processing_time_ms: number;     // ms
  error?: string;
}
```

**AI Model Priority Chain:**
1. HuggingFace RMBG-1.4 (if `HUGGINGFACE_API_TOKEN` set)
2. PhotoRoom API (if `PHOTOROOM_API_KEY` set)
3. remove.bg API (if `REMOVE_BG_API_KEY` set)
4. Demo fallback (geometric crop — for development only)

---

## Performance Optimization

- **sharp** handles all image I/O server-side (native C++, very fast)
- **Parallel batch processing** with `Promise.allSettled`
- **In-memory rate limiting** — no Redis required for single-instance
- **AbortSignal timeout** (30s) on all external API calls
- **No image storage** — images are processed in-memory and never written to disk

### For high traffic:

1. Replace `RateLimiterMemory` with `RateLimiterRedis`
2. Add a Redis instance via Upstash (free tier available)
3. Consider caching processed images by hash (Redis with TTL)
4. Add a CDN in front of Vercel for static assets

---

## Scaling Recommendations

| Scale | Recommendation |
|-------|---------------|
| < 1K req/day | Default setup, Vercel free tier |
| 1K–10K req/day | Vercel Pro + Upstash Redis rate limiting |
| 10K–100K req/day | Self-hosted on Railway/Fly.io + Redis + local rembg model |
| > 100K req/day | Kubernetes + local GPU inference server (rembg with CUDA) |

### Local Model Setup (No API Required)

For production without API dependencies, use `rembg` locally:

```bash
pip install rembg[gpu]
rembg s  # Start HTTP server on port 7000
```

Then update `lib/removeBg.ts` to call `http://localhost:7000/api/remove`:

```typescript
const response = await fetch('http://localhost:7000/api/remove', {
  method: 'POST',
  body: imageBuffer,
});
```

---

## Project Structure

```
/
├── app/
│   ├── api/
│   │   ├── remove-bg/route.ts      # Single image endpoint
│   │   └── batch-remove-bg/route.ts # Batch endpoint
│   ├── layout.tsx                  # Root layout + SEO
│   └── page.tsx                    # Main UI
├── components/
│   ├── UploadZone.tsx              # Drag & drop uploader
│   ├── CompareSlider.tsx           # Before/After slider
│   ├── ProcessingSpinner.tsx       # Loading state
│   ├── OptionsPanel.tsx            # Advanced options
│   └── BatchUploader.tsx           # Batch processing UI
├── lib/
│   ├── removeBg.ts                 # Core AI function
│   ├── rateLimiter.ts              # Rate limiting
│   └── validate.ts                 # Input validation
├── styles/
│   └── globals.css                 # Global styles
├── .env.example                    # Environment template
├── Dockerfile                      # Container config
├── docker-compose.yml              # Multi-service compose
└── vercel.json                     # Vercel config
```

---

## Security

- File type validation (allowlist: jpg, png, webp)
- File size limit: 10MB
- Base64 format validation
- Rate limiting per IP
- Input sanitization for all options
- No persistent image storage
- No user data collection

---

## License

MIT
