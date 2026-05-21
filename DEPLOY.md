# Deploy on Netlify (free, frontend only)

Your site is **static** — no backend server needed on Netlify.

## One-time setup (about 3 minutes)

1. Open **https://app.netlify.com** → sign in with **GitHub**.
2. **Add new site** → **Import an existing project** → **GitHub**.
3. Choose repo: **`Git-Vaibhav323/shiny_smile`**  
   (If you don’t see it, click “Configure Netlify on GitHub” and allow access.)
4. Netlify reads `netlify.toml` automatically:
   - Build command: `npm run build:netlify`
   - Publish folder: `dist/client`
5. Click **Deploy site**.
6. Wait 2–4 minutes. You’ll get a live link like `https://random-name.netlify.app`.

## Share with people

- Copy the Netlify URL from the dashboard.
- Optional: **Domain management** → change site name to e.g. `sanjeevani-dental` → URL becomes `https://sanjeevani-dental.netlify.app`.

## Update the site later

Push to GitHub `main` — Netlify rebuilds automatically:

```bash
git add .
git commit -m "Update site"
git push
```

## Test on your computer first

```bash
npm install
npm run build:netlify
npx serve dist/client
```

Open the URL shown in the terminal (usually http://localhost:3000).
