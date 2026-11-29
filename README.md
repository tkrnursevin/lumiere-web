# Lumière — Handmade Collection E-Commerce Showcase

A full-stack e-commerce product showcase built for **Lumière**, an independent handmade crochet and knitwear bag brand, featuring real-time Shopier REST API integration.

**Live Demo:** https://lumierecollection.vercel.app

## Features

- **Real-Time Product Sync:** Fetches live product listings, pricing, stock availability, and media directly from the Shopier REST API via a Serverless API layer (`/api/products`).
- **Secure Architecture:** Isolates API credentials (`SHOPIER_PAT`) on the server side using environment variables, strips raw HTML tags from API descriptions, and implements XSS-safe DOM rendering.
- **Dynamic Filtering & Search:** Instant category filtering, price sorting, Turkish locale-aware live product search, and responsive pagination.
- **Responsive UI:** Minimalist, warm-toned interface optimized for desktop, tablet, and mobile viewports.

## Tech Stack

- **Frontend:** HTML5, CSS3 (Grid, Flexbox, Custom Properties), Vanilla JavaScript (ES6+)
- **Backend:** Node.js, Vercel Serverless Functions
- **Integration:** Shopier REST API v1
- **Deployment:** Vercel (CI/CD via GitHub)

## Local Setup

1. Clone the repository:
   ```bash
  git clone https://github.com/tkrnursevin/lumiere-web.git
  ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the root directory and add your Shopier Personal Access Token:
   ```env
   SHOPIER_PAT=your_shopier_token_here
   ```

4. Start the local server (or use `vercel dev`):
   ```bash
   npm start
   ```
