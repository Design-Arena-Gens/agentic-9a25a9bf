## AdGen – AI Ad Image Generator

AdGen turns product photography and a natural-language brief into ready-to-launch Facebook and Instagram ad creatives. The stack combines a polished React front-end with a Node.js image-compositing pipeline powered by `sharp` for background synthesis, product placement, and typography overlays.

### Features

- **Guided creation flow** – prompt input, style selector, ad size picker, and drag-and-drop product upload with real-time previews.
- **AI-inspired rendering pipeline** – server-side generation blends gradients, typography, and product placement into export-ready PNG/JPG assets.
- **Preview workspace** – iterate on the prompt, regenerate creatives, and download production files instantly.
- **In-memory persistence** – generated creatives remain accessible for the active server session, enabling quick regen and downloads.

### Getting Started

```bash
npm install
npm run dev
# visit http://localhost:3000
```

### Production Build

```bash
npm run build
npm start
```

### Environment Notes

- The generation API runs on the Node.js runtime and relies on `sharp`. Ensure native dependencies are available in your deployment target (Vercel already supports this).
- Images are cached in-memory for the session. Connect an object store or database if you need persistence between deploys.

### Project Structure

- `src/app` – App Router pages and API routes
  - `/create` – ad creation flow
  - `/preview/[id]` – preview + export workspace
  - `/api` – generation, regeneration, and download endpoints
- `src/lib` – generation pipeline, style presets, and ad store utilities

### Deployment

The project is optimised for Vercel. After building locally, deploy with:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-9a25a9bf
```

Once live, verify the deployment at `https://agentic-9a25a9bf.vercel.app`.
