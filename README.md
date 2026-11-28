# Lumière — Handmade Collection E-Commerce Showcase

A full-stack e-commerce product showcase built for **Lumière**, an independent handmade crochet and knitwear bag brand, featuring real-time Shopier REST API integration.

**Live Demo:** [https://lumiere-web-1jil.onrender.com](https://lumiere-web-1jil.onrender.com)

## Features
- **Real-Time Product Sync:** Fetches live product listings, pricing, stock availability, and media directly from the Shopier REST API via a Node.js & Express backend layer.
- **Secure Architecture:** Isolates API credentials (`SHOPIER_PAT`) on the server side using environment variables and implements XSS-safe DOM rendering.
- **Dynamic Filtering & Search:** Instant category filtering and Turkish locale-aware live product search.
- **Responsive UI:** Minimalist, warm-toned interface optimized for desktop, tablet, and mobile viewports.

## Tech Stack
- **Frontend:** HTML5, CSS3 (Grid, Flexbox, Custom Properties), Vanilla JavaScript (ES6+)
- **Backend:** Node.js, Express.js
- **Integration:** Shopier REST API v1
- **Deployment:** Render (CI/CD via GitHub)

## Local Setup
1. Clone the repository:
   ```bash
   git clone [https://github.com/tkrnursevin/lumiere-web.git](https://github.com/tkrnursevin/lumiere-web.git)