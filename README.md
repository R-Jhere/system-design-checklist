n# System Design End-Sem Checklist

A responsive React + Vite checklist with a Neo-Brutalist design.

## Run locally

```bash
npm install
npm run dev
```

## Deploy to GitHub Pages

1. Create a GitHub repository and push this project.
2. In the repository, open **Settings → Pages**.
3. Set the source to **Deploy from a branch** and select **gh-pages / root** after the first deployment.
4. Run:

```bash
npm install
npm run deploy
```

The `deploy` script builds the site and publishes `dist/` to the `gh-pages` branch.

If you prefer GitHub Actions, configure a Vite GitHub Pages workflow instead of using the `gh-pages` branch method.

## Progress storage

Checklist progress is saved in this browser's `localStorage`. It is local to each browser/device and is not synced across devices. Use **Export progress** to back it up as JSON, or **Import progress** to restore it.
